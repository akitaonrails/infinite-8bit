#!/usr/bin/env python3
"""Media, ROM, and open-demo provisioning tool for Infinite 8-Bit.

Uses Linux XDG paths via scripts/paths.py by default (~/.local/share/infinite-8bit,
symlinkable to a local NAS). Never stores credentials or host paths in Git.

Usage:
  python3 scripts/media.py                          # Stage open demo media + index ROMs
  python3 scripts/media.py --manifest FILE          # Also fetch/import archival software manifest
  python3 scripts/media.py --verify                 # Verify every object in /media/index.json
  python3 scripts/media.py --stage-release OUT_DIR  # Assemble clean release (media/ + runtime/) for S3
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import os
import shutil
import struct
import tempfile
import urllib.request
import zipfile
from pathlib import Path
from typing import Any

from paths import ROOT, resolve_paths

CHUNK_SIZE = 1024 * 1024

# --- Pure-Python 8-Bit Media Image Builders (Open Demo / Blank Generators) ---

D64_SPT = [0] + [21] * 17 + [19] * 7 + [18] * 6 + [17] * 5


def _d64_track_offset(track: int) -> int:
    return sum(D64_SPT[1:track]) * 256


def build_c64_basic_prg(lines: list[tuple[int, bytes]], load_addr: int = 0x0801) -> bytes:
    """Assemble a valid tokenized Commodore BASIC PRG (default $0801 for C64)."""
    body = bytearray()
    addr = load_addr
    for line_no, token_bytes in lines:
        entry_len = 2 + 2 + len(token_bytes) + 1
        next_addr = addr + entry_len
        body.extend(struct.pack("<HH", next_addr, line_no))
        body.extend(token_bytes)
        body.append(0x00)
        addr = next_addr
    body.extend(b"\x00\x00")
    return struct.pack("<H", load_addr) + bytes(body)


def build_d64(label: str = "INFINITE8BIT", files: list[tuple[str, bytes]] | None = None) -> bytes:
    """Create a valid 174,848-byte Commodore 1541 .d64 disk image with optional PRG files."""
    img = bytearray(sum(D64_SPT) * 256)
    bam = _d64_track_offset(18)
    img[bam : bam + 4] = bytes([18, 1, 0x41, 0x00])
    for t in range(1, 36):
        used = 0b11 if t == 18 else 0
        count = 0
        bits = 0
        for s in range(D64_SPT[t]):
            if not (used & (1 << s)):
                bits |= 1 << s
                count += 1
        off = bam + 4 + (t - 1) * 4
        img[off] = count
        img[off + 1] = bits & 0xFF
        img[off + 2] = (bits >> 8) & 0xFF
        img[off + 3] = (bits >> 16) & 0xFF

    clean_label = label.upper().encode("ascii", "ignore")[:16].ljust(16, b"\xa0")
    img[bam + 0x90 : bam + 0xA0] = clean_label
    img[bam + 0xA0 : bam + 0xAB] = b"\xa0\xa08B\xa02A\xa0\xa0\xa0\xa0"

    dir_off = bam + 256
    img[dir_off] = 0x00
    img[dir_off + 1] = 0xFF

    cur_t, cur_s = 1, 0

    def alloc() -> tuple[int, int]:
        nonlocal cur_t, cur_s
        while cur_t <= 35:
            if cur_t == 18:
                cur_t += 1
                cur_s = 0
                continue
            if cur_s < D64_SPT[cur_t]:
                t, s = cur_t, cur_s
                cur_s += 1
                entry = bam + 4 + (t - 1) * 4
                b_idx = 1 + (s >> 3)
                bit = 1 << (s & 7)
                if img[entry + b_idx] & bit:
                    img[entry + b_idx] &= ~bit
                    img[entry] = max(0, img[entry] - 1)
                return t, s
            cur_t += 1
            cur_s = 0
        raise ValueError("D64 image full")

    for slot, (fname, data) in enumerate((files or [])[:8]):
        chunks = [data[i : i + 254] for i in range(0, len(data), 254)] or [b""]
        sectors = [alloc() for _ in chunks]
        for idx, ((t, s), chunk) in enumerate(zip(sectors, chunks)):
            off = _d64_track_offset(t) + s * 256
            if idx < len(sectors) - 1:
                img[off], img[off + 1] = sectors[idx + 1]
            else:
                img[off], img[off + 1] = 0x00, len(chunk) + 1
            img[off + 2 : off + 2 + len(chunk)] = chunk
        e = dir_off + slot * 32
        img[e + 2] = 0x82  # PRG
        img[e + 3], img[e + 4] = sectors[0]
        img[e + 5 : e + 21] = fname.upper().encode("ascii", "ignore")[:16].ljust(16, b"\xa0")
        img[e + 30] = len(sectors) & 0xFF
        img[e + 31] = (len(sectors) >> 8) & 0xFF

    return bytes(img)


def build_zx_tap_basic(prog_name: str, basic_bytes: bytes) -> bytes:
    """Create a valid ZX Spectrum .tap file containing an autostarting BASIC program."""
    name = prog_name.upper().encode("ascii", "ignore")[:10].ljust(10, b" ")
    # Header block: flag 0x00, type 0 (Program), name(10), length(2), autostart line(2), vars offset(2)
    header_payload = b"\x00\x00" + name + struct.pack("<HHH", len(basic_bytes), 10, len(basic_bytes))
    h_chk = 0
    for b in header_payload:
        h_chk ^= b
    header_block = struct.pack("<H", len(header_payload) + 1) + header_payload + bytes([h_chk])

    data_payload = b"\xff" + basic_bytes
    d_chk = 0
    for b in data_payload:
        d_chk ^= b
    data_block = struct.pack("<H", len(data_payload) + 1) + data_payload + bytes([d_chk])
    return header_block + data_block


def atomic_write(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".tmp-")
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(data)
        os.chmod(tmp, 0o644)
        os.replace(tmp, path)
    except Exception:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as handle:
        while chunk := handle.read(CHUNK_SIZE):
            h.update(chunk)
    return h.hexdigest()


def stage_object(media_dir: Path, data: bytes, ext: str) -> dict[str, Any]:
    digest = sha256_bytes(data)
    clean_ext = ext.lstrip(".").lower() or "bin"
    name = f"{digest[:24]}.{clean_ext}"
    obj_path = media_dir / "objects" / name
    if not obj_path.exists():
        atomic_write(obj_path, data)
    return {
        "url": f"/media/objects/{name}",
        "sha256": digest,
        "size": len(data),
        "ext": clean_ext,
    }


def generate_open_demo_media(media_dir: Path) -> list[dict[str, Any]]:
    """Build 100% legal open-source/public-domain demo disks & tapes for immediate testing and Netlify."""
    entries: list[dict[str, Any]] = []

    # C64 BASIC V2 Welcome Demo (0x99 = PRINT, 0x89 = GOTO)
    c64_prg = build_c64_basic_prg(
        [
            (10, b'\x99 "**** INFINITE 8-BIT ****"'),
            (20, b'\x99 "COMMODORE 64 READY!"'),
            (30, b'\x99 "TRY MY FLOPPIES OR PASTE BASIC."'),
        ],
        load_addr=0x0801,
    )
    c64_d64 = build_d64("INFINITE8BIT", [("WELCOME", c64_prg)])
    c64_obj = stage_object(media_dir, c64_d64, "d64")
    entries.append(
        {
            "software": "demo/c64-welcome",
            "exhibit": "c64",
            "filename": "infinite-8bit-c64-demo.d64",
            **c64_obj,
        }
    )

    # PET BASIC 4.0 Welcome Demo ($0401 load address)
    pet_prg = build_c64_basic_prg(
        [
            (10, b'\x99 "*** INFINITE 8-BIT PET 4032 ***"'),
            (20, b'\x99 "1977 TRINITY LIVE IN WEBASSEMBLY"'),
        ],
        load_addr=0x0401,
    )
    pet_d64 = build_d64("PET DEMO", [("WELCOME", pet_prg)])
    pet_obj = stage_object(media_dir, pet_d64, "d64")
    entries.append(
        {
            "software": "demo/pet-welcome",
            "exhibit": "pet-4032",
            "filename": "infinite-8bit-pet-demo.d64",
            **pet_obj,
        }
    )

    # ZX Spectrum BASIC Welcome Tape (0xF5 = PRINT)
    zx_line10 = struct.pack(">H", 10) + struct.pack("<H", 26) + b'\xf5"INFINITE 8-BIT SPECTRUM"\r'
    zx_tap = build_zx_tap_basic("WELCOME", zx_line10)
    zx_obj = stage_object(media_dir, zx_tap, "tap")
    entries.append(
        {
            "software": "demo/zx-welcome",
            "exhibit": "zx-spectrum-48",
            "filename": "infinite-8bit-zx-demo.tap",
            **zx_obj,
        }
    )

    return entries


def fetch_cached(url: str, cache_dir: Path, expected_sha256: str | None = None) -> Path:
    cache_dir.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha256(url.encode("utf-8")).hexdigest()[:24]
    suffix = Path(url.split("?")[0]).suffix or ".bin"
    target = cache_dir / f"{key}{suffix}"
    if not target.exists():
        ua = "curl/8.0" if "sourceforge.net" in url else "infinite-8bit-media/1.0"
        req = urllib.request.Request(url, headers={"User-Agent": ua})
        with urllib.request.urlopen(req, timeout=60) as resp:
            atomic_write(target, resp.read())
    if expected_sha256:
        actual = sha256_file(target)
        if actual.lower() != expected_sha256.lower():
            raise ValueError(f"SHA-256 mismatch for {url}: expected {expected_sha256}, got {actual}")
    return target


def build_msx_fat12_dsk(files: list[tuple[str, bytes]]) -> bytes:
    """Pack loose MSX-DOS / MSX-BASIC files into a standard 720 KB FAT12 .dsk image."""
    bps = 512
    spc = 2  # 1024-byte clusters
    reserved = 1
    fats = 2
    root_entries = 112
    total_sectors = 1440  # 80 tracks * 2 sides * 9 sectors
    media = 0xF9
    spf = 3
    img = bytearray(total_sectors * bps)
    # Boot sector BPB (MSX-DOS standard 720KB)
    img[0:3] = b"\xEB\xFE\x90"
    img[3:11] = b"MSXDOS  "
    struct.pack_into("<HBHBHHBHHH", img, 11, bps, spc, reserved, fats, root_entries, total_sectors, media, spf, 9, 2)
    img[510:512] = b"\x55\xAA"

    fat = bytearray(spf * bps)
    fat[0] = media
    fat[1] = 0xFF
    fat[2] = 0xFF

    def set_fat12(cluster: int, val: int) -> None:
        off = (cluster * 3) // 2
        if cluster & 1:
            fat[off] = (fat[off] & 0x0F) | ((val & 0x0F) << 4)
            fat[off + 1] = (val >> 4) & 0xFF
        else:
            fat[off] = val & 0xFF
            fat[off + 1] = (fat[off + 1] & 0xF0) | ((val >> 8) & 0x0F)

    root_offset = (reserved + fats * spf) * bps
    data_offset = root_offset + root_entries * 32
    next_cluster = 2
    dir_idx = 0

    for raw_name, payload in files:
        if dir_idx >= root_entries:
            break
        base = Path(raw_name).name.upper()
        stem, _, ext = base.partition(".")
        name8 = "".join(c for c in stem if c.isalnum() or c in "_-$~")[:8].ljust(8)
        ext3 = "".join(c for c in ext if c.isalnum() or c in "_-$~")[:3].ljust(3)
        if not name8.strip():
            continue
        start_cluster = next_cluster if payload else 0
        n_clusters = (len(payload) + (bps * spc) - 1) // (bps * spc)
        for i in range(n_clusters):
            c = next_cluster + i
            chunk = payload[i * bps * spc : (i + 1) * bps * spc]
            pos = data_offset + (c - 2) * bps * spc
            img[pos : pos + len(chunk)] = chunk
            set_fat12(c, (c + 1) if i + 1 < n_clusters else 0xFFF)
        next_cluster += n_clusters
        ent = root_offset + dir_idx * 32
        img[ent : ent + 8] = name8.encode("ascii", "replace")
        img[ent + 8 : ent + 11] = ext3.encode("ascii", "replace")
        img[ent + 11] = 0x20  # Archive
        struct.pack_into("<HI", img, ent + 26, start_cluster, len(payload))
        dir_idx += 1

    for f_i in range(fats):
        off = (reserved + f_i * spf) * bps
        img[off : off + len(fat)] = fat
    return bytes(img)


MEDIA_EXTS = {
    ".d64", ".g64", ".d71", ".prg", ".crt", ".tap", ".t64", ".p", ".81",
    ".tzx", ".z80", ".sna", ".dsk", ".cdt", ".voc", ".ssd", ".dsd", ".adl", ".uef",
    ".rom", ".mx1", ".mx2", ".cas", ".vdk", ".jvc", ".ccc", ".do", ".po", ".woz", ".nib",
    ".atr", ".xfd", ".xex", ".car", ".jv1", ".dmk", ".cmd", ".bin", ".20", ".40", ".60", ".a0",
}


def extract_bytes(source_path: Path, member: str | None = None, pack_fat12: bool = False) -> tuple[bytes, str]:
    if pack_fat12 and zipfile.is_zipfile(source_path):
        with zipfile.ZipFile(source_path, "r") as zf:
            files = [
                (Path(n).name, zf.read(n))
                for n in zf.namelist()
                if not n.endswith("/") and not Path(n).name.startswith(".")
            ]
        return build_msx_fat12_dsk(files), f"{source_path.stem}.dsk"
    if member:
        with zipfile.ZipFile(source_path, "r") as zf:
            data = zf.read(member)
            return data, Path(member).name
    if source_path.suffix.lower() == ".gz":
        raw = gzip.decompress(source_path.read_bytes())
        return raw, source_path.name[:-3]
    if source_path.suffix.lower() == ".zip" and zipfile.is_zipfile(source_path):
        with zipfile.ZipFile(source_path, "r") as zf:
            names = [n for n in zf.namelist() if not n.endswith("/") and not Path(n).name.startswith(".")]
            preferred = [n for n in names if Path(n).suffix.lower() in MEDIA_EXTS]
            chosen = preferred[0] if preferred else (names[0] if names else None)
            if chosen:
                return zf.read(chosen), Path(chosen).name
    return source_path.read_bytes(), source_path.name


def import_manifest(
    manifest_path: Path,
    media_dir: Path,
    cache_dir: Path,
    sources_dir: Path,
    allow_network: bool = True,
) -> list[dict[str, Any]]:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    results: list[dict[str, Any]] = []
    for item in manifest.get("items", []):
        local_rel = item.get("local")
        url = item.get("url")
        expected = item.get("sha256")
        member = item.get("member")
        src_path: Path | None = None

        if local_rel:
            candidate = Path(local_rel)
            if not candidate.is_absolute():
                candidate = sources_dir / candidate
            if candidate.is_file():
                src_path = candidate

        if src_path is None and url and allow_network:
            try:
                src_path = fetch_cached(url, cache_dir, expected_sha256=expected)
            except Exception as exc:
                print(f"[skip] {item.get('software')}: {exc}")
                continue

        if src_path is None:
            continue

        raw, fname = extract_bytes(src_path, member=member, pack_fat12=bool(item.get("pack_fat12")))
        manifest_name = item.get("filename") or ""
        if manifest_name and not (manifest_name.lower().endswith(".zip") and not fname.lower().endswith(".zip")):
            filename = manifest_name
        else:
            filename = fname
        ext = Path(filename).suffix.lstrip(".") or "bin"
        obj = stage_object(media_dir, raw, ext)
        results.append(
            {
                "software": item["software"],
                "exhibit": item.get("exhibit", ""),
                "filename": filename,
                **obj,
            }
        )
    return results


def index_roms(roms_dir: Path, runtime_dir: Path) -> dict[str, int]:
    """Copy staged machine ROMs from $INFINITE_8BIT_ROMS/<exhibit>/ to runtime/roms/<exhibit>/."""
    counts: dict[str, int] = {}
    if not roms_dir.is_dir():
        return counts
    for system_dir in sorted(p for p in roms_dir.iterdir() if p.is_dir()):
        out_dir = runtime_dir / "roms" / system_dir.name
        files_meta = []
        for file_path in sorted(p for p in system_dir.rglob("*") if p.is_file()):
            rel = file_path.relative_to(system_dir).as_posix()
            dest = out_dir / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(file_path, dest)
            files_meta.append(
                {
                    "path": rel,
                    "url": f"/runtime/roms/{system_dir.name}/{rel}",
                    "sha256": sha256_file(dest),
                    "size": dest.stat().st_size,
                }
            )
        if files_meta:
            atomic_write(
                out_dir / "index.json",
                json.dumps({"system": system_dir.name, "files": files_meta}, indent=2).encode("utf-8"),
            )
            counts[system_dir.name] = len(files_meta)
    return counts


def verify_index(media_dir: Path) -> tuple[int, list[str]]:
    index_path = media_dir / "index.json"
    if not index_path.is_file():
        return 0, [f"Missing {index_path}"]
    data = json.loads(index_path.read_text(encoding="utf-8"))
    errors: list[str] = []
    checked = 0
    for entry in data.get("library", []):
        rel = entry.get("url", "").lstrip("/")
        if not rel.startswith("media/objects/"):
            errors.append(f"Invalid object URL: {entry.get('url')}")
            continue
        obj_path = media_dir.parent / rel if media_dir.name == "media" else media_dir / rel.removeprefix("media/")
        if not obj_path.is_file():
            errors.append(f"Missing object: {obj_path}")
            continue
        actual = sha256_file(obj_path)
        if entry.get("sha256") and actual != entry["sha256"]:
            errors.append(f"Checksum mismatch for {obj_path}: expected {entry['sha256']}, got {actual}")
            continue
        checked += 1
    return checked, errors


def stage_release(media_dir: Path, runtime_dir: Path, out_dir: Path) -> None:
    """Create a symlink-free reviewed release directory containing only media/ and runtime/ for S3 upload."""
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    if media_dir.is_dir():
        shutil.copytree(media_dir, out_dir / "media", symlinks=False)
    if runtime_dir.is_dir():
        shutil.copytree(runtime_dir, out_dir / "runtime", symlinks=False)
    print(f"Staged clean release at {out_dir}")


def main() -> int:
    paths = resolve_paths()
    parser = argparse.ArgumentParser(description="Provision Infinite 8-Bit media, ROMs, and releases.")
    parser.add_argument("--media", type=Path, default=paths["media"], help="Output media directory")
    parser.add_argument("--runtime", type=Path, default=paths["runtime"], help="Output runtime directory")
    parser.add_argument("--roms", type=Path, default=paths["roms"], help="Source ROMs directory")
    parser.add_argument("--sources", type=Path, default=paths["sources"], help="Local software archives directory")
    parser.add_argument("--cache", type=Path, default=paths["downloads"], help="Download cache directory")
    parser.add_argument("--manifest", type=Path, action="append", default=[], help="Software manifest JSON file(s)")
    parser.add_argument("--offline", action="store_true", help="Do not fetch remote URLs")
    parser.add_argument("--verify", action="store_true", help="Verify staged media index & SHA-256 digests")
    parser.add_argument("--stage-release", type=Path, default=None, help="Assemble clean S3 release directory")
    args = parser.parse_args()

    if args.verify:
        checked, errors = verify_index(args.media)
        if errors:
            for err in errors:
                print(f"ERROR: {err}")
            return 1
        print(f"Verified {checked} media objects successfully.")
        return 0

    args.media.mkdir(parents=True, exist_ok=True)
    args.runtime.mkdir(parents=True, exist_ok=True)

    library = generate_open_demo_media(args.media)
    for manifest_path in args.manifest:
        if manifest_path.is_file():
            library.extend(
                import_manifest(
                    manifest_path,
                    args.media,
                    args.cache,
                    args.sources,
                    allow_network=not args.offline,
                )
            )

    rom_counts = index_roms(args.roms, args.runtime)
    index_payload = {
        "schemaVersion": 1,
        "library": library,
        "roms": rom_counts,
    }
    atomic_write(args.media / "index.json", json.dumps(index_payload, indent=2).encode("utf-8"))
    print(f"Wrote {args.media / 'index.json'} ({len(library)} media entries, {sum(rom_counts.values())} ROM files).")

    if args.stage_release:
        stage_release(args.media, args.runtime, args.stage_release)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

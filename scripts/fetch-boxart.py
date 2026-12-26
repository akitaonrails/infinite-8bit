#!/usr/bin/env python3
"""Fetch real archival 8-bit box art into the XDG/NAS runtime/boxart/ directory.

Sources:
  - Public libretro-thumbnails GitHub repositories (Named_Boxarts)
  - Optional fallback: Internet Archive item thumbnails for staged media sources

Outputs WebP covers into:
  $INFINITE_8BIT_DATA/runtime/boxart/<software-id>.webp
  $INFINITE_8BIT_DATA/runtime/boxart/index.json
"""

from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import io
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from paths import resolve_paths  # noqa: E402

DATA_ROOT = resolve_paths()["data"]

USER_AGENT = "Infinite-8Bit-BoxArt/1.0 (+https://github.com/akitaonrails/infinite-8bit)"

# Maps exhibit IDs to libretro-thumbnails (repo, branch)
EXHIBIT_REPOS: dict[str, list[tuple[str, str]]] = {
    "c64": [("Commodore_-_64", "master")],
    "c128": [("Commodore_-_64", "master")],
    "vic20": [("Commodore_-_VIC-20", "master")],
    "plus4": [("Commodore_-_Plus-4", "master")],
    "pet-4032": [("Commodore_-_PET", "main")],
    "zx-spectrum-48": [("Sinclair_-_ZX_Spectrum", "master")],
    "zx-spectrum-128": [("Sinclair_-_ZX_Spectrum", "master")],
    "zx81": [("Sinclair_-_ZX_81", "master")],
    "cpc-464": [("Amstrad_-_CPC", "master")],
    "cpc-6128": [("Amstrad_-_CPC", "master")],
    "msx1": [("Microsoft_-_MSX", "master")],
    "msx2": [("Microsoft_-_MSX2", "master"), ("Microsoft_-_MSX", "master")],
    "atari-800xl": [("Atari_-_8-bit_Family", "main")],
}

# Explicit canonical search overrides for tricky subtitles / regional names
TITLE_ALIASES: dict[str, list[str]] = {
    "c64-giana-sisters": ["Great Giana Sisters, The", "Giana Sisters"],
    "c64-last-ninja": ["Last Ninja, The"],
    "c64-impossible-mission": ["Impossible Mission"],
    "c64-maniac-mansion": ["Maniac Mansion"],
    "c64-california-games": ["California Games"],
    "c64-summer-games": ["Summer Games"],
    "c64-archon": ["Archon - The Light and the Dark", "Archon"],
    "c64-turrican": ["Turrican"],
    "c64-elite": ["Elite"],
    "c64-bubble-bobble": ["Bubble Bobble"],
    "c64-commando": ["Commando"],
    "c64-uridium": ["Uridium"],
    "c64-arkanoid": ["Arkanoid"],
    "c64-boulder-dash": ["Boulder Dash"],
    "c64-bruce-lee": ["Bruce Lee"],
    "c64-wizball": ["Wizball"],
    "c64-international-karate": ["International Karate", "IK+"],
    "c64-paradroid": ["Paradroid"],
    "c64-pitstop-2": ["Pitstop II"],
    "c64-international-soccer": ["International Soccer"],
    "c64-jupiter-lander": ["Jupiter Lander"],
    "c64-radar-rat-race": ["Radar Rat Race"],
    "msx-knightmare": ["Knightmare", "Majou Densetsu"],
    "msx-nemesis": ["Nemesis", "Gradius"],
    "msx-goonies": ["Goonies, The"],
    "msx-kings-valley": ["King's Valley"],
    "msx-kings-valley-2": ["King's Valley II"],
    "msx-treasure-of-usas": ["Usas", "Treasure of Usas"],
    "msx2-metal-gear": ["Metal Gear"],
    "msx2-metal-gear-2": ["Metal Gear 2 - Solid Snake"],
    "msx2-vampire-killer": ["Vampire Killer"],
    "msx-hyper-olympic": ["Hyper Olympic 1", "Track & Field"],
    "msx-penguin-adventure": ["Penguin Adventure", "Yume Tairiku Adventure"],
    "cpc-abadia": ["Abadia del Crimen, La"],
    "cpc-barbarian": ["Barbarian - The Ultimate Warrior", "Barbarian"],
    "cpc-sorcery": ["Sorcery+", "Sorcery"],
    "cpc-gryzor": ["Gryzor"],
    "cpc-oh-mummy": ["Oh Mummy", "Oh Mummy!"],
    "cpc-bomb-jack": ["Bomb Jack"],
    "cpc-chase-hq": ["Chase H.Q."],
    "zx-chase-hq": ["Chase H.Q."],
    "zx-manic-miner": ["Manic Miner"],
    "zx-jet-set-willy": ["Jet Set Willy"],
    "zx-knight-lore": ["Knight Lore"],
    "zx-head-over-heels": ["Head Over Heels"],
    "zx-r-type": ["R-Type"],
    "zx-dizzy": ["Dizzy"],
    "a8-mule": ["M.U.L.E."],
    "atari800-mule": ["M.U.L.E."],
    "a8-star-raiders": ["Star Raiders"],
    "a8-rescue-fractalus": ["Rescue on Fractalus!"],
    "a8-ballblazer": ["Ballblazer"],
    "a8-montezuma": ["Montezuma's Revenge"],
    "a8-alley-cat": ["Alley Cat"],
    "a8-dropzone": ["Dropzone"],
    "vic20-avenger": ["Avenger"],
    "vic20-sargon-chess": ["Sargon II Chess", "Sargon II"],
    "plus4-mercenary": ["Mercenary - Escape from Targ", "Mercenary"],
    "plus4-saboteur": ["Saboteur!", "Saboteur"],
}


import subprocess


def parse_software_js() -> list[dict]:
    out = subprocess.check_output(
        ["node", "--input-type=module", "-e", "import { software } from './src/software.js'; console.log(JSON.stringify(software));"],
        cwd=ROOT,
        text=True,
    )
    return json.loads(out)


def norm(text: str) -> str:
    # Strip parenthetical region/platform tags & punctuation
    t = re.sub(r"\([^)]*\)", " ", text)
    t = re.sub(r"\[[^\]]*\]", " ", t)
    t = t.lower().replace("&", " and ")
    # Move trailing ", the" to front
    t = re.sub(r",\s*the\b", "", t)
    t = re.sub(r"^the\s+", "", t)
    t = re.sub(r"[^a-z0-9]+", " ", t).strip()
    return t


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def list_repo_boxarts(repo: str, branch: str) -> list[str]:
    url = f"https://api.github.com/repos/libretro-thumbnails/{repo}/git/trees/{branch}?recursive=1"
    data = fetch_json(url)
    return [
        item["path"]
        for item in data.get("tree", [])
        if item.get("type") == "blob"
        and item.get("path", "").startswith("Named_Boxarts/")
        and item.get("path", "").lower().endswith(".png")
    ]


def build_index(paths: list[str]) -> dict[str, list[str]]:
    by_norm: dict[str, list[str]] = {}
    for p in paths:
        stem = Path(p).stem
        key = norm(stem)
        if not key:
            continue
        by_norm.setdefault(key, []).append(p)
    return by_norm


def pick_best_path(candidates: list[str]) -> str:
    # Prefer Europe/USA/World clean releases over hacks/protos
    def score(p: str) -> tuple[int, int]:
        low = p.lower()
        s = 0
        if "(europe)" in low or "(usa)" in low or "(world)" in low or "(usa, europe)" in low:
            s += 10
        if "(japan)" in low:
            s += 6
        if "proto" in low or "beta" in low or "demo" in low:
            s -= 8
        return (s, -len(p))

    return max(candidates, key=score)


def find_match(entry: dict, repo_indexes: dict[tuple[str, str], dict[str, list[str]]]) -> tuple[str, str, str] | None:
    # Skip non-game OS/utility/demo entries unless an explicit alias matches
    queries = list(TITLE_ALIASES.get(entry["id"], []))
    clean_name = re.sub(r"\s*\([^)]*\)\s*", " ", entry["name"]).strip()
    queries.append(clean_name)
    if ":" in clean_name:
        queries.append(clean_name.split(":", 1)[0].strip())
    norm_queries = [norm(q) for q in queries if norm(q)]

    seen_repos: set[tuple[str, str]] = set()
    ordered_repos: list[tuple[str, str]] = []
    for ex in entry["exhibits"]:
        for rb in EXHIBIT_REPOS.get(ex, []):
            if rb not in seen_repos:
                seen_repos.add(rb)
                ordered_repos.append(rb)

    # Pass 1: exact normalized title match
    for rb in ordered_repos:
        idx = repo_indexes.get(rb, {})
        for nq in norm_queries:
            if nq in idx:
                return (rb[0], rb[1], pick_best_path(idx[nq]))

    # Pass 2: high-precision prefix match for titles >= 6 chars (e.g. "maniac mansion" -> "maniac mansion enhanced")
    for rb in ordered_repos:
        idx = repo_indexes.get(rb, {})
        for nq in norm_queries:
            if len(nq) < 6:
                continue
            matches = [p for k, ps in idx.items() if k.startswith(nq + " ") for p in ps]
            if matches:
                return (rb[0], rb[1], pick_best_path(matches))

    return None


def download_webp(repo: str, branch: str, rel_path: str, dest: Path, depth: int = 0) -> bool:
    encoded = urllib.parse.quote(rel_path, safe="/")
    url = f"https://raw.githubusercontent.com/libretro-thumbnails/{repo}/{branch}/{encoded}"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = resp.read()
        # Follow git symlinks stored as short plain-text relative paths in libretro-thumbnails
        if depth < 2 and len(raw) < 300 and raw[:4] != b"\x89PNG":
            target = raw.decode("utf-8", errors="ignore").strip()
            if target.lower().endswith(".png") and "\n" not in target:
                resolved = str((Path(rel_path).parent / target).as_posix())
                return download_webp(repo, branch, resolved, dest, depth + 1)
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        im.thumbnail((320, 440), Image.Resampling.LANCZOS)
        dest.parent.mkdir(parents=True, exist_ok=True)
        im.save(dest, "WEBP", quality=84)
        return True
    except Exception as exc:
        print(f"  [WARN] failed {url}: {exc}", file=sys.stderr)
        return False


def main() -> int:
    ap = argparse.ArgumentParser(description="Fetch archival 8-bit box art into runtime/boxart/")
    ap.add_argument("--dry-run", action="store_true", help="Only print matches without downloading")
    ap.add_argument("--force", action="store_true", help="Re-download existing boxart files")
    ap.add_argument("--workers", type=int, default=8, help="Parallel download threads")
    args = ap.parse_args()

    out_dir = DATA_ROOT / "runtime" / "boxart"
    entries = parse_software_js()
    print(f"Parsed {len(entries)} curated software entries from src/software.js")

    unique_repos = sorted({rb for rbs in EXHIBIT_REPOS.values() for rb in rbs})
    repo_indexes: dict[tuple[str, str], dict[str, list[str]]] = {}
    for repo, branch in unique_repos:
        try:
            paths = list_repo_boxarts(repo, branch)
            repo_indexes[(repo, branch)] = build_index(paths)
            print(f"  Indexed {repo}: {len(paths)} box arts")
        except Exception as exc:
            print(f"  [WARN] could not index {repo}: {exc}", file=sys.stderr)

    jobs: list[tuple[str, str, str, str, Path]] = []
    already = 0
    for entry in entries:
        dest = out_dir / f"{entry['id']}.webp"
        if dest.exists() and not args.force:
            already += 1
            continue
        match = find_match(entry, repo_indexes)
        if match:
            repo, branch, rel_path = match
            jobs.append((entry["id"], repo, branch, rel_path, dest))

    print(f"Matched {len(jobs)} new box arts ({already} already staged).")
    if args.dry_run:
        for sid, repo, _, rel_path, _ in jobs[:40]:
            print(f"  {sid} <- {repo}/{rel_path}")
        return 0

    ok_count = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = {
            ex.submit(download_webp, repo, branch, rel_path, dest): (sid, rel_path)
            for sid, repo, branch, rel_path, dest in jobs
        }
        for fut in concurrent.futures.as_completed(futs):
            sid, rel_path = futs[fut]
            if fut.result():
                ok_count += 1

    all_ids = sorted(p.stem for p in out_dir.glob("*.webp")) if out_dir.exists() else []
    version = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d-%H%M")
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "index.json").write_text(
        json.dumps({"version": version, "ids": all_ids}, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Downloaded {ok_count}/{len(jobs)} new covers. Total staged box arts: {len(all_ids)} (version {version}).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

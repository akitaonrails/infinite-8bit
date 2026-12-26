#!/usr/bin/env python3
"""Unit tests for XDG path resolution, 8-bit media image builders, ROM indexing, and verification."""

from __future__ import annotations

import gzip
import json
import os
import tempfile
import unittest
import zipfile
from pathlib import Path

import media
import paths


class TestInfinite8BitMedia(unittest.TestCase):
    def test_c64_basic_prg_and_d64_generation(self) -> None:
        prg = media.build_c64_basic_prg([(10, b'\x99 "HELLO"')], load_addr=0x0801)
        self.assertEqual(prg[:2], b"\x01\x08")
        d64 = media.build_d64("TESTDISK", [("HELLO", prg)])
        self.assertEqual(len(d64), 174848)
        bam = 357 * 256
        self.assertEqual(d64[bam : bam + 3], bytes([18, 1, 0x41]))
        # First directory entry on track 18 sector 1 is closed PRG (0x82)
        self.assertEqual(d64[bam + 256 + 2], 0x82)

    def test_zx_tap_generation(self) -> None:
        tap = media.build_zx_tap_basic("DEMO", b"\x00\x0a\x02\x00\xf5\x0d")
        self.assertGreater(len(tap), 24)
        # First block length = 19 bytes (0x13 0x00)
        self.assertEqual(tap[:2], b"\x13\x00")

    def test_open_demo_stage_and_verify(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            media_dir = root / "media"
            entries = media.generate_open_demo_media(media_dir)
            self.assertGreaterEqual(len(entries), 3)
            media.atomic_write(
                media_dir / "index.json",
                json.dumps({"schemaVersion": 1, "library": entries, "roms": {}}, indent=2).encode("utf-8"),
            )
            checked, errors = media.verify_index(media_dir)
            self.assertEqual(errors, [])
            self.assertEqual(checked, len(entries))

    def test_manifest_local_zip_import_and_rom_index(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sources = root / "sources"
            sources.mkdir()
            zip_path = sources / "game.zip"
            with zipfile.ZipFile(zip_path, "w") as zf:
                zf.writestr("inner/game.prg", b"\x01\x08\x00\x00")
            manifest = root / "manifest.json"
            manifest.write_text(
                json.dumps(
                    {
                        "items": [
                            {
                                "software": "c64/test-game",
                                "exhibit": "c64",
                                "local": "game.zip",
                                "member": "inner/game.prg",
                                "filename": "test-game.prg",
                            }
                        ]
                    }
                ),
                encoding="utf-8",
            )
            media_dir = root / "media"
            imported = media.import_manifest(manifest, media_dir, root / "cache", sources, allow_network=False)
            self.assertEqual(len(imported), 1)
            self.assertEqual(imported[0]["filename"], "test-game.prg")

            # ROM indexing
            roms_dir = root / "roms" / "c64"
            roms_dir.mkdir(parents=True)
            (roms_dir / "kernal.rom").write_bytes(b"\xea" * 32)
            runtime_dir = root / "runtime"
            counts = media.index_roms(root / "roms", runtime_dir)
            self.assertEqual(counts, {"c64": 1})
            idx = json.loads((runtime_dir / "roms" / "c64" / "index.json").read_text(encoding="utf-8"))
            self.assertEqual(idx["files"][0]["path"], "kernal.rom")

    def test_msx_fat12_dsk_and_gz_extraction(self) -> None:
        dsk = media.build_msx_fat12_dsk([("AUTOEXEC.BAS", b"10 PRINT \"HI\"\r\n"), ("TEST.BIN", b"\xfe" * 2048)])
        self.assertEqual(len(dsk), 737280)
        self.assertEqual(dsk[3:11], b"MSXDOS  ")
        self.assertEqual(dsk[510:512], b"\x55\xaa")
        root_dir = dsk[7 * 512 : 7 * 512 + 64]
        self.assertEqual(root_dir[0:11], b"AUTOEXECBAS")
        self.assertEqual(root_dir[32:43], b"TEST    BIN")

        with tempfile.TemporaryDirectory() as tmp:
            gz_path = Path(tmp) / "disk.d64.gz"
            gz_path.write_bytes(gzip.compress(b"HELLO-CBM"))
            raw, fname = media.extract_bytes(gz_path)
            self.assertEqual(raw, b"HELLO-CBM")
            self.assertEqual(fname, "disk.d64")

    def test_xdg_path_resolution_respects_env(self) -> None:
        old = os.environ.get("INFINITE_8BIT_DATA")
        try:
            os.environ["INFINITE_8BIT_DATA"] = "/tmp/custom-8bit-data"
            resolved = paths.resolve_paths()
            self.assertEqual(resolved["data"], Path("/tmp/custom-8bit-data"))
            self.assertEqual(resolved["media"], Path("/tmp/custom-8bit-data/media"))
        finally:
            if old is None:
                os.environ.pop("INFINITE_8BIT_DATA", None)
            else:
                os.environ["INFINITE_8BIT_DATA"] = old


if __name__ == "__main__":
    unittest.main()

# Media, ROMs, and Emulator Cores Provisioning

This repository contains zero copyrighted machine ROMs or commercial software dumps. All runtime WASM cores, BIOS ROMs, and software images are provisioned locally into `~/.local/share/infinite-8bit/`.

## 1. Build Standalone WASM Cores & Stage Web Engines

`emulators/build-cores.sh` compiles C/C++ Libretro cores directly with our ~350-line standalone Emscripten host (`emulators/libretro-host/host.c`, zero RetroArch bloat) inside a pinned Docker Emscripten 3.1.51 image:

```sh
emulators/build-cores.sh all
node scripts/test-wasm-cores.mjs
```

Built outputs land in `~/.local/share/infinite-8bit/runtime/cores/`:
- `vice_xpet.{js,wasm}` — Commodore PET 2001 / 4032 / 8032
- `vice_xvic.{js,wasm}` — Commodore VIC-20
- `vice_x64sc.{js,wasm}` — Commodore 64 (cycle-accurate VIC-II, SID, 1541)
- `vice_xplus4.{js,wasm}` — Commodore Plus/4
- `vice_x128.{js,wasm}` — Commodore 128 (40/80-column + Z80 CP/M 3.0)
- `fuse.{js,wasm}` — Sinclair ZX Spectrum 48K, 128K, and +3 (3" floppy)
- `81.{js,wasm}` — Sinclair ZX81
- `cap32.{js,wasm}` — Amstrad CPC 464 & CPC 6128
- `atari800.{js,wasm}` — Atari 800XL / 130XE
- `jsbeeb/` — BBC Micro Model B & BBC Master 128
- `webmsx/` — WebMSX (MSX1 & MSX2+ with FM-PAC, SCC-I, optional Moonsound)
- `apple2/` — Apple2TS (Enhanced Apple IIe + Mockingboard + Dual Disk II)
- `xroar/` — Dragon 32 / Dragon 64 + DragonDOS
- `oricutron/` — Oric Atmos + Microdisc 3" FDD
- `trs80/` — TRS-80 Model III + Quad 5.25" FDD

## 2. Provision Open Demo & Archival Software Library

1. Place optional machine BIOS ROMs under `~/.local/share/infinite-8bit/roms/<exhibit-id>/` (for example `atari800/ATARIXL.ROM`, `atari800/ATARIBAS.ROM`).
2. `deploy/archival-media.json` pins verified archival downloads for all **293 curated titles** (**302** staged files, including automatic `.zip`/`.gz` extraction and 720 KB MSX FAT12 `.dsk` packing via `pack_fat12`). Place any additional private archives under `~/.local/share/infinite-8bit/sources/`.
3. Stage content-addressed objects, generate `/media/index.json`, index ROMs, and verify all SHA-256 digests:

```sh
python3 scripts/media.py --manifest deploy/archival-media.json
python3 scripts/media.py --verify
```

## 3. Fetch Archival Box Art

Download matching `320×440` WebP cover art from `libretro-thumbnails` (automatically resolving git symlinks) into `~/.local/share/infinite-8bit/runtime/boxart/` and generate a versioned cache-busting `runtime/boxart/index.json`:

```sh
python3 scripts/fetch-boxart.py
```

Titles without archival cover art automatically fall back to the cohesive physical media studio illustrations in `public/assets/media/` stamped with the software title.

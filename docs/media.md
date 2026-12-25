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
- `atari800.{js,wasm}` — Atari 800XL
- `webmsx/` — WebMSX (MSX1 & MSX2 with open C-BIOS out of the box)

## 2. Provision Open Demo & Archival Software Library

1. Place optional machine BIOS ROMs under `~/.local/share/infinite-8bit/roms/<exhibit-id>/` (for example `atari800/ATARIXL.ROM`, `atari800/ATARIBAS.ROM`).
2. Place any private software archives under `~/.local/share/infinite-8bit/sources/` or add pinned HTTPS URLs with `sha256` digests to a local manifest modeled on `deploy/archival-media.json`.
3. Stage content-addressed objects, generate `/media/index.json`, index ROMs, and verify all SHA-256 digests:

```sh
python3 scripts/media.py --manifest deploy/archival-media.json
python3 scripts/media.py --verify
```

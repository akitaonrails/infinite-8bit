# Infinite 8-Bit

Boot classic 8-bit microcomputers (1977–1992) in your browser via WebAssembly and WebGL. Inspired by [Infinite Mac](https://infinitemac.org/) and Infinite PC.

## Featured Microcomputers (19 Exhibits)

- **Commodore**: PET 2001/4032, VIC-20, Commodore 64, Plus/4, Commodore 128
- **British & European Classics**: Sinclair ZX81, BBC Micro Model B, ZX Spectrum 48K, Dragon 32, Oric Atmos, Amstrad CPC 464, Amstrad CPC 6128, BBC Master 128, ZX Spectrum 128K / +3
- **Global 8-Bit Icons**: Tandy TRS-80 Model III, Apple IIe, Atari 800XL, MSX1, MSX2

## Key Features

- **3D WebGL Timeline & WebGL2 CRT Shader**: Procedural Three.js models for every microcomputer silhouette, Desk & Shelf views, and a WebGL2 CRT post-processor (curvature, scanlines, shadow mask, Green P31 / Amber / B&W / Color phosphor).
- **Gamepad-to-Joystick Engine**: HTML5 Gamepad API mapped to DB9 digital (with 1-click Port 1/2 swap), Spectrum Kempston/Sinclair/Cursor/QAOP, Amstrad/MSX 2-button, and BBC/Apple/Dragon analog, plus autofire and per-game defaults.
- **Symbolic & Positional Keyboards + Interactive Visual Maps**: Authentic clickable keyboard maps for exotic layouts (PETSCII PET, C64/C128, Spectrum multi-legend rubber keys, ZX81 keywords, BBC red function keys, Amstrad CPC, Atari 800XL console keys, Oric, Dragon, Apple IIe, MSX, TRS-80).
- **Clipboard BASIC Paste**: Paste BASIC programs or text directly from your host clipboard (`Ctrl+Shift+V` or **Paste BASIC**) with per-machine character translation and configurable speed.
- **My Floppies & My Cassettes**: Create, mount, write to, save back (IndexedDB), rename, and download genuine formatted `.d64`, `.d71`, `.ssd`, `.dsd`, `.dsk` (CPC/+3, MSX FAT12, Apple DOS 3.3), `.atr`, `.vdk`, `.jv1`, `.tap`, `.tzx`, `.cdt`, `.cas`, and `.uef` images.

## Linux XDG Configuration & Local Setup

Infinite 8-Bit keeps all local data, ROMs, and configuration outside Git using standard Linux XDG directories:

- Config: `~/.config/infinite-8bit/config.env`
- Data (media, compiled WASM cores, ROMs, releases): `~/.local/share/infinite-8bit/`
- Cache: `~/.cache/infinite-8bit/`
- State: `~/.local/state/infinite-8bit/`

Initialize your local environment (optionally symlinking data to a local NAS path):

```sh
scripts/init-local.sh --data-target /path/to/storage/infinite-8bit
npm ci
```

## Build Emulator Cores & Provision Media

```sh
# 1. Build standalone Libretro-WASM cores & stage native web engines into ~/.local/share/infinite-8bit/runtime/cores
emulators/build-cores.sh all

# 2. Stage open demo media, ROM indexes, and optional archival manifests
python3 scripts/media.py --manifest deploy/archival-media.json
python3 scripts/media.py --verify

# 3. Run local dev server (automatically serves ~/.local/share/infinite-8bit/{media,runtime})
npm run dev
```

## Testing & Deployment

```sh
# Unit tests (JS + Python)
npm test

# Self-hosted Docker (serves ~/.local/share/infinite-8bit/{media,runtime} with COOP/COEP/CORP)
docker compose up -d --build --wait

# Netlify build (open demo by default, or set INFINITE_8BIT_ASSET_BASE_URL for S3/CloudFront release)
python3 scripts/build-netlify.py

# Upload reviewed release to S3
python3 scripts/media.py --stage-release ~/.local/share/infinite-8bit/releases/2026-12-25
scripts/upload-s3.sh release ~/.local/share/infinite-8bit/releases/2026-12-25 2026-12-25
```

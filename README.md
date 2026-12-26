# Infinite 8-Bit

**Boot 19 classic 8-bit microcomputers (1977–1992) directly in your browser** via WebAssembly and WebGL2 — complete with procedural 3D hardware models, recessed 3D monitor bezels framing a curved CRT phosphor shader, exploded motherboard cutaways, interactive box-art shelf carousels (**293 curated titles**), toggleable hardware expansion cards, tactile floppy/cassette/cartridge audio, 3D-flipping remappable vintage keyboards, clipboard BASIC paste/copy, and persistent personal floppies & cassettes.

Inspired by [Infinite Mac](https://infinitemac.org/) and Infinite PC.

![Infinite 8-Bit 3D Interactive Timeline](docs/screenshots/01-timeline.webp)

---

## Live Workbench & Feature Tour

### Recessed 3D Monitor Bezel & Curved WebGL2 CRT
Every emulator screen sits physically recessed behind its machine's procedural 3D monitor bezel with a customizable WebGL2 CRT shader (curvature, scanlines, shadow mask, Color / Green P31 / Amber P3 / B&W phosphor) and mechanical insert/eject plus native floppy/cassette I/O audio.

![Commodore 64 live CRT workbench](docs/screenshots/02-crt-c64.webp)

### Toggleable Hardware Expansion Cards (Safe Defaults)
Each machine boots in a compatibility-safe era-authentic profile so classic games and cartridges run reliably out of the box (for example, NTSC VIC-20 to properly center cartridges, Green P31 Apple IIe, and PET 3032B Business Keyboard). Open the **Expansion Cards** drawer anytime to install or remove optional upgrades — **Commodore 1750 REU (512 KB)**, **MOS 6581/8580 SID**, **VIC-20 RAM Packs**, **BBC 65C02 Tube Co-Processor & Music 5000**, **Atari 130XE & Stereo POKEY**, **Amstrad 576 KB / DDI-1**, **MSX2+ 4 MB / FM-PAC / Moonsound OPL4**, or **Spectrum +3 TurboSound** — persisted per machine in browser storage.

![Commodore 64 Expansion Cards drawer with studio-illustrated hardware cards](docs/screenshots/07-expansion-cards.webp)

### Inside the Hardware — Exploded Motherboards & Documentaries
Open **Machine Details** on any exhibit to inspect a full-resolution photorealistic exploded cutaway of its chassis, motherboard, and signature 8-bit chips, alongside technical specs and curated **The 8-Bit Guy** documentaries.

![Machine Details with exploded Commodore 64 motherboard and documentaries](docs/screenshots/03-machine-details.webp)

### Box-Art Shelf Carousels — Software Library & Instant ROM Cartridges
Browse **293 curated titles** (games, productivity suites, assemblers, operating systems, trackers, and demos) across all 19 systems in tactile horizontal **box-art shelf carousels** with mouse-wheel, touch-swipe, and keyboard (`←`/`→`/`Home`/`End`/`Enter`) navigation. Click any card to mount & boot immediately (closing the drawer), or click a mounted emerald card again to eject. Cartridge-capable systems (**VIC-20**, **C64**, **Plus/4**, **Dragon 32/64**, **Atari 800XL**, **MSX1**, **MSX2**) prioritize a dedicated **Cartridges** drawer with browser-persisted personal ROM uploads ahead of floppies and cassettes. Titles without archival box art automatically render cohesive studio floppy, cassette, or cartridge artwork stamped with their title.

![Commodore 64 Box-Art Shelf Carousel Software Library](docs/screenshots/04-cartridges.webp)

### Create & Save Your Own Floppies and Cassettes
Format genuine blank `.d64`, `.d71`, `.ssd`, `.dsd`, `.dsk` (CPC/+3, MSX FAT12, Apple DOS 3.3), `.atr`, `.vdk`, `.jv1`, `.tap`, `.tzx`, `.cdt`, `.cas`, and `.uef` media directly in the browser, mount them, save your own BASIC or assembly programs inside the emulated computer, persist changes in IndexedDB, and download real images for hardware or desktop emulators.

![My Floppies personal blank disk creator](docs/screenshots/05-personal-floppies.webp)

### 3D-Flipping Keyboard Maps, Custom Remapping, Clipboard Paste/Copy & Gamepads
Toggle clickable visual keyboards tailored to each machine (PETSCII PET, C64/C128, Plus/4, Spectrum multi-legend rubber keys, ZX81 keywords, BBC red function keys, Amstrad CPC, Atari 800XL, Oric, Dragon, Apple IIe, MSX, TRS-80) with stackable sticky modifiers (`Shift`/`Ctrl`/`Symbol`/`Lock`). Click **Customize** to **3D-flip** the keyboard and remap any vintage key to your preferred host PC key (persisted per machine in `localStorage`, with a 5-second auto-cancel timeout). Paste BASIC programs directly from your host clipboard (`Ctrl+Shift+V`) with automatic UTF-8 → vintage ASCII translation, detokenize & copy Commodore BASIC programs back to your clipboard, or plug in a USB/Bluetooth gamepad mapped to authentic DB9/Kempston/Sinclair/analog joysticks.

![Commodore PET 4032 on Green P31 phosphor CRT with interactive PETSCII keyboard map](docs/screenshots/06-visual-keyboard.webp)

![3D-flipped Virtual Keyboard back-face host PC key mapping editor](docs/screenshots/08-keyboard-remap.webp)

---

## Featured Microcomputers (19 Exhibits)

- **Commodore**: PET 2001/4032 · VIC-20 · Commodore 64 · Plus/4 · Commodore 128
- **British & European Classics**: Sinclair ZX81 · BBC Micro Model B · ZX Spectrum 48K · Dragon 32/64 · Oric Atmos · Amstrad CPC 464 · Amstrad CPC 6128 · BBC Master 128 · ZX Spectrum +3 (128K)
- **Global 8-Bit Icons**: Tandy TRS-80 Model III · Apple IIe (Enhanced) · Atari 800XL · MSX1 · MSX2

See the full 19-machine hardware, emulator core, storage, and audio matrix in **[docs/hardware-and-features.md](docs/hardware-and-features.md)**.

---

## Documentation & Install Guides

| Guide | What It Covers |
| :--- | :--- |
| **[Self-Hosted Installation Guide](docs/self-hosting.md)** | Complete local & Docker setup: Linux XDG paths, NAS symlinks, building all 19 WASM/web cores, staging media, Docker Compose, SSH homelab deploys, and HTTPS via reverse proxy or Cloudflare Tunnel. |
| **[Netlify, S3 & CloudFront Guide](docs/netlify-s3.md)** | Hosting on Netlify with a private S3 bucket (`Block Public Access` ON), CloudFront OAC, `COEP`/`CORP` & `Origin`-keyed CORS caching, GA4/GTM analytics, and custom domain `www` redirects. |
| **[Media, ROMs & Core Provisioning](docs/media.md)** | Compiling Libretro-WASM cores with the standalone Emscripten host (`emulators/libretro-host/host.c`), ROM indexing, and SHA-256 manifest verification. |
| **[Supported Microcomputers & Features](docs/hardware-and-features.md)** | Full hardware configuration, emulator backend, storage format, and drive/cassette I/O audio matrix for all 19 machines. |
| **[Contributing Guide](CONTRIBUTING.md)** | Coding, legal, privacy, hardware-addition, and testing standards for contributors. |

---

## Quick Start (Self-Hosted)

All runtime WASM cores, BIOS ROMs, software images, and machine-specific config stay outside Git in standard Linux XDG directories (`~/.config/infinite-8bit`, `~/.local/share/infinite-8bit`).

```sh
# 1. Install dependencies & initialize XDG storage (optional --data-target for NAS/external drive)
npm ci
scripts/init-local.sh
# scripts/init-local.sh --data-target /path/to/storage/infinite-8bit

# 2. Build all standalone WASM cores & stage native web emulator engines
emulators/build-cores.sh all

# 3. Stage open demo disks/tapes, curated software (302 verified files), and archival box art
python3 scripts/media.py --manifest deploy/archival-media.json
python3 scripts/media.py --verify
python3 scripts/fetch-boxart.py

# 4. Run tests (JS + 9/9 WASM core smoke tests + Python)
npm test

# 5. Start locally (dev server or rootless Docker Compose)
npm run dev
# or: docker compose up -d --build --wait
```

For full Docker, homelab SSH, Cloudflare Tunnel, and Netlify + S3/CloudFront deployment walkthroughs, see **[docs/self-hosting.md](docs/self-hosting.md)** and **[docs/netlify-s3.md](docs/netlify-s3.md)**.

---

## License

This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)** — see [LICENSE](LICENSE) for details. Third-party emulator cores built or staged locally retain their respective upstream open-source licenses.

# Infinite 8-Bit

**Boot 20 classic 8-bit microcomputers (1977–1992) directly in your browser** via WebAssembly and WebGL2 — complete with procedural 3D hardware models, recessed 3D monitor bezels framing a curved CRT phosphor shader with embedded FDD/TAPE activity LEDs, exploded motherboard cutaways, interactive box-art shelf carousels (**497 curated titles**), toggleable hardware expansion cards, tactile floppy/cassette/cartridge audio, 3D-flipping remappable vintage keyboards, clipboard BASIC paste/copy, persistent personal floppies & cassettes, and full **English + Brazilian Portuguese (`PT-BR`)** localization featuring 1980s Brazilian *Reserva de Mercado* hardware clones.

Inspired by [Infinite Mac](https://infinitemac.org/) and Infinite PC.

![Infinite 8-Bit 3D Interactive Timeline](docs/screenshots/01-timeline.webp)

---

## Main Features

- **20 Authentic 8-Bit Microcomputers (1977–1992)**: Interactive 3D desk timeline spanning 4 chronological eras with live booted-screen previews, smooth 3D camera zoom-in & zoom-out transitions, and customizable desk & shell themes.
- **Recessed 3D Monitor Bezels, WebGL2 CRT Shader & Embedded Drive LEDs**: Physically recessed CRT display with customizable curvature, scanlines, shadow mask, and phosphor modes (Color, Green P31, Amber P3, B&W), live **FDD / TAPE** activity LEDs embedded in the monitor bezel, and synthesized mechanical floppy/cassette/cartridge audio.
- **Unified Software Library Carousel (497 Curated Titles)**: Browse games, productivity apps, assemblers, CP/M & DOS systems, trackers, and demos in a horizontal box-art shelf with media-type filters (`All` / `Cartridges` / `Floppies` / `Cassettes`), `←`/`→`/`PageUp`/`PageDown`/`Home`/`End` navigation, clean slot load/eject across all 7 emulator drivers, live **multi-disk hot-swapping** on the monitor bar, and studio-illustrated physical media fallbacks.
- **Per-Game Controls Cheatsheets & Plug-and-Play Gamepads**: Automatic quick-reference popup when loading games (recallable anytime from the monitor bar) showing keyboard and gamepad bindings, paired with USB/Bluetooth gamepad support for DB9, Kempston, Sinclair, and analog joysticks.
- **3D-Flipping Virtual Keyboards & Custom Key Remapping**: Machine-accurate visual keyboards with stackable sticky modifiers (`Shift`/`Ctrl`/`Symbol`/`Lock`) and smart host-keyboard defaults; click **Customize** to 3D-flip the keyboard and remap any vintage key to your host PC key (persisted per machine in `localStorage` with a 5-second auto-cancel timeout).
- **Multi-OS BASIC Clipboard Copy & Paste (`Super+C/V`, `Ctrl+Shift+C/V`)**: Paste UTF-8 text or BASIC programs with automatic vintage charset conversion (smart quotes, accents, dashes, math symbols), and copy BASIC programs straight back out of live emulator RAM via native detokenizers across Commodore, Amstrad CPC, ZX Spectrum, ZX81, Atari, TRS-80/CP-500, Apple IIe, MSX, BBC Micro, Dragon/CoCo, and Oric.
- **Unified "My Media" Creator (Floppies & Cassettes) & Quick Commands**: Format genuine blank `.d64`, `.d71`, `.ssd`, `.dsd`, `.dsk`, `.atr`, `.vdk`, `.jv1`, `.tap`, `.tzx`, `.cdt`, `.cas`, and `.uef` media in-browser, save your own programs in IndexedDB, export real images, and fire one-click OS-specific `LOAD`/`RUN`/`CLOAD`/`CAT` quick commands.
- **Toggleable Hardware Expansion Cards**: Era-authentic compatibility-safe defaults out of the box, plus an interactive drawer with studio-illustrated optional cards (1750 REU, SID 6581/8580, VIC-20 RAM packs, BBC Tube & Music 5000, Atari 130XE/Stereo POKEY, Amstrad 576 KB/DDI-1, MSX FM-PAC/Moonsound OPL4, Spectrum +3 TurboSound).
- **Exploded Hardware Cutaways, Save States & Documentaries**: Photorealistic exploded motherboard cutaways, technical specs, interactive Quick Start guides, curated documentaries, instant save/load states (Libretro cores), and PNG CRT screenshots.
- **English + Brazilian Portuguese (`PT-BR` — *Era dos Clones*)**: Full localization plus 8 authentic 1980s Brazilian clone 3D models, bedroom posters, exploded cutaways, and historical notes.
- **Self-Hostable, Privacy-Clean & Tested**: Rootless Docker Compose + Netlify/S3/CloudFront deployment guides, SEO & Nginx crawler protection, and an automated test suite (`npm test`) covering catalog integrity, disk/tape builders, load/eject routines, and live WASM BASIC Paste→Copy round-trips across all 9 compiled Libretro cores.

---

## Live Workbench & Feature Tour

### Recessed 3D Monitor Bezel, Curved WebGL2 CRT & Bezel Drive LEDs
Every emulator screen sits physically recessed behind its machine's procedural 3D monitor bezel with a customizable WebGL2 CRT shader (curvature, scanlines, shadow mask, Color / Green P31 / Amber P3 / B&W phosphor), embedded **FDD / TAPE** bezel activity LEDs, and mechanical insert/eject plus native floppy/cassette I/O audio.

![Commodore 64 live CRT workbench](docs/screenshots/02-crt-c64.webp)

### Toggleable Hardware Expansion Cards (Safe Defaults)
Each machine boots in a compatibility-safe era-authentic profile so classic games and cartridges run reliably out of the box (for example, NTSC VIC-20 to properly center cartridges, Green P31 Apple IIe, and PET 3032B Business Keyboard). Open the **Expansion Cards** drawer anytime to install or remove optional upgrades — **Commodore 1750 REU (512 KB)**, **MOS 6581/8580 SID**, **VIC-20 RAM Packs**, **BBC 65C02 Tube Co-Processor & Music 5000**, **Atari 130XE & Stereo POKEY**, **Amstrad 576 KB / DDI-1**, **MSX2+ 4 MB / FM-PAC / Moonsound OPL4**, or **Spectrum +3 TurboSound** — persisted per machine in browser storage.

![Commodore 64 Expansion Cards drawer with studio-illustrated hardware cards](docs/screenshots/07-expansion-cards.webp)

### Inside the Hardware — Exploded Motherboards & Documentaries
Open **Machine Details** on any exhibit to inspect a full-resolution photorealistic exploded cutaway of its chassis, motherboard, and signature 8-bit chips, alongside technical specs and curated **The 8-Bit Guy** documentaries.

![Machine Details with exploded Commodore 64 motherboard and documentaries](docs/screenshots/03-machine-details.webp)

### Box-Art Shelf Carousels — Unified Software Library & Media Filters
Browse **497 curated titles** (games, productivity suites, assemblers, CP/M & DOS operating systems, trackers, and demos) across all 20 systems in tactile horizontal **box-art shelf carousels** with media-format filters (`All` / `Cartridges` / `Floppies` / `Cassettes`), mouse-wheel, touch-swipe, and keyboard (`←`/`→`/`PageUp`/`PageDown`/`Home`/`End`/`Enter`) navigation. Click any card to mount & boot immediately (closing the drawer), or click a mounted emerald card again to eject. Multi-disk games automatically expose a live disk hot-swapper right on the monitor bar, and titles without archival box art render cohesive studio floppy, cassette, or cartridge artwork stamped with their title.

![Commodore 64 Box-Art Shelf Carousel Software Library](docs/screenshots/04-cartridges.webp)

### Unified "My Media" — Create & Save Your Own Floppies and Cassettes
Format genuine blank `.d64`, `.d71`, `.ssd`, `.dsd`, `.dsk` (CPC/+3, MSX FAT12, Apple DOS 3.3), `.atr`, `.vdk`, `.jv1`, `.tap`, `.tzx`, `.cdt`, `.cas`, and `.uef` media directly in the browser, mount them, use one-click OS **Quick Commands** (`LOAD`, `RUN`, `CLOAD`, `CAT`), save your own BASIC or assembly programs inside the emulated computer, persist changes in IndexedDB, and download real images for hardware or desktop emulators.

![My Floppies personal blank disk creator](docs/screenshots/05-personal-floppies.webp)

### 3D-Flipping Keyboard Maps, Custom Remapping, Multi-OS Clipboard Paste/Copy & Gamepads
Toggle clickable visual keyboards tailored to each machine (PETSCII PET, C64/C128, Plus/4, Spectrum multi-legend rubber keys, ZX81 keywords, BBC red function keys, Amstrad CPC, Atari 800XL, Oric, Dragon, Apple IIe, MSX, TRS-80) with stackable sticky modifiers (`Shift`/`Ctrl`/`Symbol`/`Lock`). Click **Customize** to **3D-flip** the keyboard and remap any vintage key to your preferred host PC key (persisted per machine in `localStorage`, with a 5-second auto-cancel timeout). Paste BASIC programs directly from your host clipboard (`Super+V` / `Ctrl+Shift+V`) with automatic UTF-8 → vintage charset translation, detokenize & copy BASIC programs straight out of live RAM back to your clipboard (`Super+C` / `Ctrl+Shift+C`) across all supported BASIC dialects, view per-game **Controls Cheatsheets**, or plug in a USB/Bluetooth gamepad mapped to authentic DB9/Kempston/Sinclair/analog joysticks.

![Commodore PET 4032 on Green P31 phosphor CRT with interactive PETSCII keyboard map](docs/screenshots/06-visual-keyboard.webp)

![3D-flipped Virtual Keyboard back-face host PC key mapping editor](docs/screenshots/08-keyboard-remap.webp)

---

## 🇧🇷 Brazilian 1980s Clone Edition (`PT-BR` — *Era dos Clones*)

Switch the top-right language toggle to **`PT-BR`** to experience 1980s Brazilian home computing under the *Lei de Informática / Reserva de Mercado*. Beyond full Portuguese localization, **8 exhibits transform their 3D desk models, bedroom wall posters, primary titles, exploded motherboard cutaways, and historical notes** into the iconic Brazilian clones that shaped an entire generation of programmers — while clearly documenting which original machines they cloned (and noting which international systems were never officially sold in Brazil):

| Brazilian Clone (`PT-BR`) | Original Machine (`EN`) | Brazilian Maker |
| :--- | :--- | :--- |
| **Prológica CP-500 / CP-500 M80** | Tandy TRS-80 Model III / Model 4 (CP/M Plus 3.0) | Prológica |
| **Microdigital TK82-C / TK85** | Sinclair ZX81 | Microdigital Eletrônica |
| **Microdigital TK90X** | Sinclair ZX Spectrum 48K | Microdigital Eletrônica |
| **Unitron AP II / Microdigital TK2000** | Apple IIe (Enhanced) | Unitron / Microdigital |
| **Prológica CP-400 Color** | Tandy TRS-80 Color Computer 2 | Prológica |
| **Gradiente Expert XP-800** | MSX (MSX1) | Gradiente Eletrônica |
| **Gradiente Expert DD Plus** | MSX2 | Gradiente Eletrônica |
| **Microdigital TK95** | Sinclair ZX Spectrum +3 (128K) | Microdigital Eletrônica |

![Infinite 8-Bit PT-BR 3D Timeline featuring Microdigital TK90X](docs/screenshots/09-ptbr-timeline.webp)

![Gradiente Expert XP-800 Machine Details in PT-BR with Era dos Clones history and exploded cutaway](docs/screenshots/10-ptbr-clone-details.webp)

---

## Featured Microcomputers (20 Exhibits)

- **Commodore**: PET 2001/4032 · VIC-20 · Commodore 64 · Plus/4 · Commodore 128
- **British & European Classics**: Sinclair ZX81 (*TK82-C/TK85*) · BBC Micro Model B · ZX Spectrum 48K (*TK90X*) · Dragon 32/64 · Oric Atmos · Amstrad CPC 464 · Amstrad CPC 6128 · BBC Master 128 · ZX Spectrum +3 128K (*TK95*)
- **Global 8-Bit Icons**: Tandy TRS-80 Model III/4 (*Prológica CP-500*) · Tandy TRS-80 Color Computer 2 (*Prológica CP-400 Color*) · Apple IIe Enhanced (*Unitron AP II / TK2000*) · Atari 800XL · MSX1 (*Gradiente Expert XP-800*) · MSX2 (*Gradiente Expert DD Plus*)

See the full 20-machine hardware, emulator core, storage, and audio matrix in **[docs/hardware-and-features.md](docs/hardware-and-features.md)**.

---

## Documentation & Install Guides

| Guide | What It Covers |
| :--- | :--- |
| **[Self-Hosted Installation Guide](docs/self-hosting.md)** | Complete local & Docker setup: Linux XDG paths, NAS symlinks, building all 20 WASM/web cores, staging media, Docker Compose, SSH homelab deploys, and HTTPS via reverse proxy or Cloudflare Tunnel. |
| **[Netlify, S3 & CloudFront Guide](docs/netlify-s3.md)** | Hosting on Netlify with a private S3 bucket (`Block Public Access` ON), CloudFront OAC, `COEP`/`CORP` & `Origin`-keyed CORS caching, GA4/GTM analytics, and custom domain `www` redirects. |
| **[Media, ROMs & Core Provisioning](docs/media.md)** | Compiling Libretro-WASM cores with the standalone Emscripten host (`emulators/libretro-host/host.c`), ROM indexing, and SHA-256 manifest verification. |
| **[Supported Microcomputers & Features](docs/hardware-and-features.md)** | Full hardware configuration, emulator backend, storage format, and drive/cassette I/O audio matrix for all 20 machines. |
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

# 3. Stage open demo disks/tapes, curated software (503 verified files), and archival box art
python3 scripts/media.py --manifest deploy/archival-media.json
python3 scripts/media.py --verify
python3 scripts/fetch-boxart.py

# 4. Run tests (JS + 9/9 WASM core smoke & BASIC round-trip tests + Python)
npm test

# 5. Start locally (dev server or rootless Docker Compose)
npm run dev
# or: docker compose up -d --build --wait
```

For full Docker, homelab SSH, Cloudflare Tunnel, and Netlify + S3/CloudFront deployment walkthroughs, see **[docs/self-hosting.md](docs/self-hosting.md)** and **[docs/netlify-s3.md](docs/netlify-s3.md)**.

---

## License

This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)** — see [LICENSE](LICENSE) for details. Third-party emulator cores built or staged locally retain their respective upstream open-source licenses.

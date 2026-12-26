# Supported 8-Bit Microcomputers & Features

**Infinite 8-Bit** preserves **19 historically significant 8-bit microcomputers (1977–1992)** configured with compatibility-safe era-authentic defaults, optional toggleable **Expansion Cards**, floppy/cassette/cartridge storage, and period mechanical audio.

## Machine & Emulator Matrix

| Year | Microcomputer | Region | Safe Default Profile | Optional Expansion Cards (Drawer) | Core Engine | Media Slots | Drive / Tape I/O Audio |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1977 | **Commodore PET 2001 / 4032** | North America | PET 3032B · 40-Col · 32 KB · Business KB · Green P31 CRT | PET 8032 (80-Col) · PET 4032 (BASIC 4 / Graphics KB) | `vice_xpet` (WASM) | Floppy (`.d64`, `.prg`), Cassette (`.tap`) | Native VICE drive & Datasette sound |
| 1980 | **Tandy TRS-80 Model III** | North America | Z80 · 48 KB · Level II BASIC · Quad 5.25" FDD | — | `trs80-emulator` | Floppy (`.dsk`, `.jv1`, `.dmk`, `.cmd`), Cassette (`.cas`) | Native `WebSoundPlayer` floppy spin/seek |
| 1981 | **Commodore VIC-20** | Global | 6502 · NTSC (centers carts) · +35 KB RAM · VIC-I · 1541 | RAM (`3.5K`/`+3K`/`+8K`/`+16K`/`+35K`) · PAL 50 Hz | `vice_xvic` (WASM) | Cartridge (`.crt`, `.prg`), Floppy (`.d64`), Cassette (`.tap`) | Native VICE drive & Datasette sound |
| 1981 | **Sinclair ZX81** | UK / Europe | Z80A · 16 KB RAM Pack · Standard ULA | 32 KB / 64 KB RAM · ZonX AY Sound | `81` (WASM) | Cassette (`.p`, `.tzx`, `.81`) | Procedural cassette insert/eject Foley |
| 1981 | **BBC Micro Model B** | UK / Europe | 6502 · 32 KB · DFS 1.2 Floppy | 65C02 Tube Co-Processor · Music 5000 · TMS5220 Speech | `jsbeeb` | Floppy (`.ssd`, `.dsd`), Cassette (`.uef`) | Native sampled `disc525` & tape relay |
| 1982 | **Commodore 64** | Global | 6510 · 64 KB PAL · ReSID 6581 · 1541 | 512 KB 1750 REU · MOS 8580 SID · NTSC 60 Hz | `vice_x64sc` (WASM) | Floppy (`.d64`, `.g64`, `.prg`), Cassette (`.tap`, `.t64`), Cartridge (`.crt`) | Native VICE 1541 & Datasette sound |
| 1982 | **Sinclair ZX Spectrum 48K** | UK / Europe | Z80A · 48 KB · ULA Beeper · Kempston | — | `fuse` (WASM) | Cassette (`.tzx`, `.tap`, `.z80`, `.sna`) | Native Fuse tape load sound |
| 1982 | **Dragon 32 / 64** | UK / Europe | 6809E · Dragon 64 (64 KB) · DragonDOS | Dragon 32 (32 KB) · Toggle DragonDOS Cartridge | `xroar` (WASM) | Floppy (`.vdk`, `.dsk`), Cassette (`.cas`), Cartridge (`.rom`, `.ccc`) | Live XRoar I/O hook → procedural Foley |
| 1983 | **Apple IIe (Enhanced)** | Global | 65C02 · 128 KB · Green P31 CRT · Mockingboard · Dual Disk II | CRT Phosphor (`Green` / `Color` / `Amber` / `White`) | `Apple2TS` | Floppy (`.dsk`, `.do`, `.po`, `.woz`, `.2mg`) | Native Disk II audio |
| 1983 | **Atari 800XL** | Global | 6502C · 800XL (64 KB) · POKEY · ANTIC/GTIA | 130XE (128 KB) · 320 KB XL · Stereo POKEY | `atari800` (WASM) | Floppy (`.atr`, `.xfd`, `.xex`), Cartridge (`.rom`, `.car`, `.bin`), Cassette (`.cas`) | Native POKEY SIO beeps |
| 1983 | **MSX (MSX1)** | Japan / Europe / Brazil | Z80A · 512 KB Mapper · Konami SCC · 3.5" FDD · NetPlay | FM-PAC YM2413 · Toggle Konami SCC | `WebMSX` | Cartridge (`.rom`, `.mx1`), Floppy (`.dsk`), Cassette (`.cas`) | Live WebMSX motor/sector hook → Foley |
| 1984 | **Commodore Plus/4** | Europe / US | 7501 · 64 KB PAL · TED Video/Audio · 1551/1541 · 3-Plus-1 ROM | NTSC 60 Hz | `vice_xplus4` (WASM) | Cartridge (`.crt`), Floppy (`.d64`, `.prg`), Cassette (`.tap`) | Native VICE drive & Datasette sound |
| 1984 | **Oric Atmos** | France / UK | 6502A · 48 KB · AY-3-8912 · Microdisc 3" FDD | — | `oricutron` (WASM) | Floppy (`.dsk`), Cassette (`.tap`) | Procedural 3" floppy & cassette Foley |
| 1984 | **Amstrad CPC 464** | UK / Europe | Z80A · 64 KB + DDI-1 3" FDD · AY-3-8912 | 128 KB / 576 KB RAM · Toggle DDI-1 Disc Interface | `cap32` (WASM) | Floppy (`.dsk`), Cassette (`.cdt`) | Native Caprice32 3" floppy sound |
| 1985 | **Commodore 128** | Global | 8502 + Z80 (CP/M 3.0) · 128 KB PAL · ReSID 6581 · 1571 | 512 KB 1750 REU · MOS 8580 SID | `vice_x128` (WASM) | Floppy (`.d71`, `.d64`, `.prg`), Cassette (`.tap`) | Native VICE 1571 & Datasette sound |
| 1985 | **Amstrad CPC 6128** | UK / Europe | Z80A · 128 KB · Built-in 3" FDD · CP/M Plus | 576 KB RAM Expansion | `cap32` (WASM) | Floppy (`.dsk`), Cassette (`.cdt`) | Native Caprice32 3" floppy sound |
| 1985 | **MSX2** | Japan / Europe / Brazil | MSX2+ · 512 KB RAM · FM-PAC + SCC-I · NetPlay | 4 MB RAM Mapper · Moonsound OPL4 | `WebMSX` | Cartridge (`.rom`, `.mx2`), Floppy (`.dsk`), Cassette (`.cas`) | Live WebMSX motor/sector hook → Foley |
| 1986 | **BBC Master 128** | UK / Europe | 65SC12 · 128 KB · DFS/ADFS · Built-in View ROM | 65C02 Tube Co-Processor · Music 5000 · Speech | `jsbeeb` | Floppy (`.ssd`, `.dsd`, `.adl`), Cassette (`.uef`) | Native sampled `disc525` & tape relay |
| 1987 | **Sinclair ZX Spectrum +3** | UK / Europe | Z80A · 128 KB · AY-3-8912 · Built-in 3" FDD · CP/M Plus | TurboSound Dual-AY | `fuse` (WASM) | Floppy (`.dsk`), Cassette (`.tzx`, `.tap`, `.z80`) | Native Fuse tape load sound |

## Interactive Workbench Features

- **3D Interactive Timeline & Recessed 3D Monitor Bezels**: Navigate the timeline with mouse wheel, arrow keys (`←`/`→`, `A`/`D`, `Home`/`End`, `Enter`/`Space`), floating side buttons, or touch flicks, and click any 3D computer to power on. Inside the workbench, every live emulator screen sits physically recessed behind its machine's 3D monitor bezel.
- **Box-Art Shelf Carousels (Cartridges → Floppies → Cassettes)**:
  - **Cartridges**: Instant 1-click ROM boot (immediately closing the drawer) on cartridge-capable systems (`VIC-20`, `C64`, `Plus/4`, `Dragon 32/64`, `Atari 800XL`, `MSX1`, `MSX2`), plus personal ROM uploads saved in browser IndexedDB.
  - **Software Library**: **293 curated titles** (**302** SHA-256 verified files across all 19 machines, with at least 12 titles and ≥2 non-game utilities/productivity/dev tools per machine) displayed in a horizontal box-art carousel (`127` archival WebP box arts + cohesive studio floppy/cassette/cartridge placeholders with printed title stamps). Click once to mount & boot; click an emerald `● MOUNTED` card again to eject.
  - **Expansion Cards**: Studio-illustrated hardware upgrade shelf with compatibility-safe defaults, persisted per machine in `localStorage`, and 1-click **Apply & Reboot** / **Safe Defaults**.
  - **My Floppies & My Cassettes**: Format genuine blank `.d64`, `.d71`, `.ssd`, `.dsd`, `.dsk` (CPC/+3, MSX FAT12, Apple DOS 3.3), `.atr`, `.vdk`, `.jv1`, `.tap`, `.tzx`, `.cdt`, `.cas`, and `.uef` images right in the browser, write BASIC programs to them, persist edits in IndexedDB, and download images to real hardware or desktop emulators.
- **Educational Machine Details**: Every exhibit features a photorealistic exploded hardware/motherboard cutaway (click to zoom full resolution), full hardware specifications, and curated **The 8-Bit Guy** YouTube documentaries.
- **Clipboard Paste & BASIC Copy**: Paste BASIC listings (`Ctrl+Shift+V` or **Paste**) with UTF-8 smart-quote/diacritic normalization into vintage ASCII, or click **Copy** on Commodore systems to detokenize live BASIC RAM straight back to your host clipboard (or copy a CRT PNG snapshot).
- **3D-Flipping Keyboard Maps & Gamepads**: Toggle interactive clickable visual keyboards with stackable sticky modifiers, flip the keyboard via **Customize** to remap any vintage key to your host PC keyboard (with 5-second auto-cancel countdown and `localStorage` persistence), switch Symbolic/Positional mapping, and plug in any USB/Bluetooth controller mapped automatically to DB9 Port 1/2, Kempston, Sinclair, Cursor, MSX, or analog joysticks with autofire.
- **Mechanical & I/O Audio**: Tactile procedural Web Audio Foley for 5.25"/3.5" floppy insert/eject, cassette well/transport click, cartridge edge-connector snap, and power switch + native emulator floppy stepper and cassette loading audio (all toggleable under **CRT → Settings**).

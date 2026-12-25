# Supported 8-Bit Microcomputers & Features

**Infinite 8-Bit** preserves **19 historically significant 8-bit microcomputers (1977–1992)** configured with era-authentic maxed RAM, expansion cards, sound chips, floppy/cassette/cartridge storage, and period mechanical audio.

## Machine & Emulator Matrix

| Year | Microcomputer | Region | Maxed Era Configuration | Core Engine | Media Slots | Drive / Tape I/O Audio |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1977 | **Commodore PET 2001 / 4032** | North America | MOS 6502 · 32 KB · IEEE-488 Disk · Green P31 CRT | `vice_xpet` (WASM) | Floppy (`.d64`, `.prg`), Cassette (`.tap`) | Native VICE drive & Datasette sound |
| 1980 | **Tandy TRS-80 Model III** | North America | Z80 · 48 KB · Level II BASIC · Quad 5.25" FDD | `trs80-emulator` | Floppy (`.dsk`, `.jv1`, `.cmd`), Cassette (`.cas`) | Native `WebSoundPlayer` floppy spin/seek |
| 1981 | **Commodore VIC-20** | Global | 6502 · 35 KB Expansion · VIC-I · 1541 | `vice_xvic` (WASM) | Cartridge (`.crt`, `.prg`), Floppy (`.d64`), Cassette (`.tap`) | Native VICE drive & Datasette sound |
| 1981 | **Sinclair ZX81** | UK / Europe | Z80A · 16 KB RAM Pack · ZonX Sound | `81` (WASM) | Cassette (`.p`, `.tzx`, `.81`) | Procedural cassette insert/eject Foley |
| 1981 | **BBC Micro Model B** | UK / Europe | 6502 + 65C02 Tube Co-Processor · Music 5000 · Speech | `jsbeeb` | Floppy (`.ssd`, `.dsd`), Cassette (`.uef`) | Native sampled `disc525` & tape relay |
| 1982 | **Commodore 64** | Global | 6510 · 64 KB + 512 KB 1750 REU · ReSID 6581 · 1541 | `vice_x64sc` (WASM) | Floppy (`.d64`, `.g64`, `.prg`), Cassette (`.tap`, `.t64`), Cartridge (`.crt`) | Native VICE 1541 & Datasette sound |
| 1982 | **Sinclair ZX Spectrum 48K** | UK / Europe | Z80A · 48 KB · ULA Beeper · Kempston | `fuse` (WASM) | Cassette (`.tzx`, `.tap`, `.z80`, `.sna`) | Native Fuse tape load sound |
| 1982 | **Dragon 32 / 64** | UK / Europe | 6809E · 64 KB · DragonDOS Disk Controller | `xroar` (WASM) | Floppy (`.vdk`, `.dsk`), Cassette (`.cas`), Cartridge (`.rom`, `.ccc`) | Live XRoar I/O hook → procedural Foley |
| 1983 | **Apple IIe (Enhanced)** | Global | 65C02 · 128 KB · Mockingboard Dual-AY · Dual Disk II | `Apple2TS` | Floppy (`.dsk`, `.do`, `.po`, `.woz`, `.2mg`) | Native Disk II audio |
| 1983 | **Atari 800XL** | Global | 6502C · 128 KB (130XE) · Stereo POKEY · ANTIC/GTIA | `atari800` (WASM) | Floppy (`.atr`, `.xfd`, `.xex`), Cartridge (`.rom`, `.car`, `.bin`), Cassette (`.cas`) | Native POKEY SIO beeps |
| 1983 | **MSX (MSX1)** | Japan / Europe / Brazil | Z80A · 512 KB Mapper · Konami SCC · 3.5" FDD · NetPlay | `WebMSX` | Cartridge (`.rom`, `.mx1`), Floppy (`.dsk`), Cassette (`.cas`) | Live WebMSX motor/sector hook → Foley |
| 1984 | **Commodore Plus/4** | Europe / US | 7501 · 64 KB · TED Video/Audio · 1551/1541 · Built-in Office | `vice_xplus4` (WASM) | Floppy (`.d64`, `.prg`), Cassette (`.tap`) | Native VICE drive & Datasette sound |
| 1984 | **Oric Atmos** | France / UK | 6502A · 48 KB · AY-3-8912 · Microdisc 3" FDD | `oricutron` (WASM) | Floppy (`.dsk`), Cassette (`.tap`) | Procedural 3" floppy & cassette Foley |
| 1984 | **Amstrad CPC 464** | UK / Europe | Z80A · 128 KB + DDI-1 3" FDD · AY-3-8912 | `cap32` (WASM) | Floppy (`.dsk`), Cassette (`.cdt`) | Native Caprice32 3" floppy sound |
| 1985 | **Commodore 128** | Global | 8502 + Z80 (CP/M 3.0) · 128 KB + 512 KB REU · 1571 | `vice_x128` (WASM) | Floppy (`.d71`, `.d64`, `.prg`), Cassette (`.tap`) | Native VICE 1571 & Datasette sound |
| 1985 | **Amstrad CPC 6128** | UK / Europe | Z80A · 576 KB · Built-in 3" FDD · CP/M Plus | `cap32` (WASM) | Floppy (`.dsk`), Cassette (`.cdt`) | Native Caprice32 3" floppy sound |
| 1985 | **MSX2** | Japan / Europe / Brazil | MSX2+ · 4 MB RAM · FM-PAC + SCC-I + OPL4 · NetPlay | `WebMSX` | Cartridge (`.rom`, `.mx2`), Floppy (`.dsk`), Cassette (`.cas`) | Live WebMSX motor/sector hook → Foley |
| 1986 | **BBC Master 128** | UK / Europe | 65SC12 · 128 KB · Tube Co-Processor · Music 5000 · DFS/ADFS | `jsbeeb` | Floppy (`.ssd`, `.dsd`, `.adl`), Cassette (`.uef`) | Native sampled `disc525` & tape relay |
| 1987 | **Sinclair ZX Spectrum +3** | UK / Europe | Z80A · 128 KB · AY-3-8912 TurboSound · Built-in 3" FDD | `fuse` (WASM) | Floppy (`.dsk`), Cassette (`.tzx`, `.tap`, `.z80`) | Native Fuse tape load sound |

## Interactive Workbench Features

- **3D Interactive Timeline**: Navigate with mouse wheel, arrow keys (`←`/`→`, `A`/`D`, `Home`/`End`, `Enter`/`Space`), floating side buttons, or horizontal touch flicks on mobile/Android. Switch between **Desk** and **Shelf** views (`S`).
- **Skeuomorphic Media Drawers (Cartridges → Floppies → Cassettes)**:
  - **Cartridges**: Instant 1-click ROM boot with zero BASIC commands on cartridge-capable systems (`VIC-20`, `C64`, `Dragon 32/64`, `Atari 800XL`, `MSX1`, `MSX2`), plus personal ROM uploads saved in browser IndexedDB.
  - **Software Library**: Curated, era-defining games, productivity suites, demos, and programming tools with 1-click **Mount & Boot**.
  - **My Floppies & My Cassettes**: Format genuine blank `.d64`, `.d71`, `.ssd`, `.dsd`, `.dsk` (CPC/+3, MSX FAT12, Apple DOS 3.3), `.atr`, `.vdk`, `.jv1`, `.tap`, `.tzx`, `.cdt`, `.cas`, and `.uef` images right in the browser, write BASIC programs to them, persist edits in IndexedDB, and download images to real hardware or desktop emulators.
- **Educational Machine Details**: Every exhibit features a photorealistic exploded hardware/motherboard cutaway (click to zoom full resolution), full hardware specifications, and curated **The 8-Bit Guy** YouTube documentaries.
- **Clipboard Paste & BASIC Copy**: Paste BASIC listings (`Ctrl+Shift+V` or **Paste**) with UTF-8 smart-quote/diacritic normalization into vintage ASCII, or click **Copy** on Commodore systems to detokenize live BASIC RAM straight back to your host clipboard (or copy a CRT PNG snapshot).
- **Keyboard Maps & Gamepads**: Toggle interactive clickable visual keyboards (PETSCII, C64/C128, Spectrum rubber keys, ZX81 keywords, BBC red function keys, etc.), switch Symbolic/Positional mapping, and plug in any USB/Bluetooth controller mapped automatically to DB9 Port 1/2, Kempston, Sinclair, Cursor, MSX, or analog joysticks with autofire.
- **Mechanical & I/O Audio**: Tactile procedural Web Audio Foley for 5.25"/3.5" floppy insert/eject, cassette well/transport click, cartridge edge-connector snap, and power switch + native emulator floppy stepper and cassette loading audio (all toggleable under **CRT → Settings**).

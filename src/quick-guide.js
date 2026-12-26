// Concise, illustrated per-computer Quick Start tutorial popup with "Don't show again" persistence.

const DISMISS_PREFIX = 'infinite-8bit-guide-dismissed:';
const DISMISS_ALL_KEY = 'infinite-8bit-guide-dismissed:all';

const MACHINE_TIPS = {
    'pet-4032': {
        mount: 'Open Software Library for 1-click Mount & Boot, or drop a .d64/.prg/.tap file onto the CRT.',
        load: 'Type LOAD "$",8 then LIST to inspect a disk, or LOAD "*",8 then RUN. Use Quick Commands in Drives & Commands.',
        extra: 'Arrow keys & Space map to PETSCII games. Copy/Paste BASIC with Super+C/V or Ctrl+Shift+C/V!',
    },
    'trs80-m3': {
        mount: 'Open Software Library or drop a .dsk / .jv1 / .cmd / .cas image onto the monochrome CRT.',
        load: 'Boot floppies auto-start on reset, or type DIR / BASIC / CLOAD from TRSDOS.',
        extra: 'Use Paste BASIC (Ctrl+Shift+V) to type Level II BASIC listings cleanly into memory.',
    },
    vic20: {
        mount: 'Click Mount & Boot in Software Library to auto-launch cartridges & disks (35 KB max RAM active!).',
        load: 'Manual disk load: LOAD "*",8,1 then RUN. Cassette: LOAD. Cartridges auto-boot immediately.',
        extra: 'Plug in a USB/Bluetooth gamepad — mapped to DB9 Port 1 automatically.',
    },
    zx81: {
        mount: 'Click Mount & Boot in Software Library to auto-load .p / .tzx tapes (16 KB RAM + Zon-X AY active!).',
        load: 'Manual cassette load: press J (types LOAD) then "" and Enter, or click LOAD "" in Drives & Commands.',
        extra: 'Sinclair single-keystroke BASIC: open Keyboard Map to see keyword legends.',
    },
    'bbc-b': {
        mount: 'Open Software Library or drop a .ssd / .dsd / .uef image into Drive 0.',
        load: 'Press Shift+Break (or click Shift+Break in Drives & Commands) to auto-boot Drive 0. Type *CAT for directory.',
        extra: 'Maxed out with 6502 Tube Co-Processor, Music 5000 synth, and TMS5220 Speech!',
    },
    c64: {
        mount: 'Click Mount & Boot in Software Library — games auto-boot! Use Drives & Commands or My Media to swap Disk B.',
        load: 'Manual disk load: LOAD "*",8,1 then RUN. Directory: LOAD "$",8 then LIST. Or use Quick Commands.',
        extra: 'Most C64 games use Joystick Port 2 (pre-selected; click Port 2 to swap). Super+C / Ctrl+Shift+C copies BASIC to clipboard!',
    },
    'zx-spectrum-48': {
        mount: 'Click Mount & Boot in Software Library to fast-load .tzx / .tap / .z80 games.',
        load: 'Manual tape load: press J then Symbol+P twice for LOAD "", or click LOAD "" in Drives & Commands.',
        extra: 'Switch gamepad modes (Kempston / Sinclair / Cursor / QAOP) right in the toolbar.',
    },
    dragon32: {
        mount: 'Open Software Library or drop a .cas / .vdk / .rom image onto the CRT (Dragon 64 + DragonDOS active).',
        load: 'Tape games: type CLOAD or CLOADM:EXEC. Floppies: type DIR. Cartridges auto-boot.',
        extra: 'Supports analog & digital gamepads in Port 1 or 2.',
    },
    coco2: {
        mount: 'Open Software Library for instant-boot Program Pak cartridges, RS-DOS floppies, or .cas cassettes.',
        load: 'Program Paks auto-boot immediately! Floppies: type DIR. Tapes: CLOAD or CLOADM:EXEC.',
        extra: 'Full Motorola 6809E 64 KB with Extended Color BASIC, RS-DOS 1.1, and analog gamepad support.',
    },
    apple2e: {
        mount: 'Click Mount & Boot in Software Library or drop a .dsk / .woz / .po floppy onto the CRT.',
        load: 'Floppies boot automatically on reset (or type PR#6). Type CATALOG to list files on DOS 3.3 / ProDOS.',
        extra: 'Enhanced IIe 128 KB + Mockingboard dual-AY sound + Dual Disk II. Press Shift+Esc inside Apple2TS for extra controls.',
    },
    'atari-800xl': {
        mount: 'Click Mount & Boot in Software Library to auto-boot .atr floppies & .rom cartridges (130XE 128K + Stereo POKEY!).',
        load: 'Disks & cartridges boot on power-on/reset. Type DOS to open disk utilities or BYE for self-test.',
        extra: 'Console keys (Start/Select/Option) and DB9 Port 1 map cleanly to your gamepad.',
    },
    msx1: {
        mount: 'Click Mount & Boot in Software Library to insert & auto-start Konami ROM cartridges or .dsk floppies.',
        load: 'Cartridges auto-boot immediately! For floppies type FILES; for tape type BLOAD "CAS:",R or RUN "CAS:".',
        extra: '512 KB RAM + SCC sound + Disk + built-in WebRTC NetPlay via the WebMSX bottom bar!',
    },
    plus4: {
        mount: 'Click Mount & Boot in Software Library to auto-launch Plus/4 games & demos.',
        load: 'Manual load: DIRECTORY or DLOAD "*" then RUN. Press F1 at any time for the built-in 3-Plus-1 office suite!',
        extra: 'Copy BASIC extracts your BASIC 3.5 program right back to your host clipboard.',
    },
    'oric-atmos': {
        mount: 'Open Software Library or drop a .tap / .dsk image onto the CRT (Microdisc 3" drive active).',
        load: 'Tapes: type CLOAD"". Microdisc floppies: type DIR. Use Keyboard Map for Oric FUNCT keys.',
        extra: 'Paste BASIC (Ctrl+Shift+V) translates modern clipboard text cleanly for Oric BASIC.',
    },
    'cpc-464': {
        mount: 'Click Mount & Boot in Software Library to auto-run cassettes & DDI-1 3" floppies (128 KB + DDI-1 active!).',
        load: 'Manual tape: type |TAPE then RUN"". Floppy: CAT then RUN"DISC.',
        extra: 'Supports 2-button CPC joysticks via Gamepad API and authentic color-coded visual keyboard.',
    },
    c128: {
        mount: 'Click Mount & Boot in Software Library to auto-boot C128, C64, or CP/M 3.0 disks (64K VDC + 512K REU active!).',
        load: 'Type DIRECTORY, GRAPHIC 5 (80-col), or GO64 to enter Commodore 64 mode. Insert a CP/M disk and reset for Z80 CP/M 3.',
        extra: 'Copy BASIC/Screen reads directly from C128 RAM back to your host clipboard.',
    },
    'cpc-6128': {
        mount: 'Click Mount & Boot in Software Library to auto-run 3" .dsk games and CP/M Plus (576 KB max RAM active!).',
        load: 'Manual floppy: type CAT, then RUN"PROGRAM. For Digital Research CP/M Plus, type |CPM.',
        extra: 'Create your own 3" Extended DSK floppies in My Media to save Locomotive BASIC programs.',
    },
    msx2: {
        mount: 'Click Mount & Boot in Software Library to launch MSX2 & MSX1 cartridges/disks (4 MB + FM-PAC + OPL4 active!).',
        load: 'Cartridges & bootable MSX-DOS disks start immediately. Type FILES or DIR to inspect 720K 3.5" floppies.',
        extra: 'Includes built-in WebRTC NetPlay in the WebMSX toolbar for 2-player online play!',
    },
    'bbc-master': {
        mount: 'Open Software Library or drop .ssd / .dsd / .adl floppies into Drive 0.',
        load: 'Press Shift+Break (or Quick Commands → Shift+Break) to boot Drive 0. Type *CAT or *BASIC.',
        extra: '128 KB RAM + 65C02 Tube Co-Processor + Music 5000 + built-in View/ViewSheet ROMs!',
    },
    'zx-spectrum-128': {
        mount: 'Click Mount & Boot in Software Library to auto-load 3" +3DOS disks and 128K/48K tapes (TurboSound 2×AY active!).',
        load: 'From the +3 boot menu, press Enter on Loader to boot Drive A: or Tape Loader. In +3 BASIC type CAT.',
        extra: 'Switch Kempston / Sinclair / Cursor joystick modes right in the CRT toolbar.',
    },
};

const escape = v => String(v ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);

export function shouldShowGuide(exhibitId) {
    try {
        if (localStorage.getItem(DISMISS_ALL_KEY) === '1') return false;
        return localStorage.getItem(`${DISMISS_PREFIX}${exhibitId}`) !== '1';
    } catch {
        return false;
    }
}

export function setGuideDismissed(exhibitId, dismissed, all = false) {
    try {
        if (all) {
            if (dismissed) localStorage.setItem(DISMISS_ALL_KEY, '1');
            else localStorage.removeItem(DISMISS_ALL_KEY);
        } else {
            if (dismissed) localStorage.setItem(`${DISMISS_PREFIX}${exhibitId}`, '1');
            else localStorage.removeItem(`${DISMISS_PREFIX}${exhibitId}`);
        }
    } catch { /* ignore */ }
}

export function quickGuideDialogMarkup(exhibit) {
    const tip = MACHINE_TIPS[exhibit.id] || {
        mount: 'Open Software Library for 1-click Mount & Boot, or drop a disk/tape/cartridge onto the CRT.',
        load: 'Use Drives & Commands → Quick Commands to type the native load command automatically.',
        extra: 'Use Super+C/V or Ctrl+Shift+C/V to Copy/Paste BASIC, and My Media to manage your own disks, tapes & cartridges.',
    };
    const hasFloppy = (exhibit.mediaSlots || []).some(s => s.kind === 'floppy');
    const hasTape = (exhibit.mediaSlots || []).some(s => s.kind === 'cassette');
    const mediaThumb = hasFloppy ? '/assets/media-floppy.webp' : '/assets/media-cassette.webp';

    return `<dialog class="monitor-settings guide-dialog" data-guide-dialog>
        <div class="guide-hero">
            <img class="guide-hero-img" src="/assets/internals/${escape(exhibit.id)}.webp" alt="${escape(exhibit.name)} hardware overview" onerror="this.hidden=true">
            <div class="guide-hero-text">
                <span class="badge">${exhibit.year} · Quick Start</span>
                <h2>Welcome to ${escape(exhibit.name)}</h2>
                <p>${escape(exhibit.machine)}</p>
            </div>
        </div>
        <div class="guide-steps">
            <div class="guide-step">
                <div class="guide-step-art"><img src="${mediaThumb}" alt="Media illustration"></div>
                <h3>1. Mount Media</h3>
                <p>${escape(tip.mount)}</p>
            </div>
            <div class="guide-step">
                <div class="guide-step-icon" aria-hidden="true">▶_</div>
                <h3>2. Load &amp; Run</h3>
                <p>${escape(tip.load)}</p>
            </div>
            <div class="guide-step">
                <div class="guide-step-icon" aria-hidden="true">⌨🎮</div>
                <h3>3. Play, Paste &amp; Copy</h3>
                <p>${escape(tip.extra)}${hasTape && hasFloppy ? ' Create your own disks & tapes in My Media.' : ''}</p>
            </div>
        </div>
        <div class="guide-footer">
            <label class="inline-check"><input type="checkbox" data-guide-noshow> Don't show again for ${escape(exhibit.name)}</label>
            <label class="inline-check"><input type="checkbox" data-guide-noshow-all> Skip for all machines</label>
            <button type="button" class="button primary" data-guide-close>Got it — Start!</button>
        </div>
    </dialog>`;
}

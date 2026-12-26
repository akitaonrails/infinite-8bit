// Per-machine hardware expansion cards & jumper slots with compatibility-safe defaults.
// Suspicious or optional expansions (e.g. 512KB REU, 576KB CPC RAM, BBC Tube Co-Processor,
// TurboSound, Moonsound 4MB) default to OFF so classic software boots reliably, while users
// can toggle any card on/off inside the Expansion Cards drawer and reboot.

const STORAGE_PREFIX = 'infinite-8bit-hw-v1:';

export const HARDWARE_SLOTS = {
    c64: [
        {
            id: 'sid',
            name: 'SID Sound Chip',
            slot: 'Socket U18',
            art: '/assets/cards/sid-chip.webp',
            kind: 'select',
            defaultValue: '6581',
            description: 'Original 1982 warm analog filter (6581) or later C64C crisp filter (8580).',
            options: [
                { value: '6581', label: 'MOS 6581 (1982 Original — Safe Default)' },
                { value: '8580', label: 'MOS 8580 (C64C Digi-Boost)' },
            ],
            toCoreOptions: v => ({ vice_sid_model: v }),
        },
        {
            id: 'reu',
            name: 'Commodore 1750 REU (512 KB RAM Expansion)',
            slot: 'Expansion Port',
            art: '/assets/cards/reu-1750.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: 'DMA-assisted 512 KB RAM expansion for GEOS, Sonic 64, and REU demos. Off by default for maximum cartridge/game compatibility.',
            toCoreOptions: v => ({ vice_ram_expansion_unit: v ? '512kB' : 'none' }),
        },
        {
            id: 'video',
            name: 'Video Standard (VIC-II)',
            slot: 'Motherboard',
            art: '/assets/cards/video-board.webp',
            kind: 'select',
            defaultValue: 'C64 PAL',
            description: 'PAL (50 Hz) matches European games & demoscene; NTSC (60 Hz) matches North American releases.',
            options: [
                { value: 'C64 PAL', label: 'PAL 50 Hz (Recommended)' },
                { value: 'C64 NTSC', label: 'NTSC 60 Hz' },
            ],
            toCoreOptions: v => ({ vice_c64_model: v }),
        },
    ],
    vic20: [
        {
            id: 'ram',
            name: 'RAM Expansion Cartridge',
            slot: 'Expansion Port',
            art: '/assets/cards/vic-ram.webp',
            kind: 'select',
            defaultValue: '35kB',
            description: 'Warning: VIC-20 moves screen memory when ≥8 KB is inserted. Switch to Unexpanded (3.5 KB) if an early BASIC game has scrambled video.',
            options: [
                { value: 'none', label: 'Unexpanded (3.5 KB — Early BASIC & Carts)' },
                { value: '3kB', label: '+3 KB Super Expander' },
                { value: '8kB', label: '+8 KB RAM Cartridge' },
                { value: '16kB', label: '+16 KB RAM Cartridge' },
                { value: '35kB', label: '+35 KB Full Expansion (Recommended)' },
            ],
            toCoreOptions: v => ({ vice_vic20_memory_expansions: v }),
        },
        {
            id: 'video',
            name: 'Video Standard (VIC-I)',
            slot: 'Motherboard',
            art: '/assets/cards/video-board.webp',
            kind: 'select',
            defaultValue: 'VIC20 NTSC',
            description: 'NTSC (60 Hz) properly centers classic Commodore & Atarisoft cartridges; switch to PAL (50 Hz) for European-only tapes & demos.',
            options: [
                { value: 'VIC20 NTSC', label: 'NTSC 60 Hz (Recommended — Centers Carts)' },
                { value: 'VIC20 PAL', label: 'PAL 50 Hz (European)' },
            ],
            toCoreOptions: v => ({ vice_vic20_model: v }),
        },
    ],
    c128: [
        {
            id: 'sid',
            name: 'SID Sound Chip',
            slot: 'Motherboard',
            art: '/assets/cards/sid-chip.webp',
            kind: 'select',
            defaultValue: '6581',
            description: 'Choose between classic 6581 and later 8580 SID revision.',
            options: [
                { value: '6581', label: 'MOS 6581 (Default)' },
                { value: '8580', label: 'MOS 8580 (DCR)' },
            ],
            toCoreOptions: v => ({ vice_sid_model: v }),
        },
        {
            id: 'reu',
            name: 'Commodore 1750 REU (512 KB RAM)',
            slot: 'Expansion Port',
            art: '/assets/cards/reu-1750.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: '512 KB DMA RAM expansion for GEOS 128 and CP/M RAM disk. Off by default.',
            toCoreOptions: v => ({ vice_ram_expansion_unit: v ? '512kB' : 'none' }),
        },
    ],
    'pet-4032': [
        {
            id: 'model',
            name: 'PET Motherboard & Keyboard',
            slot: 'Chassis',
            art: '/assets/cards/rom-eprom.webp',
            kind: 'select',
            defaultValue: '3032B',
            description: '3032B gives 40-column compatibility with modern PC arrows/Backspace; 8032 unlocks 80-column business apps.',
            options: [
                { value: '3032B', label: 'PET 3032B (40-Col · 32 KB · Business KB — Default)' },
                { value: '8032', label: 'PET 8032 (80-Col · 32 KB · Business KB)' },
                { value: '4032', label: 'PET 4032 (40-Col · BASIC 4.0 · Graphics KB)' },
            ],
            toCoreOptions: v => ({ vice_pet_model: v }),
        },
    ],
    'cpc-464': [
        {
            id: 'ddi1',
            name: 'Amstrad DDI-1 3" Floppy Disc Interface',
            slot: 'Expansion Bus',
            art: '/assets/cards/cpc-ddi1.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Adds AMSDOS ROM and 3" disk drive support to the cassette-only CPC 464. Disable for pure 1984 cassette mode.',
            toCoreOptions: v => ({ cap32_model: v ? '464DDI' : '464' }),
        },
        {
            id: 'ram128',
            name: "dk'tronics 64 KB RAM Expansion (128 KB total)",
            slot: 'Expansion Bus',
            art: '/assets/cards/ram-pack.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: 'Doubles CPC 464 RAM to 128 KB. Off by default for strict 64 KB compatibility.',
            toCoreOptions: v => ({ cap32_ram: v ? '128' : '64' }),
        },
    ],
    'cpc-6128': [
        {
            id: 'ram576',
            name: "dk'tronics 512 KB RAM Expansion (576 KB total)",
            slot: 'Expansion Bus',
            art: '/assets/cards/ram-pack.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: 'Expands CPC 6128 to 576 KB for SymbOS & CP/M Plus RAM disks. Off by default (standard 128 KB) for maximum game compatibility.',
            toCoreOptions: v => ({ cap32_ram: v ? '576' : '128' }),
        },
        {
            id: 'autorun',
            name: 'Automatic Disk Loader (AMSDOS Autorun)',
            slot: 'BIOS Option',
            art: '/assets/cards/rom-eprom.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Automatically types RUN" for mounted disks. Disable if you want to inspect disks manually with CAT first.',
            toCoreOptions: v => ({ cap32_autorun: v ? 'enabled' : 'disabled' }),
        },
    ],
    'zx-spectrum-48': [
        {
            id: 'fastload',
            name: 'Instant Tape Fast-Load Trap',
            slot: 'ROM Loader',
            art: '/assets/cards/rom-eprom.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Loads .tzx/.tap games almost instantly. Disable for authentic real-time tape loading bars & beeps.',
            toCoreOptions: v => ({ fuse_fast_load: v ? 'enabled' : 'disabled' }),
        },
        {
            id: 'aystereo',
            name: 'AY-3-8912 Stereo Separation',
            slot: 'Audio',
            art: '/assets/cards/sound-card.webp',
            kind: 'select',
            defaultValue: 'abc',
            description: 'Audio channel mix for Fuller/AY sound add-ons.',
            options: [
                { value: 'abc', label: 'ABC Stereo (Default)' },
                { value: 'none', label: 'Mono' },
            ],
            toCoreOptions: v => ({ fuse_ay_stereo_separation: v }),
        },
    ],
    'zx-spectrum-128': [
        {
            id: 'model',
            name: 'Sinclair / Amstrad System Board',
            slot: 'Chassis',
            art: '/assets/cards/rom-eprom.webp',
            kind: 'select',
            defaultValue: 'Spectrum +3',
            description: 'Spectrum +3 includes the built-in 3" floppy drive; 128K Toastrack offers highest tape/snapshot compatibility.',
            options: [
                { value: 'Spectrum +3', label: 'ZX Spectrum +3 (128 KB + 3" Floppy — Default)' },
                { value: 'Spectrum 128K', label: 'ZX Spectrum 128K Toastrack' },
            ],
            toCoreOptions: v => ({ fuse_machine: v }),
        },
        {
            id: 'turbosound',
            name: 'TurboSound Dual-AY FM Expansion',
            slot: 'Expansion Bus',
            art: '/assets/cards/sound-card.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: 'Adds a second AY-3-8912 sound chip (6-channel stereo) for modern demoscene releases. Off by default.',
            toCoreOptions: v => ({ fuse_turbosound: v ? 'enabled' : 'disabled' }),
        },
        {
            id: 'fastload',
            name: 'Instant Tape Fast-Load Trap',
            slot: 'ROM Loader',
            art: '/assets/cards/rom-eprom.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Disable for authentic real-time cassette loading.',
            toCoreOptions: v => ({ fuse_fast_load: v ? 'enabled' : 'disabled' }),
        },
    ],
    zx81: [
        {
            id: 'highres',
            name: 'WRX / Chroma 81 Hi-Res Graphics',
            slot: 'Expansion Port',
            art: '/assets/cards/video-board.webp',
            kind: 'select',
            defaultValue: 'auto',
            description: 'Auto-enables hi-res graphics for compatible demos while keeping standard 16 KB ZX81 mode for classics.',
            options: [
                { value: 'auto', label: 'Auto (Recommended)' },
                { value: 'none', label: 'Disabled (Standard ZX81)' },
            ],
            toCoreOptions: v => ({ '81_highres': v }),
        },
    ],
    'atari-800xl': [
        {
            id: 'system',
            name: 'Memory & System Profile',
            slot: 'Motherboard',
            art: '/assets/cards/ram-pack.webp',
            kind: 'select',
            defaultValue: '800XL (64K)',
            description: 'Standard 800XL (64 KB) maximizes classic game compatibility; switch to 130XE (128 KB) for XE-enhanced demos and productivity.',
            options: [
                { value: '800XL (64K)', label: 'Atari 800XL (64 KB — Safe Default)' },
                { value: '130XE (128K)', label: 'Atari 130XE (128 KB Banked RAM)' },
            ],
            toCoreOptions: v => ({ atari800_system: v }),
        },
        {
            id: 'basic',
            name: 'Internal Atari BASIC ROM',
            slot: 'ROM Jumper',
            art: '/assets/cards/rom-eprom.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Turn OFF (same as holding OPTION on boot) if an Atari .atr disk game refuses to boot with BASIC enabled.',
            toCoreOptions: v => ({ atari800_internalbasic: v ? 'enabled' : 'disabled' }),
        },
        {
            id: 'stereo',
            name: 'Dual POKEY Stereo Sound Board',
            slot: 'Expansion Socket',
            art: '/assets/cards/sound-card.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: 'Adds a second POKEY chip for 8-channel stereo music & demos. Off by default.',
            toCoreOptions: v => ({ atari800_pokey_stereo: v ? 'enabled' : 'disabled' }),
        },
        {
            id: 'region',
            name: 'Video Standard',
            slot: 'Timing',
            art: '/assets/cards/video-board.webp',
            kind: 'select',
            defaultValue: 'NTSC',
            description: 'NTSC (60 Hz) matches US classics; PAL (50 Hz) matches European demos.',
            options: [
                { value: 'NTSC', label: 'NTSC 60 Hz (Default)' },
                { value: 'PAL', label: 'PAL 50 Hz' },
            ],
            toCoreOptions: v => ({ atari800_ntscpal: v }),
        },
    ],
    'bbc-b': [
        {
            id: 'tube',
            name: 'Acorn 6502 Tube Second Processor (64 KB)',
            slot: 'Tube Bus',
            art: '/assets/cards/bbc-tube.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: '3 MHz external 6502 co-processor for Elite Tube & Hi-BASIC. Off by default because many BBC Model B games expect standard single-CPU memory layout.',
            toWebParam: v => (v ? { coProcessor: 'true' } : {}),
        },
        {
            id: 'music5000',
            name: 'Hybrid Music 5000 16-Channel Synthesizer',
            slot: '1 MHz Bus',
            art: '/assets/cards/sound-card.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: '16-channel wavetable synthesizer expansion. Off by default.',
            toWebParam: v => (v ? { music5000: 'true' } : {}),
        },
        {
            id: 'speech',
            name: 'TMS5220 Acorn Speech Synthesizer',
            slot: 'Internal Socket',
            art: '/assets/cards/sound-card.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Kenneth Kendall voice ROM for BBC educational & arcade titles.',
            toWebParam: v => (v ? { hasSpeech: 'true' } : {}),
        },
    ],
    'bbc-master': [
        {
            id: 'tube',
            name: 'Acorn 65C102 Turbo Co-Processor',
            slot: 'Internal Tube',
            art: '/assets/cards/bbc-tube.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: '4 MHz 65C102 internal co-processor for Hi-BASIC and Tube Elite. Off by default for maximum game compatibility.',
            toWebParam: v => (v ? { coProcessor: 'true' } : {}),
        },
        {
            id: 'music5000',
            name: 'Hybrid Music 5000 Synthesizer',
            slot: '1 MHz Bus',
            art: '/assets/cards/sound-card.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: '16-channel wavetable synth on the 1 MHz expansion bus. Off by default.',
            toWebParam: v => (v ? { music5000: 'true' } : {}),
        },
    ],
    msx1: [
        {
            id: 'scc',
            name: 'Konami SCC Sound Cartridge + Disk ROM',
            slot: 'Cartridge Slot 2',
            art: '/assets/cards/msx-fmpac.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Enables 5-channel Konami SCC wavetable audio alongside the standard MSX1 disk interface.',
            toWebParam: v => ({ extensions: v ? 'SCC,DISK' : 'DISK' }),
        },
    ],
    msx2: [
        {
            id: 'fmpac',
            name: 'FM-PAC (YM2413) & SCC-I Sound Cartridges',
            slot: 'Expansion Slots',
            art: '/assets/cards/msx-fmpac.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Adds classic MSX-MUSIC FM synth & Konami SCC-I sound while keeping standard MSX2+ compatibility.',
            toWebParam: v => ({ fmpac: v ? '1' : '0' }),
        },
        {
            id: 'moonsound',
            name: 'Moonsound OPL4 + 4 MB RAM Mapper',
            slot: 'Expansion Bus',
            art: '/assets/cards/msx-fmpac.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: 'High-end Yamaha OPL4 wavetable card + 4 MB RAM. Off by default (standard 512 KB MSX2+) for maximum game compatibility.',
            toWebParam: v => ({ moonsound: v ? '1' : '0', ram: v ? '4096' : '512' }),
        },
    ],
    dragon32: [
        {
            id: 'profile',
            name: 'System Board & Floppy Cartridge',
            slot: 'Cartridge Port',
            art: '/assets/cards/rom-eprom.webp',
            kind: 'select',
            defaultValue: 'dragon64-dos',
            description: 'Dragon 64 + DragonDOS supports both 32K/64K software and .vdk disks; switch to Dragon 32 if an early tape game checks 32K RAM.',
            options: [
                { value: 'dragon64-dos', label: 'Dragon 64 (64 KB) + DragonDOS (Default)' },
                { value: 'dragon32-dos', label: 'Dragon 32 (32 KB) + DragonDOS' },
                { value: 'dragon32', label: 'Dragon 32 (32 KB · Pure Cassette)' },
            ],
            toWebParam: v => (v === 'dragon32'
                ? { machine: 'dragon32', cart: '' }
                : v === 'dragon32-dos'
                    ? { machine: 'dragon32', cart: 'dragondos' }
                    : { machine: 'dragon64', cart: 'dragondos' }),
        },
    ],
    apple2e: [
        {
            id: 'color',
            name: 'CRT Monitor Output',
            slot: 'Composite Video',
            art: '/assets/cards/video-board.webp',
            kind: 'select',
            defaultValue: 'green',
            description: 'Authentic Apple Monitor //e green phosphor by default, or switch to NTSC Color / Amber.',
            options: [
                { value: 'green', label: 'Green P31 Phosphor (Monitor //e — Default)' },
                { value: 'color', label: 'NTSC Color Composite' },
                { value: 'amber', label: 'Amber P3 Phosphor' },
                { value: 'bw', label: 'Black & White' },
            ],
            toWebParam: v => ({ color: v }),
        },
    ],
    'trs80-m3': [
        {
            id: 'model',
            name: 'TRS-80 Model 4 / CP/M Expansion (128 KB · 80-Col)',
            slot: 'System Bus',
            art: '/assets/cards/ram-pack.webp',
            kind: 'select',
            defaultValue: '3',
            description: 'Default Model III (48 KB · 64×16) boots classic TRSDOS/LDOS & cassettes. Switch to Model 4 (128 KB · 80×24) to run Digital Research CP/M Plus 3.0 & Montezuma CP/M 2.2.',
            options: [
                { value: '3', label: 'TRS-80 Model III (48 KB · TRSDOS/BASIC — Default)' },
                { value: '4', label: 'TRS-80 Model 4 (128 KB · 80-Col · CP/M Plus 3.0)' },
            ],
            toWebParam: v => ({ model: v }),
        },
        {
            id: 'cg',
            name: 'Vintage Model I Uppercase-Only Character ROM',
            slot: 'Socket Z29',
            art: '/assets/cards/rom-eprom.webp',
            kind: 'toggle',
            defaultValue: false,
            optional: true,
            description: 'Model III & CP-500 include lowercase characters by default. Enable only for vintage 1977 Model I uppercase-only character glyphs.',
            toWebParam: v => ({ cg: v ? 'original' : 'lowercase' }),
        },
    ],
    coco2: [
        {
            id: 'rsdos',
            name: 'Tandy FD-501 Floppy Disk Controller (RS-DOS 1.1)',
            slot: 'Program Pak Slot',
            art: '/assets/cards/cpc-ddi1.webp',
            kind: 'toggle',
            defaultValue: true,
            description: 'Disk Extended Color BASIC 1.1 controller for 5.25" RS-DOS floppies. Automatically bypassed when plugging in a Program Pak ROM cartridge.',
            toWebParam: v => ({ cart: v ? 'rsdos' : '' }),
        },
        {
            id: 'machine',
            name: 'CoCo 2 Video & Region Standard',
            slot: 'Motherboard',
            art: '/assets/cards/video-board.webp',
            kind: 'select',
            defaultValue: 'cocous',
            description: 'NTSC (60 Hz) matches US Tandy CoCo 2 & Brazilian Prológica CP-400 Color software; switch to PAL (50 Hz) for European releases.',
            options: [
                { value: 'cocous', label: 'CoCo 2 NTSC 60 Hz · 64 KB (Recommended)' },
                { value: 'coco', label: 'CoCo 2 PAL 50 Hz · 64 KB' },
            ],
            toWebParam: v => ({ machine: v }),
        },
    ],
};

function defaultStorage() {
    try { if (typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage; } catch { /* ignore */ }
    return null;
}

export function getHardwareSlots(exhibitId) {
    return HARDWARE_SLOTS[exhibitId] || [];
}

export function loadHardwareConfig(exhibitId, storage = defaultStorage()) {
    const slots = getHardwareSlots(exhibitId);
    const config = {};
    for (const s of slots) config[s.id] = s.defaultValue;
    if (!storage || !slots.length) return config;
    try {
        const raw = storage.getItem(`${STORAGE_PREFIX}${exhibitId}`);
        if (!raw) return config;
        const parsed = JSON.parse(raw);
        for (const s of slots) {
            if (!Object.prototype.hasOwnProperty.call(parsed, s.id)) continue;
            if (s.kind === 'toggle' && typeof parsed[s.id] === 'boolean') config[s.id] = parsed[s.id];
            else if (s.kind === 'select' && s.options.some(o => o.value === parsed[s.id])) config[s.id] = parsed[s.id];
        }
    } catch { /* ignore */ }
    return config;
}

export function saveHardwareConfig(exhibitId, config, storage = defaultStorage()) {
    if (!storage) return;
    try {
        storage.setItem(`${STORAGE_PREFIX}${exhibitId}`, JSON.stringify(config));
    } catch { /* ignore */ }
}

export function resetHardwareConfig(exhibitId, storage = defaultStorage()) {
    if (storage) {
        try { storage.removeItem(`${STORAGE_PREFIX}${exhibitId}`); } catch { /* ignore */ }
    }
    return loadHardwareConfig(exhibitId, null);
}

export function resolveCoreHardwareOptions(exhibitId, config = null) {
    const slots = getHardwareSlots(exhibitId);
    const cfg = config || loadHardwareConfig(exhibitId);
    const opts = {};
    for (const s of slots) {
        if (typeof s.toCoreOptions === 'function') {
            Object.assign(opts, s.toCoreOptions(cfg[s.id] ?? s.defaultValue));
        }
    }
    return opts;
}

export function resolveWebHardwareParams(exhibitId, config = null) {
    const slots = getHardwareSlots(exhibitId);
    const cfg = config || loadHardwareConfig(exhibitId);
    const params = {};
    for (const s of slots) {
        if (typeof s.toWebParam === 'function') {
            Object.assign(params, s.toWebParam(cfg[s.id] ?? s.defaultValue));
        }
    }
    return params;
}

export function countActiveOptionalCards(exhibitId, config) {
    const slots = getHardwareSlots(exhibitId);
    let n = 0;
    for (const s of slots) {
        const val = config?.[s.id] ?? s.defaultValue;
        if (s.kind === 'toggle' && val) n++;
        else if (s.kind === 'select' && val !== s.defaultValue) n++;
    }
    return n;
}

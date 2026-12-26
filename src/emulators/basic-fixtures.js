// Canonical short BASIC programs (one per OS / BASIC dialect across all 20 machines)
// exercising dialect-specific syntax, punctuation, and UTF-8 -> vintage charset normalization
// for automated Paste-to-Emulator and Copy-to-Clipboard round-trip testing.

export const BASIC_FIXTURES = {
    c64: {
        exhibitId: 'c64',
        keyboard: 'c64',
        dialect: 'Commodore BASIC V2 (C64)',
        program: [
            '10 REM C64 TEST: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "HELLO, C64! (2+3)*4="; (2+3)*4',
            '30 A$="SCORE: 100% [OK]": PRINT A$; " #1"',
        ].join('\n'),
        utf8Sample: '10 PRINT “Olá, C64!”: REM 2 × 3 ÷ 2 ≠ 0 — café’s π',
        expectedNormalizedUtf8: '10 PRINT "OLA, C64!": REM 2 * 3 / 2 <> 0 - CAFE\'S PI',
    },
    vic20: {
        exhibitId: 'vic20',
        keyboard: 'c64',
        dialect: 'Commodore BASIC V2 (VIC-20)',
        program: [
            '10 REM VIC-20: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "VIC-20 [35K]:"; 2^3',
        ].join('\n'),
        utf8Sample: '10 PRINT “VIC–20”: REM 4 × 5 ≠ 19',
        expectedNormalizedUtf8: '10 PRINT "VIC-20": REM 4 * 5 <> 19',
    },
    'pet-4032': {
        exhibitId: 'pet-4032',
        keyboard: 'pet',
        dialect: 'Commodore BASIC 4.0 (PET 4032)',
        program: [
            '10 REM PET 4032: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "PET 4032 [BASIC 4]:"; (10-3)*2',
        ].join('\n'),
        utf8Sample: '10 PRINT “PET 4032 — Café”: REM 8 ÷ 2 ≤ 5',
        expectedNormalizedUtf8: '10 PRINT "PET 4032 - CAFE": REM 8 / 2 <= 5',
    },
    plus4: {
        exhibitId: 'plus4',
        keyboard: 'plus4',
        dialect: 'Commodore BASIC 3.5 (Plus/4)',
        program: [
            '10 REM PLUS/4: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "PLUS/4 [3.5]:"; 3^2',
        ].join('\n'),
        utf8Sample: '10 PRINT “Plus/4”: REM 9 ≥ 3 × 3',
        expectedNormalizedUtf8: '10 PRINT "PLUS/4": REM 9 >= 3 * 3',
    },
    c128: {
        exhibitId: 'c128',
        keyboard: 'c128',
        dialect: 'Commodore BASIC 7.0 (C128)',
        program: [
            '10 REM C128: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "C128 [7.0]:"; (6+4)/2',
        ].join('\n'),
        utf8Sample: '10 PRINT “C128 — 128K”: REM 2 × π',
        expectedNormalizedUtf8: '10 PRINT "C128 - 128K": REM 2 * PI',
    },
    'zx-spectrum-128': {
        exhibitId: 'zx-spectrum-128',
        keyboard: 'spectrum',
        dialect: 'Sinclair ZX Spectrum 128K BASIC',
        program: [
            '10 REM SPECTRUM: !@#$%&*()-+=:;,.< >/?^',
            '20 PRINT "ZX 128K: (2+3)*4="; (2+3)*4',
        ].join('\n'),
        utf8Sample: '10 PRINT “TK90X [Café]”: REM 6 ÷ 2 ≠ 4',
        expectedNormalizedUtf8: '10 PRINT "TK90X (Cafe)": REM 6 / 2 <> 4',
    },
    zx81: {
        exhibitId: 'zx81',
        keyboard: 'zx81',
        dialect: 'Sinclair ZX81 / TK82-C BASIC',
        program: [
            '10 REM ZX81: $()?><=+-*/;,.',
            '20 PRINT "TK82C: 2+3=";(2+3)',
        ].join('\n'),
        utf8Sample: '10 PRINT “TK82-C”: REM 4 × 2 = 8',
        expectedNormalizedUtf8: '10 PRINT "TK82-C": REM 4 * 2 = 8',
    },
    'cpc-6128': {
        exhibitId: 'cpc-6128',
        keyboard: 'cpc',
        dialect: 'Amstrad Locomotive BASIC 1.1 (CPC 464/6128)',
        program: [
            '10 REM CPC: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "AMSTRAD CPC [1.1]:"; (5+7)*2',
        ].join('\n'),
        utf8Sample: '10 PRINT “CPC 6128 — Olá!”: REM 10 ÷ 2 = 5',
        expectedNormalizedUtf8: '10 PRINT "CPC 6128 - Ola!": REM 10 / 2 = 5',
    },
    'atari-800xl': {
        exhibitId: 'atari-800xl',
        keyboard: 'atari800xl',
        dialect: 'Atari BASIC Rev. C (Atari 800XL)',
        program: [
            '10 REM ATARI: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "ATARI 800XL [REV C]:"; 2^4',
        ].join('\n'),
        utf8Sample: '10 PRINT “Atari 800XL”: REM 3 × 3 ≠ 8',
        expectedNormalizedUtf8: '10 PRINT "ATARI 800XL": REM 3 * 3 <> 8',
    },
    'bbc-b': {
        exhibitId: 'bbc-b',
        keyboard: 'bbc',
        dialect: 'Acorn BBC BASIC II / IV (BBC B / Master 128)',
        program: [
            '10 REM BBC: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "BBC MICRO [BASIC]: "; (8+4)*3',
        ].join('\n'),
        utf8Sample: '10 PRINT “BBC Micro — UK”: REM 6 ÷ 2 ≤ 4',
        expectedNormalizedUtf8: '10 PRINT "BBC Micro - UK": REM 6 / 2 <= 4',
    },
    msx1: {
        exhibitId: 'msx1',
        keyboard: 'msx',
        dialect: 'MSX-BASIC 1.0 / 2.0 / 3.0 (MSX1 / MSX2)',
        program: [
            '10 REM MSX: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "EXPERT XP-800 [MSX]:"; (9-4)*5',
        ].join('\n'),
        utf8Sample: '10 PRINT “Gradiente Expert — Olá!”: REM 2 × 5 ≠ 9',
        expectedNormalizedUtf8: '10 PRINT "Gradiente Expert - Ola!": REM 2 * 5 <> 9',
    },
    apple2e: {
        exhibitId: 'apple2e',
        keyboard: 'apple2e',
        dialect: 'Applesoft BASIC (Apple IIe / Unitron AP II)',
        program: [
            '10 REM APPLE IIE: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "APPLE IIE [APPLESOFT]: "; (7+3)*2',
        ].join('\n'),
        utf8Sample: '10 PRINT “Apple //e — Café”: REM 8 ÷ 4 = 2',
        expectedNormalizedUtf8: '10 PRINT "Apple //e - Cafe": REM 8 / 4 = 2',
    },
    dragon32: {
        exhibitId: 'dragon32',
        keyboard: 'dragon32',
        dialect: 'Microsoft 6809 Color BASIC (Dragon 32/64)',
        program: [
            '10 REM DRAGON: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "DRAGON 32 [6809]:"; (4+6)*2',
        ].join('\n'),
        utf8Sample: '10 PRINT “Dragon 32 — Wales”: REM 5 × 2 ≠ 11',
        expectedNormalizedUtf8: '10 PRINT "DRAGON 32 - WALES": REM 5 * 2 <> 11',
    },
    coco2: {
        exhibitId: 'coco2',
        keyboard: 'coco2',
        dialect: 'Extended Color BASIC 1.1 (CoCo 2 / CP-400 Color)',
        program: [
            '10 REM COCO2: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "CP-400 COLOR [6809]:"; (6+2)*3',
        ].join('\n'),
        utf8Sample: '10 PRINT “Prológica CP-400”: REM 12 ÷ 3 = 4',
        expectedNormalizedUtf8: '10 PRINT "PROLOGICA CP-400": REM 12 / 3 = 4',
    },
    'trs80-m3': {
        exhibitId: 'trs80-m3',
        keyboard: 'trs80',
        dialect: 'TRS-80 Level II BASIC (Model III / Prológica CP-500)',
        program: [
            '10 REM TRS-80: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "CP-500 [MODEL III]:"; (10+5)*2',
        ].join('\n'),
        utf8Sample: '10 PRINT “Prológica CP-500 — Olá!”: REM 3 × 4 ≠ 10',
        expectedNormalizedUtf8: '10 PRINT "PROLOGICA CP-500 - OLA!": REM 3 * 4 <> 10',
    },
    'oric-atmos': {
        exhibitId: 'oric-atmos',
        keyboard: 'oric',
        dialect: 'Oric Extended BASIC 1.1 (Oric Atmos)',
        program: [
            '10 REM ORIC: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "ORIC ATMOS [1.1]:"; (3+5)*2',
        ].join('\n'),
        utf8Sample: '10 PRINT “Oric Atmos — Paris”: REM 9 ÷ 3 = 3',
        expectedNormalizedUtf8: '10 PRINT "Oric Atmos - Paris": REM 9 / 3 = 3',
    },
};

export const EXHIBIT_TO_FIXTURE = {
    'pet-4032': 'pet-4032',
    'trs80-m3': 'trs80-m3',
    vic20: 'vic20',
    zx81: 'zx81',
    'bbc-b': 'bbc-b',
    'bbc-master': 'bbc-b',
    c64: 'c64',
    'zx-spectrum-48': 'zx-spectrum-128',
    'zx-spectrum-128': 'zx-spectrum-128',
    dragon32: 'dragon32',
    apple2e: 'apple2e',
    coco2: 'coco2',
    'atari-800xl': 'atari-800xl',
    msx1: 'msx1',
    msx2: 'msx1',
    plus4: 'plus4',
    'oric-atmos': 'oric-atmos',
    'cpc-464': 'cpc-6128',
    'cpc-6128': 'cpc-6128',
    c128: 'c128',
};

// Symbolic vs Positional keyboard translation, reference-counted combo dispatching,
// custom per-machine host remapping, and Clipboard Paste BASIC injector.

const COMMON_BASE = {
    ' ': { code: 'Space' },
    '\n': { code: 'Enter' },
    '\t': { code: 'Tab' },
    '\b': { code: 'Backspace' },
};

function asciiTable(overrides = {}, uppercaseOnly = false) {
    const map = { ...COMMON_BASE };
    for (let c = 65; c <= 90; c++) {
        const upper = String.fromCharCode(c);
        const lower = upper.toLowerCase();
        map[lower] = { code: `Key${upper}`, shift: false };
        map[upper] = { code: `Key${upper}`, shift: !uppercaseOnly };
    }
    for (let d = 0; d <= 9; d++) {
        map[String(d)] = { code: `Digit${d}`, shift: false };
    }
    const defaultSymbols = {
        '!': { code: 'Digit1', shift: true },
        '@': { code: 'Digit2', shift: true },
        '#': { code: 'Digit3', shift: true },
        '$': { code: 'Digit4', shift: true },
        '%': { code: 'Digit5', shift: true },
        '^': { code: 'Digit6', shift: true },
        '&': { code: 'Digit7', shift: true },
        '*': { code: 'Digit8', shift: true },
        '(': { code: 'Digit9', shift: true },
        ')': { code: 'Digit0', shift: true },
        '-': { code: 'Minus', shift: false },
        '_': { code: 'Minus', shift: true },
        '=': { code: 'Equal', shift: false },
        '+': { code: 'Equal', shift: true },
        '[': { code: 'BracketLeft', shift: false },
        ']': { code: 'BracketRight', shift: false },
        ';': { code: 'Semicolon', shift: false },
        ':': { code: 'Semicolon', shift: true },
        "'": { code: 'Quote', shift: false },
        '"': { code: 'Quote', shift: true },
        ',': { code: 'Comma', shift: false },
        '<': { code: 'Comma', shift: true },
        '.': { code: 'Period', shift: false },
        '>': { code: 'Period', shift: true },
        '/': { code: 'Slash', shift: false },
        '?': { code: 'Slash', shift: true },
        '\\': { code: 'Backslash', shift: false },
    };
    return { ...map, ...defaultSymbols, ...overrides };
}

// Commodore PET 3032B/4032B Business Keyboard (empirically verified against vice_xpet)
const PET_4032B_OVERRIDES = {
    '"': { code: 'Digit2', shift: true },
    '#': { code: 'Digit3', shift: true },
    '$': { code: 'Digit4', shift: true },
    '%': { code: 'Digit5', shift: true },
    '&': { code: 'Digit6', shift: true },
    "'": { code: 'Digit7', shift: true },
    '(': { code: 'Digit8', shift: true },
    ')': { code: 'Digit9', shift: true },
    ':': { code: 'Minus', shift: false },
    '*': { code: 'Minus', shift: true },
    '-': { code: 'Equal', shift: false },
    '=': { code: 'Equal', shift: true },
    ';': { code: 'Semicolon', shift: false },
    '+': { code: 'Semicolon', shift: true },
    '@': { code: 'Quote', shift: false },
    '[': { code: 'BracketLeft', shift: false },
    ']': { code: 'BracketRight', shift: false },
    '^': { code: 'Delete', shift: false },
    '£': { code: 'Insert', shift: false },
};

// Commodore shifted-number & punctuation layout (C64, VIC-20, C128, Plus/4)
const COMMODORE_OVERRIDES = {
    '"': { code: 'Digit2', shift: true },
    '#': { code: 'Digit3', shift: true },
    '$': { code: 'Digit4', shift: true },
    '%': { code: 'Digit5', shift: true },
    '&': { code: 'Digit6', shift: true },
    "'": { code: 'Digit7', shift: true },
    '(': { code: 'Digit8', shift: true },
    ')': { code: 'Digit9', shift: true },
    '+': { code: 'Minus', shift: false },
    '-': { code: 'Equal', shift: false },
    '@': { code: 'BracketLeft', shift: false },
    '*': { code: 'BracketRight', shift: false },
    ':': { code: 'Semicolon', shift: false },
    '[': { code: 'Semicolon', shift: true },
    ';': { code: 'Quote', shift: false },
    ']': { code: 'Quote', shift: true },
    '=': { code: 'Backslash', shift: false },
    '^': { code: 'Delete', shift: false },
    '£': { code: 'Insert', shift: false },
    '\\': null,
    '_': null,
};

// ZX Spectrum uses Symbol Shift (mapped to ControlRight in Fuse) for punctuation
const SPECTRUM_OVERRIDES = {
    '!': { code: 'Digit1', sym: true },
    '@': { code: 'Digit2', sym: true },
    '#': { code: 'Digit3', sym: true },
    '$': { code: 'Digit4', sym: true },
    '%': { code: 'Digit5', sym: true },
    '&': { code: 'Digit6', sym: true },
    "'": { code: 'Digit7', sym: true },
    '(': { code: 'Digit8', sym: true },
    ')': { code: 'Digit9', sym: true },
    '_': { code: 'Digit0', sym: true },
    '"': { code: 'KeyP', sym: true },
    ';': { code: 'KeyO', sym: true },
    ':': { code: 'KeyZ', sym: true },
    ',': { code: 'KeyN', sym: true },
    '.': { code: 'KeyM', sym: true },
    '=': { code: 'KeyL', sym: true },
    '+': { code: 'KeyK', sym: true },
    '-': { code: 'KeyJ', sym: true },
    '*': { code: 'KeyB', sym: true },
    '/': { code: 'KeyV', sym: true },
    '<': { code: 'KeyR', sym: true },
    '>': { code: 'KeyT', sym: true },
    '?': { code: 'KeyC', sym: true },
    '^': { code: 'KeyH', sym: true },
    '£': { code: 'KeyX', sym: true },
};

// BBC Micro / Acorn layout
const BBC_OVERRIDES = {
    '"': { code: 'Digit2', shift: true },
    '&': { code: 'Digit6', shift: true },
    "'": { code: 'Digit7', shift: true },
    '(': { code: 'Digit8', shift: true },
    ')': { code: 'Digit9', shift: true },
    '-': { code: 'Minus', shift: false },
    '=': { code: 'Minus', shift: true },
    '^': { code: 'Equal', shift: false },
    '~': { code: 'Equal', shift: true },
    '@': { code: 'BracketLeft', shift: false },
    '|': { code: 'BracketLeft', shift: true },
    '[': { code: 'BracketRight', shift: false },
    ']': { code: 'Backslash', shift: false },
    ';': { code: 'Semicolon', shift: false },
    '+': { code: 'Semicolon', shift: true },
    ':': { code: 'Quote', shift: false },
    '*': { code: 'Quote', shift: true },
};

// Amstrad CPC layout (verified against cap32 libretro retro_events.c)
const CPC_OVERRIDES = {
    '"': { code: 'Digit2', shift: true },
    '&': { code: 'Digit6', shift: true },
    "'": { code: 'Digit7', shift: true },
    '(': { code: 'Digit8', shift: true },
    ')': { code: 'Digit9', shift: true },
    '_': { code: 'Digit0', shift: true },
    '-': { code: 'Minus', shift: false },
    '=': { code: 'Minus', shift: true },
    '^': { code: 'Equal', shift: false },
    '£': { code: 'Equal', shift: true },
    '@': { code: 'BracketLeft', shift: false },
    '|': { code: 'BracketLeft', shift: true },
    '[': { code: 'BracketRight', shift: false },
    ']': { code: 'Backslash', shift: false },
    ':': { code: 'Semicolon', shift: false },
    '*': { code: 'Semicolon', shift: true },
    ';': { code: 'Quote', shift: false },
    '+': { code: 'Quote', shift: true },
};

// Atari 800XL layout (verified against atari800 libretro/platform.c)
const ATARI800_OVERRIDES = {
    '"': { code: 'Digit2', shift: true },
    '&': { code: 'Digit6', shift: true },
    "'": { code: 'Digit7', shift: true },
    '@': { code: 'Digit8', shift: true },
    '(': { code: 'Digit9', shift: true },
    ')': { code: 'Digit0', shift: true },
    '-': { code: 'Minus', shift: false },
    '=': { code: 'Equal', shift: false },
    '+': { code: 'SymPlus', shift: false },
    '*': { code: 'SymAsterisk', shift: false },
    '^': { code: 'SymAsterisk', shift: true },
    '<': { code: 'SymLess', shift: false },
    '>': { code: 'SymGreater', shift: false },
    '_': { code: 'SymUnderscore', shift: false },
    '\\': { code: 'SymPlus', shift: true },
    '|': { code: 'Backslash', shift: true },
};

// Commodore Plus/4 uses Shift+0 for '^' (up-arrow) instead of Delete
const PLUS4_OVERRIDES = {
    ...COMMODORE_OVERRIDES,
    '^': { code: 'Digit0', shift: true },
};

const TABLES = {
    pet: asciiTable(PET_4032B_OVERRIDES, true),
    c64: asciiTable(COMMODORE_OVERRIDES, true),
    c128: asciiTable(COMMODORE_OVERRIDES, true),
    plus4: asciiTable(PLUS4_OVERRIDES, true),
    spectrum: asciiTable(SPECTRUM_OVERRIDES, false),
    zx81: asciiTable({
        '"': { code: 'KeyP', shift: true },
        '$': { code: 'KeyU', shift: true },
        '=': { code: 'KeyL', shift: true },
        '+': { code: 'KeyK', shift: true },
        '-': { code: 'KeyJ', shift: true },
        '*': { code: 'KeyB', shift: true },
        '/': { code: 'KeyV', shift: true },
        '(': { code: 'KeyI', shift: true },
        ')': { code: 'KeyO', shift: true },
        '<': { code: 'KeyN', shift: true },
        '>': { code: 'KeyM', shift: true },
        ',': { code: 'Comma', shift: false },
        '.': { code: 'Period', shift: false },
        ':': { code: 'KeyZ', shift: true },
        ';': { code: 'KeyX', shift: true },
        '?': { code: 'KeyC', shift: true },
    }, true),
    bbc: asciiTable(BBC_OVERRIDES, false),
    cpc: asciiTable(CPC_OVERRIDES, false),
    atari800xl: asciiTable(ATARI800_OVERRIDES, true),
    oric: asciiTable({}, false),
    dragon32: asciiTable({ '"': { code: 'Digit2', shift: true }, '&': { code: 'Digit6', shift: true }, "'": { code: 'Digit7', shift: true }, '(': { code: 'Digit8', shift: true }, ')': { code: 'Digit9', shift: true }, ':': { code: 'BracketLeft', shift: false }, '*': { code: 'BracketLeft', shift: true }, ';': { code: 'Semicolon', shift: false }, '+': { code: 'Semicolon', shift: true }, '-': { code: 'Minus', shift: false }, '=': { code: 'Minus', shift: true } }, true),
    coco2: asciiTable({ '"': { code: 'Digit2', shift: true }, '&': { code: 'Digit6', shift: true }, "'": { code: 'Digit7', shift: true }, '(': { code: 'Digit8', shift: true }, ')': { code: 'Digit9', shift: true }, ':': { code: 'BracketLeft', shift: false }, '*': { code: 'BracketLeft', shift: true }, ';': { code: 'Semicolon', shift: false }, '+': { code: 'Semicolon', shift: true }, '-': { code: 'Minus', shift: false }, '=': { code: 'Minus', shift: true } }, true),
    apple2e: asciiTable({}, false),
    msx: asciiTable({}, false),
    trs80: asciiTable({ '"': { code: 'Digit2', shift: true }, '&': { code: 'Digit6', shift: true }, "'": { code: 'Digit7', shift: true }, '(': { code: 'Digit8', shift: true }, ')': { code: 'Digit9', shift: true }, ':': { code: 'Semicolon', shift: false }, '*': { code: 'Semicolon', shift: true }, ';': { code: 'Quote', shift: false }, '+': { code: 'Quote', shift: true } }, true),
};

// Smart non-printable key defaults so real PC arrows & Backspace/Delete work intuitively
// even on vintage computers that lacked dedicated arrow/delete keys (e.g. ZX Spectrum, ZX81, PET/C64).
export const SPECIAL_KEY_DEFAULTS = {
    pet: { Delete: { code: 'Backspace' } },
    c64: { Delete: { code: 'Backspace' } },
    c128: { Delete: { code: 'Backspace' } },
    plus4: { Delete: { code: 'Backspace' } },
    spectrum: {
        ArrowLeft: { code: 'Digit5', shift: true },
        ArrowDown: { code: 'Digit6', shift: true },
        ArrowUp: { code: 'Digit7', shift: true },
        ArrowRight: { code: 'Digit8', shift: true },
        Backspace: { code: 'Digit0', shift: true },
        Delete: { code: 'Digit0', shift: true },
    },
    zx81: {
        ArrowLeft: { code: 'Digit5', shift: true },
        ArrowDown: { code: 'Digit6', shift: true },
        ArrowUp: { code: 'Digit7', shift: true },
        ArrowRight: { code: 'Digit8', shift: true },
        Backspace: { code: 'Digit0', shift: true },
        Delete: { code: 'Digit0', shift: true },
    },
    bbc: { Delete: { code: 'Backspace' } },
    dragon32: { Delete: { code: 'Backspace' } },
    coco2: { Delete: { code: 'Backspace' } },
    oric: { Delete: { code: 'Backspace' } },
    apple2e: { Delete: { code: 'Backspace' } },
    trs80: { Delete: { code: 'Backspace' } },
};

export function translateSpecialKey(keyboardType, code) {
    return SPECIAL_KEY_DEFAULTS[keyboardType]?.[code] || null;
}

export function translateCharacter(keyboardType, char) {
    const table = TABLES[keyboardType] || TABLES.c64;
    if (char === '\r') return table['\n'];
    return table[char] || table[char.toUpperCase()] || null;
}

const UTF_REPLACEMENTS = [
    [/[\u201C\u201D\u201E\u201F\u00AB\u00BB]/g, '"'],
    [/[\u2018\u2019\u201A\u201B\u00B4\u2032`]/g, "'"],
    [/[\u2013\u2014\u2015\u2212\u2010\u2011]/g, '-'],
    [/\u00D7/g, '*'],
    [/\u00F7/g, '/'],
    [/\u2260/g, '<>'],
    [/\u2264/g, '<='],
    [/\u2265/g, '>='],
    [/\u03C0/gi, 'PI'],
    [/\u2026/g, '...'],
    [/\u00DF/g, 'ss'],
    [/\u00A3/g, '#'],
    [/\u2190/g, '<-'],
    [/\u2192/g, '->'],
    [/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' '],
    [/[\u200B-\u200D\uFEFF]/g, ''],
    [/\t/g, '  '],
];

// Per-machine character-set sanitization so unsupported host punctuation never produces
// garbled PETSCII/VDG graphics blocks or silently triggers unrelated keys on paste.
const MACHINE_CHARSET_RULES = {
    // Commodore PETSCII (no { } _ ~ | \)
    pet: [[/\{/g, '('], [/\}/g, ')'], [/_/g, '-'], [/~/g, '-'], [/\|/g, '/'], [/\\/g, '/']],
    c64: [[/\{/g, '('], [/\}/g, ')'], [/_/g, '-'], [/~/g, '-'], [/\|/g, '/'], [/\\/g, '/']],
    c128: [[/\{/g, '('], [/\}/g, ')'], [/_/g, '-'], [/~/g, '-'], [/\|/g, '/'], [/\\/g, '/']],
    plus4: [[/\{/g, '('], [/\}/g, ')'], [/_/g, '-'], [/~/g, '-'], [/\|/g, '/'], [/\\/g, '/']],
    // Sinclair ZX Spectrum 40-key keyboard (no direct [ ] { } \ ~ keys in normal BASIC mode)
    spectrum: [[/[\[{]/g, '('], [/[\]}]/g, ')'], [/\\/g, '/'], [/~/g, '-']],
    // Sinclair ZX81 64-character set (A-Z, 0-9, space, " $ : ? ( ) > < = + - * / ; , .)
    zx81: [
        [/[\[{]/g, '('], [/[\]}]/g, ')'], [/'/g, '"'], [/[_~]/g, '-'], [/[|\\]/g, '/'],
        [/[^A-Z0-9 "\$:?\(\)><=+\-*/;,\.\n]/g, ' '],
    ],
    // Motorola 6847 VDG on Dragon 32/64 & TRS-80 CoCo 2 (uppercase ASCII, no { } _ ~ | \)
    dragon32: [[/\{/g, '('], [/\}/g, ')'], [/_/g, '-'], [/~/g, '-'], [/\|/g, '/'], [/\\/g, '/']],
    coco2: [[/\{/g, '('], [/\}/g, ')'], [/_/g, '-'], [/~/g, '-'], [/\|/g, '/'], [/\\/g, '/']],
    // TRS-80 Model III & Atari 8-bit ATASCII (uppercase-default BASIC, no { } ~ |)
    trs80: [[/\{/g, '('], [/\}/g, ')'], [/_/g, '-'], [/~/g, '-'], [/\|/g, '/']],
    atari800xl: [[/\{/g, '('], [/\}/g, ')'], [/~/g, '-']],
};

export function normalizePasteText(keyboardType, rawText) {
    let text = String(rawText ?? '').replace(/\r\n?/g, '\n');
    for (const [pattern, replacement] of UTF_REPLACEMENTS) {
        text = text.replace(pattern, replacement);
    }
    text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    text = text.replace(/[^\x20-\x7E\n]/g, '');
    if (['pet', 'c64', 'c128', 'plus4', 'zx81', 'dragon32', 'coco2', 'trs80', 'atari800xl'].includes(keyboardType)) {
        text = text.toUpperCase();
    }
    const rules = MACHINE_CHARSET_RULES[keyboardType];
    if (rules) {
        for (const [pattern, replacement] of rules) {
            text = text.replace(pattern, replacement);
        }
    }
    return text;
}

// Reference-counted key dispatcher so physical keys, virtual sticky modifiers,
// virtual macro keys, and Paste BASIC never prematurely release each other's held modifiers.
export function createKeyDispatcher(sendRaw) {
    const counts = new Map();
    const suppressed = new Map();

    function press(code, meta = {}) {
        if (!code) return;
        const prev = counts.get(code) || 0;
        counts.set(code, prev + 1);
        if (prev === 0 && !(suppressed.get(code) > 0)) {
            sendRaw?.(code, true, meta);
        }
    }

    function release(code, meta = {}) {
        if (!code) return;
        const prev = counts.get(code) || 0;
        if (prev <= 0) return;
        const next = prev - 1;
        if (next === 0) {
            counts.delete(code);
            if (!(suppressed.get(code) > 0)) {
                sendRaw?.(code, false, meta);
            }
        } else {
            counts.set(code, next);
        }
    }

    function suppress(code, active, meta = {}) {
        if (!code) return;
        const prev = suppressed.get(code) || 0;
        if (active) {
            suppressed.set(code, prev + 1);
            if (prev === 0 && (counts.get(code) || 0) > 0) {
                sendRaw?.(code, false, meta);
            }
        } else if (prev > 0) {
            const next = prev - 1;
            if (next === 0) {
                suppressed.delete(code);
                if ((counts.get(code) || 0) > 0) {
                    sendRaw?.(code, true, meta);
                }
            } else {
                suppressed.set(code, next);
            }
        }
    }

    function releaseAll() {
        for (const [code, count] of counts.entries()) {
            if (count > 0 && !(suppressed.get(code) > 0)) {
                sendRaw?.(code, false, { reset: true });
            }
        }
        counts.clear();
        suppressed.clear();
    }

    return {
        press,
        release,
        suppress,
        releaseAll,
        isHeld: code => (counts.get(code) || 0) > 0 && !(suppressed.get(code) > 0),
    };
}

export function createPasteInjector(keyboardType, sendKey) {
    let cancelled = false;
    let active = false;

    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

    async function tapStep(step, charDelayMs) {
        const hasMod = Boolean(step.shift || step.sym || step.ctrl);
        const minHold = keyboardType === 'zx81' ? 95 : 55;
        const minGap = keyboardType === 'zx81' ? 85 : 42;
        const modLead = Math.max(keyboardType === 'zx81' ? 65 : 45, Math.floor(charDelayMs * 0.85));
        const holdMs = Math.max(minHold, Math.floor(charDelayMs * 1.1));
        const modTrail = Math.max(keyboardType === 'zx81' ? 60 : 42, Math.floor(charDelayMs * 0.8));
        const gapMs = Math.max(minGap, Math.floor(charDelayMs * 0.8));

        if (step.shift) sendKey('ShiftLeft', true, { symbolic: true });
        if (step.sym) sendKey('ControlRight', true, { symbolic: true });
        if (step.ctrl) sendKey('ControlLeft', true, { symbolic: true });
        if (hasMod) await sleep(modLead);

        sendKey(step.code, true, { symbolic: true });
        await sleep(holdMs);
        sendKey(step.code, false, { symbolic: true });

        if (hasMod) {
            await sleep(modTrail);
            if (step.ctrl) sendKey('ControlLeft', false, { symbolic: true });
            if (step.sym) sendKey('ControlRight', false, { symbolic: true });
            if (step.shift) sendKey('ShiftLeft', false, { symbolic: true });
        }
        await sleep(gapMs);
    }

    return {
        isActive: () => active,
        cancel() { cancelled = true; },
        async paste(rawText, { charDelayMs = 45, lineDelayMs = 180, onProgress } = {}) {
            if (active) throw new Error('Paste already in progress.');
            const text = normalizePasteText(keyboardType, rawText);
            if (!text.length) return 0;
            active = true;
            cancelled = false;
            let sent = 0;
            try {
                for (let i = 0; i < text.length; i++) {
                    if (cancelled) break;
                    const ch = text[i];
                    const step = translateCharacter(keyboardType, ch);
                    if (step) {
                        await tapStep(step, charDelayMs);
                        sent++;
                        if (ch === '\n') await sleep(lineDelayMs);
                    }
                    onProgress?.(i + 1, text.length);
                }
            } finally {
                active = false;
            }
            return sent;
        },
    };
}

export function createKeyboardController(exhibit, { onKey, onHighlight, customKeymap = null }) {
    let mode = 'symbolic'; // 'symbolic' | 'positional'
    const dispatcher = createKeyDispatcher((code, down, meta) => {
        onKey?.(code, down, meta);
        onHighlight?.(code, down);
    });
    const pressedPhysical = new Map(); // event.code -> { codes, suppressCodes, highlightCode, isCustomMod }
    const activeCustomModifiers = new Set();

    function pressStep(step, meta, { suppressShift = false, highlightCode = null, isCustomMod = false } = {}) {
        const suppressCodes = [];
        if (suppressShift) {
            for (const sh of ['ShiftLeft', 'ShiftRight']) {
                dispatcher.suppress(sh, true, meta);
                suppressCodes.push(sh);
            }
        }
        const codes = [];
        if (step.shift) { dispatcher.press('ShiftLeft', meta); codes.push('ShiftLeft'); }
        if (step.sym) { dispatcher.press('ControlRight', meta); codes.push('ControlRight'); }
        if (step.ctrl) { dispatcher.press('ControlLeft', meta); codes.push('ControlLeft'); }
        if (step.code) { dispatcher.press(step.code, meta); codes.push(step.code); }
        if (highlightCode && highlightCode !== step.code) onHighlight?.(highlightCode, true);
        return { codes, suppressCodes, highlightCode, isCustomMod };
    }

    function releaseEntry(entry, meta = {}) {
        if (!entry) return;
        for (let i = entry.codes.length - 1; i >= 0; i--) {
            dispatcher.release(entry.codes[i], meta);
        }
        for (const sc of entry.suppressCodes || []) {
            dispatcher.suppress(sc, false, meta);
        }
        if (entry.highlightCode && !entry.codes.includes(entry.highlightCode)) {
            onHighlight?.(entry.highlightCode, false);
        }
    }

    function handleKeyDown(event) {
        if (event.metaKey || (event.ctrlKey && event.shiftKey && (event.code === 'KeyV' || event.code === 'KeyC'))) return false;
        if (event.repeat) return true;

        const meta = { mode, key: event.key };

        // 1. User's custom host remapping ALWAYS takes top priority in both modes
        const custom = customKeymap?.resolveHostKey(event.code);
        if (custom) {
            if (custom.unbound) {
                pressedPhysical.set(event.code, { codes: [], suppressCodes: [], highlightCode: null });
                return true;
            }
            const entry = pressStep(custom.emits, meta, {
                highlightCode: custom.key.code,
                isCustomMod: custom.isModifier,
            });
            if (custom.isModifier) activeCustomModifiers.add(event.code);
            pressedPhysical.set(event.code, entry);
            return true;
        }

        // 2. Positional mode passes raw physical keys straight through
        if (mode === 'positional') {
            pressedPhysical.set(event.code, pressStep({ code: event.code }, meta));
            return true;
        }

        // 3. Resolve international / US-Intl / ABNT2 dead keys (" ' ^ ~ `) to their intended ASCII char
        // so typing quotes or carets works immediately on the first keypress across all 19 vintage systems.
        const DEAD_KEY_FALLBACK = {
            Quote: ["'", '"'],
            Backquote: ['`', '~'],
            Digit6: ['6', '^'],
            BracketLeft: ["'", '`'],
        };
        const resolvedKey = (event.key === 'Dead' && DEAD_KEY_FALLBACK[event.code])
            ? DEAD_KEY_FALLBACK[event.code][event.shiftKey ? 1 : 0]
            : event.key;

        // 4. When holding CTRL, ALT (FUNCT/GRAPH/Open-Apple), or a custom vintage modifier,
        // send the vintage key code directly so combinations (Ctrl+C, Alt+P, SYM+P, Shift+BREAK) work cleanly!
        const altGraph = typeof event.getModifierState === 'function' && event.getModifierState('AltGraph');
        const comboActive = activeCustomModifiers.size > 0 || ((event.ctrlKey || event.altKey) && !altGraph);

        if (resolvedKey.length > 1 || comboActive) {
            const special = translateSpecialKey(exhibit.keyboard, event.code);
            const step = special || { code: event.code };
            pressedPhysical.set(event.code, pressStep(step, meta, { highlightCode: event.code }));
            return true;
        }

        // 5. Symbolic printable character translation
        const mapped = translateCharacter(exhibit.keyboard, resolvedKey);
        if (!mapped) {
            pressedPhysical.set(event.code, pressStep({ code: event.code }, meta));
            return true;
        }
        const suppressShift = Boolean(event.shiftKey && !mapped.shift);
        pressedPhysical.set(event.code, pressStep(mapped, meta, { suppressShift }));
        return true;
    }

    function handleKeyUp(event) {
        activeCustomModifiers.delete(event.code);
        const entry = pressedPhysical.get(event.code);
        if (entry) {
            releaseEntry(entry, { mode, key: event.key });
            pressedPhysical.delete(event.code);
            return true;
        }
        dispatcher.release(event.code, { mode, key: event.key });
        return true;
    }

    function releaseAll() {
        pressedPhysical.clear();
        activeCustomModifiers.clear();
        dispatcher.releaseAll();
    }

    return {
        getMode: () => mode,
        setMode(next) {
            releaseAll();
            mode = next === 'positional' ? 'positional' : 'symbolic';
        },
        dispatcher,
        handleKeyDown,
        handleKeyUp,
        releaseAll,
        paster: createPasteInjector(exhibit.keyboard, (code, down, meta) => {
            if (down) dispatcher.press(code, meta);
            else dispatcher.release(code, meta);
        }),
    };
}

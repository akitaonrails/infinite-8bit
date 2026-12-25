// Symbolic vs Positional keyboard translation + Clipboard Paste BASIC injector.

// Maps printable ASCII characters to vintage keyboard matrix events { code, shift, sym, ctrl }.
// "symbolic" mode lets users type " : ( ) = * naturally on modern keyboards without hunting.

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

// Commodore shifted-number & punctuation layout (C64, VIC-20, PET, C128, Plus/4)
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
};

// ZX Spectrum uses Symbol Shift (mapped to ControlRight / AltRight in Fuse) for punctuation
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
    '[': { code: 'BracketRight', shift: false },
    ';': { code: 'Semicolon', shift: false },
    '+': { code: 'Semicolon', shift: true },
    ':': { code: 'Quote', shift: false },
    '*': { code: 'Quote', shift: true },
};

// Amstrad CPC layout
const CPC_OVERRIDES = {
    '"': { code: 'Digit2', shift: true },
    '&': { code: 'Digit6', shift: true },
    "'": { code: 'Digit7', shift: true },
    '(': { code: 'Digit8', shift: true },
    ')': { code: 'Digit9', shift: true },
    '-': { code: 'Minus', shift: false },
    '=': { code: 'Minus', shift: true },
    '^': { code: 'Equal', shift: false },
    '@': { code: 'BracketLeft', shift: false },
    '[': { code: 'BracketRight', shift: false },
    ':': { code: 'Semicolon', shift: false },
    '*': { code: 'Semicolon', shift: true },
    ';': { code: 'Quote', shift: false },
    '+': { code: 'Quote', shift: true },
};

const TABLES = {
    pet: asciiTable(COMMODORE_OVERRIDES, true),
    c64: asciiTable(COMMODORE_OVERRIDES, true),
    c128: asciiTable(COMMODORE_OVERRIDES, false),
    plus4: asciiTable(COMMODORE_OVERRIDES, true),
    spectrum: asciiTable(SPECTRUM_OVERRIDES, false),
    zx81: asciiTable({ '"': { code: 'KeyP', shift: true }, '=': { code: 'KeyL', shift: true }, '+': { code: 'KeyK', shift: true }, '-': { code: 'KeyJ', shift: true }, '*': { code: 'KeyB', shift: true }, '/': { code: 'KeyV', shift: true }, '(': { code: 'KeyI', shift: true }, ')': { code: 'KeyO', shift: true }, ',': { code: 'Period', shift: true }, '.': { code: 'Period', shift: false }, ':': { code: 'KeyZ', shift: true }, ';': { code: 'KeyX', shift: true }, '?': { code: 'KeyC', shift: true } }, true),
    bbc: asciiTable(BBC_OVERRIDES, false),
    cpc: asciiTable(CPC_OVERRIDES, false),
    atari800xl: asciiTable({ '"': { code: 'Digit2', shift: true }, '&': { code: 'Digit6', shift: true }, "'": { code: 'Digit7', shift: true }, '(': { code: 'Digit9', shift: true }, ')': { code: 'Digit0', shift: true }, '*': { code: 'Quote', shift: false }, '+': { code: 'BracketRight', shift: false }, '-': { code: 'Minus', shift: false }, '=': { code: 'Equal', shift: false } }, false),
    oric: asciiTable({}, false),
    dragon32: asciiTable({ '"': { code: 'Digit2', shift: true }, '&': { code: 'Digit6', shift: true }, "'": { code: 'Digit7', shift: true }, '(': { code: 'Digit8', shift: true }, ')': { code: 'Digit9', shift: true }, ':': { code: 'BracketLeft', shift: false }, '*': { code: 'BracketLeft', shift: true }, ';': { code: 'Semicolon', shift: false }, '+': { code: 'Semicolon', shift: true }, '-': { code: 'Minus', shift: false }, '=': { code: 'Minus', shift: true } }, true),
    apple2e: asciiTable({}, false),
    msx: asciiTable({}, false),
    trs80: asciiTable({ '"': { code: 'Digit2', shift: true }, '&': { code: 'Digit6', shift: true }, "'": { code: 'Digit7', shift: true }, '(': { code: 'Digit8', shift: true }, ')': { code: 'Digit9', shift: true }, ':': { code: 'Semicolon', shift: false }, '*': { code: 'Semicolon', shift: true }, ';': { code: 'Quote', shift: false }, '+': { code: 'Quote', shift: true } }, true),
};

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
    [/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' '],
    [/[\u200B-\u200D\uFEFF]/g, ''],
    [/\t/g, '  '],
];

export function normalizePasteText(keyboardType, rawText) {
    let text = String(rawText ?? '').replace(/\r\n?/g, '\n');
    for (const [pattern, replacement] of UTF_REPLACEMENTS) {
        text = text.replace(pattern, replacement);
    }
    // Strip diacritics from accented Latin letters (e.g. áàâãçéêíóôõúñü -> aaaaceeiooounu)
    text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // Keep only printable ASCII + newline so unsupported Unicode never jams vintage key scanners
    text = text.replace(/[^\x20-\x7E\n]/g, '');
    // Machines whose BASIC prompt is uppercase-primary
    if (['pet', 'c64', 'plus4', 'zx81', 'dragon32', 'trs80'].includes(keyboardType)) {
        return text.toUpperCase();
    }
    return text;
}

export function createPasteInjector(keyboardType, sendKey) {
    let cancelled = false;
    let active = false;

    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

    async function tapStep(step, charDelayMs) {
        // 50 Hz PAL / 60 Hz NTSC 8-bit matrix scanners poll every 16-20ms; hold >= 2.5 frames so no key is dropped
        const hasMod = Boolean(step.shift || step.sym || step.ctrl);
        const modLead = Math.max(45, Math.floor(charDelayMs * 0.85));
        const holdMs = Math.max(55, Math.floor(charDelayMs * 1.1));
        const modTrail = Math.max(42, Math.floor(charDelayMs * 0.8));
        const gapMs = Math.max(42, Math.floor(charDelayMs * 0.8));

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

export function createKeyboardController(exhibit, { onKey, onHighlight }) {
    let mode = 'symbolic'; // 'symbolic' | 'positional'
    const pressedPhysical = new Map(); // event.code -> { code, shift, sym, ctrl }

    function emit(code, down, meta = {}) {
        onKey?.(code, down, meta);
        onHighlight?.(code, down);
    }

    function releaseEntry(entry) {
        if (!entry) return;
        emit(entry.code, false, { mode });
        if (entry.sym) emit('ControlRight', false, { mode });
        if (entry.shift) emit('ShiftLeft', false, { mode });
        if (entry.ctrl) emit('ControlLeft', false, { mode });
    }

    function handleKeyDown(event) {
        if (event.metaKey || (event.ctrlKey && event.shiftKey && event.code === 'KeyV')) return false;
        if (event.repeat) return true;
        if (mode === 'positional' || event.key.length > 1) {
            emit(event.code, true, { mode, key: event.key });
            pressedPhysical.set(event.code, { code: event.code });
            return true;
        }
        const mapped = translateCharacter(exhibit.keyboard, event.key);
        if (!mapped) {
            emit(event.code, true, { mode, key: event.key });
            pressedPhysical.set(event.code, { code: event.code });
            return true;
        }
        // Release host Shift temporarily if target key must be unshifted on vintage machine
        if (event.shiftKey && !mapped.shift) emit('ShiftLeft', false, { mode });
        if (mapped.shift) emit('ShiftLeft', true, { mode });
        if (mapped.sym) emit('ControlRight', true, { mode });
        if (mapped.ctrl) emit('ControlLeft', true, { mode });
        emit(mapped.code, true, { mode, key: event.key });
        pressedPhysical.set(event.code, mapped);
        return true;
    }

    function handleKeyUp(event) {
        const entry = pressedPhysical.get(event.code);
        if (entry) {
            releaseEntry(entry);
            pressedPhysical.delete(event.code);
            return true;
        }
        emit(event.code, false, { mode, key: event.key });
        return true;
    }

    function releaseAll() {
        for (const entry of pressedPhysical.values()) releaseEntry(entry);
        pressedPhysical.clear();
    }

    return {
        getMode: () => mode,
        setMode(next) {
            releaseAll();
            mode = next === 'positional' ? 'positional' : 'symbolic';
        },
        handleKeyDown,
        handleKeyUp,
        releaseAll,
        paster: createPasteInjector(exhibit.keyboard, (code, down, meta) => emit(code, down, meta)),
    };
}

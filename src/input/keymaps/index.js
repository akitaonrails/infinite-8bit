// Interactive 3D-flipping visual keyboard maps for all 19 8-bit microcomputers.
// Front face: authentic vintage legends with multi-modifier combos (1-shot latch + double-click lock)
// and reliable 50Hz-safe dwell timing.
// Back face: animated 3D flip revealing real PC keyboard bindings with click-to-remap customization
// saved in browser storage.

import { createCustomKeymapStore, formatHostCode } from '../custom-keymap.js';

const k = (label, code, opts = {}) => ({ label, code, w: opts.w || 1, ...opts });

export const KEYBOARD_LAYOUTS = {
    pet: {
        title: 'Commodore PET 4032B (Business Keyboard)',
        note: 'Arrows, Backspace (DEL), Home, Shift+Home (CLR), and Esc (RUN/STOP) map directly. Click Customize to remap.',
        theme: 'pet',
        rows: [
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k(':', 'Minus', { sub: '*' }), k('-', 'Equal', { sub: '=' }), k('CLR\nHOME', 'Home', { w: 1.4, accent: 'dark' }), k('INST\nDEL', 'Backspace', { w: 1.4, accent: 'dark' })],
            [k('TAB', 'Tab', { w: 1.3, accent: 'dark' }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('[', 'BracketLeft'), k(']', 'BracketRight'), k('↑', 'ArrowUp', { accent: 'dark' })],
            [k('RUN\nSTOP', 'Escape', { w: 1.5, accent: 'red' }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon', { sub: '+' }), k('@', 'Quote'), k('RETURN', 'Enter', { w: 2.1, accent: 'dark' })],
            [k('SHIFT', 'ShiftLeft', { w: 1.8, sticky: true, accent: 'dark' }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('SHIFT', 'ShiftRight', { w: 1.5, sticky: true, accent: 'dark' }), k('←', 'ArrowLeft', { accent: 'dark' }), k('↓', 'ArrowDown', { accent: 'dark' }), k('→', 'ArrowRight', { accent: 'dark' })],
            [k('SPACE', 'Space', { w: 10 })],
        ],
    },
    c64: {
        title: 'Commodore 64 / VIC-20 Keyboard',
        note: 'C= (Tab), CTRL, and SHIFT can be combined (e.g. C=+SHIFT toggles case, SHIFT+CLR/HOME clears screen). Double-click a modifier to lock.',
        theme: 'c64',
        rows: [
            [k('←', 'Backquote'), k('1', 'Digit1', { sub: 'BLK !' }), k('2', 'Digit2', { sub: 'WHT "' }), k('3', 'Digit3', { sub: 'RED #' }), k('4', 'Digit4', { sub: 'CYN $' }), k('5', 'Digit5', { sub: 'PUR %' }), k('6', 'Digit6', { sub: 'GRN &' }), k('7', 'Digit7', { sub: "BLU '" }), k('8', 'Digit8', { sub: 'YEL (' }), k('9', 'Digit9', { sub: 'RVS )' }), k('0', 'Digit0', { sub: 'OFF' }), k('+', 'Minus'), k('-', 'Equal'), k('£', 'Insert'), k('CLR\nHOME', 'Home', { w: 1.2 }), k('INST\nDEL', 'Backspace', { w: 1.2 }), k('F1/F2', 'F1', { w: 1.2, accent: 'grey' })],
            [k('CTRL', 'ControlLeft', { w: 1.4, sticky: true }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft'), k('*', 'BracketRight'), k('↑', 'ArrowUp', { accent: 'dark' }), k('RESTORE', 'PageUp', { w: 1.7, accent: 'dark' }), k('F3/F4', 'F3', { w: 1.2, accent: 'grey' })],
            [k('RUN\nSTOP', 'Escape', { w: 1.2, accent: 'red' }), k('SHIFT\nLOCK', 'CapsLock', { w: 1.1, sticky: true, lockable: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(':', 'Semicolon', { sub: '[' }), k(';', 'Quote', { sub: ']' }), k('=', 'Backslash'), k('RETURN', 'Enter', { w: 2.1 }), k('F5/F6', 'F5', { w: 1.2, accent: 'grey' })],
            [k('C=', 'Tab', { w: 1.3, sticky: true, accent: 'blue' }), k('SHIFT', 'ShiftLeft', { w: 1.5, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('←', 'ArrowLeft', { accent: 'dark' }), k('↓', 'ArrowDown', { accent: 'dark' }), k('→', 'ArrowRight', { accent: 'dark' }), k('F7/F8', 'F7', { w: 1.2, accent: 'grey' })],
            [k('SPACE', 'Space', { w: 10 })],
        ],
    },
    plus4: {
        title: 'Commodore Plus/4 Keyboard (TED / BASIC 3.5)',
        note: 'F1–F3 & HELP sit along the top. Both Left and Right Shift work automatically; F1 launches the built-in 3-Plus-1 suite.',
        theme: 'c64',
        rows: [
            [k('ESC', 'Escape', { accent: 'grey' }), k('F1', 'F1', { w: 1.4, accent: 'grey' }), k('F2', 'F2', { w: 1.4, accent: 'grey' }), k('F3', 'F3', { w: 1.4, accent: 'grey' }), k('HELP', 'F4', { w: 1.5, accent: 'blue' }), k('CLR\nHOME', 'Home', { w: 1.4, accent: 'dark' }), k('INST\nDEL', 'Backspace', { w: 1.4, accent: 'dark' })],
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k('+', 'Minus'), k('-', 'Equal'), k('£', 'Insert'), k('↑', 'ArrowUp', { accent: 'dark' })],
            [k('CTRL', 'ControlLeft', { w: 1.4, sticky: true }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft'), k('*', 'BracketRight'), k('=', 'Backslash')],
            [k('RUN\nSTOP', 'Pause', { w: 1.4, accent: 'red' }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(':', 'Semicolon', { sub: '[' }), k(';', 'Quote', { sub: ']' }), k('RETURN', 'Enter', { w: 2.2 })],
            [k('C=', 'Tab', { w: 1.3, sticky: true, accent: 'blue' }), k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('←', 'ArrowLeft', { accent: 'dark' }), k('↓', 'ArrowDown', { accent: 'dark' }), k('→', 'ArrowRight', { accent: 'dark' })],
            [k('SPACE', 'Space', { w: 10 })],
        ],
    },
    c128: {
        title: 'Commodore 128 Keyboard (40/80 Col + Dual CPU)',
        note: '40/80 DISPLAY (F9) switches VIC-II & 80-col VDC. C= maps to RAlt (safe from OS Super key); type GO64 for C64 mode.',
        theme: 'c128',
        rows: [
            [k('ESC', 'Escape', { accent: 'grey' }), k('TAB', 'Tab', { accent: 'grey' }), k('ALT', 'AltLeft', { sticky: true, accent: 'grey' }), k('CAPS', 'CapsLock', { sticky: true, accent: 'grey' }), k('HELP', 'F11', { accent: 'grey' }), k('LINE\nFEED', 'F12', { accent: 'grey' }), k('40/80', 'F9', { accent: 'blue' }), k('NO\nSCRL', 'ScrollLock', { accent: 'grey' }), k('↑', 'ArrowUp'), k('↓', 'ArrowDown'), k('←', 'ArrowLeft'), k('→', 'ArrowRight')],
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k('+', 'Minus'), k('-', 'Equal'), k('CLR', 'Home'), k('DEL', 'Backspace', { w: 1.4 })],
            [k('CTRL', 'ControlLeft', { w: 1.3, sticky: true }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft'), k('*', 'BracketRight'), k('RESTORE', 'PageUp', { w: 1.6 })],
            [k('RUN\nSTOP', 'Pause', { w: 1.3, accent: 'red' }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(':', 'Semicolon', { sub: '[' }), k(';', 'Quote', { sub: ']' }), k('=', 'Backslash'), k('RETURN', 'Enter', { w: 2.0 })],
            [k('C=', 'AltRight', { w: 1.2, sticky: true, accent: 'blue' }), k('SHIFT', 'ShiftLeft', { w: 1.5, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('SPACE', 'Space', { w: 3.4 })],
        ],
    },
    spectrum: {
        title: 'Sinclair ZX Spectrum 48K / 128K Multi-Legend Keyboard',
        note: 'PC Arrows & Backspace auto-send CAPS SHIFT + 5/6/7/8/0. Combine CAPS SHIFT + SYM SHIFT for Extended Mode [E].',
        theme: 'spectrum',
        rows: [
            [k('1', 'Digit1', { sub: 'BLUE !', top: 'EDIT' }), k('2', 'Digit2', { sub: 'RED @', top: 'CAPS' }), k('3', 'Digit3', { sub: 'MAG #', top: 'TRUE V' }), k('4', 'Digit4', { sub: 'GRN $', top: 'INV V' }), k('5', 'Digit5', { sub: 'CYN %', top: '←' }), k('6', 'Digit6', { sub: 'YEL &', top: '↓' }), k('7', 'Digit7', { sub: "WHT '", top: '↑' }), k('8', 'Digit8', { sub: '(', top: '→' }), k('9', 'Digit9', { sub: ')', top: 'GRAPH' }), k('0', 'Digit0', { sub: '_', top: 'DELETE' }), k('DEL', 'Backspace', { w: 1.2, accent: 'dark', emits: { code: 'Digit0', shift: true } })],
            [k('Q', 'KeyQ', { sub: 'PLOT <=', top: 'SIN' }), k('W', 'KeyW', { sub: 'DRAW <>', top: 'COS' }), k('E', 'KeyE', { sub: 'REM >=', top: 'TAN' }), k('R', 'KeyR', { sub: 'RUN <', top: 'INT' }), k('T', 'KeyT', { sub: 'RAND >', top: 'RND' }), k('Y', 'KeyY', { sub: 'RET AND', top: 'STR$' }), k('U', 'KeyU', { sub: 'IF OR', top: 'CHR$' }), k('I', 'KeyI', { sub: 'INP AT', top: 'CODE' }), k('O', 'KeyO', { sub: 'POKE ;', top: 'PEEK' }), k('P', 'KeyP', { sub: 'PRINT "', top: 'TAB' }), k('↑', 'ArrowUp', { w: 1.2, accent: 'dark', emits: { code: 'Digit7', shift: true } })],
            [k('A', 'KeyA', { sub: 'NEW STOP', top: 'READ' }), k('S', 'KeyS', { sub: 'SAVE NOT', top: 'REST' }), k('D', 'KeyD', { sub: 'DIM STEP', top: 'DATA' }), k('F', 'KeyF', { sub: 'FOR TO', top: 'SGN' }), k('G', 'KeyG', { sub: 'GOTO THEN', top: 'ABS' }), k('H', 'KeyH', { sub: 'GOSUB ^', top: 'SQR' }), k('J', 'KeyJ', { sub: 'LOAD -', top: 'VAL' }), k('K', 'KeyK', { sub: 'LIST +', top: 'LEN' }), k('L', 'KeyL', { sub: 'LET =', top: 'USR' }), k('ENTER', 'Enter', { w: 2.2, accent: 'dark' })],
            [k('CAPS\nSHIFT', 'ShiftLeft', { w: 1.4, sticky: true, accent: 'blue' }), k('Z', 'KeyZ', { sub: 'COPY :', top: 'LN' }), k('X', 'KeyX', { sub: 'CLEAR £', top: 'EXP' }), k('C', 'KeyC', { sub: 'CONT ?', top: 'LPRINT' }), k('V', 'KeyV', { sub: 'CLS /', top: 'LLIST' }), k('B', 'KeyB', { sub: 'BORD *', top: 'BIN' }), k('N', 'KeyN', { sub: 'NEXT ,', top: 'INKEY$' }), k('M', 'KeyM', { sub: 'PAUSE .', top: 'PI' }), k('SYM\nSHIFT', 'ControlRight', { w: 1.3, sticky: true, accent: 'red' }), k('←', 'ArrowLeft', { accent: 'dark', emits: { code: 'Digit5', shift: true } }), k('↓', 'ArrowDown', { accent: 'dark', emits: { code: 'Digit6', shift: true } }), k('→', 'ArrowRight', { accent: 'dark', emits: { code: 'Digit8', shift: true } })],
            [k('BREAK / SPACE', 'Space', { w: 10, accent: 'dark' })],
        ],
    },
    zx81: {
        title: 'Sinclair ZX81 Single-Keystroke BASIC Membrane',
        note: 'PC Arrows & Backspace send SHIFT + 5/6/7/8/0 (RUBOUT). At K cursor: J=LOAD, P=PRINT, R=RUN.',
        theme: 'zx81',
        rows: [
            [k('1', 'Digit1', { top: 'EDIT' }), k('2', 'Digit2', { top: 'AND' }), k('3', 'Digit3', { top: 'THEN' }), k('4', 'Digit4', { top: 'TO' }), k('5', 'Digit5', { top: '←' }), k('6', 'Digit6', { top: '↓' }), k('7', 'Digit7', { top: '↑' }), k('8', 'Digit8', { top: '→' }), k('9', 'Digit9', { top: 'GRAPH' }), k('0', 'Digit0', { top: 'RUBOUT' }), k('DEL', 'Backspace', { w: 1.2, accent: 'dark', emits: { code: 'Digit0', shift: true } })],
            [k('Q', 'KeyQ', { sub: 'PLOT ""' }), k('W', 'KeyW', { sub: 'UNPLOT' }), k('E', 'KeyE', { sub: 'REM' }), k('R', 'KeyR', { sub: 'RUN' }), k('T', 'KeyT', { sub: 'RAND' }), k('Y', 'KeyY', { sub: 'RETURN' }), k('U', 'KeyU', { sub: 'IF' }), k('I', 'KeyI', { sub: 'INPUT (' }), k('O', 'KeyO', { sub: 'POKE )' }), k('P', 'KeyP', { sub: 'PRINT "' }), k('↑', 'ArrowUp', { w: 1.2, accent: 'dark', emits: { code: 'Digit7', shift: true } })],
            [k('A', 'KeyA', { sub: 'NEW STOP' }), k('S', 'KeyS', { sub: 'SAVE' }), k('D', 'KeyD', { sub: 'DIM' }), k('F', 'KeyF', { sub: 'FOR' }), k('G', 'KeyG', { sub: 'GOTO' }), k('H', 'KeyH', { sub: 'GOSUB' }), k('J', 'KeyJ', { sub: 'LOAD -' }), k('K', 'KeyK', { sub: 'LIST +' }), k('L', 'KeyL', { sub: 'LET =' }), k('NEW\nLINE', 'Enter', { w: 2.2, accent: 'dark' })],
            [k('SHIFT', 'ShiftLeft', { w: 1.4, sticky: true, accent: 'red' }), k('Z', 'KeyZ', { sub: 'COPY :' }), k('X', 'KeyX', { sub: 'CLEAR ;' }), k('C', 'KeyC', { sub: 'CONT ?' }), k('V', 'KeyV', { sub: 'CLS /' }), k('B', 'KeyB', { sub: 'SCROLL *' }), k('N', 'KeyN', { sub: 'NEXT <' }), k('M', 'KeyM', { sub: 'PAUSE >' }), k('.', 'Period', { sub: ',' }), k('←', 'ArrowLeft', { accent: 'dark', emits: { code: 'Digit5', shift: true } }), k('↓', 'ArrowDown', { accent: 'dark', emits: { code: 'Digit6', shift: true } }), k('→', 'ArrowRight', { accent: 'dark', emits: { code: 'Digit8', shift: true } })],
            [k('BREAK / SPACE', 'Space', { w: 10, accent: 'dark' })],
        ],
    },
    bbc: {
        title: 'Acorn BBC Micro / Master 128 Keyboard',
        note: 'Combine SHIFT + BREAK (Shift+F12) to auto-boot DFS floppies. Red f0–f9 map to F10 and F1–F9.',
        theme: 'bbc',
        rows: [
            [k('f0', 'F10', { accent: 'red' }), k('f1', 'F1', { accent: 'red' }), k('f2', 'F2', { accent: 'red' }), k('f3', 'F3', { accent: 'red' }), k('f4', 'F4', { accent: 'red' }), k('f5', 'F5', { accent: 'red' }), k('f6', 'F6', { accent: 'red' }), k('f7', 'F7', { accent: 'red' }), k('f8', 'F8', { accent: 'red' }), k('f9', 'F9', { accent: 'red' }), k('BREAK', 'F12', { w: 1.6, accent: 'dark' })],
            [k('ESC', 'Escape'), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k('-', 'Minus', { sub: '=' }), k('^', 'Equal', { sub: '~' }), k('\\', 'Backslash'), k('←', 'ArrowLeft'), k('→', 'ArrowRight')],
            [k('TAB', 'Tab', { w: 1.2 }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft'), k('[', 'BracketRight'), k('_', 'Backquote', { sub: '£' }), k('↑', 'ArrowUp'), k('↓', 'ArrowDown')],
            [k('CAPS', 'CapsLock', { w: 1.2 }), k('CTRL', 'ControlLeft', { sticky: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon', { sub: '+' }), k(':', 'Quote', { sub: '*' }), k(']', 'IntlBackslash'), k('RETURN', 'Enter', { w: 2.0 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('SHIFT', 'ShiftRight', { w: 1.5, sticky: true }), k('DELETE', 'Backspace', { w: 1.3 }), k('COPY', 'End', { w: 1.2 })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
    cpc: {
        title: 'Amstrad CPC 464 / 6128 Color-Coded Keyboard',
        note: 'Type RUN"" (tape) or CAT / RUN"DISC (6128). Combine CONTROL + SHIFT + ESC to soft-reset; COPY duplicates cursor chars.',
        theme: 'cpc',
        rows: [
            [k('ESC', 'Escape', { accent: 'red' }), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0', { sub: '_' }), k('-', 'Minus', { sub: '=' }), k('^', 'Equal', { sub: '£' }), k('CLR', 'Delete', { accent: 'blue' }), k('DEL', 'Backspace', { accent: 'blue' })],
            [k('TAB', 'Tab', { w: 1.3, accent: 'green' }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft', { sub: '|' }), k('[', 'BracketRight'), k('RETURN', 'Enter', { w: 2.0, accent: 'green' })],
            [k('CAPS', 'CapsLock', { w: 1.4, accent: 'green' }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(':', 'Semicolon', { sub: '*' }), k(';', 'Quote', { sub: '+' }), k(']', 'Backslash'), k('↑', 'ArrowUp', { accent: 'blue' })],
            [k('SHIFT', 'ShiftLeft', { w: 1.7, sticky: true, accent: 'green' }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('\\', 'IntlBackslash'), k('←', 'ArrowLeft', { accent: 'blue' }), k('↓', 'ArrowDown', { accent: 'blue' }), k('→', 'ArrowRight', { accent: 'blue' })],
            [k('CONTROL', 'ControlLeft', { w: 1.8, sticky: true, accent: 'green' }), k('SPACE', 'Space', { w: 8.2 }), k('COPY', 'AltRight', { w: 1.8, accent: 'blue' }), k('ENTER', 'NumpadEnter', { w: 1.8, accent: 'green' })],
        ],
    },
    atari800xl: {
        title: 'Atari 800XL Keyboard & Console Keys',
        note: 'Authentic atari800 console keys: OPTION (F2 — latch + RESET to disable BASIC), SELECT (F3), START (F4), RESET (F5), HELP (F6).',
        theme: 'atari',
        rows: [
            [k('OPTION', 'F2', { w: 1.5, sticky: true, accent: 'grey' }), k('SELECT', 'F3', { w: 1.5, accent: 'grey' }), k('START', 'F4', { w: 1.5, accent: 'grey' }), k('RESET', 'F5', { w: 1.5, accent: 'red' }), k('HELP', 'F6', { w: 1.5, accent: 'grey' })],
            [k('ESC', 'Escape'), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '@' }), k('9', 'Digit9', { sub: '(' }), k('0', 'Digit0', { sub: ')' }), k('<', 'Comma'), k('>', 'Period'), k('DEL', 'Backspace', { w: 1.3 }), k('BREAK', 'Pause', { accent: 'red' })],
            [k('TAB', 'Tab', { w: 1.3 }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('-', 'Minus', { sub: '_' }), k('=', 'Equal', { sub: '|' }), k('RETURN', 'Enter', { w: 1.9 })],
            [k('CTRL', 'ControlLeft', { w: 1.4, sticky: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon', { sub: ':' }), k('+', 'BracketRight'), k('*', 'Quote'), k('CAPS', 'CapsLock', { w: 1.4 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.8, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma'), k('.', 'Period'), k('/', 'Slash', { sub: '?' }), k('ATARI', 'AltRight', { w: 1.4, accent: 'blue' })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
    oric: {
        title: 'Oric Atmos Keyboard',
        note: 'Combine red FUNCT (LAlt) or CTRL with letters. Use CLOAD"" to load cassette tapes.',
        theme: 'oric',
        rows: [
            [k('ESC', 'Escape', { accent: 'red' }), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '@' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '^' }), k('7', 'Digit7', { sub: '&' }), k('8', 'Digit8', { sub: '*' }), k('9', 'Digit9', { sub: '(' }), k('0', 'Digit0', { sub: ')' }), k('-', 'Minus'), k('=', 'Equal'), k('DEL', 'Backspace', { w: 1.4 })],
            [k('CTRL', 'ControlLeft', { w: 1.4, sticky: true }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('[', 'BracketLeft'), k(']', 'BracketRight'), k('RETURN', 'Enter', { w: 1.8 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon'), k("'", 'Quote'), k('\\', 'Backslash')],
            [k('FUNCT', 'AltLeft', { w: 1.5, sticky: true, accent: 'red' }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma'), k('.', 'Period'), k('/', 'Slash'), k('←', 'ArrowLeft'), k('↓', 'ArrowDown'), k('↑', 'ArrowUp'), k('→', 'ArrowRight')],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
    dragon32: {
        title: 'Dragon 32 Keyboard',
        note: 'Use CLOAD / CLOADM:EXEC for tapes or DIR for DragonDOS disks. BREAK maps to Esc; DEL / ← deletes left.',
        theme: 'default',
        rows: [
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k(':', 'BracketLeft', { sub: '*' }), k('-', 'Minus', { sub: '=' }), k('DEL', 'Backspace', { accent: 'dark' }), k('BREAK', 'Escape', { w: 1.5, accent: 'red' })],
            [k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'Backquote'), k('↑', 'ArrowUp'), k('CLEAR', 'Home', { w: 1.5 })],
            [k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon', { sub: '+' }), k('←', 'ArrowLeft'), k('→', 'ArrowRight'), k('ENTER', 'Enter', { w: 1.8 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('↓', 'ArrowDown'), k('SHIFT', 'ShiftRight', { w: 1.6, sticky: true })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
    coco2: {
        title: 'TRS-80 Color Computer 2 Keyboard',
        note: 'Program Pak cartridges auto-boot immediately. Use DIR for RS-DOS floppies or CLOAD / CLOADM:EXEC for cassettes. BREAK maps to Esc.',
        theme: 'default',
        rows: [
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k(':', 'BracketLeft', { sub: '*' }), k('-', 'Minus', { sub: '=' }), k('DEL', 'Backspace', { accent: 'dark' }), k('BREAK', 'Escape', { w: 1.5, accent: 'red' })],
            [k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'Backquote'), k('↑', 'ArrowUp'), k('CLEAR', 'Home', { w: 1.5 })],
            [k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon', { sub: '+' }), k('←', 'ArrowLeft'), k('→', 'ArrowRight'), k('ENTER', 'Enter', { w: 1.8 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('↓', 'ArrowDown'), k('SHIFT', 'ShiftRight', { w: 1.6, sticky: true })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
    apple2e: {
        title: 'Apple IIe Keyboard',
        note: 'Open-Apple (LAlt) & Solid-Apple (RAlt) combine with CTRL+RESET or act as joystick buttons 0/1.',
        theme: 'apple',
        rows: [
            [k('ESC', 'Escape'), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '@' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '^' }), k('7', 'Digit7', { sub: '&' }), k('8', 'Digit8', { sub: '*' }), k('9', 'Digit9', { sub: '(' }), k('0', 'Digit0', { sub: ')' }), k('-', 'Minus'), k('=', 'Equal'), k('DELETE', 'Backspace', { w: 1.5 })],
            [k('TAB', 'Tab', { w: 1.3 }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('[', 'BracketLeft'), k(']', 'BracketRight'), k('RESET', 'F12', { w: 1.5, accent: 'red' })],
            [k('CTRL', 'ControlLeft', { w: 1.4, sticky: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon'), k("'", 'Quote'), k('RETURN', 'Enter', { w: 2.0 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.8, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma'), k('.', 'Period'), k('/', 'Slash'), k('SHIFT', 'ShiftRight', { w: 1.8, sticky: true })],
            [k('CAPS', 'CapsLock', { w: 1.5 }), k(' Open', 'AltLeft', { w: 1.6, sticky: true, accent: 'blue' }), k('SPACE', 'Space', { w: 6.2 }), k(' Solid', 'AltRight', { w: 1.6, sticky: true, accent: 'blue' }), k('←', 'ArrowLeft'), k('→', 'ArrowRight'), k('↓', 'ArrowDown'), k('↑', 'ArrowUp')],
        ],
    },
    msx: {
        title: 'MSX / MSX2 International Keyboard',
        note: 'Combine GRAPH (LAlt), CODE (RAlt), CTRL, or SHIFT with any key. F1–F5 map directly; STOP maps to Pause.',
        theme: 'msx',
        rows: [
            [k('F1', 'F1', { w: 1.3, accent: 'grey' }), k('F2', 'F2', { w: 1.3, accent: 'grey' }), k('F3', 'F3', { w: 1.3, accent: 'grey' }), k('F4', 'F4', { w: 1.3, accent: 'grey' }), k('F5', 'F5', { w: 1.3, accent: 'grey' }), k('SELECT', 'F6', { w: 1.4, accent: 'blue' }), k('STOP', 'Pause', { w: 1.4, accent: 'red' }), k('CLS\nHOME', 'Home', { w: 1.4 }), k('INS', 'Insert'), k('DEL', 'Delete')],
            [k('ESC', 'Escape'), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '@' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '^' }), k('7', 'Digit7', { sub: '&' }), k('8', 'Digit8', { sub: '*' }), k('9', 'Digit9', { sub: '(' }), k('0', 'Digit0', { sub: ')' }), k('-', 'Minus'), k('=', 'Equal'), k('BS', 'Backspace', { w: 1.3 })],
            [k('TAB', 'Tab', { w: 1.3 }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('[', 'BracketLeft'), k(']', 'BracketRight'), k('RETURN', 'Enter', { w: 1.9 })],
            [k('CTRL', 'ControlLeft', { w: 1.4, sticky: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon'), k("'", 'Quote'), k('\\', 'Backslash')],
            [k('SHIFT', 'ShiftLeft', { w: 1.7, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma'), k('.', 'Period'), k('/', 'Slash'), k('↑', 'ArrowUp')],
            [k('CAPS', 'CapsLock', { w: 1.4 }), k('GRAPH', 'AltLeft', { w: 1.5, sticky: true, accent: 'blue' }), k('SPACE', 'Space', { w: 6.2 }), k('CODE', 'AltRight', { w: 1.4, sticky: true }), k('←', 'ArrowLeft'), k('↓', 'ArrowDown'), k('→', 'ArrowRight')],
        ],
    },
    trs80: {
        title: 'Tandy TRS-80 Model III Keyboard',
        note: 'Use BREAK (Esc) to halt BASIC, CLEAR (Home) to clear screen, and DEL / ← to backspace.',
        theme: 'default',
        rows: [
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k(':', 'Semicolon', { sub: '*' }), k('-', 'Minus', { sub: '=' }), k('DEL', 'Backspace', { accent: 'dark' }), k('BREAK', 'Escape', { w: 1.5, accent: 'red' })],
            [k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'Backquote'), k('↑', 'ArrowUp'), k('CLEAR', 'Home', { w: 1.5 })],
            [k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Quote', { sub: '+' }), k('←', 'ArrowLeft'), k('→', 'ArrowRight'), k('ENTER', 'Enter', { w: 1.8 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('↓', 'ArrowDown'), k('SHIFT', 'ShiftRight', { w: 1.6, sticky: true })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
};

export function getKeyboardLayout(keyboardType) {
    return KEYBOARD_LAYOUTS[keyboardType] || KEYBOARD_LAYOUTS.c64;
}

const MIN_DWELL_MS = 70;
const MOD_LEAD_MS = 36;
const MOD_TRAIL_MS = 38;
const REMAP_TIMEOUT_SEC = 5;

export function renderVisualKeyboard(container, keyboardType, { exhibitId = keyboardType, customKeymap = null, onVirtualKey, onClose }) {
    const layout = getKeyboardLayout(keyboardType);
    const store = customKeymap || createCustomKeymapStore(exhibitId, layout);

    // stickyState: keyId -> { mode: 'once' | 'locked', key }
    const stickyState = new Map();
    const frontButtonsByCode = new Map();
    const frontButtonsById = new Map();
    const backButtonsById = new Map();

    let flipped = false;
    let listeningKeyId = null;
    let listeningSecondsLeft = 0;
    let listeningTimer = 0;
    let lastModClick = { id: null, time: 0 };

    container.innerHTML = '';
    const scene = document.createElement('div');
    scene.className = 'vk-scene';

    const flipper = document.createElement('div');
    flipper.className = 'vk-flipper';

    // ─── FRONT FACE (Vintage Keyboard) ─────────────────────────────────
    const front = document.createElement('div');
    front.className = `vk-face vk-face-front vk-board vk-theme-${layout.theme || 'default'}`;

    const frontHead = document.createElement('div');
    frontHead.className = 'vk-head';
    const frontCopy = document.createElement('div');
    frontCopy.className = 'vk-head-copy';
    frontCopy.innerHTML = `<strong>${layout.title}</strong><span>${layout.note}</span>`;

    const activeModPill = document.createElement('div');
    activeModPill.className = 'vk-mod-pill';
    activeModPill.hidden = true;

    const frontActions = document.createElement('div');
    frontActions.className = 'vk-head-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'button small vk-flip-btn';
    editBtn.setAttribute('aria-label', 'Customize real keyboard mappings');
    editBtn.addEventListener('click', () => setFlipped(true));
    frontActions.append(editBtn);

    if (onClose) {
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'button small vk-close';
        closeBtn.setAttribute('aria-label', 'Close keyboard map');
        closeBtn.textContent = '✕ Close';
        closeBtn.addEventListener('click', () => {
            cancelListening();
            setFlipped(false);
            onClose();
        });
        frontActions.append(closeBtn);
    }

    frontHead.append(frontCopy, activeModPill, frontActions);
    front.append(frontHead);

    const frontRows = document.createElement('div');
    frontRows.className = 'vk-rows';

    // ─── BACK FACE (Host Keyboard Mapping Editor) ──────────────────────
    const back = document.createElement('div');
    back.className = `vk-face vk-face-back vk-board vk-theme-${layout.theme || 'default'}`;

    const backHead = document.createElement('div');
    backHead.className = 'vk-head';
    const backCopy = document.createElement('div');
    backCopy.className = 'vk-head-copy';
    const backTitle = document.createElement('strong');
    backTitle.textContent = `Host PC Key Mapping — ${layout.title}`;
    const backStatus = document.createElement('span');
    backStatus.className = 'vk-remap-status';
    backStatus.textContent = 'Click any key below, then press the real PC key you want to bind to it.';
    backCopy.append(backTitle, backStatus);

    const backActions = document.createElement('div');
    backActions.className = 'vk-head-actions';

    const cancelKeyBtn = document.createElement('button');
    cancelKeyBtn.type = 'button';
    cancelKeyBtn.className = 'button small vk-ghost-btn';
    cancelKeyBtn.textContent = 'Cancel';
    cancelKeyBtn.hidden = true;
    cancelKeyBtn.addEventListener('click', () => cancelListening('Remap cancelled.'));

    const resetKeyBtn = document.createElement('button');
    resetKeyBtn.type = 'button';
    resetKeyBtn.className = 'button small vk-ghost-btn';
    resetKeyBtn.textContent = 'Reset Key';
    resetKeyBtn.hidden = true;
    resetKeyBtn.addEventListener('click', () => {
        if (!listeningKeyId) return;
        const key = store.getKey(listeningKeyId);
        store.resetKey(listeningKeyId);
        cancelListening(`Restored ${key?.label.replace(/\n/g, ' ')} to default (${formatHostCode(key?.hostCode)}).`);
    });

    const resetAllBtn = document.createElement('button');
    resetAllBtn.type = 'button';
    resetAllBtn.className = 'button small vk-ghost-btn';
    resetAllBtn.addEventListener('click', () => {
        cancelListening();
        store.resetAll();
        backStatus.textContent = 'All keys restored to machine defaults.';
    });

    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'button small primary vk-flip-btn';
    doneBtn.textContent = '↺ Done';
    doneBtn.addEventListener('click', () => setFlipped(false));

    backActions.append(cancelKeyBtn, resetKeyBtn, resetAllBtn, doneBtn);
    if (onClose) {
        const closeBackBtn = document.createElement('button');
        closeBackBtn.type = 'button';
        closeBackBtn.className = 'button small vk-close';
        closeBackBtn.setAttribute('aria-label', 'Close keyboard map');
        closeBackBtn.textContent = '✕ Close';
        closeBackBtn.addEventListener('click', () => {
            cancelListening();
            setFlipped(false);
            onClose();
        });
        backActions.append(closeBackBtn);
    }

    backHead.append(backCopy, backActions);
    back.append(backHead);

    const backRows = document.createElement('div');
    backRows.className = 'vk-rows';

    // ─── Helper functions for sticky modifiers & timed virtual combos ──
    function updateModifierPill() {
        if (!stickyState.size) {
            activeModPill.hidden = true;
            activeModPill.innerHTML = '';
            return;
        }
        activeModPill.hidden = false;
        const labels = [...stickyState.values()].map(s =>
            `${s.key.label.replace(/\n/g, ' ')}${s.mode === 'locked' ? ' 🔒' : ''}`,
        );
        activeModPill.innerHTML = `<span>Held: ${labels.join(' + ')}</span>`;
        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'vk-mod-clear';
        clearBtn.textContent = 'Release';
        clearBtn.addEventListener('click', () => clearSticky());
        activeModPill.append(clearBtn);
    }

    function sendEmits(emits, down) {
        if (!emits) return;
        if (down) {
            if (emits.shift) onVirtualKey?.('ShiftLeft', true);
            if (emits.sym) onVirtualKey?.('ControlRight', true);
            if (emits.ctrl) onVirtualKey?.('ControlLeft', true);
            if (emits.code) onVirtualKey?.(emits.code, true);
        } else {
            if (emits.code) onVirtualKey?.(emits.code, false);
            if (emits.ctrl) onVirtualKey?.('ControlLeft', false);
            if (emits.sym) onVirtualKey?.('ControlRight', false);
            if (emits.shift) onVirtualKey?.('ShiftLeft', false);
        }
    }

    function setStickyVisual(keyId, stateMode) {
        const btn = frontButtonsById.get(keyId);
        if (!btn) return;
        btn.classList.toggle('active', Boolean(stateMode));
        btn.classList.toggle('vk-locked', stateMode === 'locked');
        btn.setAttribute('aria-pressed', String(Boolean(stateMode)));
    }

    function clearSticky(onlyOneShot = false) {
        for (const [id, entry] of [...stickyState.entries()]) {
            if (onlyOneShot && entry.mode === 'locked') continue;
            stickyState.delete(id);
            sendEmits(entry.key.emits, false);
            setStickyVisual(id, null);
        }
        updateModifierPill();
    }

    // ─── Build Both Faces Row-by-Row ───────────────────────────────────
    layout.rows.forEach((row, rIdx) => {
        const fRowEl = document.createElement('div');
        fRowEl.className = 'vk-row';
        const bRowEl = document.createElement('div');
        bRowEl.className = 'vk-row';

        row.forEach((rawKey, cIdx) => {
            const id = rawKey.id || `r${rIdx}c${cIdx}_${rawKey.code}`;
            const key = store.getKey(id) || { ...rawKey, id, hostCode: rawKey.hostCode ?? rawKey.code, emits: rawKey.emits || { code: rawKey.code } };

            // Front key button
            const fBtn = document.createElement('button');
            fBtn.type = 'button';
            fBtn.className = `vk-key${key.accent ? ' vk-accent-' + key.accent : ''}${key.sticky ? ' vk-sticky' : ''}`;
            fBtn.style.flexGrow = String(key.w || 1);
            fBtn.dataset.code = key.code;
            fBtn.dataset.keyId = key.id;
            fBtn.innerHTML = `
                ${key.top ? `<span class="vk-top">${key.top}</span>` : ''}
                <span class="vk-main">${key.label.replace(/\n/g, '<br>')}</span>
                ${key.sub ? `<span class="vk-sub">${key.sub}</span>` : ''}
                <span class="vk-host" data-vk-host></span>
            `;

            if (key.sticky) {
                fBtn.addEventListener('click', () => {
                    const now = performance.now();
                    const current = stickyState.get(key.id);
                    const isDouble = lastModClick.id === key.id && (now - lastModClick.time) < 380;
                    lastModClick = { id: key.id, time: now };

                    if (!current) {
                        const mode = key.lockable ? 'locked' : 'once';
                        stickyState.set(key.id, { mode, key });
                        sendEmits(key.emits, true);
                        setStickyVisual(key.id, mode);
                    } else if (current.mode === 'once' && isDouble) {
                        current.mode = 'locked';
                        setStickyVisual(key.id, 'locked');
                    } else {
                        stickyState.delete(key.id);
                        sendEmits(key.emits, false);
                        setStickyVisual(key.id, null);
                    }
                    updateModifierPill();
                });
            } else {
                let pressedAt = 0;
                let leadTimer = 0;
                let releaseTimer = 0;
                let keyDownSent = false;
                let modDownSent = false;
                let isPressed = false;
                const hasMacroMod = Boolean(key.emits.shift || key.emits.sym || key.emits.ctrl);

                const doPress = event => {
                    event.preventDefault();
                    if (isPressed) return;
                    clearTimeout(leadTimer);
                    clearTimeout(releaseTimer);
                    isPressed = true;
                    pressedAt = performance.now();
                    fBtn.classList.add('active');

                    if (hasMacroMod) {
                        if (key.emits.shift) onVirtualKey?.('ShiftLeft', true);
                        if (key.emits.sym) onVirtualKey?.('ControlRight', true);
                        if (key.emits.ctrl) onVirtualKey?.('ControlLeft', true);
                        modDownSent = true;
                        leadTimer = setTimeout(() => {
                            if (!modDownSent) return;
                            onVirtualKey?.(key.emits.code, true);
                            keyDownSent = true;
                        }, MOD_LEAD_MS);
                    } else {
                        onVirtualKey?.(key.emits.code, true);
                        keyDownSent = true;
                    }
                };

                const finishRelease = () => {
                    fBtn.classList.remove('active');
                    if (keyDownSent) {
                        onVirtualKey?.(key.emits.code, false);
                        keyDownSent = false;
                    }
                    if (modDownSent) {
                        setTimeout(() => {
                            if (key.emits.ctrl) onVirtualKey?.('ControlLeft', false);
                            if (key.emits.sym) onVirtualKey?.('ControlRight', false);
                            if (key.emits.shift) onVirtualKey?.('ShiftLeft', false);
                            modDownSent = false;
                            clearSticky(true);
                        }, MOD_TRAIL_MS);
                    } else if (stickyState.size) {
                        setTimeout(() => clearSticky(true), MOD_TRAIL_MS);
                    }
                };

                const doRelease = () => {
                    if (!isPressed) return;
                    isPressed = false;
                    const elapsed = performance.now() - pressedAt;
                    const minTotal = hasMacroMod ? MOD_LEAD_MS + MIN_DWELL_MS : MIN_DWELL_MS;
                    const remain = Math.max(0, minTotal - elapsed);
                    if (remain > 0) {
                        releaseTimer = setTimeout(finishRelease, remain);
                    } else {
                        finishRelease();
                    }
                };

                fBtn.addEventListener('pointerdown', doPress);
                fBtn.addEventListener('pointerup', doRelease);
                fBtn.addEventListener('pointerleave', doRelease);
                fBtn.addEventListener('pointercancel', doRelease);
            }

            if (!frontButtonsByCode.has(key.code)) frontButtonsByCode.set(key.code, []);
            frontButtonsByCode.get(key.code).push(fBtn);
            frontButtonsById.set(key.id, fBtn);
            fRowEl.append(fBtn);

            // Back key button (Host Mapping Editor)
            const bBtn = document.createElement('button');
            bBtn.type = 'button';
            bBtn.className = `vk-key vk-back-key${key.sticky ? ' vk-sticky' : ''}`;
            bBtn.style.flexGrow = String(key.w || 1);
            bBtn.dataset.keyId = key.id;
            bBtn.innerHTML = `
                <span class="vk-back-vintage">${key.label.replace(/\n/g, ' ')}</span>
                <span class="vk-back-host" data-back-host></span>
                <span class="vk-back-tag" data-back-tag></span>
            `;
            bBtn.addEventListener('click', () => startListening(key.id));
            backButtonsById.set(key.id, bBtn);
            bRowEl.append(bBtn);
        });

        frontRows.append(fRowEl);
        backRows.append(bRowEl);
    });

    front.append(frontRows);
    back.append(backRows);
    flipper.append(front, back);
    scene.append(flipper);
    container.append(scene);

    // ─── Back-Face Remapping Capture ───────────────────────────────────
    function syncLabels() {
        const count = store.customCount();
        editBtn.textContent = count > 0 ? `⚙ Customize (${count})` : '⚙ Customize';
        editBtn.classList.toggle('vk-has-custom', count > 0);
        resetAllBtn.textContent = count > 0 ? `↺ Reset All (${count})` : '↺ Reset All';
        resetAllBtn.disabled = count === 0;

        for (const key of store.keys) {
            const hostCode = store.getHostCode(key.id);
            const custom = store.isCustomized(key.id);
            const shortHost = formatHostCode(hostCode);

            const fBtn = frontButtonsById.get(key.id);
            if (fBtn) {
                const hostSpan = fBtn.querySelector('[data-vk-host]');
                if (hostSpan) {
                    const showBadge = custom || hostCode !== key.code || key.sticky || key.label.length > 1 || ['Backquote', 'Minus', 'Equal', 'BracketLeft', 'BracketRight', 'Semicolon', 'Quote', 'Backslash', 'Insert', 'Home', 'End', 'PageUp', 'Backspace', 'Delete', 'Escape', 'Pause', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(hostCode);
                    hostSpan.textContent = showBadge ? shortHost : '';
                    hostSpan.classList.toggle('is-custom', custom);
                }
                fBtn.title = `${key.label.replace(/\n/g, ' ')} — PC key: ${shortHost}${custom ? ' (Custom)' : ''}${key.sticky ? ' · Click to latch, double-click to lock' : ''}`;
            }

            const bBtn = backButtonsById.get(key.id);
            if (bBtn) {
                const listening = listeningKeyId === key.id;
                bBtn.classList.toggle('is-custom', custom);
                bBtn.classList.toggle('is-unbound', hostCode === null);
                bBtn.classList.toggle('is-listening', listening);
                bBtn.querySelector('[data-back-host]').textContent = listening ? 'Press key…' : shortHost;
                bBtn.querySelector('[data-back-tag]').textContent = listening
                    ? `CANCEL IN ${listeningSecondsLeft}s`
                    : custom ? 'CUSTOM' : (key.sticky ? 'MOD' : '');
                bBtn.title = `Click to remap ${key.label.replace(/\n/g, ' ')} (currently ${shortHost}, default ${formatHostCode(key.hostCode)})`;
            }
        }
    }

    function onRemapKeyDown(ev) {
        if (!listeningKeyId) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        const key = store.getKey(listeningKeyId);
        const { displaced } = store.setBinding(listeningKeyId, ev.code);
        const targetName = key?.label.replace(/\n/g, ' ') || listeningKeyId;
        const msg = displaced
            ? `Mapped [${targetName}] → ${formatHostCode(ev.code)} (unbound ${displaced}).`
            : `Mapped [${targetName}] → ${formatHostCode(ev.code)}.`;
        cancelListening(msg);
    }

    function updateListeningStatus() {
        const key = store.getKey(listeningKeyId);
        const name = key?.label.replace(/\n/g, ' ') || listeningKeyId;
        backStatus.textContent = `Listening for [${name}] (${listeningSecondsLeft}s) — press any PC key (Esc, Shift, Alt, F1–F12…), or wait to cancel.`;
    }

    function startListening(keyId) {
        if (listeningKeyId === keyId) {
            cancelListening('Remap cancelled.');
            return;
        }
        clearInterval(listeningTimer);
        listeningTimer = 0;
        if (!listeningKeyId) {
            window.addEventListener('keydown', onRemapKeyDown, { capture: true });
        }
        listeningKeyId = keyId;
        listeningSecondsLeft = REMAP_TIMEOUT_SEC;
        updateListeningStatus();
        cancelKeyBtn.hidden = false;
        resetKeyBtn.hidden = !store.isCustomized(keyId);
        listeningTimer = setInterval(() => {
            if (!listeningKeyId) {
                clearInterval(listeningTimer);
                listeningTimer = 0;
                return;
            }
            listeningSecondsLeft -= 1;
            if (listeningSecondsLeft <= 0) {
                cancelListening('Remap timed out — cancelled.');
                return;
            }
            updateListeningStatus();
            syncLabels();
        }, 1000);
        syncLabels();
    }

    function cancelListening(statusMsg = null) {
        clearInterval(listeningTimer);
        listeningTimer = 0;
        listeningSecondsLeft = 0;
        if (listeningKeyId) {
            listeningKeyId = null;
            window.removeEventListener('keydown', onRemapKeyDown, { capture: true });
        }
        cancelKeyBtn.hidden = true;
        resetKeyBtn.hidden = true;
        if (statusMsg) backStatus.textContent = statusMsg;
        syncLabels();
    }

    function setFlipped(next) {
        flipped = Boolean(next);
        if (!flipped) cancelListening();
        else clearSticky(false);
        flipper.classList.toggle('is-flipped', flipped);
        front.setAttribute('aria-hidden', String(flipped));
        back.setAttribute('aria-hidden', String(!flipped));
        syncLabels();
    }

    const unsubscribe = store.subscribe(syncLabels);
    setFlipped(false);

    return {
        store,
        isFlipped: () => flipped,
        isCapturingRemap: () => Boolean(listeningKeyId),
        setFlipped,
        highlight(code, down) {
            for (const btn of frontButtonsByCode.get(code) || []) {
                if (!stickyState.has(btn.dataset.keyId)) btn.classList.toggle('active', Boolean(down));
            }
        },
        clearSticky: () => clearSticky(false),
        destroy() {
            cancelListening();
            unsubscribe();
        },
    };
}

// Interactive visual keyboard maps for exotic 8-bit microcomputers.
// Each layout accurately depicts authentic vintage legends, modifier colors, and modern PC bindings,
// and supports direct clicking/tapping (including sticky modifiers like C=, Symbol Shift, CAPS SHIFT).

const k = (label, code, opts = {}) => ({ label, code, w: opts.w || 1, ...opts });

export const KEYBOARD_LAYOUTS = {
    pet: {
        title: 'Commodore PET 2001 / 4032 (PETSCII Graphics Keyboard)',
        note: 'PETSCII graphics appear in Shifted mode. Use CLR/HOME to clear screen and RUN/STOP to break BASIC.',
        theme: 'pet',
        rows: [
            [k('!', 'Digit1', { sub: '▘', host: '1' }), k('"', 'Digit2', { sub: '▝', host: '2' }), k('#', 'Digit3', { sub: '▖', host: '3' }), k('$', 'Digit4', { sub: '▗', host: '4' }), k('%', 'Digit5', { sub: '▚', host: '5' }), k("'", 'Digit7', { sub: '▞', host: '7' }), k('&', 'Digit6', { sub: '▙', host: '6' }), k('\\', 'Backslash', { sub: '▛', host: '\\' }), k('(', 'Digit8', { sub: '▜', host: '8' }), k(')', 'Digit9', { sub: '▟', host: '9' }), k('←', 'Backquote', { host: '`' }), k('CLR\nHOME', 'Home', { w: 1.4, accent: 'dark', host: 'Home' }), k('INST\nDEL', 'Backspace', { w: 1.4, accent: 'dark', host: 'Bksp' })],
            [k('Q', 'KeyQ', { sub: '●' }), k('W', 'KeyW', { sub: '○' }), k('E', 'KeyE', { sub: '─' }), k('R', 'KeyR', { sub: '│' }), k('T', 'KeyT', { sub: '┼' }), k('Y', 'KeyY', { sub: '├' }), k('U', 'KeyU', { sub: '╭' }), k('I', 'KeyI', { sub: '╮' }), k('O', 'KeyO', { sub: '╰' }), k('P', 'KeyP', { sub: '╯' }), k('↑', 'ArrowUp', { host: '↑' }), k('CRSR\n↓↑', 'ArrowDown', { w: 1.4, accent: 'dark', host: '↓' }), k('CRSR\n→←', 'ArrowRight', { w: 1.4, accent: 'dark', host: '→' })],
            [k('A', 'KeyA', { sub: '♠' }), k('S', 'KeyS', { sub: '♥' }), k('D', 'KeyD', { sub: '♦' }), k('F', 'KeyF', { sub: '♣' }), k('G', 'KeyG', { sub: '╱' }), k('H', 'KeyH', { sub: '╲' }), k('J', 'KeyJ', { sub: '╳' }), k('K', 'KeyK', { sub: '┌' }), k('L', 'KeyL', { sub: '┐' }), k(':', 'Semicolon', { sub: '[', host: ';' }), k('RETURN', 'Enter', { w: 2.2, accent: 'dark', host: 'Enter' })],
            [k('RVS\nOFF', 'Tab', { w: 1.4, accent: 'dark', host: 'Tab' }), k('Z', 'KeyZ', { sub: '◆' }), k('X', 'KeyX', { sub: '♣' }), k('C', 'KeyC', { sub: '─' }), k('V', 'KeyV', { sub: '╳' }), k('B', 'KeyB', { sub: '│' }), k('N', 'KeyN', { sub: '╱' }), k('M', 'KeyM', { sub: '╲' }), k(',', 'Comma', { sub: '<' }), k(';', 'Quote', { sub: ']', host: "'" }), k('?', 'Slash', { sub: '/' }), k('RUN\nSTOP', 'Escape', { w: 1.6, accent: 'red', host: 'Esc' })],
            [k('SHIFT', 'ShiftLeft', { w: 2.0, sticky: true, accent: 'dark', host: 'LShift' }), k('@', 'BracketLeft', { host: '[' }), k('[', 'Semicolon', { host: 'Sh+;' }), k('SPACE', 'Space', { w: 5.4, host: 'Space' }), k(']', 'Quote', { host: "Sh+'" }), k('RUN', 'F1', { w: 1.3, host: 'F1' }), k('SHIFT', 'ShiftRight', { w: 2.0, sticky: true, accent: 'dark', host: 'RShift' })],
        ],
    },
    c64: {
        title: 'Commodore 64 / VIC-20 / Plus/4 Keyboard',
        note: 'C= (Commodore key) maps to Left Ctrl / Tab. RUN/STOP maps to Escape; RESTORE maps to PageUp.',
        theme: 'c64',
        rows: [
            [k('←', 'Backquote', { host: '`' }), k('1', 'Digit1', { sub: 'BLK !' }), k('2', 'Digit2', { sub: 'WHT "' }), k('3', 'Digit3', { sub: 'RED #' }), k('4', 'Digit4', { sub: 'CYN $' }), k('5', 'Digit5', { sub: 'PUR %' }), k('6', 'Digit6', { sub: 'GRN &' }), k('7', 'Digit7', { sub: "BLU '" }), k('8', 'Digit8', { sub: 'YEL (' }), k('9', 'Digit9', { sub: 'RVS )' }), k('0', 'Digit0', { sub: 'OFF' }), k('+', 'Minus', { host: '-' }), k('-', 'Equal', { host: '=' }), k('£', 'Insert', { host: 'Ins' }), k('CLR\nHOME', 'Home', { w: 1.2, host: 'Home' }), k('INST\nDEL', 'Backspace', { w: 1.2, host: 'Bksp' }), k('F1/F2', 'F1', { w: 1.2, accent: 'grey', host: 'F1' })],
            [k('CTRL', 'ControlLeft', { w: 1.4, sticky: true, host: 'Ctrl' }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft', { host: '[' }), k('*', 'BracketRight', { host: ']' }), k('↑', 'Delete', { host: 'Del' }), k('RESTORE', 'PageUp', { w: 1.7, accent: 'dark', host: 'PgUp' }), k('F3/F4', 'F3', { w: 1.2, accent: 'grey', host: 'F3' })],
            [k('RUN\nSTOP', 'Escape', { w: 1.2, accent: 'red', host: 'Esc' }), k('SHIFT\nLOCK', 'CapsLock', { w: 1.1, sticky: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(':', 'Semicolon', { sub: '[' }), k(';', 'Quote', { sub: ']' }), k('=', 'Backslash', { host: '\\' }), k('RETURN', 'Enter', { w: 2.1, host: 'Enter' }), k('F5/F6', 'F5', { w: 1.2, accent: 'grey', host: 'F5' })],
            [k('C=', 'Tab', { w: 1.3, sticky: true, accent: 'blue', host: 'Tab' }), k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true, host: 'Shift' }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('SHIFT', 'ShiftRight', { w: 1.6, sticky: true }), k('↓↑', 'ArrowDown', { host: '↓' }), k('→←', 'ArrowRight', { host: '→' }), k('F7/F8', 'F7', { w: 1.2, accent: 'grey', host: 'F7' })],
            [k('SPACE', 'Space', { w: 10, host: 'Space' })],
        ],
    },
    c128: {
        title: 'Commodore 128 Keyboard (40/80 Col + Dual CPU)',
        note: 'Use 40/80 DISPLAY (F9) to toggle VIC-II and 80-column VDC modes. Type GO64 for C64 mode.',
        theme: 'c128',
        rows: [
            [k('ESC', 'Escape', { accent: 'grey' }), k('TAB', 'Tab', { accent: 'grey' }), k('ALT', 'AltLeft', { accent: 'grey' }), k('CAPS', 'CapsLock', { accent: 'grey' }), k('HELP', 'F11', { accent: 'grey', host: 'F11' }), k('LINE\nFEED', 'F12', { accent: 'grey' }), k('40/80', 'F9', { accent: 'blue', host: 'F9' }), k('NO\nSCRL', 'ScrollLock', { accent: 'grey' }), k('↑', 'ArrowUp'), k('↓', 'ArrowDown'), k('←', 'ArrowLeft'), k('→', 'ArrowRight')],
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k('+', 'Minus'), k('-', 'Equal'), k('CLR', 'Home'), k('DEL', 'Backspace', { w: 1.4 })],
            [k('CTRL', 'ControlLeft', { w: 1.3, sticky: true }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft'), k('*', 'BracketRight'), k('RESTORE', 'PageUp', { w: 1.6 })],
            [k('RUN\nSTOP', 'Pause', { w: 1.3, accent: 'red' }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(':', 'Semicolon'), k(';', 'Quote'), k('=', 'Backslash'), k('RETURN', 'Enter', { w: 2.0 })],
            [k('C=', 'MetaLeft', { w: 1.2, sticky: true, accent: 'blue' }), k('SHIFT', 'ShiftLeft', { w: 1.5, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma'), k('.', 'Period'), k('/', 'Slash'), k('SPACE', 'Space', { w: 3.4 })],
        ],
    },
    spectrum: {
        title: 'Sinclair ZX Spectrum 48K / 128K Multi-Legend Rubber Keyboard',
        note: 'In 48K K-mode, single keys enter BASIC keywords (press J for LOAD, then Symbol Shift+P twice for ""). Right Ctrl = Symbol Shift; Left Shift = Caps Shift.',
        theme: 'spectrum',
        rows: [
            [k('1', 'Digit1', { sub: 'BLUE !', top: 'EDIT' }), k('2', 'Digit2', { sub: 'RED @', top: 'CAPS' }), k('3', 'Digit3', { sub: 'MAG #', top: 'TRUE V' }), k('4', 'Digit4', { sub: 'GRN $', top: 'INV V' }), k('5', 'Digit5', { sub: 'CYN %', top: '←' }), k('6', 'Digit6', { sub: 'YEL &', top: '↓' }), k('7', 'Digit7', { sub: "WHT '", top: '↑' }), k('8', 'Digit8', { sub: '(', top: '→' }), k('9', 'Digit9', { sub: ')', top: 'GRAPH' }), k('0', 'Digit0', { sub: '_', top: 'DELETE' })],
            [k('Q', 'KeyQ', { sub: 'PLOT <=', top: 'SIN' }), k('W', 'KeyW', { sub: 'DRAW <>', top: 'COS' }), k('E', 'KeyE', { sub: 'REM >=', top: 'TAN' }), k('R', 'KeyR', { sub: 'RUN <', top: 'INT' }), k('T', 'KeyT', { sub: 'RAND >', top: 'RND' }), k('Y', 'KeyY', { sub: 'RET AND', top: 'STR$' }), k('U', 'KeyU', { sub: 'IF OR', top: 'CHR$' }), k('I', 'KeyI', { sub: 'INP AT', top: 'CODE' }), k('O', 'KeyO', { sub: 'POKE ;', top: 'PEEK' }), k('P', 'KeyP', { sub: 'PRINT "', top: 'TAB' })],
            [k('A', 'KeyA', { sub: 'NEW STOP', top: 'READ' }), k('S', 'KeyS', { sub: 'SAVE NOT', top: 'REST' }), k('D', 'KeyD', { sub: 'DIM STEP', top: 'DATA' }), k('F', 'KeyF', { sub: 'FOR TO', top: 'SGN' }), k('G', 'KeyG', { sub: 'GOTO THEN', top: 'ABS' }), k('H', 'KeyH', { sub: 'GOSUB ^', top: 'SQR' }), k('J', 'KeyJ', { sub: 'LOAD -', top: 'VAL' }), k('K', 'KeyK', { sub: 'LIST +', top: 'LEN' }), k('L', 'KeyL', { sub: 'LET =', top: 'USR' }), k('ENTER', 'Enter', { w: 1.5, accent: 'dark' })],
            [k('CAPS\nSHIFT', 'ShiftLeft', { w: 1.5, sticky: true, accent: 'blue', host: 'LShift' }), k('Z', 'KeyZ', { sub: 'COPY :', top: 'LN' }), k('X', 'KeyX', { sub: 'CLEAR £', top: 'EXP' }), k('C', 'KeyC', { sub: 'CONT ?', top: 'LPRINT' }), k('V', 'KeyV', { sub: 'CLS /', top: 'LLIST' }), k('B', 'KeyB', { sub: 'BORD *', top: 'BIN' }), k('N', 'KeyN', { sub: 'NEXT ,', top: 'INKEY$' }), k('M', 'KeyM', { sub: 'PAUSE .', top: 'PI' }), k('SYM\nSHIFT', 'ControlRight', { w: 1.4, sticky: true, accent: 'red', host: 'RCtrl' }), k('BREAK\nSPACE', 'Space', { w: 1.7, accent: 'dark' })],
        ],
    },
    zx81: {
        title: 'Sinclair ZX81 Single-Keystroke BASIC Membrane',
        note: 'Every letter enters a BASIC command at the K cursor (J = LOAD, P = PRINT, R = RUN, G = GOTO). Shift+P = ".',
        theme: 'zx81',
        rows: [
            [k('1', 'Digit1', { top: 'EDIT' }), k('2', 'Digit2', { top: 'AND' }), k('3', 'Digit3', { top: 'THEN' }), k('4', 'Digit4', { top: 'TO' }), k('5', 'Digit5', { top: '←' }), k('6', 'Digit6', { top: '↓' }), k('7', 'Digit7', { top: '↑' }), k('8', 'Digit8', { top: '→' }), k('9', 'Digit9', { top: 'GRAPH' }), k('0', 'Digit0', { top: 'RUBOUT' })],
            [k('Q', 'KeyQ', { sub: 'PLOT ""' }), k('W', 'KeyW', { sub: 'UNPLOT' }), k('E', 'KeyE', { sub: 'REM' }), k('R', 'KeyR', { sub: 'RUN' }), k('T', 'KeyT', { sub: 'RAND' }), k('Y', 'KeyY', { sub: 'RETURN' }), k('U', 'KeyU', { sub: 'IF' }), k('I', 'KeyI', { sub: 'INPUT (' }), k('O', 'KeyO', { sub: 'POKE )' }), k('P', 'KeyP', { sub: 'PRINT "' })],
            [k('A', 'KeyA', { sub: 'NEW STOP' }), k('S', 'KeyS', { sub: 'SAVE' }), k('D', 'KeyD', { sub: 'DIM' }), k('F', 'KeyF', { sub: 'FOR' }), k('G', 'KeyG', { sub: 'GOTO' }), k('H', 'KeyH', { sub: 'GOSUB' }), k('J', 'KeyJ', { sub: 'LOAD -' }), k('K', 'KeyK', { sub: 'LIST +' }), k('L', 'KeyL', { sub: 'LET =' }), k('NEW\nLINE', 'Enter', { w: 1.6, accent: 'dark' })],
            [k('SHIFT', 'ShiftLeft', { w: 1.5, sticky: true, accent: 'red' }), k('Z', 'KeyZ', { sub: 'COPY :' }), k('X', 'KeyX', { sub: 'CLEAR ;' }), k('C', 'KeyC', { sub: 'CONT ?' }), k('V', 'KeyV', { sub: 'CLS /' }), k('B', 'KeyB', { sub: 'SCROLL *' }), k('N', 'KeyN', { sub: 'NEXT <' }), k('M', 'KeyM', { sub: 'PAUSE >' }), k('.', 'Period', { sub: ',' }), k('BREAK\nSPACE', 'Space', { w: 1.8, accent: 'dark' })],
        ],
    },
    bbc: {
        title: 'Acorn BBC Micro / Master 128 Keyboard',
        note: 'Press Shift+BREAK (Shift+F12) to auto-boot DFS floppies. Red f0–f9 map to F10/F1–F9.',
        theme: 'bbc',
        rows: [
            [k('f0', 'F10', { accent: 'red', host: 'F10' }), k('f1', 'F1', { accent: 'red' }), k('f2', 'F2', { accent: 'red' }), k('f3', 'F3', { accent: 'red' }), k('f4', 'F4', { accent: 'red' }), k('f5', 'F5', { accent: 'red' }), k('f6', 'F6', { accent: 'red' }), k('f7', 'F7', { accent: 'red' }), k('f8', 'F8', { accent: 'red' }), k('f9', 'F9', { accent: 'red' }), k('BREAK', 'F12', { w: 1.6, accent: 'dark', host: 'F12' })],
            [k('ESC', 'Escape'), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k('-', 'Minus', { sub: '=' }), k('^', 'Equal', { sub: '~' }), k('\\', 'Backslash'), k('←', 'ArrowLeft'), k('→', 'ArrowRight')],
            [k('TAB', 'Tab', { w: 1.2 }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft'), k('[', 'BracketRight'), k('_', 'Backquote', { sub: '£' }), k('↑', 'ArrowUp'), k('↓', 'ArrowDown')],
            [k('CAPS', 'CapsLock', { w: 1.2 }), k('CTRL', 'ControlLeft', { sticky: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon', { sub: '+' }), k(':', 'Quote', { sub: '*' }), k(']', 'IntlBackslash'), k('RETURN', 'Enter', { w: 2.0 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('SHIFT', 'ShiftRight', { w: 1.5, sticky: true }), k('DELETE', 'Backspace', { w: 1.3 }), k('COPY', 'End', { w: 1.2, host: 'End' })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
    cpc: {
        title: 'Amstrad CPC 464 / 6128 Color-Coded Keyboard',
        note: 'Type RUN"" (tape) or CAT / RUN"DISC (6128 disk). Blue COPY duplicates cursor chars; Control+Shift+ESC resets.',
        theme: 'cpc',
        rows: [
            [k('ESC', 'Escape', { accent: 'red' }), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0', { sub: '_' }), k('-', 'Minus', { sub: '=' }), k('^', 'Equal', { sub: '£' }), k('CLR', 'Delete', { accent: 'blue' }), k('DEL', 'Backspace', { accent: 'blue' })],
            [k('TAB', 'Tab', { w: 1.3, accent: 'green' }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'BracketLeft', { sub: '|' }), k('[', 'BracketRight'), k('RETURN', 'Enter', { w: 2.0, accent: 'green' })],
            [k('CAPS', 'CapsLock', { w: 1.4, accent: 'green' }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(':', 'Semicolon', { sub: '*' }), k(';', 'Quote', { sub: '+' }), k(']', 'Backslash'), k('↑', 'ArrowUp', { accent: 'blue' })],
            [k('SHIFT', 'ShiftLeft', { w: 1.7, sticky: true, accent: 'green' }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('\\', 'IntlBackslash'), k('←', 'ArrowLeft', { accent: 'blue' }), k('↓', 'ArrowDown', { accent: 'blue' }), k('→', 'ArrowRight', { accent: 'blue' })],
            [k('CONTROL', 'ControlLeft', { w: 1.8, sticky: true, accent: 'green' }), k('SPACE', 'Space', { w: 8.2 }), k('COPY', 'AltRight', { w: 1.8, accent: 'blue', host: 'RAlt' }), k('ENTER', 'NumpadEnter', { w: 1.8, accent: 'green' })],
        ],
    },
    atari800xl: {
        title: 'Atari 800XL Keyboard & Console Keys',
        note: 'Silver console keys: START (F2), SELECT (F3), OPTION (F4 — hold on boot to disable BASIC for games), HELP (F6).',
        theme: 'atari',
        rows: [
            [k('HELP', 'F6', { w: 1.5, accent: 'grey', host: 'F6' }), k('START', 'F2', { w: 1.5, accent: 'grey', host: 'F2' }), k('SELECT', 'F3', { w: 1.5, accent: 'grey', host: 'F3' }), k('OPTION', 'F4', { w: 1.5, accent: 'grey', host: 'F4' }), k('RESET', 'F5', { w: 1.5, accent: 'red', host: 'F5' })],
            [k('ESC', 'Escape'), k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '@' }), k('9', 'Digit9', { sub: '(' }), k('0', 'Digit0', { sub: ')' }), k('<', 'Comma'), k('>', 'Period'), k('DEL', 'Backspace', { w: 1.3 }), k('BREAK', 'Pause', { accent: 'red' })],
            [k('TAB', 'Tab', { w: 1.3 }), k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('-', 'Minus', { sub: '_' }), k('=', 'Equal', { sub: '|' }), k('RETURN', 'Enter', { w: 1.9 })],
            [k('CTRL', 'ControlLeft', { w: 1.4, sticky: true }), k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon', { sub: ':' }), k('+', 'BracketRight'), k('*', 'Quote'), k('CAPS', 'CapsLock', { w: 1.4 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.8, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma'), k('.', 'Period'), k('/', 'Slash', { sub: '?' }), k('ATARI', 'MetaRight', { w: 1.4, accent: 'blue' })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
    oric: {
        title: 'Oric Atmos Keyboard',
        note: 'Red FUNCT key acts as Alt. Use CLOAD"" to load cassette tapes.',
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
        note: 'Use CLOAD / CLOADM:EXEC for tapes or DIR for DragonDOS disks. BREAK maps to Escape.',
        theme: 'default',
        rows: [
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k(':', 'BracketLeft', { sub: '*' }), k('-', 'Minus', { sub: '=' }), k('BREAK', 'Escape', { w: 1.6, accent: 'red' })],
            [k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'Backquote'), k('↑', 'ArrowUp'), k('CLEAR', 'Home', { w: 1.5 })],
            [k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Semicolon', { sub: '+' }), k('←', 'ArrowLeft'), k('→', 'ArrowRight'), k('ENTER', 'Enter', { w: 1.8 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('↓', 'ArrowDown'), k('SHIFT', 'ShiftRight', { w: 1.6, sticky: true })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
    apple2e: {
        title: 'Apple IIe Keyboard',
        note: 'Open-Apple (Left Alt) and Closed-Apple (Right Alt) double as joystick buttons 0 and 1. Ctrl+Reset interrupts BASIC.',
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
        note: 'GRAPH (Left Alt) enters MSX graphic symbols. F1–F5 map directly; STOP maps to Pause/Break.',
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
        note: 'Use BREAK (Escape) to halt BASIC or CLEAR (Home) to clear the screen.',
        theme: 'default',
        rows: [
            [k('1', 'Digit1', { sub: '!' }), k('2', 'Digit2', { sub: '"' }), k('3', 'Digit3', { sub: '#' }), k('4', 'Digit4', { sub: '$' }), k('5', 'Digit5', { sub: '%' }), k('6', 'Digit6', { sub: '&' }), k('7', 'Digit7', { sub: "'" }), k('8', 'Digit8', { sub: '(' }), k('9', 'Digit9', { sub: ')' }), k('0', 'Digit0'), k(':', 'Semicolon', { sub: '*' }), k('-', 'Minus', { sub: '=' }), k('BREAK', 'Escape', { w: 1.6, accent: 'red' })],
            [k('Q', 'KeyQ'), k('W', 'KeyW'), k('E', 'KeyE'), k('R', 'KeyR'), k('T', 'KeyT'), k('Y', 'KeyY'), k('U', 'KeyU'), k('I', 'KeyI'), k('O', 'KeyO'), k('P', 'KeyP'), k('@', 'Backquote'), k('↑', 'ArrowUp'), k('CLEAR', 'Home', { w: 1.5 })],
            [k('A', 'KeyA'), k('S', 'KeyS'), k('D', 'KeyD'), k('F', 'KeyF'), k('G', 'KeyG'), k('H', 'KeyH'), k('J', 'KeyJ'), k('K', 'KeyK'), k('L', 'KeyL'), k(';', 'Quote', { sub: '+' }), k('←', 'ArrowLeft'), k('→', 'ArrowRight'), k('ENTER', 'Enter', { w: 1.8 })],
            [k('SHIFT', 'ShiftLeft', { w: 1.6, sticky: true }), k('Z', 'KeyZ'), k('X', 'KeyX'), k('C', 'KeyC'), k('V', 'KeyV'), k('B', 'KeyB'), k('N', 'KeyN'), k('M', 'KeyM'), k(',', 'Comma', { sub: '<' }), k('.', 'Period', { sub: '>' }), k('/', 'Slash', { sub: '?' }), k('↓', 'ArrowDown'), k('SHIFT', 'ShiftRight', { w: 1.6, sticky: true })],
            [k('SPACE', 'Space', { w: 9.5 })],
        ],
    },
};

export function renderVisualKeyboard(container, keyboardType, { onVirtualKey, onClose }) {
    const layout = KEYBOARD_LAYOUTS[keyboardType] || KEYBOARD_LAYOUTS.c64;
    const stickyActive = new Set();
    const keyButtons = new Map();

    container.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = `vk-board vk-theme-${layout.theme || 'default'}`;

    const head = document.createElement('div');
    head.className = 'vk-head';
    head.innerHTML = `<div class="vk-head-copy"><strong>${layout.title}</strong><span>${layout.note}</span></div>`;
    if (onClose) {
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'button small vk-close';
        closeBtn.setAttribute('aria-label', 'Close keyboard map');
        closeBtn.textContent = '✕ Close';
        closeBtn.addEventListener('click', () => onClose());
        head.append(closeBtn);
    }
    wrapper.append(head);

    const rowsEl = document.createElement('div');
    rowsEl.className = 'vk-rows';

    for (const row of layout.rows) {
        const rowEl = document.createElement('div');
        rowEl.className = 'vk-row';
        for (const key of row) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `vk-key${key.accent ? ' vk-accent-' + key.accent : ''}${key.sticky ? ' vk-sticky' : ''}`;
            btn.style.flexGrow = String(key.w || 1);
            btn.dataset.code = key.code;
            btn.title = key.host ? `Host key: ${key.host}` : key.code;
            btn.innerHTML = `
                ${key.top ? `<span class="vk-top">${key.top}</span>` : ''}
                <span class="vk-main">${key.label.replace(/\n/g, '<br>')}</span>
                ${key.sub ? `<span class="vk-sub">${key.sub}</span>` : ''}
                ${key.host ? `<span class="vk-host">${key.host}</span>` : ''}
            `;

            if (key.sticky) {
                btn.addEventListener('click', () => {
                    const next = !stickyActive.has(key.code);
                    if (next) stickyActive.add(key.code);
                    else stickyActive.delete(key.code);
                    btn.classList.toggle('active', next);
                    btn.setAttribute('aria-pressed', String(next));
                    onVirtualKey?.(key.code, next);
                });
            } else {
                const press = event => {
                    event.preventDefault();
                    btn.classList.add('active');
                    onVirtualKey?.(key.code, true);
                };
                const release = () => {
                    if (!btn.classList.contains('active')) return;
                    btn.classList.remove('active');
                    onVirtualKey?.(key.code, false);
                    // Auto-release sticky modifiers after pressing a non-modifier key
                    if (stickyActive.size) {
                        for (const modCode of [...stickyActive]) {
                            stickyActive.delete(modCode);
                            onVirtualKey?.(modCode, false);
                            for (const modBtn of keyButtons.get(modCode) || []) {
                                modBtn.classList.remove('active');
                                modBtn.setAttribute('aria-pressed', 'false');
                            }
                        }
                    }
                };
                btn.addEventListener('pointerdown', press);
                btn.addEventListener('pointerup', release);
                btn.addEventListener('pointerleave', release);
                btn.addEventListener('pointercancel', release);
            }

            if (!keyButtons.has(key.code)) keyButtons.set(key.code, []);
            keyButtons.get(key.code).push(btn);
            rowEl.append(btn);
        }
        rowsEl.append(rowEl);
    }

    wrapper.append(rowsEl);
    container.append(wrapper);

    return {
        highlight(code, down) {
            for (const btn of keyButtons.get(code) || []) {
                if (!stickyActive.has(code)) btn.classList.toggle('active', Boolean(down));
            }
        },
        clearSticky() {
            for (const code of [...stickyActive]) {
                stickyActive.delete(code);
                onVirtualKey?.(code, false);
                for (const btn of keyButtons.get(code) || []) {
                    btn.classList.remove('active');
                    btn.setAttribute('aria-pressed', 'false');
                }
            }
        },
    };
}

// Extracts readable BASIC program listings or live screen text directly from 8-bit RAM snapshots
// (supports Commodore VICE cores: C64, VIC-20, PET, Plus/4, C128).

const CBM_TOKENS = {
    0x80: 'END', 0x81: 'FOR', 0x82: 'NEXT', 0x83: 'DATA', 0x84: 'INPUT#', 0x85: 'INPUT',
    0x86: 'DIM', 0x87: 'READ', 0x88: 'LET', 0x89: 'GOTO', 0x8A: 'RUN', 0x8B: 'IF',
    0x8C: 'RESTORE', 0x8D: 'GOSUB', 0x8E: 'RETURN', 0x8F: 'REM', 0x90: 'STOP', 0x91: 'ON',
    0x92: 'WAIT', 0x93: 'LOAD', 0x94: 'SAVE', 0x95: 'VERIFY', 0x96: 'DEF', 0x97: 'POKE',
    0x98: 'PRINT#', 0x99: 'PRINT', 0x9A: 'CONT', 0x9B: 'LIST', 0x9C: 'CLR', 0x9D: 'CMD',
    0x9E: 'SYS', 0x9F: 'OPEN', 0xA0: 'CLOSE', 0xA1: 'GET', 0xA2: 'NEW', 0xA3: 'TAB(',
    0xA4: 'TO', 0xA5: 'FN', 0xA6: 'SPC(', 0xA7: 'THEN', 0xA8: 'NOT', 0xA9: 'STEP',
    0xAA: '+', 0xAB: '-', 0xAC: '*', 0xAD: '/', 0xAE: '^', 0xAF: 'AND', 0xB0: 'OR',
    0xB1: '>', 0xB2: '=', 0xB3: '<', 0xB4: 'SGN', 0xB5: 'INT', 0xB6: 'ABS', 0xB7: 'USR',
    0xB8: 'FRE', 0xB9: 'POS', 0xBA: 'SQR', 0xBB: 'RND', 0xBC: 'LOG', 0xBD: 'EXP',
    0xBE: 'COS', 0xBF: 'SIN', 0xC0: 'TAN', 0xC1: 'ATN', 0xC2: 'PEEK', 0xC3: 'LEN',
    0xC4: 'STR$', 0xC5: 'VAL', 0xC6: 'ASC', 0xC7: 'CHR$', 0xC8: 'LEFT$', 0xC9: 'RIGHT$',
    0xCA: 'MID$', 0xCB: 'GO',
    // BASIC 3.5 (Plus/4) & BASIC 7.0 (C128) single-byte tokens
    0xCC: 'RGR', 0xCD: 'RCLR', 0xCF: 'JOY', 0xD0: 'RDOT', 0xD1: 'DEC', 0xD2: 'HEX$',
    0xD3: 'ERR$', 0xD4: 'INSTR', 0xD5: 'ELSE', 0xD6: 'RESUME', 0xD7: 'TRAP', 0xD8: 'TRON',
    0xD9: 'TROFF', 0xDA: 'SOUND', 0xDB: 'VOL', 0xDC: 'AUTO', 0xDD: 'PUDEF', 0xDE: 'GRAPHIC',
    0xDF: 'PAINT', 0xE0: 'CHAR', 0xE1: 'BOX', 0xE2: 'CIRCLE', 0xE3: 'GSHAPE', 0xE4: 'SSHAPE',
    0xE5: 'DRAW', 0xE6: 'LOCATE', 0xE7: 'COLOR', 0xE8: 'SCNCLR', 0xE9: 'SCALE', 0xEA: 'HELP',
    0xEB: 'DO', 0xEC: 'LOOP', 0xED: 'EXIT', 0xEE: 'DIRECTORY', 0xEF: 'DSAVE', 0xF0: 'DLOAD',
    0xF1: 'HEADER', 0xF2: 'SCRATCH', 0xF3: 'COLLECT', 0xF4: 'COPY', 0xF5: 'RENAME', 0xF6: 'BACKUP',
    0xF7: 'DELETE', 0xF8: 'RENUMBER', 0xF9: 'KEY', 0xFA: 'MONITOR', 0xFB: 'USING', 0xFC: 'UNTIL',
    0xFD: 'WHILE', 0xFF: 'PI',
};

function screenCodeToAscii(byte) {
    const c = byte & 0x7F;
    if (c === 0) return '@';
    if (c >= 1 && c <= 26) return String.fromCharCode(64 + c);
    if (c === 27) return '[';
    if (c === 28) return '£';
    if (c === 29) return ']';
    if (c === 30) return '^';
    if (c === 31) return '<-';
    if (c >= 32 && c <= 63) return String.fromCharCode(c);
    return ' ';
}

function petsciiToAscii(byte) {
    if (byte === 0x5C) return '£';
    if (byte === 0x5E) return '^';
    if (byte === 0x5F) return '<-';
    if (byte === 0xFF) return 'PI';
    if (byte >= 0x20 && byte <= 0x5E) return String.fromCharCode(byte);
    if (byte >= 0x61 && byte <= 0x7A) return String.fromCharCode(byte);
    if (byte >= 0xC1 && byte <= 0xDA) return String.fromCharCode(byte - 0x80);
    return '';
}

function findAsciiSignature(buf, sig) {
    const codes = [...sig].map(ch => ch.charCodeAt(0));
    outer: for (let i = 0; i <= buf.length - codes.length; i++) {
        for (let j = 0; j < codes.length; j++) {
            if (buf[i + j] !== codes[j]) continue outer;
        }
        return i;
    }
    return -1;
}

export function detokenizeCommodoreBasic(ram, startAddr) {
    const lines = [];
    let addr = startAddr;
    let guard = 0;
    while (addr >= startAddr && addr + 4 < ram.length && guard++ < 4000) {
        const nextAddr = ram[addr] | (ram[addr + 1] << 8);
        if (nextAddr === 0 || nextAddr <= addr || nextAddr >= ram.length) break;
        const lineNum = ram[addr + 2] | (ram[addr + 3] << 8);
        let pos = addr + 4;
        let inQuotes = false;
        let text = '';
        while (pos < nextAddr && ram[pos] !== 0) {
            const b = ram[pos++];
            if (b === 0x22) inQuotes = !inQuotes;
            if (!inQuotes && CBM_TOKENS[b]) text += CBM_TOKENS[b];
            else text += petsciiToAscii(b);
        }
        lines.push(`${lineNum} ${text}`);
        addr = nextAddr;
    }
    return lines.join('\n').trim();
}

function readScreenText(ram, screenAddr, cols, rows) {
    if (screenAddr + cols * rows > ram.length) return '';
    const lines = [];
    for (let r = 0; r < rows; r++) {
        let row = '';
        for (let c = 0; c < cols; c++) {
            row += screenCodeToAscii(ram[screenAddr + r * cols + c]);
        }
        lines.push(row.trimEnd());
    }
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    while (lines.length && !lines[0]) lines.shift();
    return lines.join('\n');
}

export function extractViceText(exhibitId, snapshotBytes) {
    if (!snapshotBytes?.byteLength) return null;
    const specs = {
        c64: { sig: 'C64MEM', headerLen: 26, ramLen: 65536, basicAddr: 0x0801, screenAddr: 0x0400, cols: 40, rows: 25 },
        plus4: { sig: 'PLUS4MEM', headerLen: 26, ramLen: 65536, basicAddr: 0x1001, screenAddr: 0x0C00, cols: 40, rows: 25 },
        c128: { sig: 'C128MEM', headerLen: 28, ramLen: 65536, basicAddr: 0x1C01, screenAddr: 0x0400, cols: 40, rows: 25 },
        'pet-4032': { sig: 'PETMEM', headerLen: 26, ramLen: 32768, basicAddr: 0x0401, screenAddr: 0x8000, cols: 40, rows: 25 },
        vic20: { sig: 'VIC20MEM', headerLen: 26, ramLen: 32768, basicAddr: 0x1201, screenAddr: 0x1000, cols: 22, rows: 23 },
    };
    const cfg = specs[exhibitId];
    if (!cfg) return null;

    const idx = findAsciiSignature(snapshotBytes, cfg.sig);
    if (idx < 0 || idx + cfg.headerLen + 0x1000 > snapshotBytes.length) return null;
    const ram = snapshotBytes.subarray(idx + cfg.headerLen, Math.min(snapshotBytes.length, idx + cfg.headerLen + cfg.ramLen));

    // Prefer live Commodore TXTTAB pointer ($2B/$2C) when valid (handles VIC-20 0K/3K/8K/35K RAM automatically)
    const txttab = ram[0x2B] | (ram[0x2C] << 8);
    const basicStart = (txttab >= 0x0401 && txttab < ram.length - 8) ? txttab : cfg.basicAddr;
    const basic = detokenizeCommodoreBasic(ram, basicStart);
    if (basic.length > 0) {
        return { kind: 'BASIC program', text: basic };
    }
    const screen = readScreenText(ram, cfg.screenAddr, cfg.cols, cfg.rows);
    if (screen.length > 0) {
        return { kind: 'screen text', text: screen };
    }
    return null;
}

// Universal 8-bit RAM BASIC detokenizer & live screen text extractor for Copy-to-Clipboard.
// Supports all 20 machines across Commodore (PET/VIC-20/C64/Plus4/C128), Sinclair (ZX81 & Spectrum 48/128),
// Amstrad CPC (Locomotive BASIC), Atari 800XL (Atari BASIC / ATASCII), MSX1/MSX2 (MSX-BASIC),
// TRS-80 Model III / CP-500 (Level II BASIC), Apple IIe (Applesoft BASIC), Acorn BBC (BBC BASIC),
// Dragon 32 & CoCo 2 (Extended Color BASIC), and Oric Atmos (Oric BASIC).

// --- 1. Commodore BASIC 2.0 / 3.5 / 4.0 / 7.0 (PET, VIC-20, C64, Plus/4, C128) ---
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

const CBM_BASIC7_CE = {
    0x02: 'POT', 0x03: 'BUMP', 0x04: 'PEN', 0x05: 'RSPPOS', 0x06: 'RSPRITE', 0x07: 'RSPCOLOR',
    0x08: 'XOR', 0x09: 'RWINDOW', 0x0A: 'POINTER',
};
const CBM_BASIC7_FE = {
    0x02: 'BANK', 0x03: 'FILTER', 0x04: 'PLAY', 0x05: 'TEMPO', 0x06: 'MOVSPR', 0x07: 'SPRITE',
    0x08: 'SPRCOLOR', 0x09: 'RREG', 0x0A: 'ENVELOPE', 0x0B: 'SLEEP', 0x0C: 'CATALOG', 0x0D: 'DOPEN',
    0x0E: 'APPEND', 0x0F: 'DCLOSE', 0x10: 'BSAVE', 0x11: 'BLOAD', 0x12: 'RECORD', 0x13: 'CONCAT',
    0x14: 'DVERIFY', 0x15: 'DCLEAR', 0x16: 'SPRSAV', 0x17: 'COLLISION', 0x18: 'BEGIN', 0x19: 'BEND',
    0x1A: 'WINDOW', 0x1B: 'BOOT', 0x1C: 'WIDTH', 0x1D: 'SPRDEF', 0x1E: 'QUIT', 0x1F: 'STASH',
    0x21: 'FETCH', 0x23: 'SWAP', 0x24: 'OFF', 0x25: 'FAST', 0x26: 'SLOW',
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

export function petsciiToAscii(byte) {
    if (byte === 0x5C) return '£';
    if (byte === 0x5E) return '^';
    if (byte === 0x5F) return '<-';
    if (byte === 0xFF) return 'PI';
    if (byte >= 0x20 && byte <= 0x5E) return String.fromCharCode(byte);
    if (byte >= 0x61 && byte <= 0x7A) return String.fromCharCode(byte);
    if (byte >= 0xC1 && byte <= 0xDA) return String.fromCharCode(byte - 0x80);
    return '';
}

function findAsciiSignature(buf, sig, from = 0) {
    const codes = [...sig].map(ch => ch.charCodeAt(0));
    outer: for (let i = from; i <= buf.length - codes.length; i++) {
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
        let inRem = false;
        let text = '';
        while (pos < nextAddr && ram[pos] !== 0) {
            const b = ram[pos++];
            if (b === 0x22) inQuotes = !inQuotes;
            if (!inQuotes && !inRem && b === 0xCE && pos < nextAddr) {
                const ext = ram[pos++];
                text += CBM_BASIC7_CE[ext] || '';
            } else if (!inQuotes && !inRem && b === 0xFE && pos < nextAddr) {
                const ext = ram[pos++];
                text += CBM_BASIC7_FE[ext] || '';
            } else if (!inQuotes && !inRem && CBM_TOKENS[b]) {
                text += CBM_TOKENS[b];
                if (b === 0x8F) inRem = true;
            } else {
                text += petsciiToAscii(b);
            }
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
        c64: { sig: 'C64MEM', headerLen: 26, ramLen: 65536, basicAddr: 0x0801, txttabPtr: 0x2B, screenAddr: 0x0400, cols: 40, rows: 25 },
        plus4: { sig: 'PLUS4MEM', headerLen: 26, ramLen: 65536, basicAddr: 0x1001, txttabPtr: 0x2B, screenAddr: 0x0C00, cols: 40, rows: 25 },
        c128: { sig: 'C128MEM', headerLen: 33, ramLen: 65536, basicAddr: 0x1C01, txttabPtr: 0x2D, screenAddr: 0x0400, cols: 40, rows: 25 },
        'pet-4032': { sig: 'PETMEM', headerLen: 27, ramLen: 32768, basicAddr: 0x0401, txttabPtr: 0x28, screenAddr: 0x8000, cols: 40, rows: 25 },
        vic20: { sig: 'VIC20MEM', headerLen: 26, ramLen: 65536, basicAddr: 0x1201, txttabPtr: 0x2B, screenAddr: 0x1000, cols: 22, rows: 23 },
    };
    const cfg = specs[exhibitId];
    if (!cfg) return null;

    const idx = findAsciiSignature(snapshotBytes, cfg.sig);
    if (idx < 0 || idx + cfg.headerLen + 0x1000 > snapshotBytes.length) return null;

    let ram;
    if (exhibitId === 'vic20') {
        // VICE VIC20MEM packs RAM sparsely: [header:26 (byte 22 = ram_config)][0000..03FF:1K][1000..1FFF:4K][optional blk0/1/2/3/5]
        ram = new Uint8Array(65536);
        const config = snapshotBytes[idx + 22];
        let src = idx + cfg.headerLen;
        const copyChunk = (dstAddr, len) => {
            if (src + len <= snapshotBytes.length) {
                ram.set(snapshotBytes.subarray(src, src + len), dstAddr);
            }
            src += len;
        };
        copyChunk(0x0000, 0x0400);
        copyChunk(0x1000, 0x1000);
        if (config & 0x01) copyChunk(0x0400, 0x0C00); // blk0 (+3K)
        if (config & 0x02) copyChunk(0x2000, 0x2000); // blk1 (+8K)
        if (config & 0x04) copyChunk(0x4000, 0x2000); // blk2 (+8K)
        if (config & 0x08) copyChunk(0x6000, 0x2000); // blk3 (+8K)
        if (config & 0x20) copyChunk(0xA000, 0x2000); // blk5 (+8K)
    } else {
        ram = snapshotBytes.subarray(idx + cfg.headerLen, Math.min(snapshotBytes.length, idx + cfg.headerLen + cfg.ramLen));
    }

    const txttab = ram[cfg.txttabPtr] | (ram[cfg.txttabPtr + 1] << 8);
    const basicStart = (txttab >= 0x0401 && txttab < ram.length - 8) ? txttab : cfg.basicAddr;
    const basic = detokenizeCommodoreBasic(ram, basicStart);
    if (basic.length > 0) {
        return { kind: 'BASIC program', text: basic };
    }
    const screenAddr = exhibitId === 'vic20' && (ram[0x0288] << 8) >= 0x1000 ? (ram[0x0288] << 8) : cfg.screenAddr;
    const screen = readScreenText(ram, screenAddr, cfg.cols, cfg.rows);
    if (screen.length > 0) {
        return { kind: 'screen text', text: screen };
    }
    return null;
}

// --- 2. Amstrad CPC Locomotive BASIC 1.0 / 1.1 (cap32 MV - SNA snapshot) ---
const CPC_TOKENS = {
    0x80: 'AFTER', 0x81: 'AUTO', 0x82: 'BORDER', 0x83: 'CALL', 0x84: 'CAT', 0x85: 'CHAIN',
    0x86: 'CLEAR', 0x87: 'CLG', 0x88: 'CLOSEIN', 0x89: 'CLOSEOUT', 0x8A: 'CLS', 0x8B: 'CONT',
    0x8C: 'DATA', 0x8D: 'DEF', 0x8E: 'DEFINT', 0x8F: 'DEFREAL', 0x90: 'DEFSTR', 0x91: 'DEG',
    0x92: 'DELETE', 0x93: 'DIM', 0x94: 'DRAW', 0x95: 'DRAWR', 0x96: 'EDIT', 0x97: 'ELSE',
    0x98: 'END', 0x99: 'ENT', 0x9A: 'ENV', 0x9B: 'ERASE', 0x9C: 'ERROR', 0x9D: 'EVERY',
    0x9E: 'FOR', 0x9F: 'GOSUB', 0xA0: 'GOTO', 0xA1: 'IF', 0xA2: 'INK', 0xA3: 'INPUT',
    0xA4: 'KEY', 0xA5: 'LET', 0xA6: 'LINE', 0xA7: 'LIST', 0xA8: 'LOAD', 0xA9: 'LOCATE',
    0xAA: 'MEMORY', 0xAB: 'MERGE', 0xAC: 'MID$', 0xAD: 'MODE', 0xAE: 'MOVE', 0xAF: 'MOVER',
    0xB0: 'NEXT', 0xB1: 'NEW', 0xB2: 'ON', 0xB3: 'ON BREAK', 0xB4: 'ON ERROR GOTO', 0xB5: 'ON SQ',
    0xB6: 'OPENIN', 0xB7: 'OPENOUT', 0xB8: 'ORIGIN', 0xB9: 'OUT', 0xBA: 'PAPER', 0xBB: 'PEN',
    0xBC: 'PLOT', 0xBD: 'PLOTR', 0xBE: 'POKE', 0xBF: 'PRINT', 0xC0: "'", 0xC1: 'RAD',
    0xC2: 'RANDOMIZE', 0xC3: 'READ', 0xC4: 'RELEASE', 0xC5: 'REM', 0xC6: 'RENUM', 0xC7: 'RESTORE',
    0xC8: 'RESUME', 0xC9: 'RETURN', 0xCA: 'RUN', 0xCB: 'SAVE', 0xCC: 'SOUND', 0xCD: 'SPEED',
    0xCE: 'STOP', 0xCF: 'SYMBOL', 0xD0: 'TAG', 0xD1: 'TAGOFF', 0xD2: 'TROFF', 0xD3: 'TRON',
    0xD4: 'WAIT', 0xD5: 'WEND', 0xD6: 'WHILE', 0xD7: 'WIDTH', 0xD8: 'WINDOW', 0xD9: 'WRITE',
    0xDA: 'ZONE', 0xDB: 'DI', 0xDC: 'EI', 0xDD: 'FILL', 0xDE: 'GRAPHICS', 0xDF: 'MASK',
    0xE0: 'FRAME', 0xE1: 'CURSOR', 0xE3: 'ERL', 0xE4: 'FN', 0xE5: 'SPC', 0xE6: 'STEP',
    0xE7: 'SWAP', 0xEA: 'TAB', 0xEB: 'THEN', 0xEC: 'TO', 0xED: 'USING', 0xEE: '>',
    0xEF: '=', 0xF0: '>=', 0xF1: '<', 0xF2: '<>', 0xF3: '<=', 0xF4: '+', 0xF5: '-',
    0xF6: '*', 0xF7: '/', 0xF8: '^', 0xF9: '\\', 0xFA: 'AND', 0xFB: 'MOD', 0xFC: 'OR',
    0xFD: 'XOR', 0xFE: 'NOT',
};
const CPC_FF_TOKENS = {
    0x00: 'ABS', 0x01: 'ASC', 0x02: 'ATN', 0x03: 'CHR$', 0x04: 'CINT', 0x05: 'COS', 0x06: 'CREAL',
    0x07: 'EXP', 0x08: 'FIX', 0x09: 'FRE', 0x0A: 'INKEY', 0x0B: 'INP', 0x0C: 'INT', 0x0D: 'JOY',
    0x0E: 'LEN', 0x0F: 'LOG', 0x10: 'LOG10', 0x11: 'LOWER$', 0x12: 'PEEK', 0x13: 'REMAIN', 0x14: 'SGN',
    0x15: 'SIN', 0x16: 'SPACE$', 0x17: 'SQ', 0x18: 'SQR', 0x19: 'STR$', 0x1A: 'TAN', 0x1B: 'UNT',
    0x1C: 'UPPER$', 0x1D: 'VAL', 0x40: 'EOF', 0x41: 'ERR', 0x42: 'HIMEM', 0x43: 'INKEY$', 0x44: 'PI',
    0x45: 'RND', 0x46: 'TIME', 0x47: 'XPOS', 0x48: 'YPOS', 0x49: 'DERR', 0x71: 'BIN$', 0x72: 'DEC$',
    0x73: 'HEX$', 0x74: 'INSTR', 0x75: 'LEFT$', 0x76: 'MAX', 0x77: 'MIN', 0x78: 'POS', 0x79: 'RIGHT$',
    0x7A: 'ROUND', 0x7B: 'STRING$', 0x7C: 'TEST', 0x7D: 'TESTR', 0x7E: 'COPYCHR$', 0x7F: 'VPOS',
};

export function detokenizeLocomotiveBasic(ram, startAddr = 0x0170) {
    const lines = [];
    let addr = startAddr;
    let guard = 0;
    while (addr + 4 < ram.length && guard++ < 4000) {
        const lineLen = ram[addr] | (ram[addr + 1] << 8);
        if (lineLen === 0 || addr + lineLen > ram.length || lineLen < 5) break;
        const lineNum = ram[addr + 2] | (ram[addr + 3] << 8);
        let pos = addr + 4;
        const end = addr + lineLen;
        let inQuotes = false;
        let inRem = false;
        let text = '';
        while (pos < end && ram[pos] !== 0x00) {
            const b = ram[pos++];
            if (inQuotes || inRem) {
                if (b === 0x22 && inQuotes) inQuotes = false;
                if (b >= 0x20 && b <= 0x7E) text += String.fromCharCode(b);
                continue;
            }
            if (b === 0x22) { inQuotes = true; text += '"'; continue; }
            if (b === 0x01) { text += ':'; continue; }
            if (b >= 0x02 && b <= 0x0D) {
                // Variable reference: 2-byte offset + ASCII name (last char has bit 7 set)
                pos += 2;
                while (pos < end) {
                    const ch = ram[pos++];
                    text += String.fromCharCode(ch & 0x7F);
                    if (ch & 0x80) break;
                }
                if (b === 0x02) text += '%';
                else if (b === 0x03) text += '$';
                else if (b === 0x04) text += '!';
                continue;
            }
            if (b >= 0x0E && b <= 0x18) { text += String(b - 0x0E); continue; }
            if (b === 0x19 && pos < end) { text += String(ram[pos++]); continue; }
            if ((b === 0x1A || b === 0x1E) && pos + 1 < end) {
                const v = ram[pos] | (ram[pos + 1] << 8);
                pos += 2;
                text += String(b === 0x1A && v >= 0x8000 ? v - 0x10000 : v);
                continue;
            }
            if (b === 0x1B && pos + 1 < end) { text += '&X' + (ram[pos] | (ram[pos + 1] << 8)).toString(2); pos += 2; continue; }
            if (b === 0x1C && pos + 1 < end) { text += '&' + (ram[pos] | (ram[pos + 1] << 8)).toString(16).toUpperCase(); pos += 2; continue; }
            if (b === 0x1F && pos + 4 < end) { pos += 5; continue; } // 5-byte float
            if (b === 0x7C && pos < end) {
                // RSX command (|CPM etc.)
                pos += 1;
                text += '|';
                while (pos < end) {
                    const ch = ram[pos++];
                    text += String.fromCharCode(ch & 0x7F);
                    if (ch & 0x80) break;
                }
                continue;
            }
            if (b === 0xFF && pos < end) {
                const ext = ram[pos++];
                text += CPC_FF_TOKENS[ext] || '';
                continue;
            }
            if (CPC_TOKENS[b]) {
                text += CPC_TOKENS[b];
                if (b === 0xC5 || b === 0xC0) inRem = true;
            } else if (b >= 0x20 && b <= 0x7E) {
                text += String.fromCharCode(b);
            }
        }
        lines.push(`${lineNum} ${text}`);
        addr += lineLen;
    }
    return lines.join('\n').trim();
}

export function extractCap32Text(snapshotBytes) {
    if (!snapshotBytes || snapshotBytes.length < 0x100 + 0x1000) return null;
    if (findAsciiSignature(snapshotBytes.subarray(0, 16), 'MV - SNA') !== 0) return null;
    const ram = snapshotBytes.subarray(0x100, Math.min(snapshotBytes.length, 0x100 + 65536));
    const basic = detokenizeLocomotiveBasic(ram, 0x0170);
    return basic.length > 0 ? { kind: 'Locomotive BASIC', text: basic } : null;
}

// --- 3. Sinclair ZX Spectrum 48K / 128K BASIC (fuse ZXST snapshot) ---
const SPECTRUM_TOKENS = {
    0xA3: 'SPECTRUM', 0xA4: 'PLAY', 0xA5: 'RND', 0xA6: 'INKEY$', 0xA7: 'PI', 0xA8: 'FN',
    0xA9: 'POINT', 0xAA: 'SCREEN$', 0xAB: 'ATTR', 0xAC: 'AT', 0xAD: 'TAB', 0xAE: 'VAL$',
    0xAF: 'CODE', 0xB0: 'VAL', 0xB1: 'LEN', 0xB2: 'SIN', 0xB3: 'COS', 0xB4: 'TAN',
    0xB5: 'ASN', 0xB6: 'ACS', 0xB7: 'ATN', 0xB8: 'LN', 0xB9: 'EXP', 0xBA: 'INT',
    0xBB: 'SQR', 0xBC: 'SGN', 0xBD: 'ABS', 0xBE: 'PEEK', 0xBF: 'IN', 0xC0: 'USR',
    0xC1: 'STR$', 0xC2: 'CHR$', 0xC3: 'NOT', 0xC4: 'BIN', 0xC5: 'OR', 0xC6: 'AND',
    0xC7: '<=', 0xC8: '>=', 0xC9: '<>', 0xCA: 'LINE', 0xCB: 'THEN', 0xCC: 'TO',
    0xCD: 'STEP', 0xCE: 'DEF FN', 0xCF: 'CAT', 0xD0: 'FORMAT', 0xD1: 'MOVE', 0xD2: 'ERASE',
    0xD3: 'OPEN #', 0xD4: 'CLOSE #', 0xD5: 'MERGE', 0xD6: 'VERIFY', 0xD7: 'BEEP', 0xD8: 'CIRCLE',
    0xD9: 'INK', 0xDA: 'PAPER', 0xDB: 'FLASH', 0xDC: 'BRIGHT', 0xDD: 'INVERSE', 0xDE: 'OVER',
    0xDF: 'OUT', 0xE0: 'LPRINT', 0xE1: 'LLIST', 0xE2: 'STOP', 0xE3: 'READ', 0xE4: 'DATA',
    0xE5: 'RESTORE', 0xE6: 'NEW', 0xE7: 'BORDER', 0xE8: 'CONTINUE', 0xE9: 'DIM', 0xEA: 'REM',
    0xEB: 'FOR', 0xEC: 'GO TO', 0xED: 'GO SUB', 0xEE: 'INPUT', 0xEF: 'LOAD', 0xF0: 'LIST',
    0xF1: 'LET', 0xF2: 'PAUSE', 0xF3: 'NEXT', 0xF4: 'POKE', 0xF5: 'PRINT', 0xF6: 'PLOT',
    0xF7: 'RUN', 0xF8: 'SAVE', 0xF9: 'RANDOMIZE', 0xFA: 'IF', 0xFB: 'CLS', 0xFC: 'DRAW',
    0xFD: 'CLEAR', 0xFE: 'RETURN', 0xFF: 'COPY',
};

export function detokenizeSpectrumBasic(ram48k, progAddr, varsAddr) {
    const base = ram48k.length <= 49152 ? 0x4000 : 0x0000;
    const prog = progAddr ?? (ram48k.length > 0x5C54 - base ? (ram48k[0x5C53 - base] | (ram48k[0x5C54 - base] << 8)) : 0x5CCB);
    const vars = varsAddr ?? (ram48k.length > 0x5C4C - base ? (ram48k[0x5C4B - base] | (ram48k[0x5C4C - base] << 8)) : prog);
    let addr = prog;
    const endAddr = Math.min(vars, base + ram48k.length);
    const lines = [];
    let guard = 0;
    while (addr >= base && addr + 4 <= endAddr && guard++ < 4000) {
        const off = addr - base;
        const lineNum = (ram48k[off] << 8) | ram48k[off + 1];
        const lineLen = ram48k[off + 2] | (ram48k[off + 3] << 8);
        if (lineNum > 9999 || lineLen === 0 || addr + 4 + lineLen > endAddr) break;
        let p = off + 4;
        const pEnd = p + lineLen;
        let text = '';
        let inQuotes = false;
        while (p < pEnd) {
            const b = ram48k[p++];
            if (b === 0x0D) break;
            if (b === 0x0E) { p += 5; continue; } // 5-byte inline Spectrum float after numeric literal
            if (b === 0x22) { inQuotes = !inQuotes; text += '"'; continue; }
            if (b === 0x60) { text += '£'; continue; }
            if (b === 0x7F) { text += '(C)'; continue; }
            if (!inQuotes && SPECTRUM_TOKENS[b]) {
                const tok = SPECTRUM_TOKENS[b];
                if (text.length && /[A-Z0-9]$/.test(text) && /^[A-Z]/.test(tok)) text += ' ';
                text += tok;
                if (/[A-Z]$/.test(tok)) text += ' ';
            } else if (b >= 0x20 && b <= 0x7E) {
                text += String.fromCharCode(b);
            }
        }
        lines.push(`${lineNum} ${text.replace(/ +/g, m => (m.length > 1 ? ' ' : m)).trimEnd()}`);
        addr += 4 + lineLen;
    }
    return lines.join('\n').trim();
}

export function extractFuseText(snapshotBytes) {
    if (!snapshotBytes || snapshotBytes.length < 32) return null;
    if (findAsciiSignature(snapshotBytes.subarray(0, 4), 'ZXST') !== 0) return null;
    const pages = new Map();
    let pos = 8; // 4-byte "ZXST" + major + minor + machineId + flags
    while (pos + 8 <= snapshotBytes.length) {
        const tag = String.fromCharCode(snapshotBytes[pos], snapshotBytes[pos + 1], snapshotBytes[pos + 2], snapshotBytes[pos + 3]);
        const blkLen = (snapshotBytes[pos + 4] | (snapshotBytes[pos + 5] << 8) | (snapshotBytes[pos + 6] << 16) | (snapshotBytes[pos + 7] << 24)) >>> 0;
        const bodyStart = pos + 8;
        if (bodyStart + blkLen > snapshotBytes.length) break;
        if (tag === 'RAMP' && blkLen >= 3) {
            const flags = snapshotBytes[bodyStart] | (snapshotBytes[bodyStart + 1] << 8);
            const pageNo = snapshotBytes[bodyStart + 2];
            const compressed = Boolean(flags & 1);
            if (!compressed && blkLen >= 3 + 16384) {
                pages.set(pageNo, snapshotBytes.subarray(bodyStart + 3, bodyStart + 3 + 16384));
            }
        }
        pos = bodyStart + blkLen;
    }
    const p5 = pages.get(5);
    if (!p5) return null;
    const ram48 = new Uint8Array(49152);
    ram48.set(p5, 0);
    if (pages.get(2)) ram48.set(pages.get(2), 16384);
    if (pages.get(0)) ram48.set(pages.get(0), 32768);
    // Spectrum system variables live at 0x5C00 (offset 0x1C00 inside page 5):
    // VARS = 0x5C4B, PROG = 0x5C53
    const vars = ram48[0x1C4B] | (ram48[0x1C4C] << 8);
    const prog = ram48[0x1C53] | (ram48[0x1C54] << 8);
    if (prog < 0x5C00 || vars <= prog) return null;
    const basic = detokenizeSpectrumBasic(ram48, prog, vars);
    return basic.length > 0 ? { kind: 'Sinclair BASIC', text: basic } : null;
}

// --- 4. Sinclair ZX81 / TK82-C BASIC (EightyOne snapshot) ---
const ZX81_CHAR = [
    ' ', '', '', '', '', '', '', '', '', '', '', '"', '£', '$', ':', '?',
    '(', ')', '>', '<', '=', '+', '-', '*', '/', ';', ',', '.', '0', '1', '2', '3',
    '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
    'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
];
const ZX81_TOKENS = {
    0xC0: '""', 0xC1: 'AT ', 0xC2: 'TAB ', 0xC4: 'CODE ', 0xC5: 'VAL ', 0xC6: 'LEN ',
    0xC7: 'SIN ', 0xC8: 'COS ', 0xC9: 'TAN ', 0xCA: 'ASN ', 0xCB: 'ACS ', 0xCC: 'ATN ',
    0xCD: 'LN ', 0xCE: 'EXP ', 0xCF: 'INT ', 0xD0: 'SQR ', 0xD1: 'SGN ', 0xD2: 'ABS ',
    0xD3: 'PEEK ', 0xD4: 'USR ', 0xD5: 'STR$ ', 0xD6: 'CHR$ ', 0xD7: 'NOT ', 0xD8: '**',
    0xD9: ' OR ', 0xDA: ' AND ', 0xDB: '<=', 0xDC: '>=', 0xDD: '<>', 0xDE: ' THEN ',
    0xDF: ' TO ', 0xE0: ' STEP ', 0xE1: 'LPRINT ', 0xE2: 'LLIST ', 0xE3: 'STOP', 0xE4: 'SLOW',
    0xE5: 'FAST', 0xE6: 'NEW', 0xE7: 'SCROLL', 0xE8: 'CONT', 0xE9: 'DIM ', 0xEA: 'REM ',
    0xEB: 'FOR ', 0xEC: 'GOTO ', 0xED: 'GOSUB ', 0xEE: 'INPUT ', 0xEF: 'LOAD ', 0xF0: 'LIST ',
    0xF1: 'LET ', 0xF2: 'PAUSE ', 0xF3: 'NEXT ', 0xF4: 'POKE ', 0xF5: 'PRINT ', 0xF6: 'PLOT ',
    0xF7: 'RUN ', 0xF8: 'SAVE ', 0xF9: 'RAND ', 0xFA: 'IF ', 0xFB: 'CLS', 0xFC: 'UNPLOT ',
    0xFD: 'CLEAR', 0xFE: 'RETURN', 0xFF: 'COPY',
};

export function detokenizeZx81Basic(ram, startAddr = 0x407D, dFileAddr = 0x7FFF) {
    let addr = startAddr;
    const end = Math.min(dFileAddr, ram.length);
    const lines = [];
    let guard = 0;
    while (addr + 4 <= end && guard++ < 4000) {
        const lineNum = (ram[addr] << 8) | ram[addr + 1];
        const lineLen = ram[addr + 2] | (ram[addr + 3] << 8);
        if (lineNum === 0 || lineNum > 9999 || lineLen === 0 || addr + 4 + lineLen > end) break;
        let p = addr + 4;
        const pEnd = p + lineLen;
        let text = '';
        while (p < pEnd) {
            const b = ram[p++];
            if (b === 0x76) break;
            if (b === 0x7E) { p += 5; continue; } // 5-byte inline float
            if (b < 0x40) text += ZX81_CHAR[b] || '';
            else if (ZX81_TOKENS[b]) text += ZX81_TOKENS[b];
        }
        lines.push(`${lineNum} ${text.trimEnd()}`);
        addr += 4 + lineLen;
    }
    return lines.join('\n').trim();
}

export function extractZx81Text(snapshotBytes) {
    if (!snapshotBytes || snapshotBytes.length < 0x4100 + 38) return null;
    // EightyOne eo_snap stores Z80 64 KB memory space starting at byte offset 38 (verified via D_FILE $400C)
    const ram = snapshotBytes.subarray(38);
    const dFile = ram[0x400C] | (ram[0x400D] << 8);
    if (dFile <= 0x407D || dFile > ram.length) return null;
    const basic = detokenizeZx81Basic(ram, 0x407D, dFile);
    return basic.length > 0 ? { kind: 'ZX81 BASIC', text: basic } : null;
}

// --- 5. Atari BASIC Rev. C (atari800 snapshot) ---
const ATARI_STMTS = [
    'REM', 'DATA', 'INPUT', 'COLOR', 'LIST', 'ENTER', 'LET', 'IF', 'FOR', 'NEXT',
    'GOTO', 'GO TO', 'GOSUB', 'TRAP', 'BYE', 'CONT', 'COM', 'CLOSE', 'CLR', 'DEG',
    'DIM', 'END', 'NEW', 'OPEN', 'LOAD', 'SAVE', 'STATUS', 'NOTE', 'POINT', 'XIO',
    'ON', 'POKE', 'PRINT', 'RAD', 'READ', 'RESTORE', 'RETURN', 'RUN', 'STOP', 'POP',
    '?', 'GET', 'PUT', 'GRAPHICS', 'PLOT', 'POSITION', 'DOS', 'DRAWTO', 'SETCOLOR', 'LOCATE',
    'SOUND', 'LPRINT', 'CSAVE', 'CLOAD', '', 'ERROR-',
];
const ATARI_OPS = {
    0x12: ',', 0x13: '$', 0x14: ':', 0x15: ';', 0x16: '', 0x17: ' GOTO ', 0x18: ' GOSUB ',
    0x19: ' TO ', 0x1A: ' STEP ', 0x1B: ' THEN ', 0x1C: '#', 0x1D: '<=', 0x1E: '<>', 0x1F: '>=',
    0x20: '<', 0x21: '>', 0x22: '=', 0x23: '^', 0x24: '*', 0x25: '+', 0x26: '-', 0x27: '/',
    0x28: ' NOT ', 0x29: ' OR ', 0x2A: ' AND ', 0x2B: '(', 0x2C: ')', 0x2D: '=', 0x2E: '=',
    0x2F: '<=', 0x30: '<>', 0x31: '>=', 0x32: '<', 0x33: '>', 0x34: '=', 0x35: '+', 0x36: '-',
    0x37: '(', 0x38: '(', 0x39: '(', 0x3A: '(', 0x3B: '(', 0x3C: ',', 0x3D: 'STR$(', 0x3E: 'CHR$(',
    0x3F: 'USR(', 0x40: 'ASC(', 0x41: 'VAL(', 0x42: 'LEN(', 0x43: 'ADR(', 0x44: 'ATN(',
    0x45: 'COS(', 0x46: 'PEEK(', 0x47: 'SIN(', 0x48: 'RND(', 0x49: 'FRE(', 0x4A: 'EXP(',
    0x4B: 'LOG(', 0x4C: 'CLOG(', 0x4D: 'SQR(', 0x4E: 'SGN(', 0x4F: 'ABS(', 0x50: 'INT(',
    0x51: 'PADDLE(', 0x52: 'STICK(', 0x53: 'PTRIG(', 0x54: 'STRIG(',
};

function decodeAtariBcd(ram, pos) {
    const exp = ram[pos];
    if (exp === 0) return '0';
    const neg = Boolean(exp & 0x80);
    const e100 = (exp & 0x7F) - 64;
    let digits = '';
    for (let i = 1; i <= 5; i++) {
        const b = ram[pos + i];
        digits += String((b >> 4) & 0x0F) + String(b & 0x0F);
    }
    const val = Number(`${neg ? '-' : ''}${digits[0]}.${digits.slice(1)}e${e100 * 2 + 1}`);
    return Number.isFinite(val) ? String(Number(val.toPrecision(9))) : '0';
}

function readAtariVarNames(ram, vntAddr, vnteAddr) {
    const names = [];
    let cur = '';
    for (let p = vntAddr; p < vnteAddr && p < ram.length; p++) {
        const b = ram[p];
        if (b === 0) break;
        cur += String.fromCharCode(b & 0x7F);
        if (b & 0x80) { names.push(cur); cur = ''; }
    }
    return names;
}

export function detokenizeAtariBasic(ram) {
    const vnt = ram[0x82] | (ram[0x83] << 8);
    const vnte = ram[0x84] | (ram[0x85] << 8);
    const stmtab = ram[0x88] | (ram[0x89] << 8);
    const starp = ram[0x8C] | (ram[0x8D] << 8);
    if (stmtab < 0x0600 || starp <= stmtab || starp >= ram.length) return '';
    const vars = (vnt >= 0x0600 && vnte >= vnt && vnte < ram.length) ? readAtariVarNames(ram, vnt, vnte) : [];
    const lines = [];
    let pos = stmtab;
    let guard = 0;
    while (pos + 4 < starp && guard++ < 4000) {
        const lineNum = ram[pos] | (ram[pos + 1] << 8);
        if (lineNum >= 32768) break; // immediate line 32768 marks end of program
        const lineLen = ram[pos + 2];
        if (lineLen < 4 || pos + lineLen > starp) break;
        const lineEnd = pos + lineLen;
        let stmtStart = pos + 3;
        let out = '';
        while (stmtStart < lineEnd) {
            const stmtNextOff = ram[stmtStart];
            const stmtEnd = pos + stmtNextOff;
            if (stmtEnd <= stmtStart + 1 || stmtEnd > lineEnd) break;
            const tok = ram[stmtStart + 1];
            const kw = ATARI_STMTS[tok] ?? '';
            if (out.length) out += ':';
            if (tok === 0) {
                // REM statement: raw ATASCII up to 0x9B (EOL)
                out += 'REM ';
                for (let q = stmtStart + 2; q < stmtEnd; q++) {
                    const b = ram[q];
                    if (b === 0x9B) break;
                    if (b >= 0x20 && b <= 0x7E) out += String.fromCharCode(b);
                }
            } else {
                out += kw;
                if (kw && tok !== 0x36 && stmtStart + 2 < stmtEnd && ram[stmtStart + 2] !== 0x16) out += ' ';
                let q = stmtStart + 2;
                while (q < stmtEnd) {
                    const b = ram[q++];
                    if (b === 0x16 || b === 0x14) break;
                    if (b === 0x0E && q + 6 <= stmtEnd) { out += decodeAtariBcd(ram, q); q += 6; }
                    else if (b === 0x0F && q < stmtEnd) {
                        const sLen = ram[q++];
                        let s = '';
                        for (let k = 0; k < sLen && q < stmtEnd; k++) {
                            const ch = ram[q++];
                            if (ch >= 0x20 && ch <= 0x7E) s += String.fromCharCode(ch);
                        }
                        out += `"${s}"`;
                    } else if (b >= 0x80) {
                        out += vars[b - 0x80] || `V${b - 0x80}`;
                    } else if (ATARI_OPS[b] !== undefined) {
                        out += ATARI_OPS[b];
                    }
                }
            }
            stmtStart = stmtEnd;
        }
        lines.push(`${lineNum} ${out.trimEnd()}`);
        pos = lineEnd;
    }
    return lines.join('\n').trim();
}

export function extractAtari800Text(snapshotBytes) {
    if (!snapshotBytes || snapshotBytes.length < 138 + 0xA000) return null;
    if (findAsciiSignature(snapshotBytes.subarray(0, 16), 'ATARI800') !== 0) return null;
    // Locate RAM base via SAVMSC ($58/$59 in $9000..$BC80) & STMTAB ($88/$89 in $0600..$4000)
    let ramBase = -1;
    for (let off = 64; off < 600; off++) {
        const savmsc = snapshotBytes[off + 0x58] | (snapshotBytes[off + 0x59] << 8);
        const stm = snapshotBytes[off + 0x88] | (snapshotBytes[off + 0x89] << 8);
        const starp = snapshotBytes[off + 0x8C] | (snapshotBytes[off + 0x8D] << 8);
        if (savmsc >= 0x9000 && savmsc <= 0xBC80 && stm >= 0x0600 && stm <= 0x4000 && starp >= stm) {
            ramBase = off;
            break;
        }
    }
    if (ramBase < 0) return null;
    const ram = snapshotBytes.subarray(ramBase, Math.min(snapshotBytes.length, ramBase + 65536));
    const basic = detokenizeAtariBasic(ram);
    return basic.length > 0 ? { kind: 'Atari BASIC', text: basic } : null;
}

// --- 6. TRS-80 Model III / CP-500 Level II BASIC ---
const TRS80_TOKENS = {
    0x80: 'END', 0x81: 'FOR', 0x82: 'RESET', 0x83: 'SET', 0x84: 'CLS', 0x85: 'CMD',
    0x86: 'RANDOM', 0x87: 'NEXT', 0x88: 'DATA', 0x89: 'INPUT', 0x8A: 'DIM', 0x8B: 'READ',
    0x8C: 'LET', 0x8D: 'GOTO', 0x8E: 'RUN', 0x8F: 'IF', 0x90: 'RESTORE', 0x91: 'GOSUB',
    0x92: 'RETURN', 0x93: 'REM', 0x94: 'STOP', 0x95: 'ELSE', 0x96: 'TRON', 0x97: 'TROFF',
    0x98: 'DEFSTR', 0x99: 'DEFINT', 0x9A: 'DEFSNG', 0x9B: 'DEFDBL', 0x9C: 'LINE', 0x9D: 'EDIT',
    0x9E: 'ERROR', 0x9F: 'RESUME', 0xA0: 'OUT', 0xA1: 'ON', 0xA2: 'OPEN', 0xA3: 'FIELD',
    0xA4: 'GET', 0xA5: 'PUT', 0xA6: 'CLOSE', 0xA7: 'LOAD', 0xA8: 'MERGE', 0xA9: 'NAME',
    0xAA: 'KILL', 0xAB: 'LSET', 0xAC: 'RSET', 0xAD: 'SAVE', 0xAE: 'SYSTEM', 0xAF: 'LPRINT',
    0xB0: 'DEF', 0xB1: 'POKE', 0xB2: 'PRINT', 0xB3: 'CONT', 0xB4: 'LIST', 0xB5: 'LLIST',
    0xB6: 'DELETE', 0xB7: 'AUTO', 0xB8: 'CLEAR', 0xB9: 'CLOAD', 0xBA: 'CSAVE', 0xBB: 'NEW',
    0xBC: 'TAB(', 0xBD: 'TO', 0xBE: 'FN', 0xBF: 'USING', 0xC0: 'VARPTR', 0xC1: 'USR',
    0xC2: 'ERL', 0xC3: 'ERR', 0xC4: 'STRING$', 0xC5: 'INSTR', 0xC6: 'POINT', 0xC7: 'TIME$',
    0xC8: 'MEM', 0xC9: 'INKEY$', 0xCA: 'THEN', 0xCB: 'NOT', 0xCC: 'STEP', 0xCD: '+',
    0xCE: '-', 0xCF: '*', 0xD0: '/', 0xD1: '^', 0xD2: 'AND', 0xD3: 'OR', 0xD4: '>',
    0xD5: '=', 0xD6: '<', 0xD7: 'SGN', 0xD8: 'INT', 0xD9: 'ABS', 0xDA: 'FRE', 0xDB: 'INP',
    0xDC: 'POS', 0xDD: 'SQR', 0xDE: 'RND', 0xDF: 'LOG', 0xE0: 'EXP', 0xE1: 'COS',
    0xE2: 'SIN', 0xE3: 'TAN', 0xE4: 'ATN', 0xE5: 'PEEK', 0xE6: 'CVI', 0xE7: 'CVS',
    0xE8: 'CVD', 0xE9: 'EOF', 0xEA: 'LOC', 0xEB: 'LOF', 0xEC: 'MKI$', 0xED: 'MKS$',
    0xEE: 'MKD$', 0xEF: 'CINT', 0xF0: 'CSNG', 0xF1: 'CDBL', 0xF2: 'FIX', 0xF3: 'LEN',
    0xF4: 'STR$', 0xF5: 'VAL', 0xF6: 'ASC', 0xF7: 'CHR$', 0xF8: 'LEFT$', 0xF9: 'RIGHT$',
    0xFA: 'MID$', 0xFB: "'",
};

export function detokenizeMicrosoftBasic(ram, startAddr, tokenMap, remToken) {
    const lines = [];
    let addr = startAddr;
    let guard = 0;
    while (addr >= startAddr && addr + 4 < ram.length && guard++ < 4000) {
        const nextAddr = ram[addr] | (ram[addr + 1] << 8);
        if (nextAddr === 0 || nextAddr <= addr || nextAddr >= ram.length) break;
        const lineNum = ram[addr + 2] | (ram[addr + 3] << 8);
        let pos = addr + 4;
        let inQuotes = false;
        let inRem = false;
        let text = '';
        while (pos < nextAddr && ram[pos] !== 0) {
            const b = ram[pos++];
            if (b === 0x22) inQuotes = !inQuotes;
            if (!inQuotes && !inRem && tokenMap[b]) {
                text += tokenMap[b];
                if (b === remToken) inRem = true;
            } else if (b >= 0x20 && b <= 0x7E) {
                text += String.fromCharCode(b);
            }
        }
        lines.push(`${lineNum} ${text}`);
        addr = nextAddr;
    }
    return lines.join('\n').trim();
}

export function detokenizeTrs80Basic(ram, startAddr = 0x42E9) {
    const txttab = ram[0x40A4] | (ram[0x40A5] << 8);
    const start = (txttab >= 0x4200 && txttab < ram.length - 8) ? txttab : startAddr;
    return detokenizeMicrosoftBasic(ram, start, TRS80_TOKENS, 0x93);
}

// --- 7. Apple IIe Applesoft BASIC ---
const APPLESOFT_TOKENS = {
    0x80: 'END', 0x81: 'FOR', 0x82: 'NEXT', 0x83: 'DATA', 0x84: 'INPUT', 0x85: 'DEL',
    0x86: 'DIM', 0x87: 'READ', 0x88: 'GR', 0x89: 'TEXT', 0x8A: 'PR#', 0x8B: 'IN#',
    0x8C: 'CALL', 0x8D: 'PLOT', 0x8E: 'HLIN', 0x8F: 'VLIN', 0x90: 'HGR2', 0x91: 'HGR',
    0x92: 'HCOLOR=', 0x93: 'HPLOT', 0x94: 'DRAW', 0x95: 'XDRAW', 0x96: 'HTAB', 0x97: 'HOME',
    0x98: 'ROT=', 0x99: 'SCALE=', 0x9A: 'SHLOAD', 0x9B: 'TRACE', 0x9C: 'NOTRACE', 0x9D: 'NORMAL',
    0x9E: 'INVERSE', 0x9F: 'FLASH', 0xA0: 'COLOR=', 0xA1: 'POP', 0xA2: 'VTAB', 0xA3: 'HIMEM:',
    0xA4: 'LOMEM:', 0xA5: 'ONERR', 0xA6: 'RESUME', 0xA7: 'RECALL', 0xA8: 'STORE', 0xA9: 'SPEED=',
    0xAA: 'LET', 0xAB: 'GOTO', 0xAC: 'RUN', 0xAD: 'IF', 0xAE: 'RESTORE', 0xAF: '&',
    0xB0: 'GOSUB', 0xB1: 'RETURN', 0xB2: 'REM', 0xB3: 'STOP', 0xB4: 'ON', 0xB5: 'WAIT',
    0xB6: 'LOAD', 0xB7: 'SAVE', 0xB8: 'DEF', 0xB9: 'POKE', 0xBA: 'PRINT', 0xBB: 'CONT',
    0xBC: 'LIST', 0xBD: 'CLEAR', 0xBE: 'GET', 0xBF: 'NEW', 0xC0: 'TAB(', 0xC1: 'TO',
    0xC2: 'FN', 0xC3: 'SPC(', 0xC4: 'THEN', 0xC5: 'AT', 0xC6: 'NOT', 0xC7: 'STEP',
    0xC8: '+', 0xC9: '-', 0xCA: '*', 0xCB: '/', 0xCC: '^', 0xCD: 'AND', 0xCE: 'OR',
    0xCF: '>', 0xD0: '=', 0xD1: '<', 0xD2: 'SGN', 0xD3: 'INT', 0xD4: 'ABS', 0xD5: 'USR',
    0xD6: 'FRE', 0xD7: 'SCRN(', 0xD8: 'PDL', 0xD9: 'POS', 0xDA: 'SQR', 0xDB: 'RND',
    0xDC: 'LOG', 0xDD: 'EXP', 0xDE: 'COS', 0xDF: 'SIN', 0xE0: 'TAN', 0xE1: 'ATN',
    0xE2: 'PEEK', 0xE3: 'LEN', 0xE4: 'STR$', 0xE5: 'VAL', 0xE6: 'ASC', 0xE7: 'CHR$',
    0xE8: 'LEFT$', 0xE9: 'RIGHT$', 0xEA: 'MID$',
};

export function detokenizeApplesoftBasic(ram, startAddr = 0x0801) {
    const txttab = ram[0x67] | (ram[0x68] << 8);
    const start = (txttab >= 0x0801 && txttab < ram.length - 8) ? txttab : startAddr;
    return detokenizeMicrosoftBasic(ram, start, APPLESOFT_TOKENS, 0xB2);
}

// --- 8. MSX-BASIC 1.0 / 2.0 / 3.0 ---
const MSX_TOKENS = {
    0x81: 'END', 0x82: 'FOR', 0x83: 'NEXT', 0x84: 'DATA', 0x85: 'INPUT', 0x86: 'DIM',
    0x87: 'READ', 0x88: 'LET', 0x89: 'GOTO', 0x8A: 'RUN', 0x8B: 'IF', 0x8C: 'RESTORE',
    0x8D: 'GOSUB', 0x8E: 'RETURN', 0x8F: 'REM', 0x90: 'STOP', 0x91: 'PRINT', 0x92: 'CLEAR',
    0x93: 'LIST', 0x94: 'NEW', 0x95: 'ON', 0x96: 'WAIT', 0x97: 'DEF', 0x98: 'POKE',
    0x99: 'CONT', 0x9A: 'CSAVE', 0x9B: 'CLOAD', 0x9C: 'OUT', 0x9D: 'LPRINT', 0x9E: 'LLIST',
    0x9F: 'CLS', 0xA0: 'WIDTH', 0xA1: 'ELSE', 0xA2: 'TRON', 0xA3: 'TROFF', 0xA4: 'SWAP',
    0xA5: 'ERASE', 0xA6: 'ERROR', 0xA7: 'RESUME', 0xA8: 'DELETE', 0xA9: 'AUTO', 0xAA: 'RENUM',
    0xAB: 'DEFSTR', 0xAC: 'DEFINT', 0xAD: 'DEFSNG', 0xAE: 'DEFDBL', 0xAF: 'LINE', 0xB0: 'OPEN',
    0xB1: 'FIELD', 0xB2: 'GET', 0xB3: 'PUT', 0xB4: 'CLOSE', 0xB5: 'LOAD', 0xB6: 'MERGE',
    0xB7: 'FILES', 0xB8: 'LSET', 0xB9: 'RSET', 0xBA: 'SAVE', 0xBB: 'LFILES', 0xBC: 'CIRCLE',
    0xBD: 'COLOR', 0xBE: 'DRAW', 0xBF: 'PAINT', 0xC0: 'BEEP', 0xC1: 'PLAY', 0xC2: 'PSET',
    0xC3: 'PRESET', 0xC4: 'SOUND', 0xC5: 'SCREEN', 0xC6: 'VPOKE', 0xC7: 'SPRITE', 0xC8: 'VDP',
    0xC9: 'BASE', 0xCA: 'CALL', 0xCB: 'TIME', 0xCC: 'KEY', 0xCD: 'MAX', 0xCE: 'MOTOR',
    0xCF: 'BLOAD', 0xD0: 'BSAVE', 0xD1: 'DSKO$', 0xD2: 'SET', 0xD3: 'NAME', 0xD4: 'KILL',
    0xD5: 'IPL', 0xD6: 'COPY', 0xD7: 'CMD', 0xD8: 'LOCATE', 0xD9: 'TO', 0xDA: 'THEN',
    0xDB: 'TAB(', 0xDC: 'STEP', 0xDD: 'USR', 0xDE: 'FN', 0xDF: 'SPC(', 0xE0: 'NOT',
    0xE1: 'ERL', 0xE2: 'ERR', 0xE3: 'STRING$', 0xE4: 'USING', 0xE5: 'INSTR', 0xE6: "'",
    0xE7: 'VARPTR', 0xE8: 'CSRLIN', 0xE9: 'ATTR$', 0xEA: 'DSKI$', 0xEB: 'OFF', 0xEC: 'INKEY$',
    0xED: 'POINT', 0xEE: '>', 0xEF: '=', 0xF0: '<', 0xF1: '+', 0xF2: '-', 0xF3: '*',
    0xF4: '/', 0xF5: '^', 0xF6: 'AND', 0xF7: 'OR', 0xF8: 'XOR', 0xF9: 'EQV', 0xFA: 'IMP',
    0xFB: 'MOD', 0xFC: '\\',
};

export function detokenizeMsxBasic(ram, startAddr = 0x8001) {
    const txttab = ram.length > 0xF677 ? (ram[0xF676] | (ram[0xF677] << 8)) : 0;
    const base = (txttab >= 0x8001 && txttab < ram.length - 8) ? txttab : startAddr;
    const lines = [];
    let addr = base;
    let guard = 0;
    while (addr >= base && addr + 4 < ram.length && guard++ < 4000) {
        const nextAddr = ram[addr] | (ram[addr + 1] << 8);
        if (nextAddr === 0 || nextAddr <= addr || nextAddr >= ram.length) break;
        const lineNum = ram[addr + 2] | (ram[addr + 3] << 8);
        let pos = addr + 4;
        let inQuotes = false;
        let inRem = false;
        let text = '';
        while (pos < nextAddr && ram[pos] !== 0) {
            const b = ram[pos++];
            if (inQuotes || inRem) {
                if (b === 0x22 && inQuotes) inQuotes = false;
                if (b >= 0x20 && b <= 0x7E) text += String.fromCharCode(b);
                continue;
            }
            if (b === 0x22) { inQuotes = true; text += '"'; continue; }
            if (b >= 0x11 && b <= 0x1A) { text += String(b - 0x11); continue; }
            if (b === 0x0F && pos < nextAddr) { text += String(ram[pos++]); continue; }
            if (b === 0x1C && pos + 1 < nextAddr) {
                const v = ram[pos] | (ram[pos + 1] << 8);
                pos += 2;
                text += String(v >= 0x8000 ? v - 0x10000 : v);
                continue;
            }
            if (b === 0x0E && pos + 1 < nextAddr) { text += String(ram[pos] | (ram[pos + 1] << 8)); pos += 2; continue; }
            if (b === 0x0C && pos + 1 < nextAddr) { text += '&H' + (ram[pos] | (ram[pos + 1] << 8)).toString(16).toUpperCase(); pos += 2; continue; }
            if (b === 0x1D && pos + 3 < nextAddr) { pos += 4; continue; }
            if (b === 0x1F && pos + 7 < nextAddr) { pos += 8; continue; }
            if (MSX_TOKENS[b]) {
                text += MSX_TOKENS[b];
                if (b === 0x8F || b === 0xE6) inRem = true;
            } else if (b >= 0x20 && b <= 0x7E) {
                text += String.fromCharCode(b);
            }
        }
        lines.push(`${lineNum} ${text}`);
        addr = nextAddr;
    }
    return lines.join('\n').trim();
}

// --- 9. Acorn BBC BASIC II / IV ---
const BBC_TOKENS = {
    0x80: 'AND', 0x81: 'DIV', 0x82: 'EOR', 0x83: 'MOD', 0x84: 'OR', 0x85: 'ERROR', 0x86: 'LINE',
    0x87: 'OFF', 0x88: 'STEP', 0x89: 'SPC', 0x8A: 'TAB(', 0x8B: 'ELSE', 0x8C: 'THEN',
    0x94: 'ABS', 0x95: 'ACS', 0x96: 'ADVAL', 0x97: 'ASC', 0x98: 'ASN', 0x99: 'ATN', 0x9A: 'BGET',
    0x9B: 'COS', 0x9C: 'COUNT', 0x9D: 'DEG', 0x9E: 'ERL', 0x9F: 'ERR', 0xA0: 'EVAL', 0xA1: 'EXP',
    0xA2: 'EXT', 0xA3: 'FALSE', 0xA4: 'FN', 0xA5: 'GET', 0xA6: 'INKEY', 0xA7: 'INSTR(', 0xA8: 'INT',
    0xA9: 'LEN', 0xAA: 'LN', 0xAB: 'LOG', 0xAC: 'NOT', 0xAD: 'OPENUP', 0xAE: 'OPENOUT', 0xAF: 'PI',
    0xB0: 'POINT(', 0xB1: 'POS', 0xB2: 'RAD', 0xB3: 'RND', 0xB4: 'SGN', 0xB5: 'SIN', 0xB6: 'SQR',
    0xB7: 'TAN', 0xB8: 'TO', 0xB9: 'TRUE', 0xBA: 'USR', 0xBB: 'VAL', 0xBC: 'VPOS', 0xBD: 'CHR$',
    0xBE: 'GET$', 0xBF: 'INKEY$', 0xC0: 'LEFT$(', 0xC1: 'MID$(', 0xC2: 'RIGHT$(', 0xC3: 'STR$',
    0xC4: 'STRING$(', 0xC5: 'EOF', 0xDC: 'DATA', 0xDD: 'DEF', 0xDE: 'DIM', 0xDF: 'DRAW', 0xE0: 'END',
    0xE1: 'ENDPROC', 0xE2: 'ENVELOPE', 0xE3: 'FOR', 0xE4: 'GOSUB', 0xE5: 'GOTO', 0xE6: 'GCOL',
    0xE7: 'IF', 0xE8: 'INPUT', 0xE9: 'LET', 0xEA: 'LOCAL', 0xEB: 'MODE', 0xEC: 'MOVE', 0xED: 'NEXT',
    0xEE: 'ON', 0xEF: 'VDU', 0xF0: 'PLOT', 0xF1: 'PRINT', 0xF2: 'PROC', 0xF3: 'READ', 0xF4: 'REM',
    0xF5: 'REPEAT', 0xF6: 'REPORT', 0xF7: 'RESTORE', 0xF8: 'RETURN', 0xF9: 'RUN', 0xFA: 'STOP',
    0xFB: 'COLOUR', 0xFC: 'TRACE', 0xFD: 'UNTIL', 0xFE: 'WIDTH', 0xFF: 'OSCLI',
};

export function detokenizeBbcBasic(ram, pageAddr = 0x1900) {
    const zpPage = ram.length > 0x18 ? (ram[0x18] << 8) : 0;
    const start = (zpPage >= 0x0800 && zpPage < ram.length - 4 && ram[zpPage] === 0x0D) ? zpPage : pageAddr;
    const lines = [];
    let pos = start;
    let guard = 0;
    while (pos + 4 < ram.length && ram[pos] === 0x0D && ram[pos + 1] !== 0xFF && guard++ < 4000) {
        const lineNum = (ram[pos + 1] << 8) | ram[pos + 2];
        const lineLen = ram[pos + 3];
        if (lineLen < 4 || pos + lineLen > ram.length) break;
        let p = pos + 4;
        const end = pos + lineLen;
        let inQuotes = false;
        let inRem = false;
        let text = '';
        while (p < end) {
            const b = ram[p++];
            if (b === 0x22) inQuotes = !inQuotes;
            if (!inQuotes && !inRem && BBC_TOKENS[b]) {
                text += BBC_TOKENS[b];
                if (b === 0xF4) inRem = true;
            } else if (b >= 0x20 && b <= 0x7E) {
                text += String.fromCharCode(b);
            }
        }
        lines.push(`${lineNum} ${text}`);
        pos += lineLen;
    }
    return lines.join('\n').trim();
}

// --- 10. Dragon 32 / CoCo 2 Extended Color BASIC (6809 Big-Endian) ---
const COLOR_BASIC_TOKENS = {
    0x80: 'FOR', 0x81: 'GO', 0x82: 'REM', 0x83: "'", 0x84: 'ELSE', 0x85: 'IF', 0x86: 'DATA',
    0x87: 'PRINT', 0x88: 'ON', 0x89: 'INPUT', 0x8A: 'END', 0x8B: 'NEXT', 0x8C: 'DIM', 0x8D: 'READ',
    0x8E: 'RUN', 0x8F: 'RESTORE', 0x90: 'RETURN', 0x91: 'STOP', 0x92: 'POKE', 0x93: 'CONT',
    0x94: 'LIST', 0x95: 'CLEAR', 0x96: 'NEW', 0x97: 'CLOAD', 0x98: 'CSAVE', 0x99: 'OPEN',
    0x9A: 'CLOSE', 0x9B: 'LLIST', 0x9C: 'SET', 0x9D: 'RESET', 0x9E: 'CLS', 0x9F: 'MOTOR',
    0xA0: 'SOUND', 0xA1: 'AUDIO', 0xA2: 'EXEC', 0xA3: 'SKIPF', 0xA4: 'TAB(', 0xA5: 'TO',
    0xA6: 'SUB', 0xA7: 'THEN', 0xA8: 'NOT', 0xA9: 'STEP', 0xAA: 'OFF', 0xAB: '+', 0xAC: '-',
    0xAD: '*', 0xAE: '/', 0xAF: '^', 0xB0: 'AND', 0xB1: 'OR', 0xB2: '>', 0xB3: '=', 0xB4: '<',
};

export function detokenizeColorBasic(ram, startAddr = 0x0601) {
    const txttab = ram.length > 0x1B ? ((ram[0x19] << 8) | ram[0x1A]) : 0;
    const base = (txttab >= 0x0400 && txttab < ram.length - 8 && ram[txttab] !== 0) ? txttab : startAddr;
    const lines = [];
    let addr = base;
    let guard = 0;
    while (addr >= base && addr + 4 < ram.length && guard++ < 4000) {
        const nextAddr = (ram[addr] << 8) | ram[addr + 1]; // 6809 is big-endian!
        if (nextAddr === 0 || nextAddr <= addr || nextAddr >= ram.length) break;
        const lineNum = (ram[addr + 2] << 8) | ram[addr + 3];
        let pos = addr + 4;
        let inQuotes = false;
        let inRem = false;
        let text = '';
        while (pos < nextAddr && ram[pos] !== 0) {
            const b = ram[pos++];
            if (b === 0x22) inQuotes = !inQuotes;
            if (!inQuotes && !inRem && COLOR_BASIC_TOKENS[b]) {
                text += COLOR_BASIC_TOKENS[b];
                if (b === 0x82 || b === 0x83) inRem = true;
            } else if (b >= 0x20 && b <= 0x7E) {
                text += String.fromCharCode(b);
            }
        }
        lines.push(`${lineNum} ${text}`);
        addr = nextAddr;
    }
    return lines.join('\n').trim();
}

// --- 11. Oric Atmos BASIC 1.1 ---
const ORIC_TOKENS = {
    0x80: 'END', 0x81: 'EDIT', 0x82: 'STORE', 0x83: 'RECALL', 0x84: 'TRON', 0x85: 'TROFF',
    0x86: 'POP', 0x87: 'PLOT', 0x88: 'PULL', 0x89: 'LORES', 0x8A: 'DOKE', 0x8B: 'REPEAT',
    0x8C: 'UNTIL', 0x8D: 'FOR', 0x8E: 'LLIST', 0x8F: 'LPRINT', 0x90: 'NEXT', 0x91: 'DATA',
    0x92: 'INPUT', 0x93: 'DIM', 0x94: 'CLS', 0x95: 'READ', 0x96: 'LET', 0x97: 'GOTO',
    0x98: 'RUN', 0x99: 'IF', 0x9A: 'RESTORE', 0x9B: 'GOSUB', 0x9C: 'RETURN', 0x9D: 'REM',
    0x9E: 'HIMEM', 0x9F: 'GRAB', 0xA0: 'RELEASE', 0xA1: 'TEXT', 0xA2: 'HIRES', 0xA3: 'SHOOT',
    0xA4: 'EXPLODE', 0xA5: 'ZAP', 0xA6: 'PING', 0xA7: 'SOUND', 0xA8: 'MUSIC', 0xA9: 'PLAY',
    0xAA: 'CURSET', 0xAB: 'CURMOV', 0xAC: 'DRAW', 0xAD: 'CIRCLE', 0xAE: 'PATTERN', 0xAF: 'FILL',
    0xB0: 'CHAR', 0xB1: 'PAPER', 0xB2: 'INK', 0xB3: 'STOP', 0xB4: 'ON', 0xB5: 'WAIT',
    0xB6: 'CLOAD', 0xB7: 'CSAVE', 0xB8: 'DEF', 0xB9: 'POKE', 0xBA: 'PRINT', 0xBB: 'CONT',
    0xBC: 'LIST', 0xBD: 'CLEAR', 0xBE: 'GET', 0xBF: 'CALL', 0xC0: '!', 0xC1: 'NEW',
    0xC2: 'TAB(', 0xC3: 'TO', 0xC4: 'FN', 0xC5: 'SPC(', 0xC6: '@', 0xC7: 'AUTO',
    0xC8: 'ELSE', 0xC9: 'THEN', 0xCA: 'NOT', 0xCB: 'STEP', 0xCC: '+', 0xCD: '-',
    0xCE: '*', 0xCF: '/', 0xD0: '^', 0xD1: 'AND', 0xD2: 'OR', 0xD3: '>', 0xD4: '=', 0xD5: '<',
};

export function detokenizeOricBasic(ram, startAddr = 0x0501) {
    const txttab = ram.length > 0x9C ? (ram[0x9A] | (ram[0x9B] << 8)) : 0;
    const base = (txttab >= 0x0501 && txttab < ram.length - 8) ? txttab : startAddr;
    return detokenizeMicrosoftBasic(ram, base, ORIC_TOKENS, 0x9D);
}

// --- Web-Driver RAM Extractors ---
export function extractTrs80Memory(ram) {
    if (!ram?.length) return null;
    const basic = detokenizeTrs80Basic(ram);
    if (basic.length > 0) return { kind: 'TRS-80 Level II BASIC', text: basic };
    if (ram.length >= 0x4000) {
        const rows = [];
        for (let r = 0; r < 16; r++) {
            let line = '';
            for (let c = 0; c < 64; c++) {
                const ch = ram[0x3C00 + r * 64 + c] & 0x7F;
                line += (ch >= 0x20 && ch <= 0x7E) ? String.fromCharCode(ch) : ' ';
            }
            rows.push(line.replace(/\s+$/, ''));
        }
        while (rows.length && !rows[rows.length - 1]) rows.pop();
        const text = rows.join('\n').trim();
        if (text.length > 0) return { kind: 'TRS-80 Screen', text };
    }
    return null;
}

export function extractApplesoftMemory(ram, textPage = '') {
    if (ram?.length) {
        const basic = detokenizeApplesoftBasic(ram);
        if (basic.length > 0) return { kind: 'Applesoft BASIC', text: basic };
    }
    let raw = String(textPage || '');
    if (raw && !raw.includes('\n') && raw.length >= 80) {
        const cols = raw.length >= 1920 ? 80 : 40;
        const rows = [];
        for (let i = 0; i < raw.length; i += cols) rows.push(raw.slice(i, i + cols));
        raw = rows.join('\n');
    }
    const clean = raw
        .split(/\r?\n/)
        .map(line => line.replace(/\s+$/, ''))
        .join('\n')
        .trim();
    return clean.length > 0 ? { kind: 'Apple IIe Screen', text: clean } : null;
}

export function extractMsxMemory(ram) {
    if (!ram?.length) return null;
    const basic = detokenizeMsxBasic(ram);
    return basic.length > 0 ? { kind: 'MSX-BASIC', text: basic } : null;
}

export function extractBbcMemory(ram) {
    if (!ram?.length) return null;
    const basic = detokenizeBbcBasic(ram);
    return basic.length > 0 ? { kind: 'BBC BASIC', text: basic } : null;
}

export function extractXroarSnapshot(snapshotBytes) {
    if (!snapshotBytes || snapshotBytes.length < 32) return null;
    // XRoar v2 snapshot: "SnaP" header + chunked [id:1][size:3 BE][payload] or raw 32K/64K RAM bank
    if (findAsciiSignature(snapshotBytes.subarray(0, 8), 'SnaP') === 0) {
        let pos = 4;
        while (pos + 4 <= snapshotBytes.length) {
            const id = snapshotBytes[pos];
            const size = (snapshotBytes[pos + 1] << 16) | (snapshotBytes[pos + 2] << 8) | snapshotBytes[pos + 3];
            pos += 4;
            if (size <= 0 || pos + size > snapshotBytes.length) break;
            // Chunk 0x05 = RAM0 (32K), 0x06 = RAM1, 0x10 = Dragon/CoCo main RAM bank
            if ((id === 0x05 || id === 0x10 || id === 0x02) && size >= 0x4000) {
                const ram = snapshotBytes.subarray(pos, pos + size);
                const basic = detokenizeColorBasic(ram);
                if (basic.length > 0) return { kind: 'Color BASIC', text: basic };
            }
            pos += size;
        }
    }
    return null;
}

// --- Unified Libretro WASM Snapshot Extractor (All 11 Libretro Exhibits) ---
export function extractMachineText(exhibitId, snapshotBytes) {
    if (!snapshotBytes?.byteLength) return null;
    if (['c64', 'vic20', 'pet-4032', 'plus4', 'c128'].includes(exhibitId)) {
        return extractViceText(exhibitId, snapshotBytes);
    }
    if (exhibitId === 'cpc-464' || exhibitId === 'cpc-6128') {
        return extractCap32Text(snapshotBytes);
    }
    if (exhibitId === 'zx-spectrum-48' || exhibitId === 'zx-spectrum-128') {
        return extractFuseText(snapshotBytes);
    }
    if (exhibitId === 'zx81') {
        return extractZx81Text(snapshotBytes);
    }
    if (exhibitId === 'atari-800xl') {
        return extractAtari800Text(snapshotBytes);
    }
    return null;
}

#!/usr/bin/env node
// Comprehensive automated tests for BASIC special-character Paste -> Emulator -> Copy-to-Clipboard:
// 1. Canonical BASIC fixture coverage & UTF-8 -> vintage charset normalization across all 20 machines.
// 2. Unit tests for all 11 OS BASIC detokenizers (Commodore, CPC, Spectrum, ZX81, Atari, TRS-80,
//    Applesoft, MSX, BBC, Dragon/CoCo Color BASIC, Oric).
// 3. Live end-to-end WASM Paste -> RAM Detokenize -> Copy round-trip tests across all 9 compiled
//    Libretro WASM cores (C64, VIC-20, PET 4032, Plus/4, C128, Amstrad CPC, ZX Spectrum 128K,
//    Atari 800XL, ZX81/TK82-C).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { BASIC_FIXTURES, EXHIBIT_TO_FIXTURE } from '../src/emulators/basic-fixtures.js';

const EXHIBITS = JSON.parse(fs.readFileSync(new URL('../src/catalog.json', import.meta.url), 'utf8'));
import { normalizePasteText, translateCharacter } from '../src/input/keyboard.js';
import { CODE_TO_RETROK } from '../src/emulators/driver.js';
import {
    detokenizeApplesoftBasic,
    detokenizeAtariBasic,
    detokenizeBbcBasic,
    detokenizeColorBasic,
    detokenizeCommodoreBasic,
    detokenizeLocomotiveBasic,
    detokenizeMsxBasic,
    detokenizeOricBasic,
    detokenizeSpectrumBasic,
    detokenizeTrs80Basic,
    detokenizeZx81Basic,
    extractApplesoftMemory,
    extractBbcMemory,
    extractMachineText,
    extractMsxMemory,
    extractTrs80Memory,
} from '../src/emulators/screen-copy.js';

const dataDir = process.env.INFINITE_8BIT_DATA
    || path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'infinite-8bit');
const coresDir = path.join(dataDir, 'runtime', 'cores');

// ============================================================================
// 1. Coverage & Character-Set Normalization Across All 20 Exhibits
// ============================================================================

test('every exhibit has a canonical BASIC fixture with special characters and UTF-8 normalization', () => {
    assert.equal(EXHIBITS.length, 20, 'Expected 20 exhibits');
    for (const ex of EXHIBITS) {
        const key = EXHIBIT_TO_FIXTURE[ex.id];
        assert.ok(key, `Missing EXHIBIT_TO_FIXTURE mapping for ${ex.id}`);
        const fx = BASIC_FIXTURES[key];
        assert.ok(fx, `Missing BASIC_FIXTURES entry "${key}" for ${ex.id}`);
        assert.ok(fx.program.includes('10 '), `${key}: program must start with numbered BASIC line`);
        assert.ok(fx.program.includes('PRINT'), `${key}: program must include PRINT`);

        // UTF-8 clipboard text must normalize cleanly to vintage 7-bit ASCII
        const normalizedUtf8 = normalizePasteText(ex.keyboard, fx.utf8Sample);
        assert.equal(
            normalizedUtf8,
            fx.expectedNormalizedUtf8,
            `${ex.id} (${ex.keyboard}): UTF-8 normalization mismatch`,
        );
        assert.doesNotMatch(
            normalizedUtf8,
            /[^\x0A\x20-\x7E]/,
            `${ex.id}: non-ASCII characters leaked after normalizePasteText: ${JSON.stringify(normalizedUtf8)}`,
        );

        // Every character in both the fixture program and normalized UTF-8 sample must translate cleanly
        for (const label of ['program', 'expectedNormalizedUtf8']) {
            const text = normalizePasteText(ex.keyboard, fx[label]);
            for (const ch of text) {
                const mapped = translateCharacter(ex.keyboard, ch);
                assert.ok(
                    mapped && mapped.code,
                    `${ex.id} (${ex.keyboard}): unmapped character ${JSON.stringify(ch)} in ${label}`,
                );
            }
        }
    }
});

test('Commodore caret ^ maps to authentic up-arrow keys (Delete on C64/PET/C128, Shift+0 on Plus/4)', () => {
    for (const kb of ['c64', 'pet', 'c128']) {
        assert.deepEqual(translateCharacter(kb, '^'), { code: 'Delete', shift: false }, `${kb}: ^ must map to PETSCII Delete`);
    }
    assert.deepEqual(translateCharacter('plus4', '^'), { code: 'Digit0', shift: true }, 'plus4: ^ must map to Shift+0');
});

test('ZX Spectrum charset normalization converts unsupported brackets/tilde cleanly', () => {
    const out = normalizePasteText('spectrum', '10 PRINT "[OK] {A} \\ ~"');
    assert.equal(out, '10 PRINT "(OK) (A) / -"');
});

// ============================================================================
// 2. Unit Tests for All 11 OS BASIC Detokenizers
// ============================================================================

function writeLe16(buf, off, val) {
    buf[off] = val & 0xFF;
    buf[off + 1] = (val >> 8) & 0xFF;
}

function writeBe16(buf, off, val) {
    buf[off] = (val >> 8) & 0xFF;
    buf[off + 1] = val & 0xFF;
}

function writeStr(buf, off, str) {
    for (let i = 0; i < str.length; i++) buf[off + i] = str.charCodeAt(i);
    return off + str.length;
}

function buildMsLinkedBasic(ram, startAddr, lines) {
    let addr = startAddr;
    for (const { num, bytes } of lines) {
        const next = addr + 4 + bytes.length + 1;
        writeLe16(ram, addr, next);
        writeLe16(ram, addr + 2, num);
        ram.set(bytes, addr + 4);
        ram[next - 1] = 0x00;
        addr = next;
    }
    writeLe16(ram, addr, 0x0000);
}

test('detokenizeCommodoreBasic preserves special chars and supports BASIC 7.0 two-byte tokens', () => {
    const ram = new Uint8Array(65536);
    const start = 0x1C01;
    const remLine = [0x8F, ...Buffer.from(' C128: !@#$%&*()-+=:;,.<>/?[]^')];
    // 20 MOVSPR 1: PRINT "OK^2="; 2^3
    const gfxLine = [0xFE, 0x06, ...Buffer.from(' 1: '), 0x99, ...Buffer.from(' "OK^2="; 2'), 0xAE, ...Buffer.from('3')];
    buildMsLinkedBasic(ram, start, [
        { num: 10, bytes: remLine },
        { num: 20, bytes: gfxLine },
    ]);
    const text = detokenizeCommodoreBasic(ram, start);
    assert.equal(text, '10 REM C128: !@#$%&*()-+=:;,.<>/?[]^\n20 MOVSPR 1: PRINT "OK^2="; 2^3');
});

test('detokenizeTrs80Basic + extractTrs80Memory preserve special chars and screen fallback', () => {
    const ram = new Uint8Array(65536);
    const start = 0x42E9;
    writeLe16(ram, 0x40A4, start);
    buildMsLinkedBasic(ram, start, [
        { num: 10, bytes: [0x93, ...Buffer.from(' TRS-80: !@#$%&*()-+=:;,.<>/?[]^')] },
        { num: 20, bytes: [0xB2, ...Buffer.from(' "CP-500 [OK]:"; (10'), 0xCD, ...Buffer.from('5)'), 0xCF, ...Buffer.from('2')] },
    ]);
    const extracted = extractTrs80Memory(ram);
    assert.equal(extracted?.kind, 'TRS-80 Level II BASIC');
    assert.equal(
        extracted?.text,
        '10 REM TRS-80: !@#$%&*()-+=:;,.<>/?[]^\n20 PRINT "CP-500 [OK]:"; (10+5)*2',
    );
    assert.equal(detokenizeTrs80Basic(ram), extracted?.text);

    // Empty BASIC -> falls back to 64x16 video RAM at 0x3C00
    const screenOnly = new Uint8Array(65536).fill(0x20);
    writeLe16(screenOnly, 0x40A4, 0x42E9);
    writeLe16(screenOnly, 0x42E9, 0x0000);
    writeStr(screenOnly, 0x3C00, 'READY');
    writeStr(screenOnly, 0x3C40, '>_');
    const scr = extractTrs80Memory(screenOnly);
    assert.equal(scr?.kind, 'TRS-80 Screen');
    assert.equal(scr?.text, 'READY\n>_');
});

test('detokenizeApplesoftBasic + extractApplesoftMemory preserve special chars and screen fallback', () => {
    const ram = new Uint8Array(65536);
    const start = 0x0801;
    writeLe16(ram, 0x67, start);
    buildMsLinkedBasic(ram, start, [
        { num: 10, bytes: [0xB2, ...Buffer.from(' APPLE IIE: !@#$%&*()-+=:;,.<>/?[]^')] },
        { num: 20, bytes: [0xBA, ...Buffer.from(' "APPLESOFT [OK]: "; (7'), 0xC8, ...Buffer.from('3)'), 0xCA, ...Buffer.from('2')] },
    ]);
    const extracted = extractApplesoftMemory(ram, '');
    assert.equal(extracted?.kind, 'Applesoft BASIC');
    assert.equal(
        extracted?.text,
        '10 REM APPLE IIE: !@#$%&*()-+=:;,.<>/?[]^\n20 PRINT "APPLESOFT [OK]: "; (7+3)*2',
    );
    assert.equal(detokenizeApplesoftBasic(ram), extracted?.text);

    // Fallback to text page
    const empty = new Uint8Array(65536);
    const scr = extractApplesoftMemory(empty, 'APPLE //E   \n]LIST   \n');
    assert.equal(scr?.kind, 'Apple IIe Screen');
    assert.equal(scr?.text, 'APPLE //E\n]LIST');
});

test('detokenizeMsxBasic + extractMsxMemory preserve special chars and inline integers', () => {
    const ram = new Uint8Array(65536);
    const start = 0x8001;
    writeLe16(ram, 0xF676, start);
    buildMsLinkedBasic(ram, start, [
        { num: 10, bytes: [0x8F, ...Buffer.from(' MSX: !@#$%&*()-+=:;,.<>/?[]^')] },
        { num: 20, bytes: [0x91, ...Buffer.from(' "XP-800 [MSX]:"; ('), 0x1A, 0xF2, 0x15, ...Buffer.from(')'), 0xF3, 0x16] },
    ]);
    const extracted = extractMsxMemory(ram);
    assert.equal(extracted?.kind, 'MSX-BASIC');
    assert.equal(
        extracted?.text,
        '10 REM MSX: !@#$%&*()-+=:;,.<>/?[]^\n20 PRINT "XP-800 [MSX]:"; (9-4)*5',
    );
    assert.equal(detokenizeMsxBasic(ram), extracted?.text);
});

test('detokenizeBbcBasic + extractBbcMemory preserve special chars using zero-page PAGE', () => {
    const ram = new Uint8Array(32768);
    ram[0x18] = 0x19; // PAGE = &1900
    let p = 0x1900;
    const writeBbcLine = (num, bytes) => {
        ram[p] = 0x0D;
        ram[p + 1] = (num >> 8) & 0xFF;
        ram[p + 2] = num & 0xFF;
        ram[p + 3] = 4 + bytes.length;
        ram.set(bytes, p + 4);
        p += 4 + bytes.length;
    };
    writeBbcLine(10, [0xF4, ...Buffer.from(' BBC: !@#$%&*()-+=:;,.<>/?[]^')]);
    writeBbcLine(20, [0xF1, ...Buffer.from(' "BBC MICRO [BASIC]: "; (8+4)*3')]);
    ram[p] = 0x0D;
    ram[p + 1] = 0xFF;

    const extracted = extractBbcMemory(ram);
    assert.equal(extracted?.kind, 'BBC BASIC');
    assert.equal(
        extracted?.text,
        '10 REM BBC: !@#$%&*()-+=:;,.<>/?[]^\n20 PRINT "BBC MICRO [BASIC]: "; (8+4)*3',
    );
    assert.equal(detokenizeBbcBasic(ram), extracted?.text);
});

test('detokenizeColorBasic handles 6809 big-endian pointers and TXTTAB ($19/$1A)', () => {
    const ram = new Uint8Array(32768);
    const start = 0x1E01;
    writeBe16(ram, 0x19, start);
    let addr = start;
    const addLine = (num, bytes) => {
        const next = addr + 4 + bytes.length + 1;
        writeBe16(ram, addr, next);
        writeBe16(ram, addr + 2, num);
        ram.set(bytes, addr + 4);
        ram[next - 1] = 0x00;
        addr = next;
    };
    addLine(10, [0x82, ...Buffer.from(' COCO2: !@#$%&*()-+=:;,.<>/?[]^')]);
    addLine(20, [0x87, ...Buffer.from(' "CP-400 [6809]:"; (6'), 0xAB, ...Buffer.from('2)'), 0xAD, ...Buffer.from('3')]);
    writeBe16(ram, addr, 0x0000);

    assert.equal(
        detokenizeColorBasic(ram),
        '10 REM COCO2: !@#$%&*()-+=:;,.<>/?[]^\n20 PRINT "CP-400 [6809]:"; (6+2)*3',
    );
});

test('detokenizeOricBasic preserves special chars and respects TXTTAB ($9A/$9B)', () => {
    const ram = new Uint8Array(65536);
    const start = 0x0501;
    writeLe16(ram, 0x9A, start);
    buildMsLinkedBasic(ram, start, [
        { num: 10, bytes: [0x9D, ...Buffer.from(' ORIC: !@#$%&*()-+=:;,.<>/?[]^')] },
        { num: 20, bytes: [0xBA, ...Buffer.from(' "ORIC [1.1]:"; (3'), 0xCC, ...Buffer.from('5)'), 0xCE, ...Buffer.from('2')] },
    ]);
    assert.equal(
        detokenizeOricBasic(ram),
        '10 REM ORIC: !@#$%&*()-+=:;,.<>/?[]^\n20 PRINT "ORIC [1.1]:"; (3+5)*2',
    );
});

test('detokenizeLocomotiveBasic, detokenizeSpectrumBasic, detokenizeZx81Basic, detokenizeAtariBasic sanity', () => {
    // Locomotive CPC: [len:2][lineNum:2][body...][0x00]
    const cpc = new Uint8Array(4096);
    const remBody = [0xC5, ...Buffer.from(' CPC: !@#$%&*()-+=:;,.<>/?[]^')];
    writeLe16(cpc, 0x0170, 4 + remBody.length + 1);
    writeLe16(cpc, 0x0172, 10);
    cpc.set(remBody, 0x0174);
    cpc[0x0174 + remBody.length] = 0x00;
    assert.equal(detokenizeLocomotiveBasic(cpc), '10 REM CPC: !@#$%&*()-+=:;,.<>/?[]^');

    // Spectrum: [lineNum BE:2][len LE:2][body...][0x0D]
    const spec = new Uint8Array(65536);
    writeLe16(spec, 0x5C53, 0x5CCB); // PROG
    const sBody = [0xEA, ...Buffer.from(' SPECTRUM: !@#$%&*()-+=:;,.<>/?^'), 0x0D];
    writeBe16(spec, 0x5CCB, 10);
    writeLe16(spec, 0x5CCD, sBody.length);
    spec.set(sBody, 0x5CCF);
    writeLe16(spec, 0x5C4B, 0x5CCF + sBody.length); // VARS
    assert.equal(detokenizeSpectrumBasic(spec), '10 REM SPECTRUM: !@#$%&*()-+=:;,.<>/?^');

    // ZX81: 10 REM $()?><=+-*/;,.
    const zx81 = new Uint8Array(65536);
    const zBody = [0xEA, 0x0D, 0x10, 0x11, 0x0F, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17, 0x18, 0x19, 0x1A, 0x1B, 0x76];
    writeBe16(zx81, 0x407D, 10);
    writeLe16(zx81, 0x407F, zBody.length);
    zx81.set(zBody, 0x4081);
    writeLe16(zx81, 0x400C, 0x4081 + zBody.length); // D_FILE
    assert.equal(detokenizeZx81Basic(zx81), '10 REM $()?><=+-*/;,.');

    // Atari BASIC: 10 REM ATARI!
    const atari = new Uint8Array(65536);
    writeLe16(atari, 0x82, 0x2000); // VNTP
    writeLe16(atari, 0x84, 0x2000); // VNTD
    writeLe16(atari, 0x88, 0x2100); // STMTAB
    const aRem = Buffer.from('ATARI: !@#$%&*()-+=:;,.<>/?[]^');
    const aLineLen = 3 + 2 + aRem.length + 1;
    writeLe16(atari, 0x2100, 10);
    atari[0x2102] = aLineLen;
    atari[0x2103] = aLineLen;
    atari[0x2104] = 0x00; // REM
    atari.set(aRem, 0x2105);
    atari[0x2105 + aRem.length] = 0x9B;
    writeLe16(atari, 0x8C, 0x2100 + aLineLen); // STARP
    assert.equal(detokenizeAtariBasic(atari), '10 REM ATARI: !@#$%&*()-+=:;,.<>/?[]^');
});

// ============================================================================
// 3. LIVE END-TO-END REAL WASM PASTE -> RAM DETOKENIZE -> COPY ROUND-TRIP
// ============================================================================

async function bootLibretroCore(coreName, options, bootFrames, preSequence = []) {
    const jsPath = path.join(coresDir, `${coreName}.js`);
    if (!fs.existsSync(jsPath)) return null;
    const { default: createCoreModule } = await import(jsPath);
    const mod = await createCoreModule();
    mod.FS.mkdirTree('/system');
    mod.FS.mkdirTree('/saves');
    mod.FS.mkdirTree('/content');
    for (const [k, v] of Object.entries(options)) {
        mod.ccall('host_set_option', null, ['string', 'string'], [k, v]);
    }
    mod.ccall('host_init', 'number', ['string', 'string'], ['/system', '/saves']);
    let ok = mod.ccall('host_load_game', 'number', ['string'], ['']);
    if (!ok) {
        mod.FS.writeFile('/content/boot.bin', new Uint8Array(0));
        ok = mod.ccall('host_load_game', 'number', ['string'], ['/content/boot.bin']);
    }
    assert.ok(ok, `${coreName}: host_load_game failed`);
    const run = n => { for (let i = 0; i < n; i++) mod._host_run_frame(); };
    run(bootFrames);

    const keyEvent = (down, code) => {
        const rk = CODE_TO_RETROK[code];
        assert.ok(rk, `Unknown RETROK for code ${code}`);
        mod._host_key_event(down ? 1 : 0, rk, 0, 0);
    };

    for (const step of preSequence) {
        keyEvent(true, step.code);
        run(step.hold || 4);
        keyEvent(false, step.code);
        run(step.gap || 15);
    }

    const typeString = (exhibitId, keyboardProfile, rawText, { hold = 3, gap = 4, enterGap = 14 } = {}) => {
        const shiftCode = (exhibitId === 'plus4' || exhibitId === 'atari-800xl') ? 'ShiftRight' : 'ShiftLeft';
        const clean = normalizePasteText(keyboardProfile, rawText);
        for (const ch of clean) {
            const spec = translateCharacter(keyboardProfile, ch);
            assert.ok(spec && spec.code, `${exhibitId}: unmapped char ${JSON.stringify(ch)}`);
            if (spec.shift) {
                keyEvent(true, shiftCode);
                run(2);
            }
            if (spec.sym) {
                keyEvent(true, 'ControlRight');
                run(2);
            }
            keyEvent(true, spec.code);
            run(hold);
            keyEvent(false, spec.code);
            if (spec.sym) {
                run(2);
                keyEvent(false, 'ControlRight');
            }
            if (spec.shift) {
                run(2);
                keyEvent(false, shiftCode);
            }
            run(ch === '\n' ? enterGap : gap);
        }
    };

    const snapshot = () => {
        const sz = mod._host_serialize_size();
        assert.ok(sz > 0, `${coreName}: serialize size must be > 0`);
        const ptr = mod._malloc(sz);
        try {
            const okSer = mod._host_serialize(ptr, sz);
            assert.ok(okSer, `${coreName}: host_serialize failed`);
            return new Uint8Array(mod.HEAPU8.subarray(ptr, ptr + sz));
        } finally {
            mod._free(ptr);
        }
    };

    return { mod, run, typeString, snapshot, keyEvent };
}

const LIVE_WASM_SUITES = [
    {
        exhibitId: 'c64',
        core: 'vice_x64sc',
        options: { vice_c64_model: 'C64 PAL', vice_sid_engine: 'FastSID' },
        bootFrames: 120,
        fixtureKey: 'c64',
        expectedSubstrings: [
            '10 REM C64 TEST: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "HELLO, C64! (2+3)*4="; (2+3)*4',
            '30 A$="SCORE: 100% [OK]": PRINT A$; " #1"',
            '40 PRINT "OLA, C64!": REM 2 * 3 / 2 <> 0 - CAFE\'S PI',
        ],
    },
    {
        exhibitId: 'vic20',
        core: 'vice_xvic',
        options: { vice_vic20_memory_expansions: '35kB' },
        bootFrames: 120,
        fixtureKey: 'vic20',
        expectedSubstrings: [
            '10 REM VIC-20: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "VIC-20 [35K]:"; 2^3',
            '40 PRINT "VIC-20": REM 4 * 5 <> 19',
        ],
    },
    {
        exhibitId: 'pet-4032',
        core: 'vice_xpet',
        options: { vice_pet_model: '3032B' },
        bootFrames: 165,
        fixtureKey: 'pet-4032',
        expectedSubstrings: [
            '10 REM PET 4032: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "PET 4032 [BASIC 4]:"; (10-3)*2',
            '40 PRINT "PET 4032 - CAFE": REM 8 / 2 <= 5',
        ],
    },
    {
        exhibitId: 'plus4',
        core: 'vice_xplus4',
        options: { vice_plus4_model: 'PLUS4 PAL' },
        bootFrames: 120,
        fixtureKey: 'plus4',
        expectedSubstrings: [
            '10 REM PLUS/4: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "PLUS/4 [3.5]:"; 3^2',
            '40 PRINT "PLUS/4": REM 9 >= 3 * 3',
        ],
    },
    {
        exhibitId: 'c128',
        core: 'vice_x128',
        options: { vice_c128_model: 'C128 DCR PAL' },
        bootFrames: 255,
        fixtureKey: 'c128',
        expectedSubstrings: [
            '10 REM C128: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "C128 [7.0]:"; (6+4)/2',
            '40 PRINT "C128 - 128K": REM 2 * PI',
        ],
    },
    {
        exhibitId: 'cpc-6128',
        core: 'cap32',
        options: { cap32_model: '6128', cap32_ram: '576', cap32_gfx_colors: '24bit' },
        bootFrames: 75,
        fixtureKey: 'cpc-6128',
        expectedSubstrings: [
            '10 REM CPC: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "AMSTRAD CPC [1.1]:"; (5+7)*2',
            '40 PRINT "CPC 6128 - Ola!": REM 10 / 2 = 5',
        ],
    },
    {
        exhibitId: 'zx-spectrum-128',
        core: 'fuse',
        options: { fuse_machine: 'Spectrum 128K', fuse_fast_load: 'enabled' },
        bootFrames: 65,
        // Navigate Spectrum 128K boot menu: Tape Loader -> 128 BASIC
        preSequence: [{ code: 'ArrowDown', hold: 4, gap: 15 }, { code: 'Enter', hold: 4, gap: 35 }],
        typing: { hold: 3, gap: 5, enterGap: 42 },
        fixtureKey: 'zx-spectrum-128',
        expectedSubstrings: [
            '10 REM SPECTRUM: !@#$%&*()-+=:;,.< >/?^',
            '20 PRINT "ZX 128K: (2+3)*4="; (2+3)*4',
            '40 PRINT "TK90X (Cafe)":REM 6 / 2<>4',
        ],
    },
    {
        exhibitId: 'atari-800xl',
        core: 'atari800',
        options: { atari800_system: '800XL (64K)', atari800_internalbasic: 'enabled' },
        bootFrames: 130,
        fixtureKey: 'atari-800xl',
        expectedSubstrings: [
            '10 REM ATARI: !@#$%&*()-+=:;,.<>/?[]^',
            '20 PRINT "ATARI 800XL [REV C]:";2^4',
            '40 PRINT "ATARI 800XL":REM 3 * 3 <> 8',
        ],
    },
];

for (const suite of LIVE_WASM_SUITES) {
    test(`LIVE WASM paste -> copy round-trip: ${suite.exhibitId} (${suite.core})`, async t => {
        const env = await bootLibretroCore(suite.core, suite.options, suite.bootFrames, suite.preSequence || []);
        if (!env) {
            t.skip(`WASM core ${suite.core} not staged in ${coresDir}`);
            return;
        }
        const fx = BASIC_FIXTURES[suite.fixtureKey];
        // Renumber the UTF-8 sample to line 40 so both the full symbol fixture and UTF-8 stress test
        // coexist in live RAM simultaneously.
        const utf8Line40 = fx.utf8Sample.replace(/^10\s+/, '40 ');
        const fullPaste = `${fx.program}\n${utf8Line40}\n`;

        env.typeString(suite.exhibitId, fx.keyboard, fullPaste, suite.typing || { hold: 3, gap: 4, enterGap: 16 });
        env.run(20);

        const snap = env.snapshot();
        const extracted = extractMachineText(suite.exhibitId, snap);
        assert.ok(extracted && extracted.text, `${suite.exhibitId}: extractMachineText returned empty`);

        for (const expected of suite.expectedSubstrings) {
            assert.ok(
                extracted.text.includes(expected),
                `${suite.exhibitId} (${extracted.kind}): expected line containing:\n  ${expected}\nActual extracted BASIC:\n${extracted.text}`,
            );
        }
    });
}

test('LIVE WASM paste -> copy round-trip: zx81 / TK82-C (81) K-mode BASIC + special chars', async t => {
    const env = await bootLibretroCore('81', { '81_fast_load': 'enabled' }, 165);
    if (!env) {
        t.skip(`WASM core 81 not staged in ${coresDir}`);
        return;
    }
    // ZX81 uses K-mode single-key keywords at the start of statements: 'e' = REM, 'p' = PRINT
    env.typeString('zx81', 'zx81', '10e$()?><=+-*/;,.\n20p"TK82C: 2+3=";(2+3)\n', {
        hold: 6,
        gap: 10,
        enterGap: 45,
    });
    env.run(30);

    const snap = env.snapshot();
    const extracted = extractMachineText('zx81', snap);
    assert.ok(extracted && extracted.text, 'zx81: extractMachineText returned empty');
    assert.ok(
        extracted.text.includes('10 REM $()?><=+-*/;,.'),
        `zx81: missing line 10 special chars. Got:\n${extracted.text}`,
    );
    assert.ok(
        extracted.text.includes('20 PRINT "TK82C: 2+3=";(2+3)'),
        `zx81: missing line 20 PRINT. Got:\n${extracted.text}`,
    );
});

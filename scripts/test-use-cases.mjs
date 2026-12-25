import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import catalog from '../src/catalog.json' with { type: 'json' };
import { softwareFor } from '../src/software.js';
import { CODE_TO_RETROK } from '../src/emulators/driver.js';
import { normalizePasteText, translateCharacter } from '../src/input/keyboard.js';
import { extractViceText } from '../src/emulators/screen-copy.js';

const DATA_ROOT = process.env.INFINITE_8BIT_DATA || path.join(os.homedir(), '.local/share/infinite-8bit');
const CORES_DIR = path.join(DATA_ROOT, 'runtime/cores');
const MEDIA_DIR = path.join(DATA_ROOT, 'media');

function hashFramebuffer(mod) {
    const w = mod._host_get_video_width();
    const h = mod._host_get_video_height();
    const ptr = mod._host_get_video_ptr();
    const px = new Uint32Array(mod.HEAPU32.buffer, ptr, w * h);
    let hsh = 2166136261 >>> 0;
    for (let i = 0; i < px.length; i += 7) hsh = Math.imul(hsh ^ px[i], 16777619) >>> 0;
    return hsh.toString(16);
}

test('Every one of the 19 microcomputers has at least 12 curated software entries with no duplicates', () => {
    for (const ex of catalog) {
        const list = softwareFor(ex);
        assert.ok(list.length >= 12, `${ex.id} only has ${list.length} software titles (expected >= 12)`);
        const sources = new Set(list.map(i => i.source));
        assert.equal(sources.size, list.length, `${ex.id} has duplicate software sources`);
    }
});

test('Apple IIe defaults to green phosphor and boots directly via Apple2TS embed params', () => {
    const apple = catalog.find(e => e.id === 'apple2e');
    assert.equal(apple.phosphor, 'green');
    const webDriversSrc = fs.readFileSync(new URL('../src/emulators/web-drivers.js', import.meta.url), 'utf8');
    assert.match(webDriversSrc, /color=green/);
    assert.match(webDriversSrc, /boot=1/);
    assert.match(webDriversSrc, /type:\s*'loadDisk'/);
});

test('All 3D monitor cutouts (standard, PET 4032, TRS-80 Model III) match 4:3 CRT aspect ratio', () => {
    const computersSrc = fs.readFileSync(new URL('../src/timeline/computers.js', import.meta.url), 'utf8');
    const partsSrc = fs.readFileSync(new URL('../src/timeline/parts.js', import.meta.url), 'utf8');
    // Standard monitor: 2.86 / 2.14
    assert.ok(partsSrc.includes('screenWidth = 2.86') && partsSrc.includes('screenHeight = 2.14'));
    assert.ok(Math.abs(2.86 / 2.14 - 4 / 3) < 0.02);
    // PET 4032 & TRS-80 apertures
    const apertures = [...computersSrc.matchAll(/\{\s*width:\s*([0-9.]+),\s*height:\s*([0-9.]+)\s*\}/g)];
    assert.ok(apertures.length >= 2, 'Expected explicit 4:3 apertures for PET 4032 and TRS-80 Model III');
    for (const [, w, h] of apertures) {
        const ratio = Number(w) / Number(h);
        assert.ok(Math.abs(ratio - 4 / 3) < 0.02, `Monitor aperture ${w}x${h} has aspect ${ratio.toFixed(3)}, expected ~1.333`);
    }
});

test('Visual keyboard exposes a Close button and invokes onClose callback', () => {
    const vkSrc = fs.readFileSync(new URL('../src/input/keymaps/index.js', import.meta.url), 'utf8');
    assert.match(vkSrc, /vk-close/);
    assert.match(vkSrc, /onClose/);
    const playerSrc = fs.readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
    assert.match(playerSrc, /onClose:\s*closeVisualKeyboard/);
});

test('Use case: Paste BASIC + Quick Command typing into real vice_x64sc WASM round-trips via Copy BASIC RAM', async t => {
    const coreJs = path.join(CORES_DIR, 'vice_x64sc.js');
    if (!fs.existsSync(coreJs)) {
        t.skip('vice_x64sc WASM core not staged in local runtime');
        return;
    }
    const factory = (await import(pathToFileURL(coreJs).href)).default;
    const mod = await factory({ locateFile: p => path.join(CORES_DIR, p), print: () => {}, printErr: () => {} });
    mod.FS.mkdir('/system'); mod.FS.mkdir('/saves'); mod.FS.mkdir('/content');
    const setOpt = mod.cwrap('host_set_option', null, ['string', 'string']);
    setOpt('vice_c64_model', 'C64 PAL');
    mod.cwrap('host_init', 'number', ['string', 'string'])('/system', '/saves');
    mod.cwrap('host_load_game', 'number', ['string'])('');
    // Boot past C64 ROM init to READY.
    for (let i = 0; i < 140; i++) mod._host_run_frame();

    // Type a BASIC program with smart quotes via normalizePasteText + translateCharacter
    const clean = normalizePasteText('c64', '10 PRINT “INFINITE 8BIT”\n20 GOTO 10\n');
    for (const ch of clean) {
        const step = translateCharacter('c64', ch);
        if (!step) continue;
        const rk = CODE_TO_RETROK[step.code] || 0;
        const charCode = step.key && step.key.length === 1 ? step.key.charCodeAt(0) : 0;
        if (step.shift) {
            mod._host_key_event(1, CODE_TO_RETROK.ShiftLeft, 0, 1);
            for (let i = 0; i < 3; i++) mod._host_run_frame();
        }
        mod._host_key_event(1, rk, charCode, step.shift ? 1 : 0);
        for (let i = 0; i < 3; i++) mod._host_run_frame();
        mod._host_key_event(0, rk, charCode, step.shift ? 1 : 0);
        if (step.shift) mod._host_key_event(0, CODE_TO_RETROK.ShiftLeft, 0, 0);
        for (let i = 0; i < 4; i++) mod._host_run_frame();
    }
    for (let i = 0; i < 20; i++) mod._host_run_frame();

    // Serialize C64 state and extract typed BASIC RAM via Copy BASIC
    const sz = mod._host_serialize_size();
    assert.ok(sz > 65536);
    const ptr = mod._malloc(sz);
    try {
        assert.equal(mod._host_serialize(ptr, sz), 1);
        const snap = new Uint8Array(mod.HEAPU8.subarray(ptr, ptr + sz));
        const extracted = extractViceText('c64', snap);
        assert.ok(extracted?.text, 'Expected detokenized BASIC program from C64 RAM');
        assert.match(extracted.text, /10 PRINT "INFINITE 8BIT"/);
        assert.match(extracted.text, /20 GOTO 10/);
    } finally {
        mod._free(ptr);
    }
});

test('Use case: Fresh WASM autostart boots VIC-20 cartridge and PET 4032 game past READY.', async t => {
    const indexFile = path.join(MEDIA_DIR, 'index.json');
    if (!fs.existsSync(indexFile) || !fs.existsSync(path.join(CORES_DIR, 'vice_xvic.js'))) {
        t.skip('Staged media index or VICE cores not present');
        return;
    }
    const idx = JSON.parse(fs.readFileSync(indexFile, 'utf8'));

    async function bootHash(coreName, opts, filePath) {
        const factory = (await import(pathToFileURL(path.join(CORES_DIR, coreName + '.js')).href)).default;
        const mod = await factory({ locateFile: p => path.join(CORES_DIR, p), print: () => {}, printErr: () => {} });
        mod.FS.mkdir('/system'); mod.FS.mkdir('/saves'); mod.FS.mkdir('/content');
        const setOpt = mod.cwrap('host_set_option', null, ['string', 'string']);
        for (const [k, v] of Object.entries(opts)) setOpt(k, v);
        mod.cwrap('host_init', 'number', ['string', 'string'])('/system', '/saves');
        const load = mod.cwrap('host_load_game', 'number', ['string']);
        if (filePath) {
            const data = fs.readFileSync(filePath);
            const vp = '/content/' + path.basename(filePath);
            mod.FS.writeFile(vp, data);
            load(vp);
        } else {
            load('');
        }
        for (let i = 0; i < 180; i++) mod._host_run_frame();
        return hashFramebuffer(mod);
    }

    const vicCart = idx.library.find(e => e.exhibit === 'vic20' && e.ext === 'crt');
    if (vicCart) {
        const vicOpts = { vice_vic20_memory_expansions: '35kB', vice_autostart: 'enabled' };
        const basicHash = await bootHash('vice_xvic', vicOpts, null);
        const cartHash = await bootHash('vice_xvic', vicOpts, path.join(MEDIA_DIR, vicCart.url.replace(/^\/media\//, '')));
        assert.notEqual(cartHash, basicHash, `VIC-20 cartridge ${vicCart.filename} stayed on BASIC READY.`);
    }

    const petPrg = idx.library.find(e => e.exhibit === 'pet-4032' && (e.ext === 'prg' || e.ext === 'd64'));
    if (petPrg) {
        const petOpts = { vice_pet_model: '4032', vice_autostart: 'enabled', vice_drive_true_emulation: 'enabled' };
        const basicHash = await bootHash('vice_xpet', petOpts, null);
        const gameHash = await bootHash('vice_xpet', petOpts, path.join(MEDIA_DIR, petPrg.url.replace(/^\/media\//, '')));
        assert.notEqual(gameHash, basicHash, `PET 4032 game ${petPrg.filename} stayed on BASIC READY.`);
    }
});

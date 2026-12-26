import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import catalog from '../src/catalog.json' with { type: 'json' };
import { getControlsCheatsheet } from '../src/controls-cheatsheet.js';
import { softwareFor } from '../src/software.js';
import { CODE_TO_RETROK } from '../src/emulators/driver.js';
import { resolveCoreHardwareOptions, resolveWebHardwareParams } from '../src/hardware-slots.js';
import { createCustomKeymapStore } from '../src/input/custom-keymap.js';
import { createKeyDispatcher, createKeyboardController, normalizePasteText, translateCharacter, translateSpecialKey } from '../src/input/keyboard.js';
import { KEYBOARD_LAYOUTS, getKeyboardLayout } from '../src/input/keymaps/index.js';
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

test('Every one of the 20 microcomputers has at least 12 curated software entries with no duplicates', () => {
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
    assert.equal(resolveWebHardwareParams('apple2e').color, 'green');
    const webDriversSrc = fs.readFileSync(new URL('../src/emulators/web-drivers.js', import.meta.url), 'utf8');
    assert.match(webDriversSrc, /color=\$\{encodeURIComponent\(hw\.color \|\| 'green'\)\}/);
    assert.match(webDriversSrc, /boot=1/);
    assert.match(webDriversSrc, /type:\s*'loadDisk'/);
});

test('Hardware expansion cards default to compatibility-safe profiles and CPC multi-file disks have explicit boot commands', () => {
    assert.equal(resolveCoreHardwareOptions('c64').vice_ram_expansion_unit, 'none');
    assert.equal(resolveCoreHardwareOptions('vic20').vice_vic20_model, 'VIC20 NTSC');
    assert.equal(resolveCoreHardwareOptions('cpc-6128').cap32_ram, '128');
    assert.equal(resolveCoreHardwareOptions('atari-800xl').atari800_system, '800XL (64K)');
    assert.equal(resolveCoreHardwareOptions('zx-spectrum-128').fuse_turbosound, 'disabled');
    assert.equal(resolveWebHardwareParams('bbc-b').coProcessor, undefined);
    assert.equal(resolveWebHardwareParams('msx2').ram, '512');
    const bombJack = softwareFor(catalog.find(e => e.id === 'cpc-6128')).find(s => s.id === 'cpc-bomb-jack');
    assert.equal(bombJack?.bootCommand, 'RUN"BOMB\n');
    // Every microcomputer has at least 2 non-game (utility/productivity/programming/creativity) titles
    for (const ex of catalog) {
        const nonGames = softwareFor(ex).filter(s => s.category !== 'Game' && s.category !== 'Cassette');
        assert.ok(nonGames.length >= 2, `${ex.id} only has ${nonGames.length} non-game titles (expected >= 2)`);
    }
    // Quick commands translate cleanly: C128 & Atari 800XL unshifted uppercase, Spectrum 48K unshifted r for RUN
    assert.equal(translateCharacter('c128', 'D')?.shift, false);
    assert.equal(translateCharacter('atari800xl', 'D')?.shift, false);
    const zx48Run = catalog.find(e => e.id === 'zx-spectrum-48')?.quickCommands.find(c => c.label === 'RUN');
    assert.equal(zx48Run?.text, 'r\n');
    const webDriversSrc = fs.readFileSync(new URL('../src/emulators/web-drivers.js', import.meta.url), 'utf8');
    assert.match(webDriversSrc, /typeText\(text\)/);
    assert.match(webDriversSrc, /'webmsx',\s*'xroar',\s*'oricutron',\s*'trs80'/);
    assert.match(webDriversSrc, /focus\(\)\s*\{/);
    assert.doesNotMatch(webDriversSrc, /if\s*\(target\s*!==\s*win\)\s*win\?\.dispatchEvent/);

    // Every single title across all 19 machines resolves a crisp controls cheatsheet with gamepad info
    for (const ex of catalog) {
        const machineSheet = getControlsCheatsheet(ex, null);
        assert.ok(machineSheet.rows.length >= 2 && machineSheet.gamepadNote, `${ex.id} missing machine cheatsheet`);
        for (const item of softwareFor(ex)) {
            const sheet = getControlsCheatsheet(ex, item);
            assert.ok(sheet.rows.length >= 1 && sheet.gamepadNote, `${item.id} missing controls cheatsheet`);
        }
    }

    // Decluttered bezel (keyboard shortcuts instead of Copy/Paste buttons) & unified Software Library / My Media drawers
    const playerSrc = fs.readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
    assert.doesNotMatch(playerSrc, /data-action="open-paste"/);
    assert.doesNotMatch(playerSrc, /data-action="copy-screen"/);
    assert.doesNotMatch(playerSrc, /id="drawer-cartridges"/);
    assert.doesNotMatch(playerSrc, /id="drawer-floppies"/);
    assert.doesNotMatch(playerSrc, /id="drawer-cassettes"/);
    assert.match(playerSrc, /id="drawer-my-media"/);
    assert.match(playerSrc, /data-lib-media-tabs/);
    assert.match(playerSrc, /data-media="\$\{f\.kind\}"/);
    assert.match(playerSrc, /data-disk-swapper/);
    assert.match(playerSrc, /hotSwapDisk/);
    const carouselSrc = fs.readFileSync(new URL('../src/carousel.js', import.meta.url), 'utf8');
    assert.match(carouselSrc, /ev\.key === 'PageDown'/);
    assert.match(carouselSrc, /ev\.key === 'PageUp'/);
    assert.match(playerSrc, /document\.addEventListener\('paste',\s*onGlobalPaste\)/);
    assert.match(webDriversSrc, /onShortcut\('paste'\)/);
    assert.match(webDriversSrc, /autochain:\s*'1'/);

    // Cartridge-heavy machines also include genuine non-cartridge floppy/cassette titles (>=12 depth per format)
    const byId = id => softwareFor(catalog.find(e => e.id === id));
    const countKind = (id, kind) => byId(id).filter(s => s.kind === kind).length;
    assert.ok(countKind('vic20', 'Cartridge') >= 12 && countKind('vic20', 'Floppy') >= 12 && countKind('vic20', 'Cassette') >= 12);
    assert.ok(countKind('c64', 'Cartridge') >= 12 && countKind('c64', 'Floppy') >= 12 && countKind('c64', 'Cassette') >= 12);
    assert.ok(countKind('msx1', 'Cartridge') >= 12 && countKind('msx1', 'Floppy') >= 12 && countKind('msx1', 'Cassette') >= 12);
    assert.ok(countKind('atari-800xl', 'Cartridge') >= 12 && countKind('atari-800xl', 'Floppy') >= 12 && countKind('atari-800xl', 'Cassette') >= 12);
    assert.ok(countKind('bbc-b', 'Floppy') >= 12 && countKind('bbc-b', 'Cassette') >= 12);
    assert.ok(countKind('cpc-464', 'Floppy') >= 12 && countKind('cpc-464', 'Cassette') >= 12);
    assert.ok(countKind('zx-spectrum-128', 'Floppy') >= 12 && countKind('zx-spectrum-128', 'Cassette') >= 12);
    assert.ok(countKind('plus4', 'Floppy') >= 12 && countKind('plus4', 'Cassette') >= 12);
    assert.ok(countKind('oric-atmos', 'Floppy') >= 12 && countKind('oric-atmos', 'Cassette') >= 12);
    assert.ok(countKind('pet-4032', 'Floppy') >= 12 && countKind('pet-4032', 'Cassette') >= 12);
    assert.ok(countKind('trs80-m3', 'Floppy') >= 8 && countKind('trs80-m3', 'Cassette') >= 12);
    assert.ok(countKind('dragon32', 'Cassette') >= 12 && countKind('dragon32', 'Floppy') >= 6);

    // Smooth zero-reload SPA zoom-in & reverse zoom-out transitions between homepage timeline and exhibit player
    const mainSrc = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
    assert.match(mainSrc, /transitionTimelineToExhibit/);
    assert.match(mainSrc, /transitionExhibitToTimeline/);
    assert.match(mainSrc, /timeline-transition-curtain/);
    assert.match(mainSrc, /exhibit-exit-curtain/);
    assert.match(mainSrc, /history\.pushState/);

    // US-Intl / ABNT2 dead-key quotes (" ' ^ ~) map cleanly on ZX Spectrum, Atari 800XL, CPC, BBC
    const specEvents = [];
    const specKb = createKeyboardController({ keyboard: 'spectrum' }, {
        onKey: (code, down) => specEvents.push(`${down ? '+' : '-'}${code}`),
    });
    specKb.handleKeyDown({ code: 'ShiftLeft', key: 'Shift', shiftKey: true });
    specKb.handleKeyDown({ code: 'Quote', key: 'Dead', shiftKey: true });
    specKb.handleKeyUp({ code: 'Quote', key: 'Dead', shiftKey: true });
    specKb.handleKeyUp({ code: 'ShiftLeft', key: 'Shift', shiftKey: false });
    assert.ok(specEvents.includes('+ControlRight') && specEvents.includes('+KeyP'), 'Dead-key " must emit SYM SHIFT + P on ZX Spectrum');
    assert.deepEqual(translateCharacter('cpc', ']'), { code: 'Backslash', shift: false });
    assert.deepEqual(translateCharacter('bbc', ']'), { code: 'Backslash', shift: false });
    assert.deepEqual(translateCharacter('atari800xl', '+'), { code: 'SymPlus', shift: false });
    assert.deepEqual(translateCharacter('atari800xl', '*'), { code: 'SymAsterisk', shift: false });
    assert.deepEqual(translateCharacter('atari800xl', '@'), { code: 'Digit8', shift: true });

    // Per-machine UTF-8 -> vintage charset sanitization prevents garbled symbols on Paste
    assert.equal(normalizePasteText('c64', '10 print “olá_mundo” {a|b}\\~'), '10 PRINT "OLA-MUNDO" (A/B)/-');
    assert.equal(normalizePasteText('zx81', '10 print "café!" [x_1]'), '10 PRINT "CAFE " (X-1)');
    assert.equal(normalizePasteText('dragon32', 'print {a_b}~\\|'), 'PRINT (A-B)-//');
    assert.equal(normalizePasteText('apple2e', '10 PRINT “Hello — café”'), '10 PRINT "Hello - cafe"');
    assert.match(webDriversSrc, /win\.addEventListener\('paste'/);
});

test('All 3D monitor cutouts (standard, PET 4032, TRS-80 Model III) match 4:3 CRT aspect ratio', () => {
    const computersSrc = fs.readFileSync(new URL('../src/timeline/computers.js', import.meta.url), 'utf8');
    const partsSrc = fs.readFileSync(new URL('../src/timeline/parts.js', import.meta.url), 'utf8');
    // Standard monitor: 2.86 / 2.14
    assert.ok(partsSrc.includes('screenWidth = 2.86') && partsSrc.includes('screenHeight = 2.14'));
    assert.ok(Math.abs(2.86 / 2.14 - 4 / 3) < 0.02);
    // PET 4032 & TRS-80 apertures (with forward bezel depth offset dz so 3D bezel frames over screen)
    const apertures = [...computersSrc.matchAll(/\{\s*width:\s*([0-9.]+),\s*height:\s*([0-9.]+),\s*dz:\s*([0-9.]+)\s*\}/g)];
    assert.ok(apertures.length >= 2, 'Expected explicit 4:3 apertures for PET 4032 and TRS-80 Model III');
    for (const [, w, h, dz] of apertures) {
        const ratio = Number(w) / Number(h);
        assert.ok(Math.abs(ratio - 4 / 3) < 0.02, `Monitor aperture ${w}x${h} has aspect ${ratio.toFixed(3)}, expected ~1.333`);
        assert.ok(Number(dz) > 0, `Monitor aperture ${w}x${h} must sit behind front bezel lip (dz > 0)`);
    }
});

test('Visual keyboard exposes Close, 3D flip customization, and 5-second remap auto-cancel timeout', () => {
    const vkSrc = fs.readFileSync(new URL('../src/input/keymaps/index.js', import.meta.url), 'utf8');
    assert.match(vkSrc, /vk-close/);
    assert.match(vkSrc, /onClose/);
    assert.match(vkSrc, /REMAP_TIMEOUT_SEC\s*=\s*5/);
    assert.match(vkSrc, /Remap timed out/);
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
        for (let i = 0; i < 260; i++) mod._host_run_frame();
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
        const petOpts = { vice_pet_model: '3032B', vice_autostart: 'enabled', vice_drive_true_emulation: 'enabled' };
        const basicHash = await bootHash('vice_xpet', petOpts, null);
        const gameHash = await bootHash('vice_xpet', petOpts, path.join(MEDIA_DIR, petPrg.url.replace(/^\/media\//, '')));
        assert.notEqual(gameHash, basicHash, `PET 4032 game ${petPrg.filename} stayed on BASIC READY.`);
    }
});

test('Use case: PET 4032B real arrow keys, Backspace/Delete, and symbolic punctuation work accurately in vice_xpet WASM', async t => {
    const coreJs = path.join(CORES_DIR, 'vice_xpet.js');
    if (!fs.existsSync(coreJs)) {
        t.skip('vice_xpet WASM core not staged in local runtime');
        return;
    }
    // Verify smart special key defaults for Sinclair (arrows/Backspace -> CAPS SHIFT + 5/6/7/8/0) & PET (Delete -> Backspace)
    assert.deepEqual(translateSpecialKey('spectrum', 'ArrowLeft'), { code: 'Digit5', shift: true });
    assert.deepEqual(translateSpecialKey('spectrum', 'ArrowRight'), { code: 'Digit8', shift: true });
    assert.deepEqual(translateSpecialKey('spectrum', 'Backspace'), { code: 'Digit0', shift: true });
    assert.deepEqual(translateSpecialKey('pet', 'Delete'), { code: 'Backspace' });

    const factory = (await import(pathToFileURL(coreJs).href)).default;
    const mod = await factory({ locateFile: p => path.join(CORES_DIR, p), print: () => {}, printErr: () => {} });
    mod.FS.mkdir('/system'); mod.FS.mkdir('/saves'); mod.FS.mkdir('/content');
    mod.cwrap('host_set_option', null, ['string', 'string'])('vice_pet_model', '3032B');
    mod.cwrap('host_init', 'number', ['string', 'string'])('/system', '/saves');
    mod.cwrap('host_load_game', 'number', ['string'])('');
    for (let i = 0; i < 120; i++) mod._host_run_frame();

    const tapCode = (code, shift = false) => {
        const rk = CODE_TO_RETROK[code];
        if (shift) { mod._host_key_event(1, CODE_TO_RETROK.ShiftLeft, 0, 1); for (let i = 0; i < 3; i++) mod._host_run_frame(); }
        mod._host_key_event(1, rk, 0, shift ? 1 : 0);
        for (let i = 0; i < 4; i++) mod._host_run_frame();
        mod._host_key_event(0, rk, 0, shift ? 1 : 0);
        if (shift) mod._host_key_event(0, CODE_TO_RETROK.ShiftLeft, 0, 0);
        for (let i = 0; i < 4; i++) mod._host_run_frame();
    };

    // Type LOAD "$",8 then Backspace + 8 + ArrowLeft + ArrowRight
    for (const ch of 'LOAD "$",9') {
        const st = translateCharacter('pet', ch);
        assert.ok(st, `Missing PET translation for ${ch}`);
        tapCode(st.code, Boolean(st.shift));
    }
    tapCode('Backspace');
    tapCode('Digit8');
    tapCode('ArrowLeft');
    tapCode('ArrowRight');

    const sz = mod._host_serialize_size();
    const ptr = mod._malloc(sz);
    try {
        mod._host_serialize(ptr, sz);
        const snap = new Uint8Array(mod.HEAPU8.subarray(ptr, ptr + sz));
        let base = -1;
        for (let i = 0; i < snap.length - 1000; i++) {
            if (snap[i] === 18 && snap[i + 1] === 5 && snap[i + 2] === 1 && snap[i + 3] === 4 && snap[i + 4] === 25 && snap[i + 5] === 46) {
                base = i - 120;
                break;
            }
        }
        assert.ok(base >= 0, 'Could not locate PET screen RAM');
        let row4 = '';
        for (let c = 0; c < 40; c++) {
            const b = snap[base + 4 * 40 + c] & 0x7f;
            row4 += b === 32 ? ' ' : (b >= 1 && b <= 26) ? String.fromCharCode(64 + b) : (b >= 33 && b <= 63) ? String.fromCharCode(b) : '?';
        }
        assert.equal(row4.trimEnd(), 'LOAD "$",8');
    } finally {
        mod._free(ptr);
    }
});

test('Use case: Custom keymap store persists bindings, resolves conflicts, and preserves modifier combinations', () => {
    // 1. Every exhibit's keyboard layout exists and avoids OS Super/Meta keys by default
    for (const ex of catalog) {
        const layout = getKeyboardLayout(ex.keyboard);
        assert.ok(KEYBOARD_LAYOUTS[ex.keyboard], `Missing dedicated layout for ${ex.id} (${ex.keyboard})`);
        for (const row of layout.rows) {
            for (const key of row) {
                assert.notEqual(key.code, 'MetaLeft', `${ex.id} binds MetaLeft by default`);
                assert.notEqual(key.code, 'MetaRight', `${ex.id} binds MetaRight by default`);
            }
        }
    }

    // 2. Persistence & conflict resolution on ZX Spectrum
    const mem = new Map();
    const fakeStorage = {
        getItem: k => mem.has(k) ? mem.get(k) : null,
        setItem: (k, v) => mem.set(k, String(v)),
        removeItem: k => mem.delete(k),
    };
    const specLayout = getKeyboardLayout('spectrum');
    const store1 = createCustomKeymapStore('zx-spectrum-48', specLayout, fakeStorage);
    const symKey = store1.keys.find(k => k.code === 'ControlRight');
    const delKey = store1.keys.find(k => k.code === 'Backspace');
    assert.ok(symKey && delKey);

    // Remap SYM SHIFT -> AltLeft and DEL -> Delete
    store1.setBinding(symKey.id, 'AltLeft');
    store1.setBinding(delKey.id, 'Delete');
    assert.equal(store1.customCount(), 2);

    // Reload from same browser storage and verify persistence
    const store2 = createCustomKeymapStore('zx-spectrum-48', specLayout, fakeStorage);
    assert.equal(store2.getHostCode(symKey.id), 'AltLeft');
    assert.equal(store2.getHostCode(delKey.id), 'Delete');

    // 3. Test live modifier combination with custom remapped SYM SHIFT (AltLeft) + KeyP -> ControlRight + KeyP
    const events = [];
    const kb = createKeyboardController({ keyboard: 'spectrum' }, {
        customKeymap: store2,
        onKey: (code, down) => events.push(`${down ? '+' : '-'}${code}`),
    });
    kb.handleKeyDown({ code: 'AltLeft', key: 'Alt', altKey: true });
    kb.handleKeyDown({ code: 'KeyP', key: 'π', altKey: true });
    kb.handleKeyUp({ code: 'KeyP', key: 'π', altKey: true });
    kb.handleKeyUp({ code: 'AltLeft', key: 'Alt', altKey: false });
    assert.deepEqual(events, ['+ControlRight', '+KeyP', '-KeyP', '-ControlRight']);

    // 4. Test reference-counted dispatcher: virtual sticky Shift + macro key never prematurely drops Shift
    const dispEvents = [];
    const disp = createKeyDispatcher((code, down) => dispEvents.push(`${down ? '+' : '-'}${code}`));
    disp.press('ShiftLeft'); // sticky held
    disp.press('ShiftLeft'); // macro key also needs ShiftLeft
    disp.press('Digit5');
    disp.release('Digit5');
    disp.release('ShiftLeft'); // macro releases, sticky STILL held!
    assert.equal(disp.isHeld('ShiftLeft'), true);
    disp.release('ShiftLeft'); // sticky releases
    assert.equal(disp.isHeld('ShiftLeft'), false);
    assert.deepEqual(dispEvents, ['+ShiftLeft', '+Digit5', '-Digit5', '-ShiftLeft']);

    // 5. Conflict resolution: binding KeyA to KeyB unbinds default KeyB so both don't fire
    const keyA = store2.keys.find(k => k.code === 'KeyA');
    const keyB = store2.keys.find(k => k.code === 'KeyB');
    const { displaced } = store2.setBinding(keyA.id, 'KeyB');
    assert.equal(displaced, 'B');
    assert.equal(store2.getHostCode(keyA.id), 'KeyB');
    assert.equal(store2.getHostCode(keyB.id), null);
    assert.equal(store2.resolveHostKey('KeyB')?.emits?.code, 'KeyA');
    assert.equal(store2.resolveHostKey('KeyA')?.unbound, true);

    store2.resetAll();
    assert.equal(store2.customCount(), 0);
});

test('Use case: C64 T64 warp loading, Apple IIe cross-origin disk autostart, and Dragon 64 floppy boot commands', async t => {
    const libretroSrc = fs.readFileSync(new URL('../src/emulators/libretro-driver.js', import.meta.url), 'utf8');
    assert.match(libretroSrc, /vice_autostart:\s*'warp'/);
    assert.match(libretroSrc, /vice_autoloadwarp:\s*'tape_mute'/);
    assert.match(libretroSrc, /_host_get_fastforward/);

    const webSrc = fs.readFileSync(new URL('../src/emulators/web-drivers.js', import.meta.url), 'utf8');
    assert.match(webSrc, /type:\s*'loadDisk'/);
    assert.match(webSrc, /autostart:\s*opts\.autostart\s*!==\s*false/);
    assert.doesNotMatch(webSrc, /type:\s*'loadDisk'[\s\S]{0,120}window\.location\.origin/);

    const buildCores = fs.readFileSync(new URL('../emulators/build-cores.sh', import.meta.url), 'utf8');
    assert.match(buildCores, /resetAllDiskDrives/);
    assert.match(buildCores, /event\.source === window\.parent/);

    // Every Dragon 64 floppy must have an explicit DragonDOS/OS-9 bootCommand
    const dragonFloppies = softwareFor({ id: 'dragon32' }).filter(s => s.kind === 'Floppy');
    assert.ok(dragonFloppies.length >= 8, 'Expected at least 8 Dragon 64 floppies');
    for (const d of dragonFloppies) {
        assert.ok(d.bootCommand && /\n$/.test(d.bootCommand), `Dragon floppy ${d.id} missing bootCommand`);
    }

    // Verify C64 Green Beret & Hunchback staged as instant-boot .t64 tapes and boot past READY in vice_x64sc
    const indexFile = path.join(MEDIA_DIR, 'index.json');
    const coreJs = path.join(CORES_DIR, 'vice_x64sc.js');
    if (!fs.existsSync(indexFile) || !fs.existsSync(coreJs)) {
        t.skip('Staged media index or vice_x64sc core not present');
        return;
    }
    const idx = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
    const factory = (await import(pathToFileURL(coreJs).href)).default;
    for (const sw of ['c64/green-beret', 'c64/hunchback']) {
        const entry = idx.library.find(e => e.software === sw);
        assert.ok(entry, `Missing staged entry for ${sw}`);
        assert.equal(entry.ext, 't64', `${sw} should be staged as fast-loading .t64 tape`);
        const mod = await factory({ locateFile: p => path.join(CORES_DIR, p), print: () => {}, printErr: () => {} });
        assert.equal(typeof mod._host_get_fastforward, 'function', 'vice_x64sc must export _host_get_fastforward');
        mod.FS.mkdir('/system'); mod.FS.mkdir('/saves'); mod.FS.mkdir('/content');
        const setOpt = mod.cwrap('host_set_option', null, ['string', 'string']);
        setOpt('vice_c64_model', 'C64 PAL');
        setOpt('vice_autostart', 'warp');
        setOpt('vice_autoloadwarp', 'tape_mute');
        setOpt('vice_warp_boost', 'enabled');
        mod.cwrap('host_init', 'number', ['string', 'string'])('/system', '/saves');
        const fp = path.join(MEDIA_DIR, entry.url.replace(/^\/media\//, ''));
        mod.FS.writeFile('/content/test.t64', fs.readFileSync(fp));
        mod.cwrap('host_load_game', 'number', ['string'])('/content/test.t64');
        let sawFastForward = false;
        let exitedFastForward = false;
        for (let i = 0; i < 1600; i++) {
            mod._host_run_frame();
            const ff = mod._host_get_fastforward();
            if (ff) sawFastForward = true;
            else if (sawFastForward) exitedFastForward = true;
        }
        assert.ok(sawFastForward && exitedFastForward, `${sw} should activate and exit VICE fast-forward warp`);
        const w = mod._host_get_video_width();
        const h = mod._host_get_video_height();
        const ptr = mod._host_get_video_ptr();
        const rgba = mod.HEAPU8.subarray(ptr, ptr + w * h * 4);
        const colors = new Set();
        for (let y = 35; y < h - 35; y += 2) {
            for (let x = 45; x < w - 45; x += 2) {
                const o = (y * w + x) * 4;
                colors.add((rgba[o] << 16) | (rgba[o + 1] << 8) | rgba[o + 2]);
            }
        }
        assert.ok(colors.size >= 4, `${sw} should render multi-color game screen (got ${colors.size} colors)`);
    }
});

test('Use case: Load & eject routines cleanly unload cartridges, disks, and tapes across all 7 emulator drivers', () => {
    const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
    const webmsxHtml = fs.readFileSync(path.join(root, 'emulators/harnesses/webmsx.html'), 'utf8');
    const xroarHtml = fs.readFileSync(path.join(root, 'emulators/harnesses/xroar.html'), 'utf8');
    const oricHtml = fs.readFileSync(path.join(root, 'emulators/harnesses/oricutron.html'), 'utf8');
    const trs80Ts = fs.readFileSync(path.join(root, 'emulators/trs80-embed/main.ts'), 'utf8');
    const buildSh = fs.readFileSync(path.join(root, 'emulators/build-cores.sh'), 'utf8');
    const webDrivers = fs.readFileSync(path.join(root, 'src/emulators/web-drivers.js'), 'utf8');
    const libretroDriver = fs.readFileSync(path.join(root, 'src/emulators/libretro-driver.js'), 'utf8');
    const playerJs = fs.readFileSync(path.join(root, 'src/player.js'), 'utf8');

    // 1. WebMSX: ejects cartridges via real removeCartridge(), clears cartridges before autostarting DISK/TAPE,
    //    and uses real room.diskDrive.removeStack() & room.cassetteDeck.userRemoveTape().
    assert.ok(webmsxHtml.includes('removeCartridge('), 'WebMSX must use real removeCartridge() API');
    assert.ok(!webmsxHtml.includes('.insert(null'), 'WebMSX must not call nonexistent getCartridgeSocket().insert(null)');
    assert.ok(webmsxHtml.includes('room.diskDrive.removeStack'), 'WebMSX must eject disks via room.diskDrive.removeStack(0)');
    assert.ok(webmsxHtml.includes('room.cassetteDeck.userRemoveTape'), 'WebMSX must eject tapes via room.cassetteDeck.userRemoveTape()');
    assert.ok(webmsxHtml.includes("openType === 'DISK' || openType === 'TAPE'") && webmsxHtml.includes('ejectCartridges(true)'),
        'WebMSX must eject inserted cartridges before booting a floppy or tape');

    // 2. XRoar: handles cart0 eject (both in harness via wasm_set_machine_cart and in web-drivers via clean reload)
    assert.ok(xroarHtml.includes("msg.slotId === 'cart0'") && xroarHtml.includes('wasm_set_machine_cart'),
        'XRoar harness must unload cart0 via wasm_set_machine_cart');
    assert.ok(webDrivers.includes("exhibit.driver === 'xroar' && iframe && slotId === 'cart0'"),
        'web-drivers must cleanly reload XRoar on cart0 eject');

    // 3. Apple2TS & jsbeeb: map disk1 properly (not only drive1) and handle eject cleanly
    assert.ok(webDrivers.includes("slotId === 'disk1' || slotId === 'drive1'"), 'Apple2TS/jsbeeb must recognize catalog disk1 slotId');
    assert.ok(buildSh.includes('event.data.type === "infinite8bit:eject"') && buildSh.includes('ejectAllDisks'),
        'Apple2TS embed must handle infinite8bit:eject');
    assert.ok(webDrivers.includes("exhibit.driver === 'jsbeeb' && iframe") && webDrivers.includes('buildJsbeebUrl()'),
        'jsbeeb ejectMedia must reload a clean BBC Micro instance');

    // 4. TRS-80 & Oricutron: reset cleanly on eject
    assert.ok(trs80Ts.includes('msg.type === "infinite8bit:eject"') && trs80Ts.includes('scheduleBareBootAutoReady()'),
        'TRS-80 eject must unload floppy, reset, and return to READY');
    assert.ok(oricHtml.includes("msg.type === 'infinite8bit:eject'") && oricHtml.includes('__infinite8bitOricMedia'),
        'Oricutron eject must clear staged media and reload');

    // 5. Libretro WASM: ejectMedia reboots clean bare instance when ejecting cart0 or last mounted media
    assert.ok(libretroDriver.includes("slotId === 'cart0'") && libretroDriver.includes('await bootInstance(null)'),
        'libretro-driver ejectMedia must physically unload ejected cartridge/media via clean bootInstance(null)');

    // 6. Player UI clears stale mounted badges in other slots when launching a new autostart title
    assert.ok(playerJs.includes('for (const oldSlotId of [...mountedItemsBySlot.keys()])'),
        'launchLibraryItem must clear conflicting slot mount state when switching media formats');
});

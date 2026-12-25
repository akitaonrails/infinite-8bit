import assert from 'node:assert/strict';
import test from 'node:test';
import { JOY_DOWN, JOY_FIRE1, JOY_LEFT, JOY_RIGHT, JOY_UP, mapGamepadSnapshot } from '../src/input/gamepad.js';
import { createPasteInjector, normalizePasteText, translateCharacter } from '../src/input/keyboard.js';
import { detokenizeCommodoreBasic } from '../src/emulators/screen-copy.js';
import { KEYBOARD_LAYOUTS } from '../src/input/keymaps/index.js';
import { createDriveAudio } from '../src/drive-audio.js';
import catalog from '../src/catalog.json' with { type: 'json' };

test('Gamepad mapper translates D-pad, analog stick deadzone, fire, and autofire accurately', () => {
    const makePad = (axes = [0, 0], activeButtons = []) => ({
        axes,
        buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: activeButtons.includes(i), value: activeButtons.includes(i) ? 1 : 0 })),
    });

    // Analog stick inside deadzone stays centered
    const idle = mapGamepadSnapshot(makePad([0.1, -0.2], []), { deadzone: 0.3 });
    assert.equal(idle.mask, 0);

    // Stick up-right + button A
    const diag = mapGamepadSnapshot(makePad([0.85, -0.9], [0]), { deadzone: 0.3 });
    assert.ok(diag.mask & JOY_UP);
    assert.ok(diag.mask & JOY_RIGHT);
    assert.ok(diag.mask & JOY_FIRE1);
    assert.equal(diag.mask & JOY_LEFT, 0);
    assert.equal(diag.mask & JOY_DOWN, 0);

    // Autofire alternates fire bit over time
    const autoOn = mapGamepadSnapshot(makePad([0, 0], [0]), { autofire: true, autofireHz: 10 }, 0);
    const autoOff = mapGamepadSnapshot(makePad([0, 0], [0]), { autofire: true, autofireHz: 10 }, 60);
    assert.ok(autoOn.mask & JOY_FIRE1);
    assert.equal(autoOff.mask & JOY_FIRE1, 0);

    // ZX Spectrum QAOP keyboard-emulation preset
    const qaop = mapGamepadSnapshot(makePad([-1, 0], [0]), { mode: 'qaop' });
    assert.ok(qaop.keys.has('KeyO'));
    assert.ok(qaop.keys.has('Space'));
});

test('Symbolic keyboard translator maps exotic vintage punctuation correctly', () => {
    // Commodore: " is Shift+2, : is unshifted Semicolon
    assert.deepEqual(translateCharacter('c64', '"'), { code: 'Digit2', shift: true });
    assert.deepEqual(translateCharacter('c64', ':'), { code: 'Semicolon', shift: false });
    assert.deepEqual(translateCharacter('pet', '('), { code: 'Digit8', shift: true });

    // ZX Spectrum: " is Symbol Shift + P, = is Symbol Shift + L
    assert.deepEqual(translateCharacter('spectrum', '"'), { code: 'KeyP', sym: true });
    assert.deepEqual(translateCharacter('spectrum', '='), { code: 'KeyL', sym: true });

    // BBC Micro: = is Shift + Minus, * is Shift + Quote
    assert.deepEqual(translateCharacter('bbc', '='), { code: 'Minus', shift: true });
    assert.deepEqual(translateCharacter('bbc', '*'), { code: 'Quote', shift: true });
});

test('Clipboard paste normalizes UTF-8 smart quotes, diacritics, math symbols, and injects keystrokes', async () => {
    assert.equal(normalizePasteText('c64', '10 print “Olá, 世界!” — 2×3≠5\r\n20 run'), '10 PRINT "OLA, !" - 2*3<>5\n20 RUN');
    assert.equal(normalizePasteText('bbc', '10 PRINT “Café” — π\r\n'), '10 PRINT "Cafe" - PI\n');

    const events = [];
    const paster = createPasteInjector('c64', (code, down) => events.push([code, down]));
    const count = await paster.paste('10 "A"', { charDelayMs: 1, lineDelayMs: 1 });
    assert.equal(count, 6);
    // Ensure ShiftLeft was pressed around Digit2 for '"'
    assert.ok(events.some(([c, d]) => c === 'ShiftLeft' && d === true));
    assert.ok(events.some(([c, d]) => c === 'Digit2' && d === true));
    assert.ok(events.some(([c, d]) => c === 'KeyA' && d === true));
});

test('Commodore BASIC RAM detokenizer recovers typed BASIC lines for Copy to Host Clipboard', () => {
    const ram = new Uint8Array(4096);
    // Line 10: PRINT "HI" at $0801 (next=$080E, line=10, token 0x99 PRINT, space, "HI", 0x00, 0x00 0x00)
    const bytes = [0x0E, 0x08, 10, 0, 0x99, 0x20, 0x22, 0x48, 0x49, 0x22, 0x00, 0x00, 0x00];
    ram.set(bytes, 0x0801);
    assert.equal(detokenizeCommodoreBasic(ram, 0x0801), '10 PRINT "HI"');
});

test('Every exhibit in catalog references a defined visual keyboard layout', () => {
    for (const ex of catalog) {
        assert.ok(KEYBOARD_LAYOUTS[ex.keyboard], `Missing keyboard layout "${ex.keyboard}" for ${ex.id}`);
        assert.ok(KEYBOARD_LAYOUTS[ex.keyboard].rows.length >= 4);
    }
});

test('Drive audio Foley exposes insert, eject, and I/O sounds for floppy, cassette, and cartridge', () => {
    const foley = createDriveAudio();
    assert.deepEqual(foley.getEnabled(), { floppy: true, cassette: true, cartridge: true, power: true });
    // All methods safely no-op in headless Node without AudioContext
    foley.powerSwitch(true);
    foley.powerSwitch(false);
    foley.floppyInsert('525');
    foley.floppyInsert('35');
    foley.floppyEject('525');
    foley.floppyEject('35');
    foley.floppySeek(4);
    foley.floppyIO();
    foley.cassetteInsert();
    foley.cassetteEject();
    foley.cassetteIO();
    foley.cartridgeInsert();
    foley.cartridgeEject();
    foley.setEnabled({ floppy: false, cassette: false, cartridge: false });
    assert.deepEqual(foley.getEnabled(), { floppy: false, cassette: false, cartridge: false, power: true });
    foley.destroy();
});

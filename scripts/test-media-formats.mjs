import assert from 'node:assert/strict';
import test from 'node:test';
import {
    createApple2Dsk,
    createAtr,
    createC64Tap,
    createD64,
    createD71,
    createDsd,
    createExtendedDsk,
    createJv1,
    createMsxCas,
    createMsxDsk,
    createSsd,
    createTzx,
    createUef,
    createVdk,
    presetsForExhibit,
} from '../src/media-formats/index.js';
import catalog from '../src/catalog.json' with { type: 'json' };

test('Commodore .d64 image has exact 1541 geometry, valid BAM, and PRG injection', () => {
    const samplePrg = new Uint8Array([0x01, 0x08, 0x0b, 0x08, 0x0a, 0x00, 0x99, 0x22, 0x48, 0x49, 0x22, 0x00, 0x00, 0x00]);
    const img = createD64('MY DISK', [{ name: 'HELLO.PRG', data: samplePrg }]);
    assert.equal(img.byteLength, 174848);
    // Track 18 Sector 0 offset = 357 * 256 = 91392
    const bam = 357 * 256;
    assert.equal(img[bam], 18);
    assert.equal(img[bam + 1], 1);
    assert.equal(img[bam + 2], 0x41);
    // Directory entry 0 on Track 18 Sector 1 must be closed PRG (0x82) pointing to Track 1 Sector 0
    const dir = bam + 256;
    assert.equal(img[dir + 2], 0x82);
    assert.equal(img[dir + 3], 1);
    assert.equal(img[dir + 4], 0);
    // Track 1 free count decremented from 21 to 20
    assert.equal(img[bam + 4], 20);
});

test('Commodore .d71 double-sided 1571 image has exact 349,696 bytes', () => {
    const img = createD71('C128 DISK');
    assert.equal(img.byteLength, 349696);
    assert.equal(img[357 * 256 + 3], 0x80);
});

test('Acorn BBC DFS .ssd and .dsd images have valid catalogue headers', () => {
    const ssd = createSsd('ELITE SAVE');
    assert.equal(ssd.byteLength, 204800);
    assert.equal(ssd[256 + 6], 0x03); // 800 = 0x320
    assert.equal(ssd[256 + 7], 0x20);
    const dsd = createDsd('DOUBLE');
    assert.equal(dsd.byteLength, 409600);
});

test('Amstrad CPC & Spectrum +3 Extended DSK header is valid', () => {
    const dsk = createExtendedDsk();
    const header = new TextDecoder().decode(dsk.subarray(0, 21));
    assert.equal(header, 'EXTENDED CPC DSK File');
    assert.equal(dsk[0x30], 40);
    assert.equal(dsk[0x31], 1);
});

test('Atari .atr, Apple II .dsk, MSX FAT12 .dsk, Dragon .vdk, TRS-80 .jv1', () => {
    const atr = createAtr('sd');
    assert.equal(atr[0], 0x96);
    assert.equal(atr[1], 0x02);
    assert.equal(atr.byteLength, 16 + 720 * 128);

    const apple = createApple2Dsk();
    assert.equal(apple.byteLength, 143360);
    assert.equal(apple[17 * 16 * 256 + 3], 3);

    const msx = createMsxDsk('GRADIENTE');
    assert.equal(msx.byteLength, 737280);
    assert.equal(msx[510], 0x55);
    assert.equal(msx[511], 0xaa);
    assert.equal(msx[21], 0xf9);

    const vdk = createVdk();
    assert.equal(vdk[0], 0x64);
    assert.equal(vdk[1], 0x6b);

    const jv1 = createJv1();
    assert.equal(jv1.byteLength, 89600);
});

test('Cassette builders produce valid headers for C64, TZX/CDT, MSX CAS, and BBC UEF', () => {
    assert.equal(new TextDecoder().decode(createC64Tap().subarray(0, 12)), 'C64-TAPE-RAW');
    assert.equal(new TextDecoder().decode(createTzx('tzx').subarray(0, 7)), 'ZXTape!');
    assert.equal(createTzx('cdt')[9], 10);
    assert.equal(createMsxCas()[0], 0x1f);
    assert.equal(new TextDecoder().decode(createUef().subarray(0, 9)), 'UEF File!');
});

test('Every exhibit in catalog resolves at least one personal floppy or cassette preset', () => {
    for (const ex of catalog) {
        const floppies = presetsForExhibit(ex, 'floppy');
        const cassettes = presetsForExhibit(ex, 'cassette');
        assert.ok(floppies.length + cassettes.length > 0, `No personal media presets for ${ex.id}`);
    }
});

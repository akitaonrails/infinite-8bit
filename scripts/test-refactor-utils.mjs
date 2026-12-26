import test from 'node:test';
import assert from 'node:assert/strict';

import { escapeHtml } from '../src/utils/html.js';
import {
    floppyVariantForExhibit,
    mediaKindBadge,
    mediaKindPriority,
    resolveMediaKind,
    resolvePlaceholderArt,
    resolveSoftwareArtwork,
    shortDiskLabel,
} from '../src/utils/media-kind.js';
import { filterAndSortLibrary, renderBoxartCard } from '../src/player/software-shelf.js';
import { hardwareSummaryLabel, renderHardwareCardsMarkup } from '../src/player/hardware-drawer.js';
import { joystickControlsMarkup, machineDetailsMarkup } from '../src/player/machine-details.js';
import { formatKeycapRow } from '../src/player/controls-modal.js';
import { createDriveLedController } from '../src/player/drive-leds.js';

test('escapeHtml safely escapes all HTML special characters', () => {
    assert.equal(escapeHtml(`<script>"a" & 'b'</script>`), '&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;');
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(1983), '1983');
});

test('media-kind utilities classify formats, priority, badges, and placeholder art cleanly', () => {
    assert.equal(resolveMediaKind({ kind: 'Cartridge' }), 'Cartridge');
    assert.equal(resolveMediaKind({ kind: 'Cassette' }), 'Cassette');
    assert.equal(resolveMediaKind({}, [{ ext: 'pak' }]), 'Cartridge');
    assert.equal(resolveMediaKind({}, [{ ext: 't64' }]), 'Cassette');
    assert.equal(resolveMediaKind({}, [{ ext: 'd64' }]), 'Floppy');

    assert.ok(mediaKindPriority('Cartridge') < mediaKindPriority('Floppy'));
    assert.ok(mediaKindPriority('Floppy') < mediaKindPriority('Cassette'));
    assert.equal(mediaKindBadge('Cartridge'), 'CART');
    assert.equal(mediaKindBadge('Floppy'), 'DISK');
    assert.equal(mediaKindBadge('Cassette'), 'TAPE');

    assert.equal(resolvePlaceholderArt({ id: 'msx1', family: 'MSX' }, 'Cartridge'), '/assets/media/cartridge-msx.webp');
    assert.equal(resolvePlaceholderArt({ id: 'msx1', family: 'MSX' }, 'Floppy'), '/assets/media/floppy-35.webp');
    assert.equal(resolvePlaceholderArt({ id: 'cpc-6128', family: 'Amstrad' }, 'Floppy'), '/assets/media/floppy-30.webp');
    assert.equal(resolvePlaceholderArt({ id: 'c64', family: 'Commodore' }, 'Floppy'), '/assets/media/floppy-525.webp');
    assert.equal(resolvePlaceholderArt({ id: 'zx81', family: 'Sinclair' }, 'Cassette'), '/assets/media/cassette-data.webp');

    const cover = resolveSoftwareArtwork({ id: 'c64', family: 'Commodore' }, { id: 'c64-elite', kind: 'Floppy' }, [], new Set(['c64-elite']), '42');
    assert.deepEqual(cover, { src: '/runtime/boxart/c64-elite.webp?v=42', isCover: true });

    assert.equal(floppyVariantForExhibit({ id: 'cpc-6128' }), '35');
    assert.equal(floppyVariantForExhibit({ id: 'apple2e' }), '525');

    assert.equal(shortDiskLabel({ filename: 'Elite (Side B).d64' }, 1), 'Side B');
    assert.equal(shortDiskLabel({ filename: 'Ultima IV (Disk 2 of 4) (Towne).dsk' }, 1), 'Disk 2 · Towne');
    assert.equal(shortDiskLabel({ filename: 'game.d64' }, 0), 'Disk 1');
});

test('filterAndSortLibrary orders staged -> cart/floppy/cassette -> boxart and filters by query/media/category', () => {
    const titles = [
        { id: 'tape-a', name: 'Tape Alpha', category: 'Game', kind: 'Cassette', source: 's/tape', year: 1983, note: 'Space shooter' },
        { id: 'cart-b', name: 'Cart Beta', category: 'Game', kind: 'Cartridge', source: 's/cart', year: 1982, note: 'Maze game' },
        { id: 'disk-c', name: 'Disk Calc', category: 'Productivity', kind: 'Floppy', source: 's/disk', year: 1984, note: 'Spreadsheet' },
        { id: 'unready', name: 'Unready Cart', category: 'Game', kind: 'Cartridge', source: 's/missing', year: 1981, note: 'Archive' },
    ];
    const staged = new Map([
        ['s/tape', [{ ext: 'tap' }]],
        ['s/cart', [{ ext: 'crt' }]],
        ['s/disk', [{ ext: 'd64' }]],
    ]);
    const sorted = filterAndSortLibrary(titles, staged, new Set(['cart-b']));
    assert.deepEqual(sorted.map(t => t.id), ['cart-b', 'disk-c', 'tape-a', 'unready']);

    const onlyProd = filterAndSortLibrary(titles, staged, new Set(), { activeCat: 'Productivity' });
    assert.deepEqual(onlyProd.map(t => t.id), ['disk-c']);

    const onlyTape = filterAndSortLibrary(titles, staged, new Set(), { activeMedia: 'Cassette' });
    assert.deepEqual(onlyTape.map(t => t.id), ['tape-a']);

    const cardHtml = renderBoxartCard(
        { id: 'c64', family: 'Commodore' },
        titles[1],
        { stagedFiles: [{ ext: 'crt' }], boxartSet: new Set(['cart-b']), powered: true, mounted: { slotId: 'cart0', itemId: 'cart-b', fileIdx: 0 } },
    );
    assert.match(cardHtml, /is-mounted/);
    assert.match(cardHtml, /● MOUNTED/);
});

test('machineDetailsMarkup, hardware drawer, controls modal, and drive LEDs work cleanly', () => {
    const exhibit = {
        id: 'c64',
        name: 'Commodore 64',
        year: 1982,
        family: 'Commodore',
        region: 'Global',
        machine: '6510 · 64 KB',
        keyboard: 'c64',
        description: 'Classic breadbin.',
        joystick: { type: 'db9', ports: 2, defaultPort: 2, swappable: true },
        mediaSlots: [{ id: 'disk0', label: '1541 Drive 8', kind: 'floppy', formats: ['d64'] }],
        documentaries: [{ title: 'C64 Doc', url: 'https://example.com', kind: 'video' }],
    };
    const details = machineDetailsMarkup(exhibit, { cloneBannerHtml: '<div class="br-lineage">Clone note</div>' });
    assert.match(details, /Commodore 64/);
    assert.match(details, /br-lineage/);
    assert.match(details, /\/assets\/internals\/c64\.webp/);

    const joyHtml = joystickControlsMarkup(exhibit);
    assert.match(joyHtml, /Port 2/);
    assert.match(joyHtml, /Autofire/);

    assert.equal(formatKeycapRow(['Shift', '+', 'P']), '<kbd class="cs-kbd">Shift</kbd> <span class="cs-sep">+</span> <kbd class="cs-kbd">P</kbd>');

    const hwHtml = renderHardwareCardsMarkup([
        { id: 'reu', name: '1750 REU', slot: 'Expansion Port', kind: 'toggle', defaultValue: false, description: '512 KB' },
    ], { reu: true });
    assert.match(hwHtml, /is-mounted/);
    assert.match(hwHtml, /● INSTALLED/);
    assert.equal(hardwareSummaryLabel('c64', { reu: true }), 'Expansion Cards (1)');

    const classes = new Set();
    const fakeRoot = {
        querySelector: sel => (sel === '[data-drive-led="floppy"]'
            ? { classList: { toggle: (cls, on) => (on ? classes.add(cls) : classes.delete(cls)) } }
            : null),
    };
    const leds = createDriveLedController(fakeRoot);
    leds.setHeld('floppy', true);
    assert.equal(classes.has('is-active'), true);
    leds.clear();
    assert.equal(classes.has('is-active'), false);
});

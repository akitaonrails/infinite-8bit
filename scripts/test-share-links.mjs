#!/usr/bin/env node
// Unit tests for direct software share links (URL building, route resolution, and shelf share icon rendering).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { software } from '../src/software.js';
import { renderBoxartCard } from '../src/player/software-shelf.js';
import {
    buildSoftwareSharePath,
    buildSoftwareShareUrl,
    resolveSharedLaunch,
} from '../src/utils/share-link.js';

const catalog = JSON.parse(fs.readFileSync(new URL('../src/catalog.json', import.meta.url), 'utf8'));

test('buildSoftwareShareUrl creates clean canonical URLs with optional disk & lang', () => {
    const c64 = catalog.find(e => e.id === 'c64');
    const item = software.find(s => s.id === 'c64-turrican2');
    assert.equal(buildSoftwareSharePath(c64, item), '/1982/c64?run=c64-turrican2');
    assert.equal(
        buildSoftwareShareUrl(c64, item, { origin: 'https://infinite8bit.org' }),
        'https://infinite8bit.org/1982/c64?run=c64-turrican2',
    );
    assert.equal(
        buildSoftwareSharePath(c64, item, { fileIdx: 1 }),
        '/1982/c64?run=c64-turrican2&disk=2',
    );
    assert.equal(
        buildSoftwareSharePath(c64, item, { lang: 'pt-BR' }),
        '/1982/c64?run=c64-turrican2&lang=pt-BR',
    );
});

test('resolveSharedLaunch resolves /:year/:exhibit?run=:id and preserves exact machine for multi-machine titles', () => {
    const r1 = resolveSharedLaunch('/1983/msx1', '?run=msx-knightmare', catalog, software);
    assert.equal(r1?.exhibit?.id, 'msx1');
    assert.equal(r1?.softwareItem?.id, 'msx-knightmare');
    assert.equal(r1?.fileIdx, 0);
    assert.equal(r1?.needsRedirect, false);

    const r2 = resolveSharedLaunch('/1985/msx2', '?run=msx-knightmare&disk=2', catalog, software);
    assert.equal(r2?.exhibit?.id, 'msx2');
    assert.equal(r2?.softwareItem?.id, 'msx-knightmare');
    assert.equal(r2?.fileIdx, 1);

    // Mismatched software for another machine falls back cleanly to bare exhibit
    const mismatch = resolveSharedLaunch('/1982/c64', '?run=a2-prince-of-persia', catalog, software);
    assert.equal(mismatch?.exhibit?.id, 'c64');
    assert.equal(mismatch?.softwareItem, null);
    assert.equal(mismatch?.canonicalPath, '/1982/c64');
});

test('resolveSharedLaunch resolves short /run/:softwareId links to primary exhibit with redirect', () => {
    const res = resolveSharedLaunch('/run/a2-prince-of-persia', '', catalog, software);
    assert.equal(res?.exhibit?.id, 'apple2e');
    assert.equal(res?.softwareItem?.id, 'a2-prince-of-persia');
    assert.equal(res?.needsRedirect, true);
    assert.equal(res?.canonicalPath, '/1983/apple2e?run=a2-prince-of-persia');

    assert.equal(resolveSharedLaunch('/run/nonexistent-title', '', catalog, software), null);
});

test('renderBoxartCard renders subtle share icon button on ready cards (single & multi-disk) and omits on archive cards', () => {
    const c64 = catalog.find(e => e.id === 'c64');
    const item = software.find(s => s.id === 'c64-turrican2');
    const boxartSet = new Set([item.id]);

    const readyHtml = renderBoxartCard(c64, item, {
        stagedFiles: [{ filename: 'turrican2.d64', url: '/media/c64/turrican2.d64' }],
        boxartSet,
    });
    assert.match(readyHtml, /class="boxart-share-btn"/);
    assert.match(readyHtml, /data-share-sw="c64-turrican2"/);

    const multiDiskHtml = renderBoxartCard(c64, item, {
        stagedFiles: [
            { filename: 'disk1.d64', url: '/media/c64/d1.d64' },
            { filename: 'disk2.d64', url: '/media/c64/d2.d64' },
        ],
        boxartSet,
    });
    assert.match(multiDiskHtml, /class="boxart-disks"/);
    assert.match(multiDiskHtml, /class="boxart-share-btn"/);

    const archiveHtml = renderBoxartCard(c64, item, {
        stagedFiles: [],
        boxartSet,
    });
    assert.doesNotMatch(archiveHtml, /data-share-sw=/);
});

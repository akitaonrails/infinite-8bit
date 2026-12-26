import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import catalog from '../src/catalog.json' with { type: 'json' };
import { periods } from '../src/periods.js';
import { normalizeSoftwareCategory, software, softwareFor } from '../src/software.js';

test('Catalog has 20 unique exhibits spanning all 4 chronological eras', () => {
    assert.equal(catalog.length, 20);
    const ids = new Set(catalog.map(e => e.id));
    assert.equal(ids.size, catalog.length);
    for (const era of periods) {
        const count = catalog.filter(e => e.year >= era.start && e.year <= era.end).length;
        assert.ok(count >= 2, `Era ${era.id} should have at least 2 exhibits`);
    }
});

test('Every exhibit has curated software titles and valid software exhibit references', () => {
    const validIds = new Set(catalog.map(e => e.id));
    for (const item of software) {
        assert.ok(item.exhibits.length > 0, `Software ${item.id} has no exhibits`);
        for (const id of item.exhibits) {
            assert.ok(validIds.has(id), `Software ${item.id} references unknown exhibit ${id}`);
        }
        assert.ok(normalizeSoftwareCategory(item).length > 0);
    }
    for (const ex of catalog) {
        const list = softwareFor(ex);
        assert.ok(list.length >= 3, `Exhibit ${ex.id} has fewer than 3 curated software titles`);
        assert.ok(Array.isArray(ex.documentaries) && ex.documentaries.length >= 2, `Exhibit ${ex.id} missing documentary links`);
        for (const doc of ex.documentaries) {
            assert.match(doc.url, /^https:\/\/www\.youtube\.com\/(watch\?v=|playlist\?list=)/, `Invalid YouTube URL on ${ex.id}: ${doc.url}`);
            assert.ok(doc.title && doc.title.length > 3, `Empty documentary title on ${ex.id}`);
        }
        const internalsImg = path.resolve(`public/assets/internals/${ex.id}.webp`);
        assert.ok(fs.existsSync(internalsImg), `Missing exploded hardware diagram: ${internalsImg}`);
    }
});

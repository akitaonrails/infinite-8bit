import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import catalog from '../src/catalog.json' with { type: 'json' };
import {
    BR_MACHINE_OVERRIDES,
    cloneBannerMarkup,
    localizeExhibit,
    normalizeLang,
    t,
} from '../src/i18n.js';
import { furnish } from '../src/timeline/looks.js';

test('i18n covers every one of the 20 exhibits in PT-BR with accurate Brazilian clone or unavailability metadata', () => {
    assert.equal(normalizeLang('pt-BR'), 'pt-BR');
    assert.equal(normalizeLang('pt'), 'pt-BR');
    assert.equal(normalizeLang('en-US'), 'en');
    assert.equal(t('navCatalog', {}, 'pt-BR'), 'Catálogo');
    assert.equal(t('navCatalog', {}, 'en'), 'Catalog');

    const expectedClones = [
        ['trs80-m3', 'Prológica CP-500', 'cp500'],
        ['zx81', 'Microdigital TK82-C / TK85', 'tk85'],
        ['zx-spectrum-48', 'Microdigital TK90X', 'tk90x'],
        ['apple2e', 'Unitron AP II / Microdigital TK2000 II', 'unitronAp2'],
        ['coco2', 'Prológica CP-400 Color', 'cp400'],
        ['msx1', 'Gradiente Expert XP-800', 'expert'],
        ['msx2', 'Gradiente Expert DD Plus / MSX2', 'expert'],
        ['zx-spectrum-128', 'Microdigital TK95', 'tk95'],
    ];

    for (const ex of catalog) {
        const ov = BR_MACHINE_OVERRIDES[ex.id];
        assert.ok(ov, `Missing PT-BR historical entry for ${ex.id}`);
        const enLoc = localizeExhibit(ex, 'en');
        const brLoc = localizeExhibit(ex, 'pt-BR');
        assert.equal(enLoc.id, brLoc.id, 'URL slug id must stay identical across EN and PT-BR');
        assert.equal(enLoc.year, brLoc.year, 'URL year must stay identical across EN and PT-BR');

        const enBanner = cloneBannerMarkup(enLoc, 'en');
        assert.equal(enBanner, '', 'English view must not render PT-BR-only Brazilian market note');

        const brBanner = cloneBannerMarkup(brLoc, 'pt-BR');
        assert.ok(brBanner.length > 40, `PT-BR banner missing for ${ex.id}`);
        if (ov.isClone) {
            assert.match(brBanner, /Clonado de:/, `Clone banner for ${ex.id} must explain original machine`);
            assert.ok(fs.existsSync(path.resolve(`public${brLoc.internalsSrc}`)), `Missing Brazilian exploded studio art: public${brLoc.internalsSrc}`);
        } else {
            assert.match(brBanner, /Nunca disponível oficialmente no Brasil/, `Non-clone ${ex.id} must state unavailability in Brazil`);
        }
    }

    for (const [id, brTitle, brBuild] of expectedClones) {
        const ex = catalog.find(e => e.id === id);
        assert.ok(ex, `Missing exhibit ${id}`);
        const brLoc = localizeExhibit(ex, 'pt-BR');
        assert.equal(brLoc.name, brTitle);
        assert.equal(furnish(ex, 'pt-BR').look.build, brBuild);
    }
});

test('SEO assets (robots.txt, sitemap.xml, index.html meta tags, nginx bot guard) are properly configured', () => {
    const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf8');
    assert.match(robots, /Disallow:\s*\/media\//);
    assert.match(robots, /Disallow:\s*\/runtime\//);
    assert.match(robots, /User-agent:\s*GPTBot/);
    assert.match(robots, /Sitemap:\s*https:\/\/infinite8bit\.org\/sitemap\.xml/);

    const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
    assert.match(html, /meta name="description"/);
    assert.match(html, /property="og:title"/);
    assert.match(html, /rel="canonical"/);
    assert.match(html, /application\/ld\+json/);
    assert.match(html, /hreflang="pt-BR"/);

    const nginx = fs.readFileSync(path.resolve('deploy/nginx.conf'), 'utf8');
    assert.match(nginx, /X-Robots-Tag/);
    assert.match(nginx, /GPTBot/);
});

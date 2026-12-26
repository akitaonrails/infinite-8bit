import catalog from './catalog.json';
import { mediaUrl } from './media-url.js';
import { periods } from './periods.js';
import { mountPlayer } from './player.js';
import { normalizeSoftwareCategory, software } from './software.js';
import './style.css';

const app = document.querySelector('#app');

const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);

const exhibitPath = exhibit => `/${exhibit.year}/${exhibit.id}`;
const mark = '<span class="mark" aria-hidden="true"><b></b><b></b><b></b><b></b></span>';
const navigation = [
    ['/catalog', 'Catalog'],
    ['/library', 'Software'],
    ['/about', 'About'],
];

async function loadMediaIndex() {
    const url = mediaUrl('/media/index.json');
    if (!url) return {};
    return fetch(url).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
}

async function loadPreviewManifest() {
    return fetch('/runtime/previews/index.json', { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : []))
        .then(data => {
            if (Array.isArray(data)) return { version: '', ids: data };
            return { version: String(data?.version || ''), ids: Array.isArray(data?.ids) ? data.ids : [] };
        })
        .catch(() => ({ version: '', ids: [] }));
}

const mediaIndex = await loadMediaIndex();
const previewManifest = await loadPreviewManifest();
const previewSet = new Set(previewManifest.ids);
const previewUrl = id => (previewSet.has(id)
    ? `/runtime/previews/${id}.webp${previewManifest.version ? `?v=${encodeURIComponent(previewManifest.version)}` : ''}`
    : '');

function layout(content, current = '') {
    const nav = ([href, name]) => `<a href="${href}" ${current === name ? 'aria-current="page"' : ''}>${name}</a>`;
    app.innerHTML = `<a class="skip" href="#main">Skip to content</a>
        <header class="site-header"><div class="shell topbar">
            <a class="brand" href="/">${mark}<span>Infinite 8-Bit</span></a>
            <nav aria-label="Main navigation">${navigation.map(nav).join('')}</nav>
        </div>
        <div class="site-notice"><p class="shell">Work in progress.
            <a href="https://github.com/akitaonrails/infinite-8bit/issues" target="_blank" rel="noopener noreferrer">Share feedback or report a bug on GitHub</a>
            <span><a href="https://github.com/akitaonrails/infinite-8bit" target="_blank" rel="noopener noreferrer">View the source</a> or <a href="https://github.com/akitaonrails/infinite-8bit/blob/main/docs/self-hosting.md" target="_blank" rel="noopener noreferrer">self-host with Docker</a>.</span>
        </p></div></header>
        <main id="main" class="shell">${content}</main>
        <footer class="site-footer"><div class="shell"><a href="/">Infinite 8-Bit</a><span>A browser museum of the 8-bit microcomputer era.</span><a href="/about">About &amp; Self-Hosting</a></div></footer>`;
}

let activeCleanup = null;

function clearActiveView({ keepCurtains = false } = {}) {
    if (!keepCurtains) {
        for (const curtain of document.querySelectorAll('.timeline-transition-curtain, .exhibit-exit-curtain')) {
            curtain.remove();
        }
    }
    if (activeCleanup) {
        try { activeCleanup(); } catch { /* ignore */ }
        activeCleanup = null;
    }
}

function renderTimelinePage({ startId = null, returning = false, keepCurtains = false, onReady = null } = {}) {
    clearActiveView({ keepCurtains });
    document.title = 'Infinite 8-Bit — The classic 8-bit microcomputer archive';
    app.innerHTML = `<main id="main" class="timeline timeline-page${returning ? ' is-returning' : ''}">
        <div class="timeline-stage">
            <p class="timeline-message" role="status">Setting up the desk…</p>
            <button type="button" class="timeline-arrow prev" data-nav-prev aria-label="Previous microcomputer" title="Previous machine (←)">‹</button>
            <button type="button" class="timeline-arrow next" data-nav-next aria-label="Next microcomputer" title="Next machine (→)">›</button>
        </div>
        <header class="timeline-top">
            <a class="timeline-brand" href="/">${mark}<span>Infinite 8-Bit</span></a>
            <nav aria-label="Main navigation">${navigation.map(([href, name]) => `<a href="${href}">${name}</a>`).join('')}</nav>
            <div class="timeline-views" role="group" aria-label="View">
                <button type="button" data-view="desk" aria-pressed="true">Desk</button>
                <button type="button" data-view="shelf" aria-pressed="false">Shelf</button>
            </div>
            <p class="timeline-notice">Work in progress. <a href="https://github.com/akitaonrails/infinite-8bit/issues" target="_blank" rel="noopener noreferrer">Share feedback or report a bug</a></p>
        </header>
        <section class="timeline-dock" aria-label="Timeline">
            <div class="timeline-caption">
                <div>
                    <h1 class="timeline-name" aria-live="polite"></h1>
                    <p class="timeline-hint"></p>
                </div>
            </div>
            <div class="timeline-rail">
                <div class="timeline-track"></div>
                <div class="timeline-fill"></div>
                <div class="timeline-ticks" aria-hidden="true"></div>
                <span class="timeline-year" aria-hidden="true">1982</span>
                <span class="timeline-tooltip" aria-hidden="true" hidden></span>
                <input class="timeline-range" type="range" min="0" max="${catalog.length - 1}" step="0.01" value="5" aria-label="Travel through 8-bit history">
            </div>
        </section>
    </main>`;

    const enriched = catalog.map(ex => ({
        ...ex,
        href: exhibitPath(ex),
        available: true,
        preview: previewUrl(ex.id),
    }));

    import('./timeline/timeline.js').then(({ attachTimeline }) => {
        const timelineEl = app.querySelector('.timeline-page');
        if (!timelineEl) return;
        attachTimeline(timelineEl, enriched, {
            start: startId || 'c64',
            fromExhibit: returning,
            details(exhibit) {
                const docs = (exhibit.documentaries || []).slice(0, 3);
                return `<p>${escape(exhibit.description)}</p>
                    <dl class="detail-meta">
                        <div><dt>Region</dt><dd>${escape(exhibit.region)}</dd></div>
                        <div><dt>Core</dt><dd>${escape(exhibit.core)}</dd></div>
                        <div><dt>Media</dt><dd>${exhibit.mediaSlots.map(s => s.kind).join(' · ')}</dd></div>
                    </dl>
                    ${docs.length ? `<div class="timeline-docs"><strong>Documentaries — The 8-Bit Guy</strong>${docs.map(d => `<a href="${escape(d.url)}" target="_blank" rel="noopener noreferrer">${d.kind === 'playlist' ? '☰' : '▶'} ${escape(d.title)} ↗</a>`).join('')}</div>` : ''}`;
            },
            onOpen(selected, destroyTimeline) {
                const exhibit = catalog.find(ex => ex.id === selected.id) || selected;
                transitionTimelineToExhibit(exhibit, timelineEl, destroyTimeline);
            },
        }).then(handle => {
            if (handle?.destroy && app.contains(timelineEl)) {
                activeCleanup = handle.destroy;
            }
            onReady?.();
        });
    });
}

function transitionExhibitToTimeline(exhibitId, { pushUrl = true } = {}) {
    const exhibitEl = app.querySelector('.exhibit-page');
    const prevCleanup = activeCleanup;
    activeCleanup = null;
    if (pushUrl) {
        history.pushState({ view: 'timeline', id: exhibitId }, '', `/#${exhibitId}`);
    }
    if (!exhibitEl) {
        try { prevCleanup?.(); } catch { /* ignore */ }
        renderTimelinePage({ startId: exhibitId, returning: true });
        return;
    }
    // Keep the exhibit visually frozen as a fade-out curtain while the 3D timeline mounts
    // at the close-up monitor camera and smoothly zooms BACK OUT to the desk!
    exhibitEl.classList.add('exhibit-exit-curtain');
    document.body.appendChild(exhibitEl);
    renderTimelinePage({
        startId: exhibitId,
        returning: true,
        keepCurtains: true,
        onReady() {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    exhibitEl.classList.add('is-fading');
                    setTimeout(() => {
                        try { prevCleanup?.(); } catch { /* ignore */ }
                        exhibitEl.remove();
                    }, 360);
                });
            });
        },
    });
}

async function openExhibitView(exhibit, { fromTransition = false, pushUrl = false } = {}) {
    if (pushUrl) {
        history.pushState({ view: 'exhibit', id: exhibit.id }, '', exhibitPath(exhibit));
    }
    document.title = `${exhibit.name} (${exhibit.year}) — Infinite 8-Bit`;
    const handle = await mountPlayer(app, exhibit, mediaIndex, {
        fromTransition,
        onLeave(exhibitId) {
            transitionExhibitToTimeline(exhibitId, { pushUrl: true });
        },
    });
    activeCleanup = handle?.unmount || null;
}

async function transitionTimelineToExhibit(exhibit, timelineEl, destroyTimeline) {
    // Keep the zoomed-in 3D timeline canvas frozen as a crossfade curtain while mounting the exhibit underneath
    activeCleanup = null;
    timelineEl.classList.add('timeline-transition-curtain');
    document.body.appendChild(timelineEl);
    await openExhibitView(exhibit, { fromTransition: true, pushUrl: true });
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            timelineEl.classList.add('is-fading');
            setTimeout(() => {
                try { destroyTimeline?.(); } catch { /* ignore */ }
                timelineEl.remove();
            }, 400);
        });
    });
}

function renderCatalogPage() {
    document.title = 'Catalog — Infinite 8-Bit';
    layout(`<section id="catalog" class="catalog">
        <div class="page-top">
            <h1>8-Bit Microcomputer Catalog</h1>
            <p>Explore 19 iconic microcomputers from the 1977 Trinity through late-80s European and global classics. Every machine includes CRT WebGL shaders, gamepad joystick mapping, clipboard BASIC paste, graphical keyboard maps, and personal floppies/cassettes.</p>
        </div>
        <div class="toolbar">
            <div class="tabs" aria-label="Filter by era">
                <button type="button" class="button" aria-pressed="true" data-era="all">All eras</button>
                ${periods.map(p => `<button type="button" class="button" aria-pressed="false" data-era="${p.id}">${p.label}</button>`).join('')}
            </div>
            <label class="search"><span class="sr-only">Search systems</span><input type="search" placeholder="Search systems, CPUs, regions…"></label>
        </div>
        <div id="exhibits"></div>
    </section>`, 'Catalog');

    let activeEra = 'all';
    const search = document.querySelector('input[type=search]');
    const container = document.querySelector('#exhibits');

    function render() {
        const q = search.value.trim().toLowerCase();
        const groups = periods.filter(p => activeEra === 'all' || p.id === activeEra);
        container.innerHTML = groups.map(era => {
            const items = catalog.filter(ex =>
                ex.year >= era.start && ex.year <= era.end &&
                (!q || `${ex.name} ${ex.family} ${ex.machine} ${ex.region} ${ex.description}`.toLowerCase().includes(q)),
            );
            if (!items.length) return '';
            return `<section class="era era-${era.id}">
                <div class="era-heading"><span>${era.label}</span><h2>${era.title}</h2></div>
                <div class="grid">
                    ${items.map(ex => `<article class="card">
                        <a href="${exhibitPath(ex)}" class="crt catalog-crt" aria-label="Open ${escape(ex.name)}">
                            <div class="bezel"><div class="catalog-screen">
                                ${previewSet.has(ex.id)
                                    ? `<img src="${escape(previewUrl(ex.id))}" alt="" width="480" height="360" loading="lazy">`
                                    : `<span>${escape(ex.family)}<br><small>${ex.year}</small></span>`}
                            </div></div>
                            <div class="catalog-bezel"><span>${escape(ex.family)} · ${escape(ex.region)}</span><i class="power lit"></i></div>
                        </a>
                        <div><span class="card-year">${ex.year}</span><h3>${escape(ex.name)}</h3></div>
                        <p>${escape(ex.description)}</p>
                    </article>`).join('')}
                </div>
            </section>`;
        }).join('') || '<p>No matching 8-bit microcomputers.</p>';
    }

    for (const btn of document.querySelectorAll('[data-era]')) {
        btn.addEventListener('click', () => {
            activeEra = btn.dataset.era;
            for (const b of document.querySelectorAll('[data-era]')) b.setAttribute('aria-pressed', String(b === btn));
            render();
        });
    }
    search.addEventListener('input', render);
    render();
}

function renderLibraryPage() {
    document.title = 'Software & Games Library — Infinite 8-Bit';
    const families = [...new Set(catalog.map(c => c.family))];
    layout(`<section class="catalog">
        <div class="page-top">
            <h1>Era Software &amp; Games Library</h1>
            <p>${software.length} historically significant productivity tools, assemblers, operating systems, demoscene showcases, and games curated across all 19 microcomputers.</p>
        </div>
        <div class="toolbar">
            <div class="tabs" data-fam-tabs>
                <button type="button" class="button small" aria-pressed="true" data-fam="all">All Systems</button>
                ${families.map(f => `<button type="button" class="button small" aria-pressed="false" data-fam="${escape(f)}">${escape(f)}</button>`).join('')}
            </div>
            <label class="search"><span class="sr-only">Search software</span><input type="search" data-sw-search placeholder="Search software &amp; games…"></label>
        </div>
        <div class="software-grid" data-sw-grid style="margin-top:20px"></div>
    </section>`, 'Software');

    let fam = 'all';
    const byId = new Map(catalog.map(c => [c.id, c]));
    const grid = document.querySelector('[data-sw-grid]');
    const input = document.querySelector('[data-sw-search]');

    function render() {
        const q = input.value.trim().toLowerCase();
        const rows = software.filter(item => {
            const exs = item.exhibits.map(id => byId.get(id)).filter(Boolean);
            if (fam !== 'all' && !exs.some(e => e.family === fam)) return false;
            if (q && !`${item.name} ${item.note} ${exs.map(e => e.name).join(' ')}`.toLowerCase().includes(q)) return false;
            return true;
        });
        grid.innerHTML = rows.map(item => {
            const exs = item.exhibits.map(id => byId.get(id)).filter(Boolean);
            const cat = normalizeSoftwareCategory(item);
            return `<article class="software-card ${cat === 'Game' ? 'is-game' : item.kind === 'Cassette' ? 'on-cd' : ''}">
                <div>
                    <div class="media-card-head"><h3>${escape(item.name)}</h3><span class="badge">${item.year} · ${escape(cat)}</span></div>
                    <p>${escape(item.note)}</p>
                </div>
                <div class="media-buttons">
                    ${exs.map(ex => `<a class="button small" href="${exhibitPath(ex)}">Open on ${escape(ex.name)}</a>`).join('')}
                </div>
            </article>`;
        }).join('') || '<p>No matching software found.</p>';
    }

    document.querySelector('[data-fam-tabs]').addEventListener('click', ev => {
        const btn = ev.target.closest('[data-fam]');
        if (!btn) return;
        fam = btn.dataset.fam;
        for (const b of document.querySelectorAll('[data-fam]')) b.setAttribute('aria-pressed', String(b === btn));
        render();
    });
    input.addEventListener('input', render);
    render();
}

function renderAboutPage() {
    document.title = 'About — Infinite 8-Bit';
    layout(`<section class="page-top">
        <h1>About Infinite 8-Bit</h1>
        <p>Infinite 8-Bit preserves the golden age of 8-bit microcomputers (1977–1992) in an interactive WebGL &amp; WebAssembly museum inspired by Infinite Mac and Infinite PC.</p>
    </section>
    <div class="panel">
        <h2>Architecture &amp; Emulators</h2>
        <p>Commodore (PET, VIC-20, C64, Plus/4, C128), Sinclair (ZX81, ZX Spectrum 48K/128K/+3), Amstrad CPC (464/6128), and Atari 800XL run on our standalone minimal Libretro-WASM host (zero RetroArch overhead). BBC Micro Model B &amp; Master 128 use <strong>jsbeeb</strong>, MSX1 &amp; MSX2 use <strong>WebMSX</strong>, Apple IIe uses <strong>Apple2TS</strong>, Dragon 32 uses <strong>XRoar WASM</strong>, Oric Atmos uses <strong>Oricutron WASM</strong>, and TRS-80 Model III uses <strong>trs-80-emulator</strong>.</p>
        <h3>Linux XDG Storage &amp; Self-Hosting</h3>
        <p>The Git repository contains no copyrighted ROMs or commercial software. Provision local data into <code>~/.local/share/infinite-8bit/</code> (symlinkable to a local NAS) using <code>scripts/init-local.sh</code>, <code>emulators/build-cores.sh</code>, and <code>scripts/media.py</code>, then run via <code>docker compose up -d --build</code> or publish a reviewed release to S3 + Netlify.</p>
    </div>`, 'About');
}

// Route resolution (supports both direct loads and seamless SPA transitions)
function renderCurrentRoute({ returning = false } = {}) {
    clearActiveView();
    const path = location.pathname.replace(/\/$/, '') || '/';
    const exhibitMatch = /^\/(\d{4})\/([a-z0-9-]+)$/.exec(path);
    if (path === '/') {
        renderTimelinePage({ startId: location.hash.slice(1) || null, returning });
    } else if (path === '/catalog') {
        renderCatalogPage();
    } else if (path === '/library') {
        renderLibraryPage();
    } else if (path === '/about') {
        renderAboutPage();
    } else if (exhibitMatch) {
        const exhibit = catalog.find(ex => ex.id === exhibitMatch[2]);
        if (exhibit) {
            openExhibitView(exhibit, { fromTransition: false, pushUrl: false });
        } else {
            renderCatalogPage();
        }
    } else {
        renderCatalogPage();
    }
}

window.addEventListener('popstate', () => {
    const path = location.pathname.replace(/\/$/, '') || '/';
    if (path === '/' && app.querySelector('.exhibit-page')) {
        transitionExhibitToTimeline(location.hash.slice(1) || 'c64', { pushUrl: false });
        return;
    }
    renderCurrentRoute({ returning: true });
});
renderCurrentRoute();

import catalog from './catalog.json';
import {
    PERIODS_I18N,
    getLang,
    langSwitcherMarkup,
    localizeExhibit,
    setLang,
    t,
} from './i18n.js';
import { mediaUrl } from './media-url.js';
import { periods } from './periods.js';
import { mountPlayer } from './player.js';
import { normalizeSoftwareCategory, software } from './software.js';
import { escapeHtml as escape } from './utils/html.js';
import {
    SHARE_ICON_SVG,
    buildSoftwareSharePath,
    buildSoftwareShareUrl,
    copyShareUrl,
    flashShareButton,
    resolveSharedLaunch,
} from './utils/share-link.js';
import './style.css';

const app = document.querySelector('#app');

const exhibitPath = exhibit => `/${exhibit.year}/${exhibit.id}`;
const mark = '<span class="mark" aria-hidden="true"><b></b><b></b><b></b><b></b></span>';

function getNavigation(lang) {
    return [
        ['/catalog', t('navCatalog', {}, lang), 'Catalog'],
        ['/library', t('navSoftware', {}, lang), 'Software'],
        ['/about', t('navAbout', {}, lang), 'About'],
    ];
}

function updateSeoMeta({ title, description, path = location.pathname }) {
    document.title = title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && description) descEl.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && description) ogDesc.setAttribute('content', description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', `${location.origin}${path}`);
}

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

function bindLangSwitcher(container) {
    for (const btn of container.querySelectorAll('[data-set-lang]')) {
        btn.addEventListener('click', () => {
            const next = btn.dataset.setLang;
            if (!next || next === getLang()) return;
            setLang(next);
            renderCurrentRoute({ returning: false });
        });
    }
}

function layout(content, current = '', lang = getLang()) {
    const navItems = getNavigation(lang);
    const nav = ([href, label, id]) => `<a href="${href}" ${current === id ? 'aria-current="page"' : ''}>${escape(label)}</a>`;
    app.innerHTML = `<a class="skip" href="#main">${escape(t('skipToContent', {}, lang))}</a>
        <header class="site-header"><div class="shell topbar">
            <a class="brand" href="/">${mark}<span>Infinite 8-Bit</span></a>
            <nav aria-label="Main navigation">${navItems.map(nav).join('')}${langSwitcherMarkup(lang)}</nav>
        </div>
        <div class="site-notice"><p class="shell">${escape(t('wipNotice', {}, lang))}
            <a href="https://github.com/akitaonrails/infinite-8bit/issues" target="_blank" rel="noopener noreferrer">${escape(t('shareFeedbackGh', {}, lang))}</a>
            <span><a href="https://github.com/akitaonrails/infinite-8bit" target="_blank" rel="noopener noreferrer">${escape(t('viewSource', {}, lang))}</a> ${escape(t('orText', {}, lang))} <a href="https://github.com/akitaonrails/infinite-8bit/blob/main/docs/self-hosting.md" target="_blank" rel="noopener noreferrer">${escape(t('selfHostDocker', {}, lang))}</a>.</span>
        </p></div></header>
        <main id="main" class="shell">${content}</main>
        <footer class="site-footer"><div class="shell"><a href="/">Infinite 8-Bit</a><span>${escape(t('siteTagline', {}, lang))}</span><a href="/about">${escape(t('aboutFooter', {}, lang))}</a></div></footer>`;
    bindLangSwitcher(app);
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
    const lang = getLang();
    document.documentElement.lang = lang;
    updateSeoMeta({
        title: t('siteTitle', {}, lang),
        description: t('siteTagline', {}, lang),
        path: '/',
    });
    const navItems = getNavigation(lang);
    app.innerHTML = `<main id="main" class="timeline timeline-page${returning ? ' is-returning' : ''}">
        <div class="timeline-stage">
            <p class="timeline-message" role="status">${escape(t('settingUpDesk', {}, lang))}</p>
            <button type="button" class="timeline-arrow prev" data-nav-prev aria-label="${escape(t('prevMachine', {}, lang))}" title="${escape(t('prevMachine', {}, lang))} (←)">‹</button>
            <button type="button" class="timeline-arrow next" data-nav-next aria-label="${escape(t('nextMachine', {}, lang))}" title="${escape(t('nextMachine', {}, lang))} (→)">›</button>
        </div>
        <header class="timeline-top">
            <a class="timeline-brand" href="/">${mark}<span>Infinite 8-Bit</span></a>
            <nav aria-label="Main navigation">${navItems.map(([href, label]) => `<a href="${href}">${escape(label)}</a>`).join('')}</nav>
            <div class="timeline-top-right">
                ${langSwitcherMarkup(lang)}
                <div class="timeline-views" role="group" aria-label="View">
                    <button type="button" data-view="desk" aria-pressed="true">${escape(t('viewDesk', {}, lang))}</button>
                    <button type="button" data-view="shelf" aria-pressed="false">${escape(t('viewShelf', {}, lang))}</button>
                </div>
            </div>
            <p class="timeline-notice">${escape(t('wipNotice', {}, lang))} <a href="https://github.com/akitaonrails/infinite-8bit/issues" target="_blank" rel="noopener noreferrer">${escape(t('shareFeedback', {}, lang))}</a></p>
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
                <input class="timeline-range" type="range" min="0" max="${catalog.length - 1}" step="0.01" value="5" aria-label="${escape(t('travelAria', {}, lang))}">
            </div>
        </section>
    </main>`;
    bindLangSwitcher(app);

    const enriched = catalog.map(ex => {
        const loc = localizeExhibit(ex, lang);
        return {
            ...loc,
            href: exhibitPath(ex),
            available: true,
            preview: previewUrl(ex.id),
        };
    });

    import('./timeline/timeline.js').then(({ attachTimeline }) => {
        const timelineEl = app.querySelector('.timeline-page');
        if (!timelineEl) return;
        attachTimeline(timelineEl, enriched, {
            start: startId || (lang === 'pt-BR' ? 'zx-spectrum-48' : 'c64'),
            fromExhibit: returning,
            lang,
            details(exhibit) {
                const docs = (exhibit.documentaries || []).slice(0, 3);
                const dl = t('detailsLabels', {}, lang);
                return `<p>${escape(exhibit.description)}</p>
                    <dl class="detail-meta">
                        <div><dt>${escape(dl.region)}</dt><dd>${escape(exhibit.region)}</dd></div>
                        <div><dt>Core</dt><dd>${escape(exhibit.core)}</dd></div>
                        <div><dt>${escape(dl.storage)}</dt><dd>${exhibit.mediaSlots.map(s => s.kind).join(' · ')}</dd></div>
                    </dl>
                    ${docs.length ? `<div class="timeline-docs"><strong>${escape(dl.documentaries)}</strong>${docs.map(d => `<a href="${escape(d.url)}" target="_blank" rel="noopener noreferrer">${d.kind === 'playlist' ? '☰' : '▶'} ${escape(d.title)} ↗</a>`).join('')}</div>` : ''}`;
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

async function openExhibitView(exhibit, { fromTransition = false, pushUrl = false, initialSoftware = null, initialFileIdx = 0 } = {}) {
    const lang = getLang();
    document.documentElement.lang = lang;
    const loc = localizeExhibit(exhibit, lang);
    const targetPath = initialSoftware
        ? buildSoftwareSharePath(exhibit, initialSoftware, { fileIdx: initialFileIdx })
        : exhibitPath(exhibit);
    if (pushUrl) {
        history.pushState({ view: 'exhibit', id: exhibit.id, run: initialSoftware?.id || null }, '', targetPath);
    }
    updateSeoMeta({
        title: initialSoftware
            ? `${initialSoftware.name} — ${loc.name} (${loc.year}) — Infinite 8-Bit`
            : `${loc.name} (${loc.year}) — Infinite 8-Bit`,
        description: initialSoftware ? `${initialSoftware.name}: ${initialSoftware.note}` : loc.description,
        path: exhibitPath(exhibit),
    });
    const handle = await mountPlayer(app, loc, mediaIndex, {
        lang,
        fromTransition,
        initialSoftware,
        initialFileIdx,
        onLeave(exhibitId) {
            transitionExhibitToTimeline(exhibitId, { pushUrl: true });
        },
        onLangChange(nextLang) {
            setLang(nextLang);
            const launch = resolveSharedLaunch(location.pathname, location.search, catalog, software);
            openExhibitView(exhibit, {
                fromTransition: false,
                pushUrl: false,
                initialSoftware: launch?.softwareItem || null,
                initialFileIdx: launch?.fileIdx || 0,
            });
        },
    });
    activeCleanup = handle?.unmount || null;
}

async function transitionTimelineToExhibit(exhibit, timelineEl, destroyTimeline) {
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
    const lang = getLang();
    document.documentElement.lang = lang;
    const eraLabels = PERIODS_I18N[lang] || PERIODS_I18N.en;
    updateSeoMeta({
        title: `${t('navCatalog', {}, lang)} — Infinite 8-Bit`,
        description: t('catalogIntro', { n: catalog.length }, lang),
        path: '/catalog',
    });
    layout(`<section id="catalog" class="catalog">
        <div class="page-top">
            <h1>${escape(t('catalogTitle', {}, lang))}</h1>
            <p>${escape(t('catalogIntro', { n: catalog.length }, lang))}</p>
        </div>
        <div class="toolbar">
            <div class="tabs" aria-label="Filter by era">
                <button type="button" class="button" aria-pressed="true" data-era="all">${escape(t('allEras', {}, lang))}</button>
                ${periods.map(p => `<button type="button" class="button" aria-pressed="false" data-era="${p.id}">${escape(eraLabels[p.id]?.label || p.label)}</button>`).join('')}
            </div>
            <label class="search"><span class="sr-only">${escape(t('searchSystems', {}, lang))}</span><input type="search" placeholder="${escape(t('searchSystems', {}, lang))}"></label>
        </div>
        <div id="exhibits"></div>
    </section>`, 'Catalog', lang);

    let activeEra = 'all';
    const search = document.querySelector('input[type=search]');
    const container = document.querySelector('#exhibits');
    const localizedCatalog = catalog.map(ex => localizeExhibit(ex, lang));

    function render() {
        const q = search.value.trim().toLowerCase();
        const groups = periods.filter(p => activeEra === 'all' || p.id === activeEra);
        container.innerHTML = groups.map(era => {
            const items = localizedCatalog.filter(ex =>
                ex.year >= era.start && ex.year <= era.end &&
                (!q || `${ex.name} ${ex.originalName} ${ex.family} ${ex.machine} ${ex.region} ${ex.description}`.toLowerCase().includes(q)),
            );
            if (!items.length) return '';
            const ep = eraLabels[era.id] || era;
            return `<section class="era era-${era.id}">
                <div class="era-heading"><span>${escape(ep.label)}</span><h2>${escape(ep.title)}</h2></div>
                <div class="grid">
                    ${items.map(ex => `<article class="card">
                        <a href="${exhibitPath(ex)}" class="crt catalog-crt" aria-label="${escape(t('openMachine', { name: ex.name }, lang))}">
                            <div class="bezel"><div class="catalog-screen">
                                ${previewSet.has(ex.id)
                                    ? `<img src="${escape(previewUrl(ex.id))}" alt="" width="480" height="360" loading="lazy">`
                                    : `<span>${escape(ex.family)}<br><small>${ex.year}</small></span>`}
                            </div></div>
                            <div class="catalog-bezel"><span>${escape(ex.brInfo?.isClone ? '🇧🇷 ' + ex.brInfo.originalName : `${ex.family} · ${ex.region}`)}</span><i class="power lit"></i></div>
                        </a>
                        <div><span class="card-year">${ex.year}${ex.brInfo?.isClone ? ' · 🇧🇷 Clone' : ''}</span><h3>${escape(ex.name)}</h3></div>
                        <p>${escape(ex.description)}</p>
                    </article>`).join('')}
                </div>
            </section>`;
        }).join('') || `<p>${escape(t('noMatchingSystems', {}, lang))}</p>`;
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
    const lang = getLang();
    document.documentElement.lang = lang;
    updateSeoMeta({
        title: `${t('libraryTitle', {}, lang)} — Infinite 8-Bit`,
        description: t('libraryIntro', { n: software.length, m: catalog.length }, lang),
        path: '/library',
    });
    const families = [...new Set(catalog.map(c => c.family))];
    layout(`<section class="catalog">
        <div class="page-top">
            <h1>${escape(t('libraryTitle', {}, lang))}</h1>
            <p>${escape(t('libraryIntro', { n: software.length, m: catalog.length }, lang))}</p>
        </div>
        <div class="toolbar">
            <div class="tabs" data-fam-tabs>
                <button type="button" class="button small" aria-pressed="true" data-fam="all">${escape(t('allSystems', {}, lang))}</button>
                ${families.map(f => `<button type="button" class="button small" aria-pressed="false" data-fam="${escape(f)}">${escape(f)}</button>`).join('')}
            </div>
            <label class="search"><span class="sr-only">${escape(t('searchSoftware', {}, lang))}</span><input type="search" data-sw-search placeholder="${escape(t('searchSoftware', {}, lang))}"></label>
        </div>
        <div class="software-grid" data-sw-grid style="margin-top:20px"></div>
    </section>`, 'Software', lang);

    let fam = 'all';
    const byId = new Map(catalog.map(c => [c.id, localizeExhibit(c, lang)]));
    const grid = document.querySelector('[data-sw-grid]');
    const input = document.querySelector('[data-sw-search]');
    const shelfLabels = t('shelfLabels', {}, lang);
    const catLabels = shelfLabels.categories || {};
    const shareTitle = shelfLabels.shareLinkTitle || 'Copy direct boot link';
    const shareAriaTmpl = shelfLabels.shareLinkAria || 'Copy direct boot link for {name}';
    const stagedSourceSet = new Set((mediaIndex?.library || []).map(e => e.software));

    function render() {
        const q = input.value.trim().toLowerCase();
        const rows = software.filter(item => {
            const exs = item.exhibits.map(id => byId.get(id)).filter(Boolean);
            if (fam !== 'all' && !exs.some(e => e.family === fam)) return false;
            if (q && !`${item.name} ${item.note} ${exs.map(e => `${e.name} ${e.originalName}`).join(' ')}`.toLowerCase().includes(q)) return false;
            return true;
        });
        grid.innerHTML = rows.map(item => {
            const exs = item.exhibits.map(id => byId.get(id)).filter(Boolean);
            const cat = normalizeSoftwareCategory(item);
            const isStaged = stagedSourceSet.has(item.source);
            const primaryEx = exs[0];
            return `<article class="software-card ${cat === 'Game' ? 'is-game' : item.kind === 'Cassette' ? 'on-cd' : ''}">
                <div>
                    <div class="media-card-head"><h3>${escape(item.name)}</h3><span class="badge">${item.year} · ${escape(catLabels[cat] || cat)}</span></div>
                    <p>${escape(item.note)}</p>
                </div>
                <div class="media-buttons">
                    ${exs.map(ex => `<a class="button small" href="${isStaged ? buildSoftwareSharePath(ex, item) : exhibitPath(ex)}">${escape(t('openOn', { name: ex.name }, lang))}</a>`).join('')}
                    ${isStaged && primaryEx ? `<button type="button" class="sw-share-btn" data-lib-share="${escape(item.id)}" data-lib-exhibit="${escape(primaryEx.id)}" aria-label="${escape(shareAriaTmpl.replaceAll('{name}', item.name))}" title="${escape(shareTitle)}">${SHARE_ICON_SVG}</button>` : ''}
                </div>
            </article>`;
        }).join('') || `<p>${escape(t('noMatchingSoftware', {}, lang))}</p>`;
    }

    grid.addEventListener('click', async ev => {
        const shareBtn = ev.target.closest('[data-lib-share]');
        if (!shareBtn) return;
        const item = software.find(s => s.id === shareBtn.dataset.libShare);
        const ex = catalog.find(c => c.id === shareBtn.dataset.libExhibit);
        if (!item || !ex) return;
        const copied = await copyShareUrl(buildSoftwareShareUrl(ex, item));
        if (copied) flashShareButton(shareBtn);
    });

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
    const lang = getLang();
    document.documentElement.lang = lang;
    updateSeoMeta({
        title: `${t('navAbout', {}, lang)} — Infinite 8-Bit`,
        description: t('aboutIntro', {}, lang),
        path: '/about',
    });
    layout(`<section class="page-top">
        <h1>${escape(t('aboutTitle', {}, lang))}</h1>
        <p>${escape(t('aboutIntro', {}, lang))}</p>
    </section>
    <div class="panel">
        <h2>${escape(t('aboutArchTitle', {}, lang))}</h2>
        <p>${escape(t('aboutArchBody', {}, lang))}</p>
        <h3>${escape(t('aboutXdgTitle', {}, lang))}</h3>
        <p>${escape(t('aboutXdgBody', {}, lang))}</p>
    </div>`, 'About', lang);
}

// Route resolution (supports direct loads, /run/:softwareId links, /:year/:id?run=:sw, and SPA transitions)
function renderCurrentRoute({ returning = false } = {}) {
    clearActiveView();
    const path = location.pathname.replace(/\/$/, '') || '/';
    if (path === '/') {
        renderTimelinePage({ startId: location.hash.slice(1) || null, returning });
    } else if (path === '/catalog') {
        renderCatalogPage();
    } else if (path === '/library') {
        renderLibraryPage();
    } else if (path === '/about') {
        renderAboutPage();
    } else {
        const launch = resolveSharedLaunch(path, location.search, catalog, software);
        if (launch?.exhibit) {
            if (launch.needsRedirect) {
                history.replaceState(history.state, '', launch.canonicalPath);
            }
            openExhibitView(launch.exhibit, {
                fromTransition: false,
                pushUrl: false,
                initialSoftware: launch.softwareItem,
                initialFileIdx: launch.fileIdx,
            });
        } else {
            renderCatalogPage();
        }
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

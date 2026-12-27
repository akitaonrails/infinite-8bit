// Software Library filtering, sorting, and box-art shelf card rendering.

import { normalizeSoftwareCategory } from '../software.js';
import { escapeHtml as escape } from '../utils/html.js';
import { SHARE_ICON_SVG } from '../utils/share-link.js';
import {
    mediaKindBadge,
    mediaKindPriority,
    resolveMediaKind,
    resolveSoftwareArtwork,
} from '../utils/media-kind.js';

export function filterAndSortLibrary(titles, stagedBySource, boxartSet, {
    activeMedia = 'all',
    activeCat = 'all',
    query = '',
} = {}) {
    const q = String(query || '').trim().toLowerCase();
    return titles
        .filter(item => {
            const cat = normalizeSoftwareCategory(item);
            const mk = resolveMediaKind(item, stagedBySource.get(item.source) || []);
            if (activeMedia !== 'all' && mk !== activeMedia) return false;
            if (activeCat !== 'all' && cat !== activeCat) return false;
            if (q && !`${item.name} ${item.note} ${cat} ${mk}`.toLowerCase().includes(q)) return false;
            return true;
        })
        .sort((a, b) => {
            const fa = stagedBySource.get(a.source) || [];
            const fb = stagedBySource.get(b.source) || [];
            const ra = fa.length > 0 ? 0 : 1;
            const rb = fb.length > 0 ? 0 : 1;
            if (ra !== rb) return ra - rb;
            const kp = mediaKindPriority(resolveMediaKind(a, fa)) - mediaKindPriority(resolveMediaKind(b, fb));
            if (kp !== 0) return kp;
            const ba = boxartSet.has(a.id) ? 0 : 1;
            const bb = boxartSet.has(b.id) ? 0 : 1;
            return ba - bb;
        });
}

export function renderBoxartCard(exhibit, item, {
    stagedFiles = [],
    boxartSet,
    boxartVer = '',
    mounted = null,
    powered = false,
    labels = {},
} = {}) {
    const cat = normalizeSoftwareCategory(item);
    const kind = resolveMediaKind(item, stagedFiles);
    const isCart = kind === 'Cartridge';
    const art = resolveSoftwareArtwork(exhibit, item, stagedFiles, boxartSet, boxartVer);
    const isMounted = Boolean(mounted && powered);
    const ready = stagedFiles.length > 0;
    const attrKey = isCart ? 'data-mount-cart' : 'data-mount-lib';
    const diskWord = labels.disk || 'Disk';
    const catLabel = labels.categories?.[cat] || cat;

    const cta = isMounted
        ? (labels.mountedCta || '● Mounted — Click to Eject')
        : ready
            ? (isCart ? (labels.insertBootCta || 'Click to Insert & Boot') : (labels.mountBootCta || 'Click to Mount & Boot'))
            : `${labels.dropPrefix || 'Drop'} .${item.kind.toLowerCase()} ${labels.dropSuffix || 'onto CRT'}`;

    const titleHint = isMounted
        ? (labels.clickToEject || 'Click to eject')
        : ready
            ? (labels.clickToMount || 'Click to mount & boot')
            : (labels.dropLocal || 'Drop local file onto CRT');

    const shareTitle = labels.shareLinkTitle || 'Copy direct boot link';
    const shareAria = (labels.shareLinkAria || 'Copy direct boot link for {name}').replaceAll('{name}', item.name);

    return `<article class="boxart-card${isMounted ? ' is-mounted' : ''}${ready ? ' is-ready' : ' is-archive'}${art.isCover ? ' has-cover' : ' is-placeholder'}" role="listitem" tabindex="${ready ? '0' : '-1'}" data-carousel-card ${ready ? `${attrKey}="${escape(item.id)}" data-file-idx="${mounted?.fileIdx ?? 0}"` : ''} aria-pressed="${isMounted ? 'true' : 'false'}" title="${escape(item.name)} — ${escape(titleHint)}">
        <img class="boxart-img" src="${escape(art.src)}" alt="${escape(item.name)}" loading="lazy">
        ${!art.isCover ? `<div class="boxart-media-stamp" aria-hidden="true"><span>${escape(item.name)}</span></div>` : ''}
        <div class="boxart-top">
            <span class="boxart-pill">${item.year} · ${mediaKindBadge(kind)}</span>
            ${isMounted
                ? `<span class="boxart-pill boxart-pill-mounted">${escape(labels.mountedPill || '● MOUNTED')}</span>`
                : ready
                    ? `<span class="boxart-pill boxart-pill-cat">${escape(catLabel)}</span>`
                    : `<span class="boxart-pill boxart-pill-dim">${escape(labels.localPill || 'LOCAL')}</span>`}
        </div>
        <div class="boxart-overlay">
            <h4 class="boxart-title">${escape(item.name)}</h4>
            <p class="boxart-desc">${escape(item.note)}</p>
            <div class="boxart-foot">
                ${stagedFiles.length > 1
                    ? `<div class="boxart-disks">${stagedFiles.map((_, i) => `<button type="button" class="boxart-disk-btn${isMounted && mounted.fileIdx === i ? ' is-active' : ''}" ${attrKey}="${escape(item.id)}" data-file-idx="${i}">${escape(diskWord)} ${i + 1}</button>`).join('')}</div>`
                    : `<span class="boxart-cta">${escape(cta)}</span>`}
                ${ready ? `<button type="button" class="boxart-share-btn" data-share-sw="${escape(item.id)}" aria-label="${escape(shareAria)}" title="${escape(shareTitle)}">${SHARE_ICON_SVG}</button>` : ''}
            </div>
        </div>
    </article>`;
}

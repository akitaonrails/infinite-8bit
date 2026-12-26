// Controls Cheatsheet modal rendering helper.

import { getControlsCheatsheet, shouldAutoShowControls } from '../controls-cheatsheet.js';
import { escapeHtml as escape } from '../utils/html.js';
import { resolveSoftwareArtwork } from '../utils/media-kind.js';

export function formatKeycapRow(keys) {
    return keys.map(k => (k === '+' || k === '–'
        ? `<span class="cs-sep">${escape(k)}</span>`
        : `<kbd class="cs-kbd">${escape(k)}</kbd>`)).join(' ');
}

export function renderControlsModalMarkup(exhibit, item, {
    stagedFiles = [],
    boxartSet,
    boxartVer = '',
    padCount = 0,
    labels = {},
} = {}) {
    const sheet = getControlsCheatsheet(exhibit, item);
    const art = item ? resolveSoftwareArtwork(exhibit, item, stagedFiles, boxartSet, boxartVer) : null;
    const autoHideChecked = !shouldAutoShowControls();

    return `
        <header class="cs-head">
            ${art ? `<img class="cs-thumb${art.isCover ? ' is-cover' : ''}" src="${escape(art.src)}" alt="">` : ''}
            <div class="cs-title-wrap">
                <span class="cs-kicker">${escape(labels.kicker || 'Controls Cheatsheet')}</span>
                <h2>${escape(sheet.title)}</h2>
                <p class="cs-sub">${escape(sheet.subtitle)}</p>
            </div>
            <button type="button" class="cs-x" data-controls-close aria-label="${escape(labels.closeAria || 'Close cheatsheet')}">×</button>
        </header>
        <div class="cs-rows" role="list">
            ${sheet.rows.map(([keys, desc]) => `
                <div class="cs-row" role="listitem">
                    <div class="cs-keys">${formatKeycapRow(keys)}</div>
                    <div class="cs-desc">${escape(desc)}</div>
                </div>
            `).join('')}
        </div>
        ${sheet.tip ? `<p class="cs-tip"><strong>${escape(labels.tip || 'Tip:')}</strong> ${escape(sheet.tip)}</p>` : ''}
        <div class="cs-gamepad${padCount > 0 ? ' is-connected' : ''}">
            <span class="cs-gp-badge">${padCount > 0 ? escape((labels.padReady || '🎮 Pad {n} Ready').replace('{n}', padCount)) : escape(labels.gamepadSupported || '🎮 Gamepad Supported')}</span>
            <span class="cs-gp-note">${escape(sheet.gamepadNote)}</span>
        </div>
        <footer class="cs-foot">
            <label class="inline-check cs-check">
                <input type="checkbox" data-controls-noauto ${autoHideChecked ? 'checked' : ''}>
                ${escape(labels.dontAutoShow || "Don't auto-show on game load")}
            </label>
            <button type="button" class="button small primary" data-controls-close>${escape(labels.playCta || 'Got it — Play!')}</button>
        </footer>
    `;
}

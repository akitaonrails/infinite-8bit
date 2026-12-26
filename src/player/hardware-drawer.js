// Expansion Cards drawer rendering helper.

import { countActiveOptionalCards } from '../hardware-slots.js';
import { escapeHtml as escape } from '../utils/html.js';

export function renderHardwareCardsMarkup(hwSlots, hwConfig, labels = {}) {
    return hwSlots.map(slot => {
        const val = hwConfig[slot.id] ?? slot.defaultValue;
        const isDefault = val === slot.defaultValue;
        const installed = slot.kind === 'toggle' ? Boolean(val) : !isDefault;
        const statusPill = slot.kind === 'toggle'
            ? (val
                ? `<span class="boxart-pill boxart-pill-mounted">${escape(labels.installed || '● INSTALLED')}</span>`
                : `<span class="boxart-pill boxart-pill-dim">${escape(labels.off || 'OFF')}</span>`)
            : (isDefault
                ? `<span class="boxart-pill boxart-pill-cat">${escape(labels.safeDefault || 'SAFE DEFAULT')}</span>`
                : `<span class="boxart-pill boxart-pill-mounted">${escape(labels.custom || '● CUSTOM')}</span>`);
        const artSrc = slot.art || '/assets/cards/rom-eprom.webp';
        return `<article class="boxart-card hw-boxart-card${installed ? ' is-mounted' : ''}" role="listitem" tabindex="0" data-carousel-card ${slot.kind === 'toggle' ? `data-hw-toggle="${escape(slot.id)}"` : ''} aria-pressed="${installed ? 'true' : 'false'}">
            <img class="boxart-img" src="${escape(artSrc)}" alt="${escape(slot.name)}" loading="lazy">
            <div class="boxart-top">
                <span class="boxart-pill">${escape(slot.slot)}</span>
                ${statusPill}
            </div>
            <div class="boxart-overlay">
                <h4 class="boxart-title">${escape(slot.name)}</h4>
                <p class="boxart-desc">${escape(slot.description)}</p>
                ${slot.kind === 'toggle'
                    ? `<span class="boxart-cta">${escape(val ? (labels.clickRemove || '● Installed — Click to Remove') : (labels.clickInstall || 'Click to Install Card'))}</span>`
                    : `<div class="hw-select-wrap"><select data-hw-slot="${escape(slot.id)}" aria-label="${escape(slot.name)}">${slot.options.map(o => `<option value="${escape(o.value)}" ${o.value === val ? 'selected' : ''}>${escape(o.label)}</option>`).join('')}</select></div>`}
            </div>
        </article>`;
    }).join('');
}

export function hardwareSummaryLabel(exhibitId, hwConfig, baseLabel = 'Expansion Cards') {
    const activeCount = countActiveOptionalCards(exhibitId, hwConfig);
    return activeCount > 0 ? `${baseLabel} (${activeCount})` : baseLabel;
}

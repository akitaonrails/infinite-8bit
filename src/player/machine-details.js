// Machine Details drawer & monitor joystick control bar markup.
// Structured cleanly so localized names, Brazilian clone history, and exploded artwork swap seamlessly.

import { escapeHtml as escape } from '../utils/html.js';

export function joystickControlsMarkup(exhibit, labels = {}) {
    const j = exhibit.joystick || {};
    const portLabel = labels.port || 'Port';
    const autofireLabel = labels.autofire || 'Autofire';
    const noGamepadLabel = labels.noGamepad || 'No gamepad';
    const gamepadHint = labels.gamepadHint || "Turn on your gamepad and press any button (A/Cross/Start) to wake Chromium's Gamepad API";
    const joyModeAria = labels.joyModeAria || 'Joystick mode';

    const parts = [];
    if (j.swappable || j.ports >= 2) {
        parts.push(`<button type="button" class="button small" data-joy-swap>${escape(portLabel)} ${j.defaultPort || 1}</button>`);
    }
    if (j.modes?.length) {
        parts.push(`<select data-joy-mode aria-label="${escape(joyModeAria)}">${j.modes.map(m =>
            `<option value="${m}" ${m === j.defaultMode ? 'selected' : ''}>${m.toUpperCase()}</option>`).join('')}</select>`);
    } else if (j.presets?.length) {
        parts.push(`<select data-joy-mode aria-label="${escape(joyModeAria)}">${j.presets.map(m =>
            `<option value="${m}">${m}</option>`).join('')}</select>`);
    }
    parts.push(`<label class="inline-check"><input type="checkbox" data-joy-autofire> ${escape(autofireLabel)}</label>`);
    parts.push(`<span class="joy-badge" data-joy-status title="${escape(gamepadHint)}">${escape(noGamepadLabel)}</span>`);
    return parts.join('');
}

export function machineDetailsMarkup(exhibit, options = {}) {
    const docs = exhibit.documentaries || [];
    const internalsSrc = options.internalsSrc || `/assets/internals/${exhibit.id}.webp`;
    const fallbackInternalsSrc = `/assets/internals/${exhibit.id}.webp`;
    const slotsText = (exhibit.mediaSlots || []).map(s => `${s.label} (${s.formats.map(f => '.' + f).join(', ')})`).join(' · ');
    const joy = exhibit.joystick || {};
    const joyText = joy.modes?.length
        ? `${joy.type.toUpperCase()} (${joy.modes.join(', ')})`
        : joy.ports ? `${joy.type.toUpperCase()} · ${joy.ports} ${options.portWord || 'port'}${joy.ports > 1 ? 's' : ''}` : (options.keyboardPresets || 'Keyboard-mapped presets');

    const lineageHtml = options.cloneBannerHtml || '';
    const labels = options.labels || {};

    return `
        <div class="machine-details-head">
            <div>
                <h2>${escape(exhibit.name)} <span class="badge">${exhibit.year}</span></h2>
                <p class="machine-details-desc">${escape(exhibit.description)}</p>
            </div>
        </div>
        ${lineageHtml}
        <figure class="internals-card" data-internals-figure>
            <button type="button" class="internals-trigger" data-internals-open title="${escape(labels.inspectTitle || 'Click to inspect full-resolution motherboard & exploded hardware view')}">
                <img src="${escape(internalsSrc)}" alt="${escape(labels.internalsAlt || `Exploded internal hardware and motherboard view of ${exhibit.name}`)}" loading="lazy" onerror="if(this.dataset.fb){this.closest('figure').hidden=true}else{this.dataset.fb='1';this.src='${escape(fallbackInternalsSrc)}'}">
                <span class="internals-badge">${escape(labels.internalsBadge || 'Inside the Hardware · Click to zoom ⤢')}</span>
            </button>
            <figcaption>${escape(labels.internalsCaption || (labels.internalsCaptionTemplate
                ? labels.internalsCaptionTemplate.replace('{name}', exhibit.name).replace('{machine}', exhibit.machine)
                : `Exploded cutaway view of the ${exhibit.name} chassis, motherboard, and signature 8-bit chips (${exhibit.machine}).`))}</figcaption>
        </figure>
        <dl class="detail-meta machine-specs">
            <div><dt>${escape(labels.family || 'Family')}</dt><dd>${escape(exhibit.family)}</dd></div>
            <div><dt>${escape(labels.region || 'Region')}</dt><dd>${escape(exhibit.region)}</dd></div>
            <div><dt>${escape(labels.config || 'Configuration')}</dt><dd>${escape(exhibit.machine)}</dd></div>
            <div><dt>${escape(labels.keyboardMap || 'Keyboard Map')}</dt><dd>${escape((exhibit.keyboard || 'standard').toUpperCase())}</dd></div>
            <div><dt>${escape(labels.joystick || 'Joystick / Gamepad')}</dt><dd>${escape(joyText)}</dd></div>
            <div><dt>${escape(labels.storage || 'Storage & Media')}</dt><dd>${escape(slotsText || (labels.builtInRom || 'Built-in ROM'))}</dd></div>
            ${exhibit.driver === 'webmsx' ? `<div><dt>${escape(labels.networking || 'Networking')}</dt><dd>${escape(labels.webmsxNetplay || 'Built-in WebRTC NetPlay (via WebMSX toolbar)')}</dd></div>` : ''}
        </dl>
        ${docs.length ? `
            <div class="doc-section">
                <h3>${escape(labels.documentaries || 'Documentaries — The 8-Bit Guy')}</h3>
                <div class="doc-grid">
                    ${docs.map(doc => `
                        <a class="doc-card" href="${escape(doc.url)}" target="_blank" rel="noopener noreferrer">
                            <span class="doc-icon" aria-hidden="true">${doc.kind === 'playlist' ? '☰' : '▶'}</span>
                            <span class="doc-body">
                                <strong>${escape(doc.title)}</strong>
                                <span class="doc-meta">${escape(doc.channel || 'The 8-Bit Guy')} · ${escape(doc.kind === 'playlist' ? (labels.playlist || 'YouTube Playlist') : (labels.video || 'YouTube Documentary'))} ↗</span>
                            </span>
                        </a>
                    `).join('')}
                </div>
            </div>
        ` : ''}
    `;
}

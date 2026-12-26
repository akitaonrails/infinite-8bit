// Interactive 8-bit CRT player workbench:
// WebGL2 CRT shader, Gamepad-to-Joystick mapper, Symbolic/Positional keyboard + visual SVG keymap,
// Clipboard BASIC Paste modal, My Floppies & My Cassettes, Software Library, and Save States.

import { attachShelfCarousel } from './carousel.js';
import {
    getControlsCheatsheet,
    setAutoShowControls,
    shouldAutoShowControls,
} from './controls-cheatsheet.js';
import { createCrtRenderer } from './crt-shader.js';
import { createDriveAudio } from './drive-audio.js';
import { createEmulatorDriver } from './emulators/driver.js';
import {
    countActiveOptionalCards,
    getHardwareSlots,
    loadHardwareConfig,
    resetHardwareConfig,
    saveHardwareConfig,
} from './hardware-slots.js';
import { createCustomKeymapStore } from './input/custom-keymap.js';
import { createGamepadManager } from './input/gamepad.js';
import { createKeyboardController, normalizePasteText } from './input/keyboard.js';
import { getKeyboardLayout, renderVisualKeyboard } from './input/keymaps/index.js';
import { mediaUrl } from './media-url.js';
import { attachPersonalMedia, personalMediaDrawerMarkup } from './my-media.js';
import { quickGuideDialogMarkup, setGuideDismissed, shouldShowGuide } from './quick-guide.js';
import { normalizeSoftwareCategory, softwareFor } from './software.js';
import { clearSaveStates, download, mediaStore, saveStateStore } from './storage.js';
import { attachBackdrop } from './timeline/backdrop.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);

const MONITOR_PREFS_KEY = 'infinite-8bit-monitor';

function loadMonitorPrefs() {
    try { return JSON.parse(localStorage.getItem(MONITOR_PREFS_KEY)) || {}; }
    catch { return {}; }
}

function saveMonitorPrefs(prefs) {
    try { localStorage.setItem(MONITOR_PREFS_KEY, JSON.stringify(prefs)); }
    catch { /* ignore */ }
}

function joystickControlsMarkup(exhibit) {
    const j = exhibit.joystick || {};
    const parts = [];
    if (j.swappable || j.ports >= 2) {
        parts.push(`<button type="button" class="button small" data-joy-swap>Port ${j.defaultPort || 1}</button>`);
    }
    if (j.modes?.length) {
        parts.push(`<select data-joy-mode aria-label="Joystick mode">${j.modes.map(m =>
            `<option value="${m}" ${m === j.defaultMode ? 'selected' : ''}>${m.toUpperCase()}</option>`).join('')}</select>`);
    } else if (j.presets?.length) {
        parts.push(`<select data-joy-mode aria-label="Joystick mode">${j.presets.map(m =>
            `<option value="${m}">${m}</option>`).join('')}</select>`);
    }
    parts.push(`<label class="inline-check"><input type="checkbox" data-joy-autofire> Autofire</label>`);
    parts.push(`<span class="joy-badge" data-joy-status title="Turn on your gamepad and press any button (A/Cross/Start) to wake Chromium's Gamepad API">No gamepad</span>`);
    return parts.join('');
}

function machineDetailsMarkup(exhibit) {
    const docs = exhibit.documentaries || [];
    const slotsText = (exhibit.mediaSlots || []).map(s => `${s.label} (${s.formats.map(f => '.' + f).join(', ')})`).join(' · ');
    const joy = exhibit.joystick || {};
    const joyText = joy.modes?.length
        ? `${joy.type.toUpperCase()} (${joy.modes.join(', ')})`
        : joy.ports ? `${joy.type.toUpperCase()} · ${joy.ports} port${joy.ports > 1 ? 's' : ''}` : 'Keyboard-mapped presets';
    return `
        <div class="machine-details-head">
            <div>
                <h2>${escape(exhibit.name)} <span class="badge">${exhibit.year}</span></h2>
                <p class="machine-details-desc">${escape(exhibit.description)}</p>
            </div>
        </div>
        <figure class="internals-card" data-internals-figure>
            <button type="button" class="internals-trigger" data-internals-open title="Click to inspect full-resolution motherboard &amp; exploded hardware view">
                <img src="/assets/internals/${escape(exhibit.id)}.webp" alt="Exploded internal hardware and motherboard view of ${escape(exhibit.name)}" loading="lazy" onerror="this.closest('figure').hidden=true">
                <span class="internals-badge">Inside the Hardware · Click to zoom ⤢</span>
            </button>
            <figcaption>Exploded cutaway view of the ${escape(exhibit.name)} chassis, motherboard, and signature 8-bit chips (${escape(exhibit.machine)}).</figcaption>
        </figure>
        <dl class="detail-meta machine-specs">
            <div><dt>Family</dt><dd>${escape(exhibit.family)}</dd></div>
            <div><dt>Region</dt><dd>${escape(exhibit.region)}</dd></div>
            <div><dt>Configuration</dt><dd>${escape(exhibit.machine)}</dd></div>
            <div><dt>Keyboard Map</dt><dd>${escape((exhibit.keyboard || 'standard').toUpperCase())}</dd></div>
            <div><dt>Joystick / Gamepad</dt><dd>${escape(joyText)}</dd></div>
            <div><dt>Storage &amp; Media</dt><dd>${escape(slotsText || 'Built-in ROM')}</dd></div>
            ${exhibit.driver === 'webmsx' ? '<div><dt>Networking</dt><dd>Built-in WebRTC NetPlay (via WebMSX toolbar)</dd></div>' : ''}
        </dl>
        ${docs.length ? `
            <div class="doc-section">
                <h3>Documentaries — The 8-Bit Guy</h3>
                <div class="doc-grid">
                    ${docs.map(doc => `
                        <a class="doc-card" href="${escape(doc.url)}" target="_blank" rel="noopener noreferrer">
                            <span class="doc-icon" aria-hidden="true">${doc.kind === 'playlist' ? '☰' : '▶'}</span>
                            <span class="doc-body">
                                <strong>${escape(doc.title)}</strong>
                                <span class="doc-meta">${escape(doc.channel || 'The 8-Bit Guy')} · ${doc.kind === 'playlist' ? 'YouTube Playlist' : 'YouTube Documentary'} ↗</span>
                            </span>
                        </a>
                    `).join('')}
                </div>
            </div>
        ` : ''}
    `;
}

export async function mountPlayer(root, exhibit, mediaIndex, { onLeave = null, fromTransition = false } = {}) {
    const hasCartridge = (exhibit.mediaSlots || []).some(s => s.kind === 'cartridge');
    const hasFloppy = (exhibit.mediaSlots || []).some(s => s.kind === 'floppy');
    const hasCassette = (exhibit.mediaSlots || []).some(s => s.kind === 'cassette');
    const hwSlots = getHardwareSlots(exhibit.id);
    let hwConfig = loadHardwareConfig(exhibit.id);
    let hwDirty = false;
    const mountedItemsBySlot = new Map(); // slotId -> { itemId, fileIdx }
    const boxartManifest = await fetch('/runtime/boxart/index.json', { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .catch(() => null);
    const boxartSet = new Set(Array.isArray(boxartManifest) ? boxartManifest : (boxartManifest?.ids || []));
    const boxartVer = typeof boxartManifest?.version === 'string' ? boxartManifest.version : '';

    function resolveArtwork(item, files) {
        if (boxartSet.has(item.id)) {
            return {
                src: `/runtime/boxart/${item.id}.webp${boxartVer ? `?v=${encodeURIComponent(boxartVer)}` : ''}`,
                isCover: true,
            };
        }
        const fext = (files?.[0]?.ext || '').toLowerCase();
        const isCart = CART_EXTS.has(fext) || item.kind === 'Cartridge';
        const isTape = ['tap', 'tzx', 'cas', 'cdt', 'uef', 'p', '81', 'wav'].includes(fext) || item.kind === 'Cassette';
        if (isCart) {
            return {
                src: exhibit.family === 'MSX' ? '/assets/media/cartridge-msx.webp' : '/assets/media/cartridge-cbm.webp',
                isCover: false,
            };
        }
        if (isTape) {
            return { src: '/assets/media/cassette-data.webp', isCover: false };
        }
        if (['cpc-464', 'cpc-6128', 'zx-spectrum-128'].includes(exhibit.id)) {
            return { src: '/assets/media/floppy-30.webp', isCover: false };
        }
        if (exhibit.family === 'MSX') {
            return { src: '/assets/media/floppy-35.webp', isCover: false };
        }
        return { src: '/assets/media/floppy-525.webp', isCover: false };
    }

    function findMountedSlotForItem(itemId) {
        for (const [slotId, info] of mountedItemsBySlot.entries()) {
            if (info.itemId === itemId) return { slotId, ...info };
        }
        return null;
    }
    const allTitles = softwareFor(exhibit);
    const stagedMedia = mediaIndex?.library || [];
    const stagedBySource = new Map();
    for (const entry of stagedMedia) {
        if (!stagedBySource.has(entry.software)) stagedBySource.set(entry.software, []);
        stagedBySource.get(entry.software).push(entry);
    }

    const CART_EXTS = new Set(['rom', 'crt', 'mx1', 'mx2', 'car', 'ccc', 'bin', '20', '40', '60', 'a0', 'pak']);
    const TAPE_EXTS = new Set(['tap', 't64', 'tzx', 'cas', 'cdt', 'uef', 'p', '81', 'wav']);
    const resolveMediaKind = item => {
        if (item.kind === 'Cartridge') return 'Cartridge';
        if (item.kind === 'Cassette') return 'Cassette';
        if (item.kind === 'Floppy') return 'Floppy';
        const files = stagedBySource.get(item.source) || [];
        const ext = (files[0]?.ext || '').toLowerCase();
        if (CART_EXTS.has(ext)) return 'Cartridge';
        if (TAPE_EXTS.has(ext)) return 'Cassette';
        return 'Floppy';
    };
    const isCartridgeTitle = item => resolveMediaKind(item) === 'Cartridge';

    // Unified Software Library: prioritize Cartridges -> Floppies -> Cassettes + dedicated Media Format filters
    const cartCount = allTitles.filter(t => resolveMediaKind(t) === 'Cartridge').length;
    const floppyCount = allTitles.filter(t => resolveMediaKind(t) === 'Floppy').length;
    const cassetteCount = allTitles.filter(t => resolveMediaKind(t) === 'Cassette').length;
    const libMediaFilters = [
        ...(cartCount > 0 ? [{ kind: 'Cartridge', label: 'Cartridges', count: cartCount, cls: 'lib-media-cart' }] : []),
        ...(floppyCount > 0 ? [{ kind: 'Floppy', label: 'Floppies', count: floppyCount, cls: 'lib-media-floppy' }] : []),
        ...(cassetteCount > 0 ? [{ kind: 'Cassette', label: 'Cassettes', count: cassetteCount, cls: 'lib-media-cassette' }] : []),
    ];
    const totalReadyCount = allTitles.filter(t => (stagedBySource.get(t.source)?.length || 0) > 0).length;
    const myMediaTabs = [
        ...(hasFloppy ? [{ kind: 'floppy', label: 'Floppies' }] : []),
        ...(hasCassette ? [{ kind: 'cassette', label: 'Cassettes' }] : []),
        ...(hasCartridge ? [{ kind: 'cartridge', label: 'ROM Cartridges' }] : []),
    ];
    const cartFormatsText = (exhibit.mediaSlots.find(s => s.kind === 'cartridge')?.formats || ['rom']).map(f => '.' + f).join(' ');
    const cartAcceptAttr = (exhibit.mediaSlots.find(s => s.kind === 'cartridge')?.formats || ['rom']).map(f => '.' + f).join(',');
    const prefs = loadMonitorPrefs();
    const defaultPhosphor = exhibit.phosphor || 'color';

    root.innerHTML = `
    <div class="exhibit-page${fromTransition ? ' from-transition' : ''}">
        <a class="leave-pc" href="/#${escape(exhibit.id)}">← Timeline</a>
        <section id="player" class="player-stage">
            <div class="crt" data-phosphor="${escape(defaultPhosphor)}">
                <div class="bezel">
                    <div class="guest-screen" data-drop-zone tabindex="0" aria-label="${escape(exhibit.name)} screen">
                        <canvas class="crt-canvas" width="640" height="480"></canvas>
                        <div class="core-host" data-core-host hidden></div>
                        <div class="screen-overlay" data-screen-overlay>
                            <h2>${escape(exhibit.name)}</h2>
                            <p>${escape(exhibit.machine)}</p>
                            <p class="overlay-hint" data-overlay-hint>Press <strong>POWER</strong> on the monitor bezel below to boot — or drop a disk, tape, or cartridge anywhere on the CRT.</p>
                        </div>
                    </div>
                </div>
                <div class="crt-bottom">
                    <div class="crt-brand">
                        <button type="button" class="power-switch skeuo-btn" data-action="power" aria-pressed="false" data-tip="Power On / Off" title="Power On / Off">
                            <i class="power"></i><span>POWER</span>
                        </button>
                        ${(hasFloppy || hasCassette) ? `
                        <div class="drive-leds" aria-label="Drive activity indicators">
                            ${hasFloppy ? `<span class="drive-led-chip" data-drive-led="floppy" title="Floppy drive activity"><i class="drive-led-dot is-fdd"></i><span>FDD</span></span>` : ''}
                            ${hasCassette ? `<span class="drive-led-chip" data-drive-led="cassette" title="Cassette deck activity"><i class="drive-led-dot is-tape"></i><span>TAPE</span></span>` : ''}
                        </div>` : ''}
                        <button type="button" class="button small skeuo-btn icon-btn" data-action="reset" disabled data-tip="Reset computer" title="Reset computer" aria-label="Reset computer">
                            <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10a7 7 0 1 1 2 5"/><path d="M3 4v6h6"/></svg>
                            <span class="btn-label">Reset</span>
                        </button>
                        <button type="button" class="button small skeuo-btn icon-btn" data-action="toggle-kb" aria-pressed="false" data-tip="Toggle interactive vintage keyboard map" title="Toggle interactive vintage keyboard map" aria-label="Keyboard Map">
                            <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="16" height="10" rx="2"/><path d="M5 8h1m2 0h1m2 0h1m2 0h1M5 11h1m2 0h4m2 0h1"/></svg>
                            <span class="btn-label">Keys</span>
                        </button>
                        <select class="kb-mode-select skeuo-select" data-kb-mode aria-label="Keyboard mapping mode" title="Symbolic maps modern punctuation; Positional maps raw physical keys">
                            <option value="symbolic">Symbolic</option>
                            <option value="positional">Positional</option>
                        </select>
                        <button type="button" class="button small skeuo-btn icon-btn" data-action="open-controls" data-tip="Game &amp; Machine Controls Cheatsheet" title="Game Controls Cheatsheet" aria-label="Game Controls Cheatsheet">
                            <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="16" height="9" rx="4"/><path d="M6 10.5h3M7.5 9v3"/><circle cx="13.2" cy="9.7" r=".8" fill="currentColor"/><circle cx="15.1" cy="11.2" r=".8" fill="currentColor"/></svg>
                        </button>
                        <button type="button" class="button small skeuo-btn icon-btn" data-action="open-guide" data-tip="Quick Start Guide · Clipboard: Super+C/V or Ctrl+Shift+C/V" title="Quick Start Guide" aria-label="Quick Start Guide">
                            <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M7.8 7.5a2.3 2.3 0 0 1 4.4.8c0 1.4-2.2 1.8-2.2 3.2"/><circle cx="10" cy="14.5" r=".6" fill="currentColor"/></svg>
                        </button>
                    </div>
                    <div class="disk-swap-bar" data-disk-swapper hidden role="group" aria-label="Swap floppy disk"></div>
                    <div class="crt-controls">
                        <div class="joy-bar">${joystickControlsMarkup(exhibit)}</div>
                        <details class="crt-menu">
                            <summary class="button small skeuo-btn icon-btn" data-tip="CRT display, audio, save states &amp; fullscreen" title="Display, Audio, Save States &amp; Fullscreen">
                                <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="16" height="11" rx="2"/><path d="M7 17h6M10 14v3"/></svg>
                                <span>CRT ▾</span>
                            </summary>
                            <div class="crt-menu-pop">
                                <button type="button" data-monitor="paste">Paste Text / BASIC… <kbd class="menu-kbd">Ctrl+Shift+V</kbd></button>
                                <button type="button" data-monitor="copy">Copy BASIC / Screen <kbd class="menu-kbd">Ctrl+Shift+C</kbd></button>
                                <button type="button" data-monitor="controls">Game Controls…</button>
                                <button type="button" data-monitor="settings">Display &amp; Audio…</button>
                                <button type="button" data-monitor="save-state">Save State</button>
                                <button type="button" data-monitor="load-state">Restore State</button>
                                <button type="button" data-monitor="screenshot">Save Screenshot</button>
                                <button type="button" data-monitor="fullscreen">Fullscreen</button>
                            </div>
                        </details>
                    </div>
                </div>

                <dialog class="monitor-settings" data-settings-dialog>
                    <form method="dialog" class="settings-form">
                        <h2>${escape(exhibit.name)} — Display &amp; Audio</h2>
                        <label>Phosphor
                            <select name="phosphor">
                                <option value="auto">Auto (${escape(defaultPhosphor)})</option>
                                <option value="color">Color CRT</option>
                                <option value="green">Green P31</option>
                                <option value="amber">Amber P3</option>
                                <option value="bw">Black &amp; White</option>
                            </select>
                        </label>
                        <label>Scaling
                            <select name="scaling">
                                <option value="sharp">Sharp pixels (Nearest)</option>
                                <option value="smooth">CRT smooth (Linear)</option>
                            </select>
                        </label>
                        <label class="inline-check"><input type="checkbox" name="curvature" ${prefs.curvature !== false ? 'checked' : ''}> CRT screen curvature</label>
                        <label class="inline-check"><input type="checkbox" name="scanlines" ${prefs.scanlines !== false ? 'checked' : ''}> Scanlines &amp; shadow mask</label>
                        <label class="inline-check"><input type="checkbox" name="muted" ${prefs.muted ? 'checked' : ''}> Mute computer audio</label>
                        <label class="inline-check"><input type="checkbox" name="driveAudio" ${prefs.driveAudio !== false ? 'checked' : ''}> Drive, cassette &amp; cartridge mechanical sounds</label>
                        <div class="media-buttons">
                            <button type="button" class="button small" data-monitor="clear-states">Clear saved states</button>
                            <button type="submit" class="button small primary">Close</button>
                        </div>
                    </form>
                </dialog>

                <dialog class="monitor-settings paste-dialog" data-paste-dialog>
                    <form class="settings-form" data-paste-form>
                        <h2>Paste Text / BASIC into ${escape(exhibit.name)}</h2>
                        <p>Types your text directly into the emulator using ${escape(exhibit.keyboard.toUpperCase())} key translation. Works great for pasting BASIC listings from your host clipboard.</p>
                        <textarea name="text" rows="8" placeholder="10 PRINT &quot;HELLO INFINITE 8-BIT!&quot;&#10;20 GOTO 10&#10;RUN"></textarea>
                        <div class="paste-row">
                            <label>Typing speed
                                <select name="speed">
                                    <option value="55">Safe (Slow 8-bit BASIC)</option>
                                    <option value="35" selected>Normal</option>
                                    <option value="20">Fast</option>
                                </select>
                            </label>
                            <button type="button" class="button small" data-paste-clipboard>Read Host Clipboard</button>
                        </div>
                        <p class="paste-progress" data-paste-progress aria-live="polite"></p>
                        <div class="media-buttons">
                            <button type="submit" class="button small primary" data-paste-go>Type into Machine</button>
                            <button type="button" class="button small" data-paste-cancel>Cancel / Close</button>
                        </div>
                    </form>
                </dialog>
                <dialog class="monitor-settings internals-lightbox" data-internals-dialog>
                    <div class="lightbox-head">
                        <h2>${escape(exhibit.name)} — Inside the Hardware</h2>
                        <button type="button" class="button small primary" data-internals-close>Close</button>
                    </div>
                    <img src="/assets/internals/${escape(exhibit.id)}.webp" alt="Full-resolution exploded motherboard view of ${escape(exhibit.name)}">
                    <p class="lightbox-caption">${escape(exhibit.machine)} — ${escape(exhibit.description)}</p>
                </dialog>
                <dialog class="monitor-settings controls-dialog" data-controls-dialog aria-label="Controls Cheatsheet">
                    <div class="cs-shell" data-controls-body></div>
                </dialog>
                ${quickGuideDialogMarkup(exhibit)}
            </div>
            <p class="player-status" role="status" aria-live="polite">Ready. Click Power On to boot ${escape(exhibit.name)}.</p>
            <div class="visual-keyboard-panel" data-vk-panel hidden></div>
        </section>

        <div class="drawer-dock" role="region" aria-label="Machine drawers">
            <details class="drawer" id="drawer-details">
                <summary>Machine Details</summary>
                <div class="drawer-tray">${machineDetailsMarkup(exhibit)}</div>
            </details>

            <details class="drawer" id="drawer-drives">
                <summary>Drives &amp; Commands</summary>
                <div class="drawer-tray">
                    <div class="slot-grid">
                        ${(exhibit.mediaSlots || []).map(slot => `
                            <div class="slot-card" data-slot="${escape(slot.id)}">
                                <strong>${escape(slot.label)}</strong>
                                <span class="slot-formats">${slot.formats.map(f => '.' + f).join(' ')}</span>
                                <p class="slot-mounted" data-slot-name="${escape(slot.id)}">Empty</p>
                                <div class="media-buttons">
                                    <label class="button small">Load local file…<input type="file" hidden data-slot-file="${escape(slot.id)}" accept="${slot.formats.map(f => '.' + f).join(',')}"></label>
                                    <button type="button" class="button small" data-slot-eject="${escape(slot.id)}" disabled>Eject</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    ${exhibit.quickCommands?.length ? `
                        <div class="quick-cmds">
                            <strong>Quick Commands:</strong>
                            ${exhibit.quickCommands.map((cmd, idx) => `<button type="button" class="button small" data-quick-cmd="${idx}">${escape(cmd.label)}</button>`).join('')}
                        </div>
                    ` : ''}
                </div>
            </details>

            ${allTitles.length ? `
            <details class="drawer" id="drawer-software">
                <summary>Software Library (${totalReadyCount} ready)</summary>
                <div class="drawer-tray">
                    <div class="toolbar shelf-toolbar">
                        ${libMediaFilters.length > 1 ? `
                        <div class="lib-media-tabs" role="group" aria-label="Filter by media format" data-lib-media-tabs>
                            <button type="button" class="lib-media-pill" aria-pressed="true" data-media="all">All Media <span class="mm-count">${allTitles.length}</span></button>
                            ${libMediaFilters.map(f => `<button type="button" class="lib-media-pill ${f.cls}" aria-pressed="false" data-media="${f.kind}">${f.label} <span class="mm-count">${f.count}</span></button>`).join('')}
                        </div>` : ''}
                        <div class="tabs" data-lib-tabs>
                            <button type="button" class="button small" aria-pressed="true" data-cat="all">All</button>
                            <button type="button" class="button small" aria-pressed="false" data-cat="Game">Games</button>
                            <button type="button" class="button small" aria-pressed="false" data-cat="Productivity">Productivity</button>
                            <button type="button" class="button small" aria-pressed="false" data-cat="Programming">Programming</button>
                            <button type="button" class="button small" aria-pressed="false" data-cat="Creativity">Creativity</button>
                            <button type="button" class="button small" aria-pressed="false" data-cat="Demo">Demos</button>
                        </div>
                        <input type="search" data-lib-search placeholder="Search ${escape(exhibit.name)} software…">
                    </div>
                    <div class="shelf-carousel" data-lib-carousel>
                        <button type="button" class="shelf-nav prev" data-carousel-prev aria-label="Scroll software left">‹</button>
                        <div class="shelf-track" data-carousel-track data-lib-grid role="list"></div>
                        <button type="button" class="shelf-nav next" data-carousel-next aria-label="Scroll software right">›</button>
                    </div>
                </div>
            </details>` : ''}

            ${myMediaTabs.length ? `
            <details class="drawer" id="drawer-my-media">
                <summary data-my-media-summary>My Media</summary>
                <div class="drawer-tray">
                    <div class="my-media-head">
                        <div>
                            <h3>My Media</h3>
                            <p>Personal disks, tapes &amp; ROM cartridges saved locally in your browser.</p>
                        </div>
                        ${myMediaTabs.length > 1 ? `
                        <div class="my-media-tabs" role="tablist" aria-label="Personal media types" data-mm-tabs>
                            ${myMediaTabs.map((tab, idx) => `<button type="button" class="my-media-tab" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-mm-tab="${tab.kind}">${escape(tab.label)} <span class="mm-count" data-mm-count="${tab.kind}">0</span></button>`).join('')}
                        </div>` : ''}
                    </div>
                    ${myMediaTabs.map((tab, idx) => `
                    <div class="my-media-panel" role="tabpanel" data-mm-panel="${tab.kind}"${idx > 0 ? ' hidden' : ''}>
                        ${tab.kind === 'cartridge' ? `
                        <div class="media-banner is-cart">
                            <img src="/assets/media/${exhibit.family === 'MSX' ? 'cartridge-msx' : 'cartridge-cbm'}.webp" alt="ROM Cartridge" class="media-banner-art">
                            <div>
                                <h3>Personal ROM Cartridges</h3>
                                <p>Upload your own ${escape(cartFormatsText)} cartridge dumps for instant plug &amp; boot.</p>
                            </div>
                        </div>
                        <form class="floppy-create cart-upload" data-cart-upload>
                            <label>Add ROM cartridge (${escape(cartFormatsText)})
                                <input type="file" name="file" accept="${escape(cartAcceptAttr)}">
                            </label>
                            <div class="media-buttons">
                                <button type="submit" class="button small primary">Save &amp; Insert Cartridge</button>
                            </div>
                        </form>
                        <div class="cart-grid personal-cart-grid" data-personal-carts></div>` : personalMediaDrawerMarkup(exhibit, tab.kind)}
                    </div>`).join('')}
                </div>
            </details>` : ''}
            ${hwSlots.length ? `
            <details class="drawer" id="drawer-hardware">
                <summary data-hw-summary>Expansion Cards</summary>
                <div class="drawer-tray">
                    <div class="hw-head">
                        <div>
                            <h3>${escape(exhibit.name)} — Expansion Slots &amp; Jumpers</h3>
                            <p>Safe defaults keep maximum software compatibility. Click any toggle card to install or remove it, then reboot to apply.</p>
                        </div>
                        <div class="media-buttons">
                            <button type="button" class="button small primary" data-hw-apply hidden>Apply &amp; Reboot</button>
                            <button type="button" class="button small" data-hw-reset>Safe Defaults</button>
                        </div>
                    </div>
                    <div class="shelf-carousel" data-hw-carousel>
                        <button type="button" class="shelf-nav prev" data-carousel-prev aria-label="Scroll expansion cards left">‹</button>
                        <div class="shelf-track" data-carousel-track data-hw-grid role="list"></div>
                        <button type="button" class="shelf-nav next" data-carousel-next aria-label="Scroll expansion cards right">›</button>
                    </div>
                </div>
            </details>` : ''}
        </div>
    </div>`;

    // Keep only one bottom drawer (or the floating keyboard map) open at a time
    const drawers = [...root.querySelectorAll('.drawer-dock > details.drawer')];
    for (const d of drawers) {
        d.addEventListener('toggle', () => {
            if (!d.open) return;
            for (const other of drawers) {
                if (other !== d && other.open) other.open = false;
            }
            if (!vkPanel.hidden) {
                vkPanel.hidden = true;
                kbToggleBtn.setAttribute('aria-pressed', 'false');
            }
        });
    }

    // Exploded hardware internals lightbox
    const internalsDialog = root.querySelector('[data-internals-dialog]');
    root.querySelector('[data-internals-open]')?.addEventListener('click', () => internalsDialog?.showModal());
    root.querySelector('[data-internals-close]')?.addEventListener('click', () => internalsDialog?.close());
    internalsDialog?.addEventListener('click', ev => { if (ev.target === internalsDialog) internalsDialog.close(); });

    // Attach 3D room backdrop behind the CRT (await first frame so SPA transitions crossfade seamlessly)
    const backdropHandle = await attachBackdrop(root.querySelector('#player'), exhibit).catch(() => null);

    root.querySelector('.leave-pc')?.addEventListener('click', ev => {
        if (!onLeave || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        onLeave(exhibit.id);
    });

    const crtEl = root.querySelector('.crt');
    const canvas = root.querySelector('.crt-canvas');
    const coreHost = root.querySelector('[data-core-host]');
    const overlay = root.querySelector('[data-screen-overlay]');
    const statusEl = root.querySelector('[role=status]');
    const screenBox = root.querySelector('.guest-screen');
    const powerButtons = [...root.querySelectorAll('[data-action=power]')];
    const resetBtn = root.querySelector('[data-action=reset]');
    const guideBtn = root.querySelector('[data-action=open-guide]');
    const guideDialog = root.querySelector('[data-guide-dialog]');
    const controlsBtn = root.querySelector('[data-action=open-controls]');
    const controlsDialog = root.querySelector('[data-controls-dialog]');
    const controlsBody = root.querySelector('[data-controls-body]');
    const diskSwapper = root.querySelector('[data-disk-swapper]');
    const kbToggleBtn = root.querySelector('[data-action=toggle-kb]');
    const kbModeSelect = root.querySelector('[data-kb-mode]');
    const vkPanel = root.querySelector('[data-vk-panel]');
    const settingsDialog = root.querySelector('[data-settings-dialog]');
    const pasteDialog = root.querySelector('[data-paste-dialog]');
    const pasteForm = root.querySelector('[data-paste-form]');
    const pasteProgress = root.querySelector('[data-paste-progress]');
    const menu = root.querySelector('.crt-menu');

    const crt = createCrtRenderer(canvas, {
        curvature: prefs.curvature !== false,
        scanlines: prefs.scanlines !== false,
        phosphor: prefs.phosphor && prefs.phosphor !== 'auto' ? prefs.phosphor : defaultPhosphor,
        scaling: prefs.scaling || 'sharp',
    });
    const foley = createDriveAudio();
    const initialDriveAudio = prefs.driveAudio !== false;
    foley.setEnabled({
        floppy: initialDriveAudio,
        cassette: initialDriveAudio,
        cartridge: initialDriveAudio,
        power: true,
    });
    const floppyVariant = ['cpc-464', 'cpc-6128', 'zx-spectrum-128', 'oric-atmos', 'msx1', 'msx2'].includes(exhibit.id) ? '35' : '525';

    function playMediaInsert(slot) {
        if (slot?.kind === 'cartridge') foley.cartridgeInsert();
        else if (slot?.kind === 'cassette') foley.cassetteInsert();
        else foley.floppyInsert(floppyVariant);
    }

    function playMediaEject(slot) {
        if (slot?.kind === 'cartridge') foley.cartridgeEject();
        else if (slot?.kind === 'cassette') foley.cassetteEject();
        else foley.floppyEject(floppyVariant);
    }

    let driver = null;
    let powered = false;
    let guideTimer = 0;
    let currentLoadedItem = null;
    let activeMultiDisk = null; // { item, slotId, files, activeIdx }
    const diskBytesCache = new Map(); // resolvedUrl -> Uint8Array

    const say = msg => { statusEl.textContent = msg; };

    function shortDiskLabel(entry, idx) {
        const name = entry?.filename || '';
        const sideMatch = /\((Side [A-Z0-9]+)\)/i.exec(name);
        if (sideMatch) return sideMatch[1];
        const subMatch = /\(Disk\s+\d+(?:\s+of\s+\d+)?\)\s*\(([^)]+)\)/i.exec(name);
        if (subMatch && subMatch[1].length <= 12) return `Disk ${idx + 1} · ${subMatch[1]}`;
        const suffixMatch = /Disk\s*\d+[_\s-]+([A-Za-z][A-Za-z0-9]{2,11})\./i.exec(name);
        if (suffixMatch) return `Disk ${idx + 1} · ${suffixMatch[1]}`;
        return `Disk ${idx + 1}`;
    }

    function renderDiskSwapper() {
        if (!diskSwapper) return;
        if (!powered || !activeMultiDisk || (activeMultiDisk.files?.length || 0) < 2) {
            diskSwapper.hidden = true;
            diskSwapper.innerHTML = '';
            return;
        }
        const { files, activeIdx, item } = activeMultiDisk;
        diskSwapper.hidden = false;
        diskSwapper.innerHTML = `
            <span class="disk-swap-tag" title="Hot-swap floppies for ${escape(item.name)} without rebooting">
                <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h10l3 3v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M7 3v4h6V3"/><rect x="6" y="11" width="8" height="6" rx="1"/></svg>
                <span>Swap</span>
            </span>
            ${files.map((entry, idx) => {
                const isActive = idx === activeIdx;
                const label = shortDiskLabel(entry, idx);
                return `<button type="button" class="disk-swap-btn${isActive ? ' is-active' : ''}" data-swap-idx="${idx}" aria-pressed="${isActive ? 'true' : 'false'}" title="${escape(entry.filename || label)} — ${isActive ? 'Currently inserted' : 'Click to hot-swap without rebooting'}">
                    <i class="disk-led" aria-hidden="true"></i><span>${escape(label)}</span>
                </button>`;
            }).join('')}
        `;
    }

    async function hotSwapDisk(nextIdx) {
        if (!powered || !activeMultiDisk) return;
        const { item, slotId, files, activeIdx } = activeMultiDisk;
        const entry = files[nextIdx];
        if (!entry || nextIdx === activeIdx) return;
        const label = shortDiskLabel(entry, nextIdx);
        const resolvedUrl = mediaUrl(entry.url);
        let bytes = diskBytesCache.get(resolvedUrl);
        if (!bytes) {
            say(`Loading ${label} (${entry.filename || item.name})…`);
            const resp = await fetch(resolvedUrl);
            if (!resp.ok) { say(`Could not fetch ${entry.url}.`); return; }
            bytes = new Uint8Array(await resp.arrayBuffer());
            diskBytesCache.set(resolvedUrl, bytes);
        }
        const slot = (exhibit.mediaSlots || []).find(s => s.id === slotId);
        playMediaEject(slot);
        await new Promise(r => setTimeout(r, 120));
        const ext = (entry.filename || entry.url).split('.').pop()?.toLowerCase() || 'dsk';
        await mountIntoSlot(slotId, bytes, entry.filename || `${item.id}-${nextIdx + 1}.${ext}`, {
            autostart: false,
            mediaUrl: resolvedUrl,
        });
        mountedItemsBySlot.set(slotId, { itemId: item.id, fileIdx: nextIdx });
        activeMultiDisk = { ...activeMultiDisk, activeIdx: nextIdx };
        renderDiskSwapper();
        renderLibrary();
        say(`Hot-swapped to ${label} (${entry.filename || item.name}) — press a key in-game if prompted.`);
        focusMachine();
    }

    diskSwapper?.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-swap-idx]');
        if (!btn) return;
        hotSwapDisk(Number(btn.dataset.swapIdx));
    });

    const customKeymap = createCustomKeymapStore(exhibit.id, getKeyboardLayout(exhibit.keyboard));

    const keyboard = createKeyboardController(exhibit, {
        customKeymap,
        onKey(code, down, meta) { driver?.sendKey(code, down, meta); },
        onHighlight(code, down) { visualKeyboard?.highlight(code, down); },
    });

    function focusMachine() {
        if (driver?.focus) driver.focus();
        else screenBox.focus({ preventScroll: true });
    }

    function closeVisualKeyboard() {
        if (vkPanel.hidden) return;
        visualKeyboard?.setFlipped(false);
        vkPanel.hidden = true;
        kbToggleBtn.setAttribute('aria-pressed', 'false');
        focusMachine();
    }

    const visualKeyboard = renderVisualKeyboard(vkPanel, exhibit.keyboard, {
        exhibitId: exhibit.id,
        customKeymap,
        onVirtualKey(code, down) {
            if (down) keyboard.dispatcher.press(code, { virtual: true });
            else keyboard.dispatcher.release(code, { virtual: true });
            screenBox.focus({ preventScroll: true });
        },
        onClose: closeVisualKeyboard,
    });

    const gamepads = createGamepadManager(exhibit, {
        onJoystick(port, mask, ax, ay, mode) { driver?.setJoystick(port, mask, ax, ay, mode); },
        onKey(code, down) { driver?.sendKey(code, down, { gamepad: true }); },
        onStatus(st) {
            const badge = root.querySelector('[data-joy-status]');
            if (badge) {
                const count = st.connected.length;
                badge.textContent = count ? `🎮 Pad ${count}` : 'No gamepad';
                badge.classList.toggle('is-connected', count > 0);
                badge.classList.toggle('is-active', Boolean(st.active));
                badge.title = count
                    ? st.connected.map(p => p.id).join(' · ')
                    : "No gamepad detected — turn on your controller and press any button (A/Cross/Start) to wake Chromium's Gamepad API.";
            }
            const swapBtn = root.querySelector('[data-joy-swap]');
            if (swapBtn) swapBtn.textContent = `Port ${st.port}`;
        },
    });
    // Start watching for gamepads immediately (even before Power On) so the badge updates live
    gamepads.watch();

    const resizeObserver = new ResizeObserver(() => {
        const rect = screenBox.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            crt.resize(rect.width * dpr, rect.height * dpr);
        }
    });
    resizeObserver.observe(screenBox);

    function updateSlotLabel(slotId, label) {
        const el = root.querySelector(`[data-slot-name="${slotId}"]`);
        const ej = root.querySelector(`[data-slot-eject="${slotId}"]`);
        if (el) {
            el.textContent = label || 'Empty';
            el.title = label || '';
        }
        if (ej) ej.disabled = !label || !powered;
    }

    const driveLedTimers = { floppy: 0, cassette: 0 };
    const driveLedHeld = { floppy: false, cassette: false };
    function renderDriveLed(kind) {
        const chip = root.querySelector(`[data-drive-led="${kind}"]`);
        if (!chip) return;
        const on = Boolean(driveLedHeld[kind] || driveLedTimers[kind]);
        chip.classList.toggle('is-active', on);
    }
    function pulseDriveLed(kind, durationMs = 950) {
        if (kind !== 'floppy' && kind !== 'cassette') return;
        clearTimeout(driveLedTimers[kind]);
        driveLedTimers[kind] = window.setTimeout(() => {
            driveLedTimers[kind] = 0;
            renderDriveLed(kind);
        }, durationMs);
        renderDriveLed(kind);
    }
    function setDriveLedHeld(kind, active) {
        if (kind !== 'floppy' && kind !== 'cassette') return;
        driveLedHeld[kind] = Boolean(active);
        if (active) pulseDriveLed(kind, 900);
        else renderDriveLed(kind);
    }
    function clearDriveLeds() {
        for (const kind of ['floppy', 'cassette']) {
            clearTimeout(driveLedTimers[kind]);
            driveLedTimers[kind] = 0;
            driveLedHeld[kind] = false;
            renderDriveLed(kind);
        }
    }

    async function mountIntoSlot(slotId, bytes, filename, opts = {}) {
        const slot = (exhibit.mediaSlots || []).find(s => s.id === slotId) || exhibit.mediaSlots?.[0];
        const triggerMountActivity = () => {
            if (slot?.kind === 'cassette') {
                pulseDriveLed('cassette', opts.autostart ? 2400 : 900);
                if (opts.autostart) foley.cassetteLoadBurst();
            } else if (slot?.kind === 'floppy') {
                pulseDriveLed('floppy', opts.autostart ? 2200 : 850);
                if (opts.autostart) setTimeout(() => foley.floppySeek(5), 420);
            }
        };
        if (!powered && opts.autostart && exhibit.driver === 'libretro') {
            playMediaInsert(slot);
            triggerMountActivity();
            await powerOn({ slot: slotId, bytes, filename, disableCoreAutorun: Boolean(opts.disableCoreAutorun) });
            if (!powered) return;
            updateSlotLabel(slotId, filename);
            say(`Mounted & booting ${filename} in ${slot?.label || slotId}…`);
            return;
        }
        if (!powered) await powerOn();
        if (!powered) return;
        playMediaInsert(slot);
        triggerMountActivity();
        await driver.mountMedia(slotId, bytes, filename, opts);
        updateSlotLabel(slotId, filename);
        say(opts.autostart
            ? `Mounted & booting ${filename} in ${slot?.label || slotId}…`
            : `Mounted ${filename} in ${slot?.label || slotId}.`);
    }

    async function ejectFromSlot(slotId) {
        const slot = (exhibit.mediaSlots || []).find(s => s.id === slotId);
        playMediaEject(slot);
        await driver?.ejectMedia(slotId);
        const ejected = mountedItemsBySlot.get(slotId);
        if (ejected && currentLoadedItem?.id === ejected.itemId) currentLoadedItem = null;
        if (activeMultiDisk?.slotId === slotId) activeMultiDisk = null;
        mountedItemsBySlot.delete(slotId);
        updateSlotLabel(slotId, '');
        renderDiskSwapper();
        renderLibrary?.();
    }

    const personalCounts = { floppy: 0, cassette: 0, cartridge: 0 };
    const myMediaSummary = root.querySelector('[data-my-media-summary]');
    function updateMyMediaCounts(kind, count) {
        if (kind) personalCounts[kind] = count;
        const badge = kind ? root.querySelector(`[data-mm-count="${kind}"]`) : null;
        if (badge) badge.textContent = String(count);
        const total = personalCounts.floppy + personalCounts.cassette + personalCounts.cartridge;
        if (myMediaSummary) myMediaSummary.textContent = total > 0 ? `My Media (${total})` : 'My Media';
    }

    root.querySelector('[data-mm-tabs]')?.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-mm-tab]');
        if (!btn) return;
        const target = btn.dataset.mmTab;
        for (const b of root.querySelectorAll('[data-mm-tab]')) {
            b.setAttribute('aria-selected', String(b === btn));
        }
        for (const p of root.querySelectorAll('[data-mm-panel]')) {
            p.hidden = p.dataset.mmPanel !== target;
        }
    });

    const floppyMgr = hasFloppy ? attachPersonalMedia(root, exhibit, 'floppy', {
        mountSlot: mountIntoSlot,
        readSlot: slotId => driver?.readMedia(slotId),
        ejectSlot: ejectFromSlot,
        isRunning: () => powered,
        onCountChange: (_kind, n) => updateMyMediaCounts('floppy', n),
    }) : null;

    const cassetteMgr = hasCassette ? attachPersonalMedia(root, exhibit, 'cassette', {
        mountSlot: mountIntoSlot,
        readSlot: slotId => driver?.readMedia(slotId),
        ejectSlot: ejectFromSlot,
        isRunning: () => powered,
        onCountChange: (_kind, n) => updateMyMediaCounts('cassette', n),
    }) : null;

    async function powerOn(initialMedia = null) {
        if (powered) return;
        clearTimeout(guideTimer);
        if (guideDialog?.open) guideDialog.close();
        foley.powerSwitch(true);
        for (const btn of powerButtons) btn.disabled = true;
        try {
            const useCanvas = exhibit.driver === 'libretro';
            canvas.hidden = !useCanvas;
            coreHost.hidden = useCanvas;
            const livePrefs = loadMonitorPrefs();
            const driveAudioOn = livePrefs.driveAudio !== false;
            driver = await createEmulatorDriver(exhibit, {
                container: coreHost,
                driveAudio: driveAudioOn,
                hardwareConfig: hwConfig,
                onFrame(rgba, w, h) { crt.presentRgba(rgba, w, h); },
                onStatus: say,
                onDriveActivity(kindOrSlot, active) {
                    const kind = (kindOrSlot === 'cassette' || kindOrSlot === 'floppy')
                        ? kindOrSlot
                        : ((exhibit.mediaSlots || []).find(s => s.id === kindOrSlot)?.kind || null);
                    if (kind !== 'cassette' && kind !== 'floppy') return;
                    if (!active) {
                        setDriveLedHeld(kind, false);
                        return;
                    }
                    pulseDriveLed(kind, 900);
                    if (kind === 'cassette') foley.cassetteIO();
                    else foley.floppyIO();
                },
                onShortcut(action, payload) {
                    if (action === 'copy') handleClipboardCopy();
                    else if (action === 'paste') handleClipboardPaste(payload ?? null);
                },
            });
            await driver.start(initialMedia);
            driver.setMuted(Boolean(prefs.muted));
            powered = true;
            overlay.hidden = true;
            for (const btn of powerButtons) {
                btn.disabled = false;
                btn.setAttribute('aria-pressed', 'true');
                btn.querySelector('.power')?.classList.add('lit');
            }
            resetBtn.disabled = false;
            gamepads.start();
            floppyMgr?.refresh();
            cassetteMgr?.refresh();
            focusMachine();
        } catch (err) {
            for (const btn of powerButtons) btn.disabled = false;
            say(err.message || String(err));
            overlay.querySelector('[data-overlay-hint]').textContent = err.message || String(err);
        }
    }

    async function powerOff() {
        if (!powered) return;
        clearDriveLeds();
        foley.powerSwitch(false);
        await floppyMgr?.saveMounted();
        await cassetteMgr?.saveMounted();
        keyboard.paster.cancel();
        keyboard.releaseAll();
        gamepads.stop();
        driver?.destroy();
        driver = null;
        powered = false;
        currentLoadedItem = null;
        activeMultiDisk = null;
        mountedItemsBySlot.clear();
        renderDiskSwapper();
        renderLibrary?.();
        overlay.hidden = false;
        for (const btn of powerButtons) {
            btn.disabled = false;
            btn.setAttribute('aria-pressed', 'false');
            btn.querySelector('.power')?.classList.remove('lit');
        }
        resetBtn.disabled = true;
        floppyMgr?.refresh();
        cassetteMgr?.refresh();
        say(`${exhibit.name} powered off.`);
    }

    for (const btn of powerButtons) {
        btn.addEventListener('click', () => (powered ? powerOff() : powerOn()));
    }
    resetBtn.addEventListener('click', () => { driver?.reset(); say('Machine reset.'); });

    // Controls Cheatsheet popup (auto-opens on game load + reopenable from monitor bezel / CRT menu)
    function formatKeycapRow(keys) {
        return keys.map(k => (k === '+' || k === '–'
            ? `<span class="cs-sep">${escape(k)}</span>`
            : `<kbd class="cs-kbd">${escape(k)}</kbd>`)).join(' ');
    }

    function openControlsCheatsheet(item = currentLoadedItem) {
        if (!controlsDialog || !controlsBody) return;
        const sheet = getControlsCheatsheet(exhibit, item);
        const padState = gamepads.getState();
        const padCount = padState.connected.length;
        const files = item ? (stagedBySource.get(item.source) || []) : [];
        const art = item ? resolveArtwork(item, files) : null;
        const autoHideChecked = !shouldAutoShowControls();

        controlsBody.innerHTML = `
            <header class="cs-head">
                ${art ? `<img class="cs-thumb${art.isCover ? ' is-cover' : ''}" src="${escape(art.src)}" alt="">` : ''}
                <div class="cs-title-wrap">
                    <span class="cs-kicker">Controls Cheatsheet</span>
                    <h2>${escape(sheet.title)}</h2>
                    <p class="cs-sub">${escape(sheet.subtitle)}</p>
                </div>
                <button type="button" class="cs-x" data-controls-close aria-label="Close cheatsheet">×</button>
            </header>
            <div class="cs-rows" role="list">
                ${sheet.rows.map(([keys, desc]) => `
                    <div class="cs-row" role="listitem">
                        <div class="cs-keys">${formatKeycapRow(keys)}</div>
                        <div class="cs-desc">${escape(desc)}</div>
                    </div>
                `).join('')}
            </div>
            ${sheet.tip ? `<p class="cs-tip"><strong>Tip:</strong> ${escape(sheet.tip)}</p>` : ''}
            <div class="cs-gamepad${padCount > 0 ? ' is-connected' : ''}">
                <span class="cs-gp-badge">${padCount > 0 ? `🎮 Pad ${padCount} Ready` : '🎮 Gamepad Supported'}</span>
                <span class="cs-gp-note">${escape(sheet.gamepadNote)}</span>
            </div>
            <footer class="cs-foot">
                <label class="inline-check cs-check">
                    <input type="checkbox" data-controls-noauto ${autoHideChecked ? 'checked' : ''}>
                    Don’t auto-show on game load
                </label>
                <button type="button" class="button small primary" data-controls-close>Got it — Play!</button>
            </footer>
        `;

        if (controlsDialog.open) controlsDialog.close();
        controlsDialog.showModal();
        controlsBody.querySelector('.cs-foot [data-controls-close]')?.focus({ preventScroll: true });
    }

    function closeControlsCheatsheet() {
        const chk = controlsBody?.querySelector('[data-controls-noauto]');
        if (chk) setAutoShowControls(!chk.checked);
        if (controlsDialog?.open) controlsDialog.close();
        focusMachine();
    }

    controlsBtn?.addEventListener('click', () => openControlsCheatsheet(currentLoadedItem));
    controlsBody?.addEventListener('click', ev => {
        if (ev.target.closest('[data-controls-close]')) closeControlsCheatsheet();
    });
    controlsBody?.addEventListener('change', ev => {
        const chk = ev.target.closest('[data-controls-noauto]');
        if (chk) setAutoShowControls(!chk.checked);
    });
    controlsDialog?.addEventListener('click', ev => {
        if (ev.target === controlsDialog) closeControlsCheatsheet();
    });
    controlsDialog?.addEventListener('cancel', ev => {
        ev.preventDefault();
        closeControlsCheatsheet();
    });

    // Quick Start tutorial popup (with "Don't show again" persistence)
    const guideNoShow = root.querySelector('[data-guide-noshow]');
    const guideNoShowAll = root.querySelector('[data-guide-noshow-all]');
    function closeGuide() {
        clearTimeout(guideTimer);
        if (guideNoShow?.checked) setGuideDismissed(exhibit.id, true, false);
        if (guideNoShowAll?.checked) setGuideDismissed(exhibit.id, true, true);
        guideDialog?.close();
    }
    guideBtn?.addEventListener('click', () => guideDialog?.showModal());
    root.querySelector('[data-guide-close]')?.addEventListener('click', closeGuide);
    guideDialog?.addEventListener('click', ev => { if (ev.target === guideDialog) closeGuide(); });
    if (shouldShowGuide(exhibit.id) && !navigator.webdriver) {
        guideTimer = setTimeout(() => { if (!powered && guideDialog && !guideDialog.open) guideDialog.showModal(); }, 250);
    }

    // Copy BASIC program or screen text/image to host clipboard (Super+C / Ctrl+Shift+C / CRT menu)
    async function handleClipboardCopy() {
        if (!powered || !driver) {
            say(`Power on ${exhibit.name} first to copy BASIC or screen contents.`);
            return;
        }
        try {
            const extracted = await driver.extractText?.();
            if (extracted?.text) {
                await navigator.clipboard.writeText(extracted.text);
                say(`Copied ${extracted.kind} (${extracted.text.length} chars) to host clipboard.`);
                return;
            }
            if (exhibit.driver === 'libretro' && window.ClipboardItem && navigator.clipboard?.write) {
                const blob = await crt.capturePng();
                await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                say('Copied CRT screen image to host clipboard.');
                return;
            }
            say('Direct RAM text extraction is supported on Commodore BASIC systems; use CRT → Save Screenshot for bitmap screens.');
        } catch (err) {
            say(`Clipboard copy blocked: ${err.message || err}`);
        }
    }

    async function typeTextIntoMachine(text, speed = 35) {
        if (!text) return 0;
        if (!powered) await powerOn();
        if (!powered || !driver) return 0;
        if (driver.typeText) {
            const clean = normalizePasteText(exhibit.keyboard, text);
            driver.typeText(clean);
            say(`Pasted ${clean.length} characters into ${exhibit.name}.`);
            focusMachine();
            return clean.length;
        }
        say(`Pasting ${text.length} characters into ${exhibit.name}…`);
        const sent = await keyboard.paster.paste(text, {
            charDelayMs: speed,
            lineDelayMs: speed * 4,
            onProgress(done, total) {
                if (pasteDialog.open) pasteProgress.textContent = `Typing ${done} / ${total}…`;
            },
        });
        say(`Pasted ${sent} characters into ${exhibit.name}.`);
        focusMachine();
        return sent;
    }

    async function handleClipboardPaste(directText = null) {
        if (!powered) {
            say(`Power on ${exhibit.name} first to paste text or BASIC.`);
            return;
        }
        if (typeof directText === 'string' && directText.length > 0) {
            await typeTextIntoMachine(directText);
            return;
        }
        try {
            const clip = await navigator.clipboard?.readText?.();
            if (clip && clip.length > 0) {
                await typeTextIntoMachine(clip);
                return;
            }
        } catch { /* fall back to Paste modal */ }
        pasteProgress.textContent = '';
        if (!pasteDialog.open) pasteDialog.showModal();
    }

    function isEditableTarget(el) {
        return Boolean(el && (el.closest?.('input, textarea, select, [contenteditable="true"]') || el.isContentEditable));
    }

    function hasOpenModalDialog() {
        return Boolean(root.querySelector('dialog[open]'));
    }

    function onGlobalKeyDown(event) {
        if (!powered || visualKeyboard.isCapturingRemap() || hasOpenModalDialog() || isEditableTarget(event.target)) return;
        const isSuper = event.metaKey && !event.ctrlKey && !event.altKey;
        const isCtrlShift = event.ctrlKey && event.shiftKey && !event.altKey && !event.metaKey;
        if (!isSuper && !isCtrlShift) return;
        if (event.code === 'KeyV') {
            event.preventDefault();
            event.stopPropagation();
            handleClipboardPaste();
        } else if (event.code === 'KeyC') {
            event.preventDefault();
            event.stopPropagation();
            handleClipboardCopy();
        }
    }

    function onGlobalPaste(event) {
        if (!powered || visualKeyboard.isCapturingRemap() || hasOpenModalDialog() || isEditableTarget(event.target)) return;
        const text = event.clipboardData?.getData('text/plain');
        if (!text) return;
        event.preventDefault();
        handleClipboardPaste(text);
    }

    window.addEventListener('keydown', onGlobalKeyDown, true);
    document.addEventListener('paste', onGlobalPaste);
    kbToggleBtn.addEventListener('click', () => {
        const opening = vkPanel.hidden;
        if (opening) {
            for (const d of drawers) d.open = false;
        } else {
            visualKeyboard.setFlipped(false);
        }
        vkPanel.hidden = !vkPanel.hidden;
        kbToggleBtn.setAttribute('aria-pressed', String(!vkPanel.hidden));
    });
    kbModeSelect.addEventListener('change', () => {
        keyboard.setMode(kbModeSelect.value);
        say(`Keyboard mode: ${kbModeSelect.value}.`);
    });

    // Joystick toolbar events
    root.querySelector('[data-joy-swap]')?.addEventListener('click', () => {
        gamepads.swapPorts();
        const port = gamepads.getState().port;
        if (exhibit.driver === 'libretro' && exhibit.family === 'Commodore') {
            driver?.setOption?.('vice_joyport', String(port));
        }
        say(`Primary joystick routed to Port ${port}.`);
    });
    root.querySelector('[data-joy-mode]')?.addEventListener('change', ev => {
        gamepads.setMode(ev.target.value);
        if (exhibit.core === 'fuse') {
            const map = { kempston: 'Kempston', sinclair1: 'Sinclair 1', sinclair2: 'Sinclair 2', cursor: 'Cursor' };
            if (map[ev.target.value]) driver?.setOption?.('fuse_joypad_a', map[ev.target.value]);
        }
        say(`Joystick mode set to ${ev.target.value}.`);
    });
    root.querySelector('[data-joy-autofire]')?.addEventListener('change', ev => {
        gamepads.setAutofire(ev.target.checked);
    });

    // Keyboard capture on CRT screen (Super+C/V and Ctrl+Shift+C/V handled by onGlobalKeyDown)
    screenBox.addEventListener('keydown', event => {
        if (!powered || visualKeyboard.isCapturingRemap()) return;
        if (keyboard.handleKeyDown(event)) event.preventDefault();
    });
    screenBox.addEventListener('keyup', event => {
        if (!powered || visualKeyboard.isCapturingRemap()) return;
        if (keyboard.handleKeyUp(event)) event.preventDefault();
    });
    screenBox.addEventListener('blur', () => keyboard.releaseAll());

    // Drag & drop local disk/tape/cartridge onto CRT
    screenBox.addEventListener('dragover', ev => { ev.preventDefault(); screenBox.classList.add('dropping'); });
    screenBox.addEventListener('dragleave', () => screenBox.classList.remove('dropping'));
    screenBox.addEventListener('drop', async ev => {
        ev.preventDefault();
        screenBox.classList.remove('dropping');
        const file = ev.dataTransfer?.files?.[0];
        if (!file) return;
        const ext = file.name.split('.').pop()?.toLowerCase();
        const slot = (exhibit.mediaSlots || []).find(s => s.formats.includes(ext)) || exhibit.mediaSlots?.[0];
        if (!slot) return;
        const bytes = new Uint8Array(await file.arrayBuffer());
        await mountIntoSlot(slot.id, bytes, file.name);
    });

    // Local file pickers & eject buttons
    for (const input of root.querySelectorAll('[data-slot-file]')) {
        input.addEventListener('change', async () => {
            const file = input.files?.[0];
            if (!file) return;
            const bytes = new Uint8Array(await file.arrayBuffer());
            await mountIntoSlot(input.dataset.slotFile, bytes, file.name);
            input.value = '';
        });
    }
    for (const btn of root.querySelectorAll('[data-slot-eject]')) {
        btn.addEventListener('click', async () => {
            await ejectFromSlot(btn.dataset.slotEject);
            say('Media ejected.');
        });
    }

    // Quick commands (e.g. LOAD "*",8,1 / *CAT / RUN"")
    for (const btn of root.querySelectorAll('[data-quick-cmd]')) {
        btn.addEventListener('click', async () => {
            const cmd = exhibit.quickCommands[Number(btn.dataset.quickCmd)];
            if (!cmd) return;
            for (const d of drawers) d.open = false;
            const coldBoot = !powered;
            if (coldBoot) {
                await powerOn();
                if (!powered) return;
                say(`Booting ${exhibit.name} before sending "${cmd.label}"…`);
                const bootWaitMs = exhibit.driver === 'webmsx' ? 4800
                    : ['c128', 'atari-800xl'].includes(exhibit.id) ? 3800
                    : 2800;
                await new Promise(r => setTimeout(r, bootWaitMs));
            }
            say(`Sending quick command: ${cmd.label}`);
            screenBox.focus({ preventScroll: true });
            if (cmd.special === 'spectrum-load') {
                // In 48K BASIC K-mode: J = LOAD, Sym+P twice = ""
                driver.sendKey('KeyJ', true, { key: 'j' }); await new Promise(r => setTimeout(r, 55)); driver.sendKey('KeyJ', false, { key: 'j' });
                await keyboard.paster.paste('""\n', { charDelayMs: 65 });
            } else if (cmd.special === 'spectrum128-basic') {
                // On Spectrum +3 main menu: Down arrow moves from Loader -> +3 BASIC, Enter enters BASIC
                driver.sendKey('ArrowDown', true, { key: 'ArrowDown' }); await new Promise(r => setTimeout(r, 80)); driver.sendKey('ArrowDown', false, { key: 'ArrowDown' });
                await new Promise(r => setTimeout(r, 140));
                driver.sendKey('Enter', true, { key: 'Enter' }); await new Promise(r => setTimeout(r, 80)); driver.sendKey('Enter', false, { key: 'Enter' });
            } else if (cmd.special === 'bbc-autoboot') {
                driver.sendKey('ShiftLeft', true, { key: 'Shift', shift: true }); driver.sendKey('F12', true, { key: 'F12', shift: true });
                await new Promise(r => setTimeout(r, 120));
                driver.sendKey('F12', false, { key: 'F12', shift: true }); driver.sendKey('ShiftLeft', false, { key: 'Shift', shift: false });
            } else if (cmd.special === 'plus4-office') {
                driver.sendKey('F1', true, { key: 'F1' }); await new Promise(r => setTimeout(r, 80)); driver.sendKey('F1', false, { key: 'F1' });
            } else if (cmd.text) {
                if (driver.typeText) driver.typeText(normalizePasteText(exhibit.keyboard, cmd.text));
                else await keyboard.paster.paste(cmd.text, { charDelayMs: 60, lineDelayMs: cmd.lineDelayMs || 260 });
            }
            screenBox.focus({ preventScroll: true });
        });
    }

    // Paste BASIC / Clipboard modal (opened from CRT menu or clipboard fallback)
    root.querySelector('[data-paste-clipboard]').addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            pasteForm.elements.text.value = text;
            pasteProgress.textContent = `Loaded ${text.length} characters from clipboard.`;
        } catch {
            pasteProgress.textContent = 'Clipboard read blocked by browser; paste manually into the box above (Ctrl+V).';
        }
    });
    root.querySelector('[data-paste-cancel]').addEventListener('click', () => {
        keyboard.paster.cancel();
        pasteDialog.close();
    });
    pasteForm.addEventListener('submit', async ev => {
        ev.preventDefault();
        const text = pasteForm.elements.text.value;
        const speed = Number(pasteForm.elements.speed.value) || 35;
        if (!text.trim()) return;
        if (!powered) await powerOn();
        if (driver.typeText) {
            const clean = normalizePasteText(exhibit.keyboard, text);
            driver.typeText(clean);
            pasteProgress.textContent = `Typed ${clean.length} characters.`;
            setTimeout(() => { if (pasteDialog.open) pasteDialog.close(); screenBox.focus({ preventScroll: true }); }, 250);
            return;
        }
        pasteProgress.textContent = `Typing 0 / ${text.length}…`;
        const sent = await keyboard.paster.paste(text, {
            charDelayMs: speed,
            lineDelayMs: speed * 4,
            onProgress(done, total) { pasteProgress.textContent = `Typing ${done} / ${total}…`; },
        });
        pasteProgress.textContent = `Typed ${sent} characters.`;
        setTimeout(() => { if (pasteDialog.open) pasteDialog.close(); screenBox.focus({ preventScroll: true }); }, 300);
    });

    // Monitor menu actions & Display settings
    crtEl.addEventListener('click', async ev => {
        const btn = ev.target.closest('[data-monitor]');
        if (!btn) return;
        const cmd = btn.dataset.monitor;
        menu.open = false;
        if (cmd === 'paste') {
            pasteProgress.textContent = '';
            pasteDialog.showModal();
        } else if (cmd === 'copy') {
            await handleClipboardCopy();
        } else if (cmd === 'controls') {
            openControlsCheatsheet(currentLoadedItem);
        } else if (cmd === 'settings') {
            settingsDialog.showModal();
        } else if (cmd === 'fullscreen') {
            await crtEl.requestFullscreen?.();
        } else if (cmd === 'screenshot') {
            const png = await crt.capturePng();
            download(png, `${exhibit.id}-${new Date().toISOString().replace(/[:.]/g, '-')}.png`);
            say('Screenshot saved.');
        } else if (cmd === 'save-state') {
            if (!driver?.supportsSaveState) { say('Save states are not supported by this core.'); return; }
            const state = await driver.saveState();
            if (!state) { say('Unable to capture save state.'); return; }
            await saveStateStore(exhibit.id, { bytes: state });
            say(`Session state saved (${Math.round(state.byteLength / 1024)} KB).`);
        } else if (cmd === 'load-state') {
            if (!driver?.supportsSaveState) { say('Save states are not supported by this core.'); return; }
            const saved = await saveStateStore(exhibit.id);
            if (!saved?.bytes) { say('No saved state found for this machine.'); return; }
            const ok = await driver.loadState(new Uint8Array(saved.bytes));
            say(ok ? 'Saved state restored.' : 'Failed to restore saved state.');
        } else if (cmd === 'clear-states') {
            await clearSaveStates(exhibit.id);
            say('Cleared saved states for this machine.');
        }
    });

    settingsDialog.querySelector('form').addEventListener('change', ev => {
        const els = ev.currentTarget.elements;
        const nextPrefs = {
            phosphor: els.phosphor.value,
            scaling: els.scaling.value,
            curvature: els.curvature.checked,
            scanlines: els.scanlines.checked,
            muted: els.muted.checked,
            driveAudio: els.driveAudio.checked,
        };
        saveMonitorPrefs(nextPrefs);
        const effPhosphor = nextPrefs.phosphor === 'auto' ? defaultPhosphor : nextPrefs.phosphor;
        crtEl.dataset.phosphor = effPhosphor;
        crt.setOptions({
            curvature: nextPrefs.curvature,
            scanlines: nextPrefs.scanlines,
            phosphor: effPhosphor,
            scaling: nextPrefs.scaling,
        });
        driver?.setMuted(nextPrefs.muted);
        driver?.setDriveAudioEnabled?.(nextPrefs.driveAudio);
        foley.setEnabled({
            floppy: nextPrefs.driveAudio,
            cassette: nextPrefs.driveAudio,
            cartridge: nextPrefs.driveAudio,
            power: true,
        });
    });

    // Personal ROM Cartridges inside My Media & Unified Software Library carousel
    const personalCartGrid = root.querySelector('[data-personal-carts]');
    const cartUploadForm = root.querySelector('[data-cart-upload]');
    const cartSlot = (exhibit.mediaSlots || []).find(s => s.kind === 'cartridge');

    const libCarousel = attachShelfCarousel(root.querySelector('[data-lib-carousel]'));
    const hwCarousel = attachShelfCarousel(root.querySelector('[data-hw-carousel]'));
    for (const d of drawers) {
        d.addEventListener('toggle', () => {
            if (!d.open) return;
            libCarousel.refresh();
            hwCarousel.refresh();
        });
    }

    async function launchLibraryItem(item, fileIdx = 0) {
        const files = stagedBySource.get(item?.source) || [];
        const entry = files[fileIdx];
        if (!item || !entry) return;
        const already = findMountedSlotForItem(item.id);
        if (already && already.fileIdx === fileIdx && powered) {
            await ejectFromSlot(already.slotId);
            say(`Ejected ${item.name}.`);
            return;
        }
        // If another disk of the same multi-disk title is already running, hot-swap instead of rebooting!
        if (already && already.fileIdx !== fileIdx && powered && files.length > 1) {
            for (const d of drawers) d.open = false;
            activeMultiDisk = { item, slotId: already.slotId, files, activeIdx: already.fileIdx };
            await hotSwapDisk(fileIdx);
            return;
        }
        // Close drawers immediately so the user sees the CRT boot/load without obstruction
        for (const d of drawers) d.open = false;
        if (item.joystick?.port) gamepads.setPort(item.joystick.port);
        if (item.joystick?.mode) gamepads.setMode(item.joystick.mode);
        say(`Downloading ${item.name}…`);
        const resolvedUrl = mediaUrl(entry.url);
        let bytes = diskBytesCache.get(resolvedUrl);
        if (!bytes) {
            const resp = await fetch(resolvedUrl);
            if (!resp.ok) { say(`Could not fetch ${entry.url}.`); return; }
            bytes = new Uint8Array(await resp.arrayBuffer());
            if (files.length > 1) diskBytesCache.set(resolvedUrl, bytes);
        }
        const ext = (entry.filename || entry.url).split('.').pop()?.toLowerCase();
        const slot = (exhibit.mediaSlots || []).find(s => s.formats.includes(ext)) || exhibit.mediaSlots?.[0];
        const hasBootCmd = Boolean(item.bootCommand);
        await mountIntoSlot(slot.id, bytes, entry.filename || `${item.id}.${ext}`, {
            autostart: true,
            disableCoreAutorun: hasBootCmd,
            mediaUrl: resolvedUrl,
        });
        mountedItemsBySlot.set(slot.id, { itemId: item.id, fileIdx });
        currentLoadedItem = item;
        activeMultiDisk = files.length > 1 ? { item, slotId: slot.id, files, activeIdx: fileIdx } : null;
        renderDiskSwapper();
        renderLibrary();
        for (const d of drawers) d.open = false;
        const isGame = normalizeSoftwareCategory(item) === 'Game';
        if (isGame && shouldAutoShowControls() && !navigator.webdriver) {
            openControlsCheatsheet(item);
        } else {
            focusMachine();
        }
        if (hasBootCmd && powered) {
            say(`Booting ${item.name} (${item.bootCommand.trim()})…`);
            await new Promise(r => setTimeout(r, 1700));
            if (powered && driver) {
                if (driver.typeText) driver.typeText(normalizePasteText(exhibit.keyboard, item.bootCommand));
                else await keyboard.paster.paste(item.bootCommand, { charDelayMs: 55, lineDelayMs: 220 });
                screenBox.focus({ preventScroll: true });
            }
        }
    }

    function renderBoxartCard(item, { isCart = false } = {}) {
        const files = stagedBySource.get(item.source) || [];
        const cat = normalizeSoftwareCategory(item);
        const art = resolveArtwork(item, files);
        const mounted = findMountedSlotForItem(item.id);
        const isMounted = Boolean(mounted && powered);
        const fext = (files[0]?.ext || '').toLowerCase();
        const mediaKind = CART_EXTS.has(fext) || item.kind === 'Cartridge'
            ? 'CART'
            : ['tap', 't64', 'tzx', 'cas', 'cdt', 'uef', 'p', '81', 'wav'].includes(fext) || item.kind === 'Cassette'
                ? 'TAPE'
                : 'DISK';
        const ready = files.length > 0;
        const attrKey = isCart ? 'data-mount-cart' : 'data-mount-lib';
        return `<article class="boxart-card${isMounted ? ' is-mounted' : ''}${ready ? ' is-ready' : ' is-archive'}${art.isCover ? ' has-cover' : ' is-placeholder'}" role="listitem" tabindex="${ready ? '0' : '-1'}" data-carousel-card ${ready ? `${attrKey}="${escape(item.id)}" data-file-idx="${mounted?.fileIdx ?? 0}"` : ''} aria-pressed="${isMounted ? 'true' : 'false'}" title="${escape(item.name)} — ${isMounted ? 'Click to eject' : ready ? 'Click to mount & boot' : 'Drop local file onto CRT'}">
            <img class="boxart-img" src="${escape(art.src)}" alt="${escape(item.name)}" loading="lazy">
            ${!art.isCover ? `<div class="boxart-media-stamp" aria-hidden="true"><span>${escape(item.name)}</span></div>` : ''}
            <div class="boxart-top">
                <span class="boxart-pill">${item.year} · ${mediaKind}</span>
                ${isMounted
                    ? '<span class="boxart-pill boxart-pill-mounted">● MOUNTED</span>'
                    : ready
                        ? `<span class="boxart-pill boxart-pill-cat">${escape(cat)}</span>`
                        : '<span class="boxart-pill boxart-pill-dim">LOCAL</span>'}
            </div>
            <div class="boxart-overlay">
                <h4 class="boxart-title">${escape(item.name)}</h4>
                <p class="boxart-desc">${escape(item.note)}</p>
                ${files.length > 1
                    ? `<div class="boxart-disks">${files.map((_, i) => `<button type="button" class="boxart-disk-btn${isMounted && mounted.fileIdx === i ? ' is-active' : ''}" ${attrKey}="${escape(item.id)}" data-file-idx="${i}">Disk ${i + 1}</button>`).join('')}</div>`
                    : `<span class="boxart-cta">${isMounted ? '● Mounted — Click to Eject' : ready ? (isCart ? 'Click to Insert & Boot' : 'Click to Mount & Boot') : `Drop .${escape(item.kind.toLowerCase())} onto CRT`}</span>`}
            </div>
        </article>`;
    }

    // Hardware Expansion Cards Carousel
    const hwGrid = root.querySelector('[data-hw-grid]');
    const hwSummary = root.querySelector('[data-hw-summary]');
    const hwApplyBtn = root.querySelector('[data-hw-apply]');
    const hwResetBtn = root.querySelector('[data-hw-reset]');

    function renderHardwareSlots() {
        if (!hwGrid || !hwSlots.length) return;
        const activeCount = countActiveOptionalCards(exhibit.id, hwConfig);
        if (hwSummary) hwSummary.textContent = activeCount > 0 ? `Expansion Cards (${activeCount})` : 'Expansion Cards';
        if (hwApplyBtn) hwApplyBtn.hidden = !(powered && hwDirty);
        hwGrid.innerHTML = hwSlots.map(slot => {
            const val = hwConfig[slot.id] ?? slot.defaultValue;
            const isDefault = val === slot.defaultValue;
            const installed = slot.kind === 'toggle' ? Boolean(val) : !isDefault;
            const statusPill = slot.kind === 'toggle'
                ? (val ? '<span class="boxart-pill boxart-pill-mounted">● INSTALLED</span>' : '<span class="boxart-pill boxart-pill-dim">OFF</span>')
                : (isDefault ? '<span class="boxart-pill boxart-pill-cat">SAFE DEFAULT</span>' : '<span class="boxart-pill boxart-pill-mounted">● CUSTOM</span>');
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
                        ? `<span class="boxart-cta">${val ? '● Installed — Click to Remove' : 'Click to Install Card'}</span>`
                        : `<div class="hw-select-wrap"><select data-hw-slot="${escape(slot.id)}" aria-label="${escape(slot.name)}">${slot.options.map(o => `<option value="${escape(o.value)}" ${o.value === val ? 'selected' : ''}>${escape(o.label)}</option>`).join('')}</select></div>`}
                </div>
            </article>`;
        }).join('');
        hwCarousel.refresh();
    }

    function applyHardwareSlotChange(slot, nextVal) {
        hwConfig = { ...hwConfig, [slot.id]: nextVal };
        saveHardwareConfig(exhibit.id, hwConfig);
        hwDirty = true;
        if (slot.kind === 'toggle') {
            if (nextVal) foley.cartridgeInsert();
            else foley.cartridgeEject();
        }
        renderHardwareSlots();
        say(powered
            ? `Updated ${slot.name}. Click "Apply & Reboot" in Expansion Cards to power-cycle with the new hardware.`
            : `Updated ${slot.name} — ready for next Power On.`);
    }

    hwGrid?.addEventListener('click', ev => {
        if (ev.target.closest('select')) return;
        const card = ev.target.closest('[data-hw-toggle]');
        if (!card) return;
        const slot = hwSlots.find(s => s.id === card.dataset.hwToggle);
        if (!slot) return;
        const cur = hwConfig[slot.id] ?? slot.defaultValue;
        applyHardwareSlotChange(slot, !cur);
    });
    hwGrid?.addEventListener('keydown', ev => {
        if (ev.target.closest('select')) return;
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        const card = ev.target.closest('[data-hw-toggle]');
        if (!card) return;
        ev.preventDefault();
        card.click();
    });
    hwGrid?.addEventListener('change', ev => {
        const el = ev.target.closest('[data-hw-slot]');
        if (!el) return;
        const slot = hwSlots.find(s => s.id === el.dataset.hwSlot);
        if (!slot) return;
        applyHardwareSlotChange(slot, el.value);
    });
    hwApplyBtn?.addEventListener('click', async () => {
        hwDirty = false;
        for (const d of drawers) d.open = false;
        if (powered) {
            await powerOff();
            await powerOn();
            say(`Rebooted ${exhibit.name} with updated expansion hardware.`);
        }
        renderHardwareSlots();
    });
    hwResetBtn?.addEventListener('click', async () => {
        hwConfig = resetHardwareConfig(exhibit.id);
        hwDirty = powered;
        renderHardwareSlots();
        say(powered
            ? 'Restored compatibility-safe hardware defaults. Click "Apply & Reboot" to apply.'
            : 'Restored compatibility-safe hardware defaults.');
    });
    renderHardwareSlots();

    async function renderPersonalCarts() {
        if (!personalCartGrid || !cartSlot) return;
        const compat = new Set(cartSlot.formats);
        const saved = (await mediaStore()).filter(m => m.kind === 'cartridge' && compat.has(m.ext));
        saved.sort((a, b) => a.name.localeCompare(b.name));
        updateMyMediaCounts('cartridge', saved.length);
        personalCartGrid.innerHTML = saved.map(rec => `
            <article class="skeuo-media skeuo-cart">
                <div class="cart-shell" aria-hidden="true"><span class="cart-ribs"></span><span class="cart-tag">.${escape(rec.ext.toUpperCase())}</span><span class="cart-ribs"></span></div>
                <div class="skeuo-label cart-label">
                    <div class="media-card-head">
                        <strong>${escape(rec.name)}</strong>
                        <span class="badge">${Math.max(1, Math.round((rec.image?.byteLength || 0) / 1024))} KB</span>
                    </div>
                    <p class="media-card-meta">Personal ROM saved in browser</p>
                </div>
                <div class="media-buttons">
                    <button type="button" class="button small primary" data-user-cart-boot="${escape(rec.id)}">Insert &amp; Boot</button>
                    <button type="button" class="button small" data-user-cart-del="${escape(rec.id)}">Delete</button>
                </div>
                <div class="cart-pins" aria-hidden="true"></div>
            </article>
        `).join('');
    }
    personalCartGrid?.addEventListener('click', async ev => {
        const bootBtn = ev.target.closest('[data-user-cart-boot]');
        if (bootBtn) {
            const rec = await mediaStore(bootBtn.dataset.userCartBoot);
            if (!rec || !cartSlot) return;
            for (const d of drawers) d.open = false;
            await mountIntoSlot(cartSlot.id, new Uint8Array(rec.image), `${rec.name}.${rec.ext}`, { autostart: true });
            screenBox.focus({ preventScroll: true });
            return;
        }
        const delBtn = ev.target.closest('[data-user-cart-del]');
        if (delBtn && window.confirm('Delete this saved cartridge?')) {
            await mediaStore(delBtn.dataset.userCartDel, () => undefined);
            await renderPersonalCarts();
        }
    });
    cartUploadForm?.addEventListener('submit', async ev => {
        ev.preventDefault();
        const file = cartUploadForm.elements.file?.files?.[0];
        if (!file || !cartSlot) return;
        const ext = file.name.split('.').pop()?.toLowerCase() || 'rom';
        const name = file.name.replace(/\.[^.]+$/, '').slice(0, 40);
        const bytes = new Uint8Array(await file.arrayBuffer());
        const id = crypto.randomUUID();
        await mediaStore(id, () => ({ id, kind: 'cartridge', name, ext, image: bytes, createdAt: Date.now(), updatedAt: Date.now() }));
        cartUploadForm.reset();
        await renderPersonalCarts();
        for (const d of drawers) d.open = false;
        await mountIntoSlot(cartSlot.id, bytes, file.name, { autostart: true });
        screenBox.focus({ preventScroll: true });
    });
    renderPersonalCarts();

    // Unified Software Library filtering & 1-click mount (ordered Ready -> Cartridges -> Floppies -> Cassettes -> Cover Art)
    let activeCat = 'all';
    let activeMedia = 'all';
    const libGrid = root.querySelector('[data-lib-grid]');
    const libSearch = root.querySelector('[data-lib-search]');

    function kindPriority(item) {
        const mk = resolveMediaKind(item);
        if (mk === 'Cartridge') return 0;
        if (mk === 'Cassette') return 2;
        return 1;
    }

    function renderLibrary({ resetScroll = false } = {}) {
        if (!libGrid) return;
        const q = (libSearch?.value || '').trim().toLowerCase();
        const filtered = allTitles.filter(item => {
            const cat = normalizeSoftwareCategory(item);
            const mk = resolveMediaKind(item);
            if (activeMedia !== 'all' && mk !== activeMedia) return false;
            if (activeCat !== 'all' && cat !== activeCat) return false;
            if (q && !`${item.name} ${item.note} ${cat} ${mk}`.toLowerCase().includes(q)) return false;
            return true;
        }).sort((a, b) => {
            const ra = (stagedBySource.get(a.source)?.length || 0) > 0 ? 0 : 1;
            const rb = (stagedBySource.get(b.source)?.length || 0) > 0 ? 0 : 1;
            if (ra !== rb) return ra - rb;
            const kp = kindPriority(a) - kindPriority(b);
            if (kp !== 0) return kp;
            const ba = boxartSet.has(a.id) ? 0 : 1;
            const bb = boxartSet.has(b.id) ? 0 : 1;
            return ba - bb;
        });
        libGrid.innerHTML = filtered.map(item => renderBoxartCard(item, { isCart: isCartridgeTitle(item) })).join('')
            || '<p class="floppy-empty">No matching titles for this filter.</p>';
        if (resetScroll) libGrid.scrollTo({ left: 0, behavior: 'smooth' });
        libCarousel.refresh();
    }

    root.querySelector('[data-lib-media-tabs]')?.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-media]');
        if (!btn) return;
        activeMedia = btn.dataset.media;
        for (const b of root.querySelectorAll('[data-media]')) b.setAttribute('aria-pressed', String(b === btn));
        renderLibrary({ resetScroll: true });
    });
    root.querySelector('[data-lib-tabs]')?.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-cat]');
        if (!btn) return;
        activeCat = btn.dataset.cat;
        for (const b of root.querySelectorAll('[data-cat]')) b.setAttribute('aria-pressed', String(b === btn));
        renderLibrary({ resetScroll: true });
    });
    libSearch?.addEventListener('input', () => renderLibrary({ resetScroll: true }));
    libGrid?.addEventListener('click', async ev => {
        const target = ev.target.closest('[data-mount-lib], [data-mount-cart]');
        if (!target) return;
        const id = target.dataset.mountLib || target.dataset.mountCart;
        const item = allTitles.find(t => t.id === id);
        await launchLibraryItem(item, Number(target.dataset.fileIdx) || 0);
    });
    libGrid?.addEventListener('keydown', ev => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        const card = ev.target.closest('[data-mount-lib], [data-mount-cart]');
        if (!card) return;
        ev.preventDefault();
        card.click();
    });
    renderLibrary();

    let unmounted = false;
    function unmount() {
        if (unmounted) return;
        unmounted = true;
        clearTimeout(guideTimer);
        window.removeEventListener('beforeunload', unmount);
        window.removeEventListener('keydown', onGlobalKeyDown, true);
        document.removeEventListener('paste', onGlobalPaste);
        floppyMgr?.saveMounted();
        cassetteMgr?.saveMounted();
        keyboard.paster.cancel();
        keyboard.releaseAll();
        gamepads.destroy();
        driver?.destroy();
        driver = null;
        libCarousel.destroy();
        hwCarousel.destroy();
        resizeObserver.disconnect();
        backdropHandle?.destroy();
        crt.destroy();
        foley.destroy();
    }

    window.addEventListener('beforeunload', unmount);
    return { unmount };
}

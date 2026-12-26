// Personal media manager supporting both "My Floppies" and "My Cassettes" stored in IndexedDB.
import { MEDIA_PRESETS, presetsForExhibit } from './media-formats/index.js';
import { download, mediaStore } from './storage.js';

const CHANNEL_NAME = 'infinite-8bit-personal-media';

export function personalMediaDrawerMarkup(exhibit, kind) {
    const presets = presetsForExhibit(exhibit, kind);
    if (!presets.length) return '';
    const isTape = kind === 'cassette';
    const title = isTape ? 'cassette' : 'floppy';
    const placeholder = isTape ? 'My BASIC Tape' : 'My Work Disk';
    const banner = isTape ? '/assets/media-cassette.webp' : '/assets/media-floppy.webp';
    const bannerDesc = isTape
        ? 'Blank & personal data cassettes saved in your browser — record BASIC programs or swap tapes anytime.'
        : 'Blank & personal formatted floppy disks saved in your browser — save files inside the machine and Save & Eject.';
    return `<div class="media-banner ${isTape ? 'is-tape' : 'is-floppy'}">
        <img src="${banner}" alt="Classic 8-bit ${title} media" loading="lazy">
        <div class="media-banner-copy">
            <h3>${isTape ? 'Personal Data Cassettes' : 'Personal Floppy Disks'}</h3>
            <p>${bannerDesc}</p>
        </div>
    </div>
    <form data-personal-create="${kind}" class="floppy-create">
        <label>${isTape ? 'Tape label' : 'Disk name'} <input name="name" maxlength="40" placeholder="${placeholder}"></label>
        <label>Format <select name="preset">${presets.map(p => `<option value="${p.id}">${p.label}</option>`).join('')}</select></label>
        <label>Import local file (optional) <input name="files" type="file" ${isTape ? '' : 'multiple'}></label>
        <div class="media-buttons">
            <button class="button small primary" type="submit">Create ${title}</button>
            <button class="button small" type="submit" name="mount" value="1">Create &amp; mount</button>
        </div>
    </form>
    <p data-personal-status="${kind}" aria-live="polite">Saved in your browser (IndexedDB). Changes written inside the machine persist when you Save &amp; Eject.</p>
    <div class="media-rack" data-personal-list="${kind}"></div>`;
}

export function attachPersonalMedia(root, exhibit, kind, { mountSlot, readSlot, ejectSlot, isRunning, onCountChange }) {
    const form = root.querySelector(`[data-personal-create="${kind}"]`);
    const list = root.querySelector(`[data-personal-list="${kind}"]`);
    const status = root.querySelector(`[data-personal-status="${kind}"]`);
    if (!form || !list || !status) return { refresh() {}, saveMounted: async () => {} };

    const slots = (exhibit.mediaSlots || []).filter(s => s.kind === kind);
    const presets = presetsForExhibit(exhibit, kind);
    const compatibleExts = new Set(slots.flatMap(s => s.formats));
    const mountedBySlot = new Map(); // slotId -> recordId
    const channel = new BroadcastChannel(CHANNEL_NAME);

    const say = msg => { status.textContent = msg; };

    function makeButton(label, onClick, disabled = false) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'button small';
        btn.textContent = label;
        btn.disabled = disabled;
        btn.addEventListener('click', async () => {
            try { await onClick(); }
            catch (err) { say(err.message || String(err)); }
        });
        return btn;
    }

    async function render() {
        const all = (await mediaStore()).filter(item => item.kind === kind);
        all.sort((a, b) => a.name.localeCompare(b.name));
        onCountChange?.(kind, all.length);
        if (!all.length) {
            list.innerHTML = `<p class="floppy-empty">No saved ${kind === 'cassette' ? 'cassettes' : 'floppies'} yet. Create one above to save your own programs or games.</p>`;
            return;
        }
        const mountedToSlot = new Map([...mountedBySlot].map(([slotId, recId]) => [recId, slotId]));
        list.replaceChildren();
        for (const rec of all) {
            const slotId = mountedToSlot.get(rec.id);
            const compatible = compatibleExts.has(rec.ext);
            const card = document.createElement('div');
            card.className = `software-card personal-media-card skeuo-media ${kind === 'cassette' ? 'skeuo-tape is-tape' : 'skeuo-floppy is-floppy'}`;
            const sizeKb = Math.max(1, Math.round((rec.image?.byteLength || 0) / 1024));
            const visual = kind === 'cassette'
                ? `<div class="tape-shell" aria-hidden="true"><span class="tape-reel"></span><span class="tape-window"></span><span class="tape-reel"></span></div>`
                : `<div class="floppy-shell" aria-hidden="true"><span class="floppy-shutter"></span><span class="floppy-hub"></span><span class="floppy-notch"></span></div>`;
            card.innerHTML = `
                ${visual}
                <div class="skeuo-label">
                    <div class="media-card-head">
                        <strong></strong>
                        <span class="badge">.${rec.ext} · ${sizeKb} KB</span>
                    </div>
                    <p class="media-card-meta">${slotId ? `Mounted in ${slots.find(s => s.id === slotId)?.label || slotId}` : (compatible ? 'Ready to mount' : 'Created for another system format')}</p>
                </div>
                <div class="media-buttons"></div>
            `;
            card.querySelector('strong').textContent = rec.name;
            const btns = card.querySelector('.media-buttons');
            if (slotId) {
                btns.append(makeButton('Save & eject', async () => {
                    await saveAndEject(slotId);
                }));
            } else {
                for (const slot of slots) {
                    btns.append(makeButton(`Mount in ${slot.label}`, async () => {
                        await mountRecord(slot.id, rec.id);
                    }, !compatible || !isRunning()));
                }
            }
            btns.append(
                makeButton('Rename', async () => {
                    const next = window.prompt('New name', rec.name)?.trim().slice(0, 40);
                    if (!next || next === rec.name) return;
                    await mediaStore(rec.id, cur => cur && { ...cur, name: next });
                    channel.postMessage('changed');
                    await render();
                }),
                makeButton('Download', async () => {
                    const cur = await mediaStore(rec.id);
                    if (cur) download(cur.image, `${cur.name}.${cur.ext}`);
                }, Boolean(slotId)),
                makeButton('Delete', async () => {
                    if (!window.confirm(`Delete "${rec.name}" from browser storage?`)) return;
                    await mediaStore(rec.id, () => undefined);
                    say('Deleted.');
                    channel.postMessage('changed');
                    await render();
                }, Boolean(slotId)),
            );
            list.append(card);
        }
    }

    async function mountRecord(slotId, recId) {
        if (mountedBySlot.has(slotId)) await saveAndEject(slotId);
        const rec = await mediaStore(recId);
        if (!rec) throw new Error('Media no longer exists.');
        await mountSlot(slotId, new Uint8Array(rec.image), `${rec.name}.${rec.ext}`);
        mountedBySlot.set(slotId, rec.id);
        say(`Mounted "${rec.name}" in ${slots.find(s => s.id === slotId)?.label || slotId}.`);
        await render();
    }

    async function saveAndEject(slotId) {
        const recId = mountedBySlot.get(slotId);
        if (!recId) return;
        const latest = await readSlot(slotId);
        if (latest && latest.byteLength >= 0) {
            await mediaStore(recId, cur => cur && { ...cur, image: latest, updatedAt: Date.now() });
        }
        await ejectSlot(slotId);
        mountedBySlot.delete(slotId);
        say('Saved changes back to browser storage and ejected.');
        channel.postMessage('changed');
        await render();
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const data = new FormData(form);
        const presetId = String(data.get('preset') || presets[0]?.id);
        const preset = MEDIA_PRESETS[presetId];
        if (!preset) return;
        const rawName = String(data.get('name') || '').trim();
        const name = rawName || `${exhibit.id}-${kind === 'cassette' ? 'tape' : 'disk'}-${new Date().toISOString().slice(11, 16).replace(':', '')}`;
        const fileInput = form.querySelector('input[type=file]');
        const uploaded = [...(fileInput?.files || [])];

        let image;
        let ext = preset.ext;
        if (uploaded.length === 1 && compatibleExts.has(uploaded[0].name.split('.').pop()?.toLowerCase())) {
            image = new Uint8Array(await uploaded[0].arrayBuffer());
            ext = uploaded[0].name.split('.').pop().toLowerCase();
        } else {
            const injected = await Promise.all(uploaded.map(async f => ({
                name: f.name,
                data: new Uint8Array(await f.arrayBuffer()),
            })));
            image = preset.create(name, injected);
        }

        const id = crypto.randomUUID();
        await mediaStore(id, () => ({
            id,
            kind,
            name,
            ext,
            preset: presetId,
            image,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        }));
        form.reset();
        say(`Created "${name}.${ext}".`);
        channel.postMessage('changed');

        const shouldMount = event.submitter?.name === 'mount';
        if (shouldMount && slots[0] && isRunning()) {
            await mountRecord(slots[0].id, id);
        } else {
            await render();
        }
    });

    channel.addEventListener('message', () => render());
    render();

    return {
        refresh: render,
        async saveMounted() {
            for (const slotId of [...mountedBySlot.keys()]) {
                const recId = mountedBySlot.get(slotId);
                const latest = await readSlot(slotId);
                if (recId && latest) {
                    await mediaStore(recId, cur => cur && { ...cur, image: latest, updatedAt: Date.now() });
                }
            }
        },
        destroy() { channel.close(); },
    };
}

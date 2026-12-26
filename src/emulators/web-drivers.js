// Unified adapter for native web / Emscripten 8-bit emulators:
// - jsbeeb (BBC Micro Model B & Master 128 — optional Tube Co-Processor, Music 5000, Speech)
// - WebMSX (MSX1 SCC + MSX2+ 512KB/4MB RAM + FM-PAC + SCC-I + optional Moonsound OPL4)
// - Apple2TS (Enhanced Apple IIe 128KB + Mockingboard Dual-AY + Dual Disk II)
// - XRoar WASM (Dragon 64/32 + optional DragonDOS)
// - Oricutron WASM (Oric Atmos 48KB + Microdisc 3" FDD)
// - trs-80-emulator (TRS-80 Model III 48KB + Quad FDD + Cassette)

import { resolveWebHardwareParams } from '../hardware-slots.js';
import { runtimeUrl } from '../media-url.js';

export async function createWebDriver(exhibit, { container, onStatus, onDriveActivity, driveAudio = true, hardwareConfig = null }) {
    const isMsx2 = exhibit.id === 'msx2';
    const hw = resolveWebHardwareParams(exhibit.id, hardwareConfig);
    const jsbeebNoise = driveAudio === false ? '&noseek=1' : '';

    function buildJsbeebUrl() {
        const qs = new URLSearchParams({ model: exhibit.defaultModel || 'B-DFS1.2', embed: '1' });
        if (hw.coProcessor === 'true') qs.set('coProcessor', 'true');
        if (hw.music5000 === 'true') qs.set('music5000', 'true');
        if (hw.hasSpeech === 'true') qs.set('hasSpeech', 'true');
        return `/runtime/cores/jsbeeb/index.html?${qs.toString()}${jsbeebNoise}`;
    }

    function buildWebmsxUrl() {
        const qs = new URLSearchParams({ machine: isMsx2 ? 'MSX2PE' : 'MSX1E' });
        if (hw.extensions) qs.set('extensions', hw.extensions);
        if (hw.fmpac !== undefined) qs.set('fmpac', hw.fmpac);
        if (hw.moonsound !== undefined) qs.set('moonsound', hw.moonsound);
        if (hw.ram) qs.set('ram', hw.ram);
        return `/runtime/cores/webmsx/index.html?${qs.toString()}`;
    }

    function buildXroarUrl() {
        const qs = new URLSearchParams({ machine: hw.machine || 'dragon64' });
        if (hw.cart !== undefined) {
            if (hw.cart) qs.set('cart', hw.cart);
        } else {
            qs.set('cart', 'dragondos');
        }
        return `/runtime/cores/xroar/index.html?${qs.toString()}`;
    }

    const corePath = {
        jsbeeb: buildJsbeebUrl(),
        webmsx: buildWebmsxUrl(),
        apple2: `/runtime/cores/apple2/index.html?appmode=embed&theme=dark&color=${encodeURIComponent(hw.color || 'green')}&boot=1`,
        xroar: buildXroarUrl(),
        oricutron: '/runtime/cores/oricutron/index.html',
        trs80: '/runtime/cores/trs80/index.html?model=3',
    }[exhibit.driver];

    let iframe = null;
    const mounted = new Map();

    function onWindowMessage(ev) {
        if (!iframe || ev.source !== iframe.contentWindow) return;
        const msg = ev.data || {};
        if (msg.type === 'infinite8bit:io' && msg.kind) {
            onDriveActivity?.(msg.kind, Boolean(msg.active));
        }
    }
    window.addEventListener('message', onWindowMessage);

    return {
        kind: exhibit.driver,
        supportsSaveState: false,
        async start() {
            onStatus?.(`Starting ${exhibit.driver} runtime…`);
            const probe = await fetch(runtimeUrl(corePath.split('?')[0]), { method: 'HEAD' }).catch(() => null);
            if (!probe?.ok) {
                throw new Error(
                    `Runtime "${exhibit.driver}" is not staged yet. Run "emulators/build-cores.sh ${exhibit.driver}" to stage it.`,
                );
            }
            iframe = document.createElement('iframe');
            iframe.className = 'embedded-core-frame';
            iframe.src = runtimeUrl(corePath);
            iframe.allow = 'gamepad; autoplay';
            iframe.title = exhibit.name;
            container.replaceChildren(iframe);
            await new Promise(resolve => { iframe.addEventListener('load', resolve, { once: true }); });
            if (exhibit.driver === 'apple2') {
                await new Promise(resolve => setTimeout(resolve, 600));
            }
            onStatus?.(`${exhibit.name} running (${exhibit.driver}).`);
        },
        async mountMedia(slotId, bytes, filename, opts = {}) {
            mounted.set(slotId, new Uint8Array(bytes));
            if (exhibit.driver === 'apple2') {
                iframe?.contentWindow?.postMessage(
                    { type: 'loadDisk', filename, data: Array.from(bytes) },
                    window.location.origin,
                );
                return;
            }
            iframe?.contentWindow?.postMessage(
                { type: 'infinite8bit:mount', slotId, filename, bytes, autostart: Boolean(opts.autostart) },
                '*',
                [bytes.slice().buffer],
            );
        },
        typeText(text) {
            const str = String(text || '');
            if (!str) return;
            if (['webmsx', 'xroar', 'oricutron', 'trs80'].includes(exhibit.driver)) {
                iframe?.contentWindow?.postMessage({ type: 'infinite8bit:type', text: str }, '*');
                return;
            }
            // jsbeeb and Apple2TS both implement native paste buffers on same-origin iframe elements
            try {
                const win = iframe?.contentWindow;
                const doc = iframe?.contentDocument;
                if (!win || !doc) return;
                const payload = exhibit.driver === 'apple2' ? str.replace(/\r?\n/g, '\r') : str;
                const target = exhibit.driver === 'apple2'
                    ? (doc.getElementById('apple2canvas') || doc.querySelector('canvas') || win)
                    : (doc.getElementById('paste-text') || doc.querySelector('canvas') || win);
                const dt = new DataTransfer();
                dt.setData('text/plain', payload);
                const pasteEv = new ClipboardEvent('paste', {
                    clipboardData: dt,
                    bubbles: true,
                    cancelable: true,
                });
                target.dispatchEvent(pasteEv);
            } catch { /* ignore */ }
        },
        async readMedia(slotId) {
            return mounted.get(slotId) || null;
        },
        async ejectMedia(slotId) {
            mounted.delete(slotId);
            iframe?.contentWindow?.postMessage({ type: 'infinite8bit:eject', slotId }, '*');
        },
        sendKey(code, down, meta = {}) {
            const key = meta.key || (code === 'Enter' ? 'Enter' : code === 'Space' ? ' ' : code.startsWith('Key') ? code.slice(3).toLowerCase() : code.startsWith('Digit') ? code.slice(5) : '');
            const keyCode = code === 'Enter' ? 13
                : code === 'Space' ? 32
                : code === 'Backspace' ? 8
                : code === 'Escape' ? 27
                : code === 'ShiftLeft' || code === 'ShiftRight' ? 16
                : code === 'F12' ? 123
                : code === 'F1' ? 112
                : key.length === 1 ? key.toUpperCase().charCodeAt(0)
                : 0;
            iframe?.contentWindow?.postMessage({ type: 'infinite8bit:key', code, down, key, keyCode }, '*');
            try {
                const win = iframe?.contentWindow;
                const doc = iframe?.contentDocument;
                const target = doc?.querySelector('canvas') || doc?.activeElement || doc?.body || win;
                if (down && target?.focus) target.focus({ preventScroll: true });
                const ev = new KeyboardEvent(down ? 'keydown' : 'keyup', {
                    code,
                    key,
                    keyCode,
                    which: keyCode,
                    charCode: down && key.length === 1 ? key.charCodeAt(0) : 0,
                    shiftKey: Boolean(meta.shift || (key.length === 1 && key !== key.toLowerCase())),
                    bubbles: true,
                    cancelable: true,
                });
                target?.dispatchEvent(ev);
                if (target !== win) win?.dispatchEvent(ev);
            } catch { /* ignore */ }
        },
        setJoystick(port, mask, analogX, analogY, mode) {
            iframe?.contentWindow?.postMessage({ type: 'infinite8bit:joystick', port, mask, analogX, analogY, mode }, '*');
        },
        setMuted(muted) {
            iframe?.contentWindow?.postMessage({ type: 'infinite8bit:mute', muted }, '*');
        },
        setDriveAudioEnabled(enabled) {
            iframe?.contentWindow?.postMessage({ type: 'infinite8bit:driveAudio', enabled: Boolean(enabled) }, '*');
        },
        reset() {
            iframe?.contentWindow?.postMessage({ type: 'infinite8bit:reset' }, '*');
        },
        destroy() {
            window.removeEventListener('message', onWindowMessage);
            if (exhibit.driver === 'oricutron') {
                try { delete window.__infinite8bitOricMedia; } catch { /* ignore */ }
            }
            if (iframe) {
                iframe.src = 'about:blank';
                iframe.remove();
                iframe = null;
            }
        },
    };
}

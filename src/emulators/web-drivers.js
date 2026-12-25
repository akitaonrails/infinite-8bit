// Unified adapter for native web / Emscripten 8-bit emulators:
// - jsbeeb (BBC Micro Model B & Master 128 — with 6502/65C02 Tube Co-Processor + Music 5000 + Speech!)
// - WebMSX (MSX1 SCC + MSX2+ 4MB RAM + FM-PAC + SCC-I + Moonsound OPL4 + WebRTC NetPlay!)
// - Apple2TS (Enhanced Apple IIe 128KB + Mockingboard Dual-AY + Dual Disk II + SmartPort!)
// - XRoar WASM (Dragon 64 64KB + DragonDOS!)
// - Oricutron WASM (Oric Atmos 48KB + Microdisc 3" FDD!)
// - trs-80-emulator (TRS-80 Model III 48KB + Quad FDD + Cassette!)

import { runtimeUrl } from '../media-url.js';

export async function createWebDriver(exhibit, { container, onStatus, onDriveActivity, driveAudio = true }) {
    const isMaster = exhibit.id === 'bbc-master';
    const isMsx2 = exhibit.id === 'msx2';
    const jsbeebNoise = driveAudio === false ? '&noseek=1' : '';
    const corePath = {
        jsbeeb: `/runtime/cores/jsbeeb/index.html?model=${encodeURIComponent(exhibit.defaultModel || 'B-DFS1.2')}&coProcessor=true&music5000=true${isMaster ? '' : '&hasSpeech=true'}${jsbeebNoise}&embed=1`,
        webmsx: `/runtime/cores/webmsx/index.html?machine=${isMsx2 ? 'MSX2PE' : 'MSX1E'}`,
        apple2: '/runtime/cores/apple2/index.html?appmode=embed&theme=dark&color=green&boot=1',
        xroar: '/runtime/cores/xroar/index.html?machine=dragon64&cart=dragondos',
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
        ...(exhibit.driver === 'webmsx' ? {
            typeText(text) {
                iframe?.contentWindow?.postMessage({ type: 'infinite8bit:type', text }, '*');
            },
        } : {}),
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
            if (iframe) {
                iframe.src = 'about:blank';
                iframe.remove();
                iframe = null;
            }
        },
    };
}

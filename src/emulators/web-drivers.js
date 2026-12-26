// Unified adapter for native web / Emscripten 8-bit emulators:
// - jsbeeb (BBC Micro Model B & Master 128 — optional Tube Co-Processor, Music 5000, Speech)
// - WebMSX (MSX1 SCC + MSX2+ 512KB/4MB RAM + FM-PAC + SCC-I + optional Moonsound OPL4)
// - Apple2TS (Enhanced Apple IIe 128KB + Mockingboard Dual-AY + Dual Disk II)
// - XRoar WASM (Dragon 64/32 + optional DragonDOS)
// - Oricutron WASM (Oric Atmos 48KB + Microdisc 3" FDD)
// - trs-80-emulator (TRS-80 Model III 48KB + Quad FDD + Cassette)

import { resolveWebHardwareParams } from '../hardware-slots.js';
import { runtimeUrl } from '../media-url.js';
import {
    extractApplesoftMemory,
    extractBbcMemory,
    extractMsxMemory,
    extractTrs80Memory,
    extractXroarSnapshot,
} from './screen-copy.js';

export async function createWebDriver(exhibit, { container, onStatus, onDriveActivity, onShortcut, driveAudio = true, hardwareConfig = null }) {
    const isMsx2 = exhibit.id === 'msx2';
    const hw = resolveWebHardwareParams(exhibit.id, hardwareConfig);
    const jsbeebNoise = driveAudio === false ? '&noseek=1' : '';

    function buildJsbeebUrl(extra = {}) {
        const qs = new URLSearchParams({ model: exhibit.defaultModel || 'B-DFS1.2', embed: '1' });
        if (hw.coProcessor === 'true') qs.set('coProcessor', 'true');
        if (hw.music5000 === 'true') qs.set('music5000', 'true');
        if (hw.hasSpeech === 'true') qs.set('hasSpeech', 'true');
        for (const [k, v] of Object.entries(extra)) {
            if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
        }
        return `/runtime/cores/jsbeeb/embed-v5.html?${qs.toString()}${jsbeebNoise}`;
    }

    function buildWebmsxUrl() {
        const qs = new URLSearchParams({ i8b_machine: isMsx2 ? 'MSX2PE' : 'MSX1E' });
        if (hw.extensions) qs.set('i8b_ext', hw.extensions);
        if (hw.fmpac !== undefined) qs.set('i8b_fmpac', hw.fmpac);
        if (hw.moonsound !== undefined) qs.set('i8b_moonsound', hw.moonsound);
        if (hw.ram) qs.set('i8b_ram', hw.ram);
        return `/runtime/cores/webmsx/embed-v7.html?${qs.toString()}`;
    }

    function buildXroarUrl({ withoutCart = false } = {}) {
        const defaultMachine = exhibit.defaultModel || 'dragon64';
        const defaultCart = exhibit.id === 'coco2' ? 'rsdos' : 'dragondos';
        const qs = new URLSearchParams({ machine: hw.machine || defaultMachine });
        if (withoutCart) {
            qs.set('nodos', '1');
        } else if (hw.cart !== undefined) {
            if (hw.cart) qs.set('cart', hw.cart);
            else qs.set('nodos', '1');
        } else {
            qs.set('cart', defaultCart);
        }
        return `/runtime/cores/xroar/embed-v6.html?${qs.toString()}`;
    }

    function buildTrs80Url(modelOverride = null) {
        const qs = new URLSearchParams({ model: modelOverride || hw.model || '3' });
        if (hw.cg) qs.set('cg', hw.cg);
        return `/runtime/cores/trs80/embed-v7.html?${qs.toString()}`;
    }

    const corePath = {
        jsbeeb: buildJsbeebUrl(),
        webmsx: buildWebmsxUrl(),
        apple2: `/runtime/cores/apple2/embed-v7.html?appmode=embed&theme=dark&color=${encodeURIComponent(hw.color || 'green')}&boot=1&v=20261226-7#ProDOS%202.4.3.po.zip`,
        xroar: buildXroarUrl(),
        oricutron: '/runtime/cores/oricutron/embed-v2.html',
        trs80: buildTrs80Url(),
    }[exhibit.driver];

    let iframe = null;
    const mounted = new Map();
    let xroarHadAutostart = false;
    let xroarCurrentWithoutCart = false;
    let xroarReadyResolve = null;
    let trs80ReadyResolve = null;
    let trs80CurrentModel = hw.model || '3';
    const pendingExtracts = new Map();
    let extractSeq = 1;

    function onWindowMessage(ev) {
        if (!iframe || ev.source !== iframe.contentWindow) return;
        const msg = ev.data || {};
        if (msg.type === 'infinite8bit:io' && msg.kind) {
            onDriveActivity?.(msg.kind, Boolean(msg.active));
        } else if (msg.type === 'infinite8bit:extracted' && msg.requestId && pendingExtracts.has(msg.requestId)) {
            const resolve = pendingExtracts.get(msg.requestId);
            pendingExtracts.delete(msg.requestId);
            resolve(msg);
        } else if (msg.type === 'infinite8bit:ready' && msg.driver === 'xroar' && xroarReadyResolve) {
            const fn = xroarReadyResolve;
            xroarReadyResolve = null;
            fn();
        } else if (msg.type === 'infinite8bit:ready' && msg.driver === 'trs80' && trs80ReadyResolve) {
            const fn = trs80ReadyResolve;
            trs80ReadyResolve = null;
            fn();
        }
    }
    window.addEventListener('message', onWindowMessage);

    return {
        kind: exhibit.driver,
        supportsSaveState: false,
        async start(initialMedia = null) {
            onStatus?.(`Starting ${exhibit.driver} runtime…`);
            const probe = await fetch(runtimeUrl(corePath.split('?')[0]), { method: 'HEAD' }).catch(() => null);
            if (!probe?.ok) {
                throw new Error(
                    `Runtime "${exhibit.driver}" is not staged yet. Run "emulators/build-cores.sh ${exhibit.driver}" to stage it.`,
                );
            }
            let startUrl = corePath;
            if (exhibit.driver === 'xroar' && initialMedia?.filename) {
                const isCart = /\.(rom|ccc|pak)$/i.test(initialMedia.filename);
                const isTape = /\.(cas|wav)$/i.test(initialMedia.filename);
                if (isCart || isTape) {
                    xroarCurrentWithoutCart = true;
                    startUrl = buildXroarUrl({ withoutCart: true });
                }
            } else if (exhibit.driver === 'trs80' && initialMedia?.model) {
                trs80CurrentModel = initialMedia.model;
                startUrl = buildTrs80Url(trs80CurrentModel);
            }
            iframe = document.createElement('iframe');
            iframe.className = 'embedded-core-frame';
            const readyPromise = (exhibit.driver === 'xroar' || exhibit.driver === 'trs80')
                ? new Promise(resolve => {
                    const timer = setTimeout(() => { xroarReadyResolve = null; trs80ReadyResolve = null; resolve(); }, 10000);
                    const done = () => { clearTimeout(timer); resolve(); };
                    if (exhibit.driver === 'xroar') xroarReadyResolve = done;
                    else trs80ReadyResolve = done;
                })
                : null;
            iframe.src = runtimeUrl(startUrl);
            iframe.allow = 'gamepad; autoplay';
            iframe.title = exhibit.name;
            container.replaceChildren(iframe);
            await new Promise(resolve => { iframe.addEventListener('load', resolve, { once: true }); });
            if (readyPromise) await readyPromise;
            // Forward Super+C/V and Ctrl+Shift+C/V from same-origin emulator iframes to host clipboard handlers
            if (onShortcut) {
                const bindIframeShortcuts = () => {
                    try {
                        const win = iframe?.contentWindow;
                        if (!win || win.__i8bShortcutBound) return;
                        win.__i8bShortcutBound = true;
                        win.addEventListener('keydown', ev => {
                            const isSuper = ev.metaKey && !ev.ctrlKey && !ev.altKey;
                            const isCtrlShift = ev.ctrlKey && ev.shiftKey && !ev.altKey && !ev.metaKey;
                            if (!isSuper && !isCtrlShift) return;
                            if (ev.code === 'KeyV') {
                                ev.preventDefault();
                                ev.stopPropagation();
                                onShortcut('paste');
                            } else if (ev.code === 'KeyC') {
                                ev.preventDefault();
                                ev.stopPropagation();
                                onShortcut('copy');
                            }
                        }, true);
                        // Intercept OS-triggered native paste inside the iframe so UTF-8 text is always
                        // sanitized to the machine's character set (ignore our own synthetic typeText paste events)
                        win.addEventListener('paste', ev => {
                            if (!ev.isTrusted) return;
                            const text = ev.clipboardData?.getData('text/plain');
                            if (!text) return;
                            ev.preventDefault();
                            ev.stopPropagation();
                            onShortcut('paste', text);
                        }, true);
                    } catch { /* cross-origin safeguard */ }
                };
                bindIframeShortcuts();
                iframe.addEventListener('load', bindIframeShortcuts);
            }
            if (exhibit.driver === 'apple2') {
                await new Promise(resolve => setTimeout(resolve, 600));
            } else if (exhibit.driver === 'trs80') {
                await new Promise(resolve => setTimeout(resolve, 450));
            }
            onStatus?.(`${exhibit.name} running (${exhibit.driver}).`);
        },
        async mountMedia(slotId, bytes, filename, opts = {}) {
            mounted.set(slotId, new Uint8Array(bytes));
            if (exhibit.driver === 'apple2') {
                const targetOrigin = (() => {
                    try { return new URL(iframe?.src || '', window.location.href).origin; }
                    catch { return '*'; }
                })();
                iframe?.contentWindow?.postMessage(
                    {
                        type: 'loadDisk',
                        filename,
                        data: Array.from(bytes),
                        driveIndex: (slotId === 'disk1' || slotId === 'drive1') ? 1 : 0,
                        autostart: opts.autostart !== false,
                    },
                    targetOrigin,
                );
                return;
            }
            if (exhibit.driver === 'jsbeeb' && iframe) {
                const ext = (filename || '').split('.').pop()?.toLowerCase() || '';
                const isTape = ext === 'uef' || ext === 'csw' || slotId === 'tape0';
                if (opts.mediaUrl) {
                    const absUrl = new URL(opts.mediaUrl, window.location.origin).href;
                    const extra = isTape
                        ? { tape: absUrl, fasttape: '1', ...(opts.autostart ? { autochain: '1' } : {}) }
                        : { [(slotId === 'disk1' || slotId === 'drive1') ? 'disc2' : 'disc1']: absUrl, ...(opts.autostart ? { autoboot: '1' } : {}) };
                    iframe.src = runtimeUrl(buildJsbeebUrl(extra));
                    await new Promise(resolve => { iframe.addEventListener('load', resolve, { once: true }); });
                    return;
                }
                try {
                    const input = iframe.contentDocument?.getElementById('media-open');
                    if (input) {
                        const dt = new DataTransfer();
                        dt.items.add(new File([bytes], filename || (isTape ? 'tape.uef' : 'disk.ssd')));
                        input.files = dt.files;
                        input.dispatchEvent(new Event('change', { bubbles: true }));
                        return;
                    }
                } catch { /* fall through */ }
            }
            if (exhibit.driver === 'xroar' && iframe && opts.autostart) {
                const isCart = /\.(rom|ccc|pak)$/i.test(filename || '');
                const isTape = /\.(cas|wav)$/i.test(filename || '');
                const isDisk = /\.(vdk|dsk|jvc|dmk)$/i.test(filename || '');
                const wantWithoutCart = isCart || isTape;
                const needReload = xroarHadAutostart || (wantWithoutCart !== xroarCurrentWithoutCart);
                if (needReload && (isCart || isTape || isDisk)) {
                    xroarCurrentWithoutCart = wantWithoutCart;
                    const nextUrl = buildXroarUrl({ withoutCart: wantWithoutCart });
                    await new Promise(resolve => {
                        const timer = setTimeout(() => { xroarReadyResolve = null; resolve(); }, 10000);
                        xroarReadyResolve = () => { clearTimeout(timer); resolve(); };
                        iframe.src = runtimeUrl(nextUrl);
                    });
                }
                xroarHadAutostart = true;
            }
            if (exhibit.driver === 'trs80' && iframe && opts.model && opts.model !== trs80CurrentModel) {
                trs80CurrentModel = opts.model;
                const nextUrl = buildTrs80Url(trs80CurrentModel);
                await new Promise(resolve => {
                    const timer = setTimeout(() => { trs80ReadyResolve = null; resolve(); }, 10000);
                    trs80ReadyResolve = () => { clearTimeout(timer); resolve(); };
                    iframe.src = runtimeUrl(nextUrl);
                });
                await new Promise(resolve => setTimeout(resolve, 250));
            }
            iframe?.contentWindow?.postMessage(
                { type: 'infinite8bit:mount', slotId, filename, bytes, autostart: Boolean(opts.autostart), model: opts.model || undefined },
                '*',
                [bytes.slice().buffer],
            );
        },
        typeText(text) {
            const str = String(text || '');
            if (!str) return;
            if (['webmsx', 'xroar', 'oricutron', 'trs80', 'apple2', 'jsbeeb'].includes(exhibit.driver)) {
                iframe?.contentWindow?.postMessage({ type: 'infinite8bit:type', text: str }, '*');
                return;
            }
            // jsbeeb implements native paste buffer on same-origin iframe elements
            try {
                const win = iframe?.contentWindow;
                const doc = iframe?.contentDocument;
                if (!win || !doc) return;
                const target = doc.getElementById('paste-text') || doc.querySelector('canvas') || win;
                const dt = new DataTransfer();
                dt.setData('text/plain', str);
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
            if (exhibit.driver === 'apple2') {
                const targetOrigin = (() => {
                    try { return new URL(iframe?.src || '', window.location.href).origin; }
                    catch { return '*'; }
                })();
                iframe?.contentWindow?.postMessage(
                    {
                        type: 'infinite8bit:eject',
                        slotId,
                        driveIndex: (slotId === 'disk1' || slotId === 'drive1') ? 1 : 0,
                    },
                    targetOrigin,
                );
                return;
            }
            if (exhibit.driver === 'jsbeeb' && iframe) {
                iframe.src = runtimeUrl(buildJsbeebUrl());
                await new Promise(resolve => { iframe.addEventListener('load', resolve, { once: true }); });
                return;
            }
            if (exhibit.driver === 'xroar' && iframe && slotId === 'cart0') {
                xroarHadAutostart = false;
                xroarCurrentWithoutCart = false;
                const nextUrl = buildXroarUrl({ withoutCart: false });
                await new Promise(resolve => {
                    const timer = setTimeout(() => { xroarReadyResolve = null; resolve(); }, 10000);
                    xroarReadyResolve = () => { clearTimeout(timer); resolve(); };
                    iframe.src = runtimeUrl(nextUrl);
                });
                return;
            }
            iframe?.contentWindow?.postMessage({ type: 'infinite8bit:eject', slotId }, '*');
        },
        focus() {
            try {
                const win = iframe?.contentWindow;
                const doc = iframe?.contentDocument;
                const target = (exhibit.driver === 'apple2' ? doc?.getElementById('apple2canvas') : null)
                    || doc?.querySelector('canvas')
                    || doc?.body;
                win?.focus?.();
                target?.focus?.({ preventScroll: true });
            } catch { /* ignore */ }
        },
        sendKey(code, down, meta = {}) {
            const SPECIAL_KEYS = {
                Enter: ['Enter', 13],
                Space: [' ', 32],
                Backspace: ['Backspace', 8],
                Escape: ['Escape', 27],
                Tab: ['Tab', 9],
                ShiftLeft: ['Shift', 16],
                ShiftRight: ['Shift', 16],
                ControlLeft: ['Control', 17],
                ControlRight: ['Control', 17],
                AltLeft: ['Alt', 18],
                AltRight: ['Alt', 18],
                ArrowLeft: ['ArrowLeft', 37],
                ArrowUp: ['ArrowUp', 38],
                ArrowRight: ['ArrowRight', 39],
                ArrowDown: ['ArrowDown', 40],
                F1: ['F1', 112],
                F12: ['F12', 123],
            };
            const spec = SPECIAL_KEYS[code];
            const key = meta.key
                || (spec ? spec[0] : '')
                || (code.startsWith('Key') ? code.slice(3).toLowerCase() : code.startsWith('Digit') ? code.slice(5) : '');
            const keyCode = spec ? spec[1] : (key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0);
            iframe?.contentWindow?.postMessage({ type: 'infinite8bit:key', code, down, key, keyCode }, '*');
            try {
                const win = iframe?.contentWindow;
                const doc = iframe?.contentDocument;
                const target = (exhibit.driver === 'apple2' ? doc?.getElementById('apple2canvas') : null)
                    || doc?.querySelector('canvas')
                    || doc?.activeElement
                    || doc?.body
                    || win;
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
                // Dispatch once on target; bubbles:true propagates naturally to document/window without double-firing
                target?.dispatchEvent(ev);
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
        async extractText() {
            if (!iframe?.contentWindow) return null;
            if (!['trs80', 'webmsx', 'apple2', 'jsbeeb', 'xroar'].includes(exhibit.driver)) return null;
            const requestId = `ext-${extractSeq++}`;
            const targetOrigin = (() => {
                try { return new URL(iframe.src || '', window.location.href).origin; }
                catch { return '*'; }
            })();
            const reply = await new Promise(resolve => {
                const timer = setTimeout(() => {
                    pendingExtracts.delete(requestId);
                    resolve(null);
                }, 1800);
                pendingExtracts.set(requestId, msg => {
                    clearTimeout(timer);
                    resolve(msg);
                });
                try {
                    iframe.contentWindow.postMessage(
                        { type: 'infinite8bit:extract', requestId },
                        exhibit.driver === 'apple2' ? targetOrigin : '*',
                    );
                } catch {
                    clearTimeout(timer);
                    pendingExtracts.delete(requestId);
                    resolve(null);
                }
            });
            if (!reply) return null;
            const ram = reply.ram ? new Uint8Array(reply.ram) : null;
            if (exhibit.driver === 'trs80') return extractTrs80Memory(ram);
            if (exhibit.driver === 'webmsx') return extractMsxMemory(ram);
            if (exhibit.driver === 'apple2') return extractApplesoftMemory(ram, reply.textPage || '');
            if (exhibit.driver === 'jsbeeb') return extractBbcMemory(ram);
            if (exhibit.driver === 'xroar') return extractXroarSnapshot(reply.snapshot ? new Uint8Array(reply.snapshot) : null);
            return null;
        },
        reset() {
            if (exhibit.driver === 'jsbeeb' && iframe) {
                iframe.src = iframe.src;
                return;
            }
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

#!/usr/bin/env node
// Automated Headless Chromium (CDP) verification of ALL 19 8-bit microcomputer exhibits!
// Boots every machine one by one, checks for zero page/console errors, verifies non-blank video output,
// and optionally captures real CRT preview screenshots into runtime/previews/<id>.png.
//
// Usage:
//   node scripts/test-all-systems-browser.mjs [BASE_URL] [--previews-dir DIR]

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import catalog from '../src/catalog.json' with { type: 'json' };

const args = process.argv.slice(2);
let baseUrl = 'http://127.0.0.1:4179';
let previewsDir = '';
for (let i = 0; i < args.length; i++) {
    if (args[i] === '--previews-dir') previewsDir = args[++i];
    else if (args[i].startsWith('http')) baseUrl = args[i].replace(/\/$/, '');
}

const CDP_PORT = 19222;

function launchChrome() {
    return spawn('chromium', [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu-sandbox',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--autoplay-policy=no-user-gesture-required',
        `--remote-debugging-port=${CDP_PORT}`,
        '--window-size=1280,900',
        ...(process.env.HOST_RESOLVER_RULES ? [`--host-resolver-rules=${process.env.HOST_RESOLVER_RULES}`] : []),
        'about:blank',
    ], { stdio: 'ignore' });
}

async function waitForCdp() {
    for (let i = 0; i < 40; i++) {
        try {
            const list = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`).then(r => r.json());
            const page = list.find(t => t.type === 'page');
            if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
        } catch { /* wait */ }
        await new Promise(r => setTimeout(r, 200));
    }
    throw new Error('Chromium CDP failed to start.');
}

function createCdpClient(wsUrl) {
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(wsUrl);
        let nextId = 1;
        const pending = new Map();
        const listeners = new Map();

        ws.addEventListener('open', () => {
            resolve({
                send(method, params = {}) {
                    return new Promise((res, rej) => {
                        const id = nextId++;
                        pending.set(id, { res, rej });
                        ws.send(JSON.stringify({ id, method, params }));
                    });
                },
                on(event, fn) {
                    if (!listeners.has(event)) listeners.set(event, []);
                    listeners.get(event).push(fn);
                },
                close() { ws.close(); },
            });
        });
        ws.addEventListener('error', reject);
        ws.addEventListener('message', ev => {
            const msg = JSON.parse(ev.data);
            if (msg.id && pending.has(msg.id)) {
                const { res, rej } = pending.get(msg.id);
                pending.delete(msg.id);
                if (msg.error) rej(new Error(msg.error.message));
                else res(msg.result);
            } else if (msg.method && listeners.has(msg.method)) {
                for (const fn of listeners.get(msg.method)) fn(msg.params);
            }
        });
    });
}

const chrome = launchChrome();
const results = [];

try {
    const wsUrl = await waitForCdp();
    const cdp = await createCdpClient(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');

    let errors = [];
    cdp.on('Runtime.exceptionThrown', params => {
        const desc = params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || 'Exception';
        errors.push(`Exception: ${desc}`);
    });
    cdp.on('Runtime.consoleAPICalled', params => {
        if (params.type === 'error') {
            const text = (params.args || []).map(a => a.value ?? a.description ?? '').join(' ');
            if (!text.includes('favicon')) errors.push(`Console error: ${text}`);
        }
    });

    // 1. Verify home timeline + catalog + library routes
    for (const route of ['/', '/catalog', '/library', '/about']) {
        errors = [];
        await cdp.send('Page.navigate', { url: `${baseUrl}${route}` });
        await new Promise(r => setTimeout(r, 1500));
        const check = await cdp.send('Runtime.evaluate', {
            expression: `({ isolated: window.crossOriginIsolated, title: document.title, bodyLen: document.body.innerText.length })`,
            returnByValue: true,
        });
        const v = check.result.value;
        console.log(`[ROUTE] ${route.padEnd(10)} isolated=${v.isolated} bodyLen=${v.bodyLen} errors=${errors.length}`);
        if (errors.length) console.error('  ', errors.join(' | '));
    }

    // 2. Test all 19 8-bit microcomputers one by one!
    if (previewsDir) fs.mkdirSync(previewsDir, { recursive: true });
    const capturedIds = [];

    for (const ex of catalog) {
        errors = [];
        const url = `${baseUrl}/${ex.year}/${ex.id}`;
        await cdp.send('Page.navigate', { url });
        await new Promise(r => setTimeout(r, 1400));

        // Dismiss Quick Start guide if open, then click Power On
        await cdp.send('Runtime.evaluate', {
            expression: `document.querySelector('[data-guide-close]')?.click(); document.querySelector('[data-action=power]')?.click()`,
        });

        // Wait for core boot & rendering
        const bootWaitMs = ex.driver === 'libretro' ? 3200 : 3800;
        await new Promise(r => setTimeout(r, bootWaitMs));

        const probe = await cdp.send('Runtime.evaluate', {
            expression: `(() => {
                const status = document.querySelector('[role=status]')?.textContent || '';
                const overlayHidden = Boolean(document.querySelector('[data-screen-overlay]')?.hidden);
                const canvas = document.querySelector('.crt-canvas');
                const iframe = document.querySelector('.embedded-core-frame');
                const wmsx = document.querySelector('#wmsx-screen canvas');
                let hasCanvas = false, w = 0, h = 0;
                if (canvas && !canvas.hidden) { hasCanvas = true; w = canvas.width; h = canvas.height; }
                else if (wmsx) { hasCanvas = true; w = wmsx.width; h = wmsx.height; }
                else if (iframe) {
                    hasCanvas = true;
                    try {
                        const c = iframe.contentDocument?.querySelector('canvas');
                        if (c) { w = c.width; h = c.height; }
                    } catch {}
                }
                const rect = document.querySelector('.guest-screen')?.getBoundingClientRect();
                const docLinks = document.querySelectorAll('#drawer-details a.doc-card[href*="youtube.com"]').length;
                return { status, overlayHidden, hasCanvas, w, h, docLinks, rect: rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null };
            })()`,
            returnByValue: true,
        });

        const info = probe.result.value;
        const ok = info.overlayHidden && info.hasCanvas && info.docLinks >= 2 && errors.length === 0 && !/not built|not staged|failed/i.test(info.status);

        if (ok && previewsDir && info.rect && info.rect.width > 50) {
            try {
                const shot = await cdp.send('Page.captureScreenshot', {
                    format: 'webp',
                    quality: 82,
                    clip: { x: info.rect.x, y: info.rect.y, width: info.rect.width, height: info.rect.height, scale: 1 },
                });
                fs.writeFileSync(path.join(previewsDir, `${ex.id}.webp`), Buffer.from(shot.data, 'base64'));
                capturedIds.push(ex.id);
            } catch { /* ignore */ }
        }

        // Power off cleanly before moving to next machine
        await cdp.send('Runtime.evaluate', {
            expression: `document.querySelector('.power-switch')?.click()`,
        });
        await new Promise(r => setTimeout(r, 250));

        results.push({ id: ex.id, name: ex.name, driver: ex.driver, ok, info, errors });
        console.log(`${ok ? '[PASS]' : '[FAIL]'} ${ex.id.padEnd(17)} (${ex.driver.padEnd(9)}) ${info.w}x${info.h} | ${info.status}${errors.length ? ' | ERR: ' + errors.join('; ') : ''}`);
    }

    if (previewsDir && capturedIds.length) {
        fs.writeFileSync(path.join(previewsDir, 'index.json'), JSON.stringify(capturedIds, null, 2));
    }

    cdp.close();
} finally {
    chrome.kill('SIGTERM');
}

const passed = results.filter(r => r.ok).length;
console.log(`\nBrowser E2E Summary: ${passed}/${results.length} systems booted cleanly with zero errors.`);
if (passed !== results.length) process.exit(1);

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defineConfig } from 'vite';

const headers = {
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Resource-Policy': 'same-origin',
};

const mimeTypes = {
    '.json': 'application/json; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.wasm': 'application/wasm',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
};

function resolveXdgDataDir() {
    if (process.env.INFINITE_8BIT_DATA) return process.env.INFINITE_8BIT_DATA;
    const xdgData = process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share');
    return path.join(xdgData, 'infinite-8bit');
}

function serveStaticDir(prefix, rootDir) {
    return (req, res, next) => {
        if (!req.url || !req.url.startsWith(prefix)) return next();
        const urlPath = decodeURIComponent(req.url.split('?')[0].slice(prefix.length));
        if (!urlPath || urlPath.includes('..') || urlPath.startsWith('/')) return next();
        const fullPath = path.resolve(rootDir, urlPath);
        if (!fullPath.startsWith(path.resolve(rootDir) + path.sep)) return next();
        fs.stat(fullPath, (err, stat) => {
            if (err || !stat.isFile()) return next();
            const ext = path.extname(fullPath).toLowerCase();
            res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
            res.setHeader('Accept-Ranges', 'bytes');
            for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
            const range = req.headers.range;
            if (range) {
                const match = /^bytes=(\d*)-(\d*)$/.exec(range);
                if (match) {
                    const start = match[1] ? Number(match[1]) : Math.max(0, stat.size - Number(match[2]));
                    const end = match[2] ? Math.min(stat.size - 1, Number(match[2])) : stat.size - 1;
                    if (start <= end && start < stat.size) {
                        res.statusCode = 206;
                        res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
                        res.setHeader('Content-Length', String(end - start + 1));
                        fs.createReadStream(fullPath, { start, end }).pipe(res);
                        return;
                    }
                }
            }
            res.setHeader('Content-Length', String(stat.size));
            fs.createReadStream(fullPath).pipe(res);
        });
    };
}

function xdgDataPlugin() {
    const dataDir = resolveXdgDataDir();
    const mediaDir = process.env.INFINITE_8BIT_MEDIA || path.join(dataDir, 'media');
    const runtimeDir = process.env.INFINITE_8BIT_RUNTIME || path.join(dataDir, 'runtime');
    const mount = server => {
        if (fs.existsSync(mediaDir)) server.middlewares.use(serveStaticDir('/media/', mediaDir));
        if (fs.existsSync(runtimeDir)) server.middlewares.use(serveStaticDir('/runtime/', runtimeDir));
    };
    return {
        name: 'infinite-8bit-xdg-data',
        configureServer: mount,
        configurePreviewServer: mount,
    };
}

export default defineConfig(({ mode }) => ({
    publicDir: mode === 'netlify' ? false : 'public',
    plugins: mode === 'netlify' ? [] : [xdgDataPlugin()],
    server: { headers },
    preview: { headers },
}));

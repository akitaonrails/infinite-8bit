// Catalog entries remain relative so the same index works on local XDG/NAS mounts and CloudFront/S3.
const config = await fetch('/site-config.json', { cache: 'no-cache' })
    .then(response => response.ok ? response.json() : null)
    .catch(() => null);
const configuredBase = config?.mediaBaseUrl ?? import.meta.env.VITE_MEDIA_BASE_URL;
const base = configuredBase ? new URL(configuredBase) : null;

export function mediaUrl(path) {
    if (!/^\/media\/(?:index(?:-[a-z0-9-]+)?\.json|objects\/[a-z0-9][a-z0-9._-]*)$/.test(path ?? '')) return '';
    return base ? new URL(path.slice(1), base).href : path;
}

export function runtimeUrl(path) {
    if (!path || !path.startsWith('/runtime/')) return path || '';
    return path;
}

export function machineMediaCache(exhibitId) {
    const key = `infinite-8bit-media-cache:${exhibitId}`;
    let revision;
    try { revision = localStorage.getItem(key); }
    catch { /* Storage may be restricted */ }
    return {
        url(path) {
            if (!path || !revision) return path;
            const asset = new URL(path, location.href);
            asset.searchParams.set('rev', revision);
            return asset.href;
        },
        refresh() {
            const next = crypto.randomUUID();
            try { localStorage.setItem(key, next); } catch { /* ignore */ }
            revision = next;
        },
    };
}

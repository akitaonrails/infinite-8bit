// Shareable direct-boot URL helpers for Infinite 8-Bit software titles.
// Canonical format: /:year/:exhibitId?run=:softwareId[&disk=N]
// Convenience alias: /run/:softwareId -> redirects to canonical /:year/:exhibitId?run=:softwareId

export const SHARE_ICON_SVG = '<svg class="share-ic-link" viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="15" cy="4.5" r="2.2"/><circle cx="5" cy="10" r="2.2"/><circle cx="15" cy="15.5" r="2.2"/><path d="M7 9l6-3.4M7 11l6 3.4"/></svg><svg class="share-ic-ok" viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.6 3.6 7.4-8.2"/></svg>';

export function buildSoftwareSharePath(exhibit, item, { fileIdx = 0, lang = '' } = {}) {
    const qs = new URLSearchParams();
    qs.set('run', item.id);
    if (Number(fileIdx) > 0) qs.set('disk', String(Number(fileIdx) + 1));
    if (lang) qs.set('lang', lang);
    return `/${exhibit.year}/${exhibit.id}?${qs.toString()}`;
}

export function buildSoftwareShareUrl(exhibit, item, { origin = '', fileIdx = 0, lang = '' } = {}) {
    const base = origin || (typeof window !== 'undefined' ? window.location.origin : '');
    return `${base}${buildSoftwareSharePath(exhibit, item, { fileIdx, lang })}`;
}

export function resolveSharedLaunch(pathname, search, catalogList, softwareList) {
    const cleanPath = String(pathname || '/').replace(/\/+$/, '') || '/';
    const qs = new URLSearchParams(search || '');
    const rawDisk = Number.parseInt(qs.get('disk') || '1', 10);
    const fileIdx = Number.isFinite(rawDisk) && rawDisk > 1 ? rawDisk - 1 : 0;

    const shortMatch = /^\/run\/([a-z0-9-]+)$/i.exec(cleanPath);
    if (shortMatch) {
        const swId = shortMatch[1];
        const softwareItem = softwareList.find(s => s.id === swId) || null;
        if (!softwareItem) return null;
        const exhibit = catalogList.find(e => e.id === softwareItem.exhibits?.[0]) || null;
        if (!exhibit) return null;
        return {
            exhibit,
            softwareItem,
            fileIdx,
            canonicalPath: buildSoftwareSharePath(exhibit, softwareItem, { fileIdx }),
            needsRedirect: true,
        };
    }

    const exhibitMatch = /^\/(\d{4})\/([a-z0-9-]+)$/i.exec(cleanPath);
    if (!exhibitMatch) return null;
    const exhibit = catalogList.find(e => e.id === exhibitMatch[2]) || null;
    if (!exhibit) return null;

    const runId = (qs.get('run') || qs.get('software') || '').trim();
    if (!runId) {
        return {
            exhibit,
            softwareItem: null,
            fileIdx: 0,
            canonicalPath: `/${exhibit.year}/${exhibit.id}`,
            needsRedirect: false,
        };
    }

    const softwareItem = softwareList.find(
        s => s.id === runId && Array.isArray(s.exhibits) && s.exhibits.includes(exhibit.id),
    ) || null;

    return {
        exhibit,
        softwareItem,
        fileIdx: softwareItem ? fileIdx : 0,
        canonicalPath: softwareItem
            ? buildSoftwareSharePath(exhibit, softwareItem, { fileIdx })
            : `/${exhibit.year}/${exhibit.id}`,
        needsRedirect: false,
    };
}

export async function copyShareUrl(url) {
    if (!url) return false;
    try {
        if (navigator?.clipboard?.writeText) {
            await navigator.clipboard.writeText(url);
            return true;
        }
    } catch { /* fall back to execCommand */ }
    try {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (ok) return true;
    } catch { /* fall through */ }
    try {
        if (typeof window?.prompt === 'function') {
            window.prompt('Copy direct boot link:', url);
        }
    } catch { /* ignore */ }
    return false;
}

export function flashShareButton(btn, durationMs = 1800) {
    if (!btn) return;
    if (btn._shareTimer) clearTimeout(btn._shareTimer);
    btn.classList.add('is-copied');
    btn._shareTimer = setTimeout(() => {
        btn.classList.remove('is-copied');
        btn._shareTimer = null;
    }, durationMs);
}

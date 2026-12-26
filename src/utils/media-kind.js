// Shared media format classification, placeholder artwork resolution, and disk labeling helpers.

export const CART_EXTS = new Set(['rom', 'crt', 'mx1', 'mx2', 'car', 'ccc', 'bin', '20', '40', '60', 'a0', 'pak']);
export const TAPE_EXTS = new Set(['tap', 't64', 'tzx', 'cas', 'cdt', 'uef', 'p', '81', 'wav']);

const THREE_INCH_EXHIBITS = new Set(['cpc-464', 'cpc-6128', 'zx-spectrum-128']);
const COMPACT_FLOPPY_EXHIBITS = new Set(['cpc-464', 'cpc-6128', 'zx-spectrum-128', 'oric-atmos', 'msx1', 'msx2']);

export function resolveMediaKind(item, stagedFiles = []) {
    if (item?.kind === 'Cartridge') return 'Cartridge';
    if (item?.kind === 'Cassette') return 'Cassette';
    if (item?.kind === 'Floppy') return 'Floppy';
    const ext = (stagedFiles[0]?.ext || '').toLowerCase();
    if (CART_EXTS.has(ext)) return 'Cartridge';
    if (TAPE_EXTS.has(ext)) return 'Cassette';
    return 'Floppy';
}

export function mediaKindPriority(kind) {
    if (kind === 'Cartridge') return 0;
    if (kind === 'Cassette') return 2;
    return 1;
}

export function mediaKindBadge(kind) {
    if (kind === 'Cartridge') return 'CART';
    if (kind === 'Cassette') return 'TAPE';
    return 'DISK';
}

export function floppyVariantForExhibit(exhibit) {
    return COMPACT_FLOPPY_EXHIBITS.has(exhibit?.id) ? '35' : '525';
}

export function resolvePlaceholderArt(exhibit, mediaKind) {
    if (mediaKind === 'Cartridge') {
        return exhibit?.family === 'MSX'
            ? '/assets/media/cartridge-msx.webp'
            : '/assets/media/cartridge-cbm.webp';
    }
    if (mediaKind === 'Cassette') {
        return '/assets/media/cassette-data.webp';
    }
    if (THREE_INCH_EXHIBITS.has(exhibit?.id)) {
        return '/assets/media/floppy-30.webp';
    }
    if (exhibit?.family === 'MSX') {
        return '/assets/media/floppy-35.webp';
    }
    return '/assets/media/floppy-525.webp';
}

export function resolveSoftwareArtwork(exhibit, item, stagedFiles, boxartSet, boxartVersion = '') {
    if (boxartSet?.has(item?.id)) {
        const q = boxartVersion ? `?v=${encodeURIComponent(boxartVersion)}` : '';
        return { src: `/runtime/boxart/${item.id}.webp${q}`, isCover: true };
    }
    const kind = resolveMediaKind(item, stagedFiles);
    return { src: resolvePlaceholderArt(exhibit, kind), isCover: false };
}

export function shortDiskLabel(entry, idx, diskWord = 'Disk') {
    const name = entry?.filename || '';
    const sideMatch = /\((Side [A-Z0-9]+)\)/i.exec(name);
    if (sideMatch) return sideMatch[1];
    const subMatch = /\(Disk\s+\d+(?:\s+of\s+\d+)?\)\s*\(([^)]+)\)/i.exec(name);
    if (subMatch && subMatch[1].length <= 12) return `${diskWord} ${idx + 1} · ${subMatch[1]}`;
    const suffixMatch = /Disk\s*\d+[_\s-]+([A-Za-z][A-Za-z0-9]{2,11})\./i.exec(name);
    if (suffixMatch) return `${diskWord} ${idx + 1} · ${suffixMatch[1]}`;
    return `${diskWord} ${idx + 1}`;
}

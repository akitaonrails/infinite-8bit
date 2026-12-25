// Pure-JS native 8-bit floppy disk & cassette tape image formatters.
// Produces authentic, emulator-writable formatted blank media (with optional file injection).

const encoder = new TextEncoder();

function writeAscii(buf, offset, text, length, pad = 0x20) {
    const clean = String(text || 'UNTITLED').toUpperCase().slice(0, length);
    for (let i = 0; i < length; i++) {
        buf[offset + i] = i < clean.length ? clean.charCodeAt(i) & 0x7f : pad;
    }
}

// --- Commodore 1541 (.d64) & 1571 (.d71) ---
const D64_SECTORS_PER_TRACK = [
    0, // 1-indexed
    21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, // 1-17
    19, 19, 19, 19, 19, 19, 19,                                         // 18-24
    18, 18, 18, 18, 18, 18,                                             // 25-30
    17, 17, 17, 17, 17,                                                 // 31-35
];

function d64TrackOffset(track) {
    let sectors = 0;
    for (let t = 1; t < track; t++) sectors += D64_SECTORS_PER_TRACK[t];
    return sectors * 256;
}

function setD64BamTrack(buf, bamOffset, track, freeSectors, usedMask = 0) {
    const entry = bamOffset + 4 + (track - 1) * 4;
    let count = 0;
    let bits = 0;
    for (let s = 0; s < freeSectors; s++) {
        if (!(usedMask & (1 << s))) {
            bits |= 1 << s;
            count++;
        }
    }
    buf[entry] = count;
    buf[entry + 1] = bits & 0xff;
    buf[entry + 2] = (bits >> 8) & 0xff;
    buf[entry + 3] = (bits >> 16) & 0xff;
}

export function createD64(label = 'INFINITE8BIT', files = []) {
    const totalSectors = D64_SECTORS_PER_TRACK.reduce((a, b) => a + b, 0); // 683
    const img = new Uint8Array(totalSectors * 256); // 174,848 bytes
    const bam = d64TrackOffset(18);
    img[bam + 0] = 18;   // First directory track
    img[bam + 1] = 1;    // First directory sector
    img[bam + 2] = 0x41; // DOS version 'A'
    img[bam + 3] = 0x00;

    for (let t = 1; t <= 35; t++) {
        const used = t === 18 ? 0b11 : 0; // Track 18 sectors 0 (BAM) and 1 (DIR) used
        setD64BamTrack(img, bam, t, D64_SECTORS_PER_TRACK[t], used);
    }

    writeAscii(img, bam + 0x90, label, 16, 0xa0);
    img[bam + 0xa0] = 0xa0;
    img[bam + 0xa1] = 0xa0;
    img[bam + 0xa2] = 0x38; // Disk ID '8B'
    img[bam + 0xa3] = 0x42;
    img[bam + 0xa4] = 0xa0;
    img[bam + 0xa5] = 0x32; // DOS type '2A'
    img[bam + 0xa6] = 0x41;
    img[bam + 0xa7] = 0xa0;
    img[bam + 0xa8] = 0xa0;
    img[bam + 0xa9] = 0xa0;
    img[bam + 0xaa] = 0xa0;

    // Directory sector (18, 1)
    const dir = bam + 256;
    img[dir + 0] = 0x00;
    img[dir + 1] = 0xff;

    // Inject optional .prg files (up to 8 entries in first directory sector)
    let curTrack = 1;
    let curSector = 0;
    let dirSlot = 0;

    function allocSector() {
        while (curTrack <= 35) {
            if (curTrack === 18) { curTrack++; curSector = 0; continue; }
            if (curSector < D64_SECTORS_PER_TRACK[curTrack]) {
                const t = curTrack;
                const s = curSector++;
                // Mark sector used in BAM
                const entry = bam + 4 + (t - 1) * 4;
                const byteIdx = 1 + (s >> 3);
                const bit = 1 << (s & 7);
                if (img[entry + byteIdx] & bit) {
                    img[entry + byteIdx] &= ~bit;
                    img[entry] = Math.max(0, img[entry] - 1);
                }
                return [t, s];
            }
            curTrack++;
            curSector = 0;
        }
        return null;
    }

    for (const file of files.slice(0, 8)) {
        const bytes = file.data instanceof Uint8Array ? file.data : new Uint8Array(file.data);
        if (!bytes.length) continue;
        const chunks = [];
        for (let off = 0; off < bytes.length; off += 254) {
            chunks.push(bytes.subarray(off, Math.min(bytes.length, off + 254)));
        }
        const allocated = chunks.map(() => allocSector());
        if (allocated.some(x => !x)) break;
        allocated.forEach(([t, s], idx) => {
            const off = d64TrackOffset(t) + s * 256;
            const chunk = chunks[idx];
            if (idx < allocated.length - 1) {
                img[off] = allocated[idx + 1][0];
                img[off + 1] = allocated[idx + 1][1];
            } else {
                img[off] = 0x00;
                img[off + 1] = chunk.length + 1;
            }
            img.set(chunk, off + 2);
        });
        const entryOff = dir + dirSlot * 32;
        const baseName = file.name.replace(/\.[^.]+$/, '').slice(0, 16);
        img[entryOff + 2] = 0x82; // Closed PRG file
        img[entryOff + 3] = allocated[0][0];
        img[entryOff + 4] = allocated[0][1];
        writeAscii(img, entryOff + 5, baseName, 16, 0xa0);
        img[entryOff + 30] = allocated.length & 0xff;
        img[entryOff + 31] = (allocated.length >> 8) & 0xff;
        dirSlot++;
    }
    return img;
}

export function createD71(label = 'INFINITE128', files = []) {
    const side0 = createD64(label, files);
    const img = new Uint8Array(side0.length * 2); // 349,696 bytes
    img.set(side0, 0);
    const bam0 = d64TrackOffset(18);
    img[bam0 + 3] = 0x80; // Double-sided flag
    // Side 2 free sector counts in BAM0 + 0xDD..0xFF and BAM1 on Track 53 Sector 0
    const bam1 = side0.length + bam0;
    for (let t = 1; t <= 35; t++) {
        const free = t === 18 ? 0 : D64_SECTORS_PER_TRACK[t];
        img[bam0 + 0xdd + (t - 1)] = free;
        let bits = 0;
        for (let s = 0; s < free; s++) bits |= 1 << s;
        const off = bam1 + (t - 1) * 3;
        img[off] = bits & 0xff;
        img[off + 1] = (bits >> 8) & 0xff;
        img[off + 2] = (bits >> 16) & 0xff;
    }
    return img;
}

// --- BBC Micro Acorn DFS (.ssd / .dsd) ---
export function createSsd(label = 'BBC DISK', tracks = 80) {
    const sectors = tracks * 10; // 800 sectors = 204,800 bytes
    const img = new Uint8Array(sectors * 256);
    const clean = String(label || 'BBC DISK').toUpperCase().slice(0, 12);
    for (let i = 0; i < 8; i++) img[i] = i < clean.length ? clean.charCodeAt(i) : 0x20;
    for (let i = 0; i < 4; i++) img[256 + i] = (i + 8) < clean.length ? clean.charCodeAt(i + 8) : 0x20;
    img[256 + 4] = 0; // Cycle number
    img[256 + 5] = 0; // Last file entry offset (0 files)
    img[256 + 6] = (sectors >> 8) & 0x03; // Boot opt 0 + high 2 bits of sector count
    img[256 + 7] = sectors & 0xff;
    return img;
}

export function createDsd(label = 'BBC DSD') {
    const side0 = createSsd(label, 80);
    const side2 = createSsd(label + ' B', 80);
    // DSD interleaves tracks: T0S0, T0S2, T1S0, T1S2... (10 sectors = 2560 bytes per track)
    const img = new Uint8Array(side0.length * 2);
    const trackBytes = 10 * 256;
    for (let t = 0; t < 80; t++) {
        img.set(side0.subarray(t * trackBytes, (t + 1) * trackBytes), t * 2 * trackBytes);
        img.set(side2.subarray(t * trackBytes, (t + 1) * trackBytes), (t * 2 + 1) * trackBytes);
    }
    return img;
}

// --- Amstrad CPC & ZX Spectrum +3 Extended DSK (.dsk) ---
export function createExtendedDsk(tracks = 40, sectorsPerTrack = 9) {
    const sectorSize = 512;
    const trackBlockSize = 256 + sectorsPerTrack * sectorSize; // 4864 -> 0x13 * 256
    const totalSize = 256 + tracks * trackBlockSize;
    const img = new Uint8Array(totalSize);
    const sig = encoder.encode('EXTENDED CPC DSK File\r\nDisk-Info\r\n');
    img.set(sig, 0);
    img.set(encoder.encode('Infinite8Bit  '), 0x22);
    img[0x30] = tracks;
    img[0x31] = 1; // 1 side
    for (let t = 0; t < tracks; t++) {
        img[0x34 + t] = trackBlockSize >> 8;
        const off = 256 + t * trackBlockSize;
        img.set(encoder.encode('Track-Info\r\n'), off);
        img[off + 0x10] = t;
        img[off + 0x11] = 0;
        img[off + 0x14] = 2; // 512 bytes/sector (128 << 2)
        img[off + 0x15] = sectorsPerTrack;
        img[off + 0x16] = 0x4e; // GAP#3
        img[off + 0x17] = 0xe5; // Filler byte (AMSDOS / +3DOS empty)
        for (let s = 0; s < sectorsPerTrack; s++) {
            const info = off + 0x18 + s * 8;
            img[info + 0] = t;
            img[info + 1] = 0;
            img[info + 2] = 0xc1 + s; // DATA format sector IDs C1..C9
            img[info + 3] = 2;
            img[info + 6] = sectorSize & 0xff;
            img[info + 7] = (sectorSize >> 8) & 0xff;
        }
        img.fill(0xe5, off + 256, off + trackBlockSize);
    }
    return img;
}

// --- Atari 8-bit (.atr) ---
export function createAtr(density = 'sd') {
    const sectorSize = density === 'dd' ? 256 : 128;
    const sectors = density === 'ed' ? 1040 : 720;
    const dataBytes = density === 'dd' ? 3 * 128 + (sectors - 3) * 256 : sectors * 128;
    const paragraphs = dataBytes >> 4;
    const img = new Uint8Array(16 + dataBytes);
    img[0] = 0x96; // Nick Kennedy ATR magic
    img[1] = 0x02;
    img[2] = paragraphs & 0xff;
    img[3] = (paragraphs >> 8) & 0xff;
    img[4] = sectorSize & 0xff;
    img[5] = (sectorSize >> 8) & 0xff;
    img[6] = (paragraphs >> 16) & 0xff;
    // Initialize Atari DOS 2.0/2.5 VTOC at Sector 360 (1-indexed)
    const vtocOff = 16 + (density === 'dd' ? 3 * 128 + (359 - 3) * 256 : 359 * 128);
    img[vtocOff] = 2; // DOS 2 format
    const freeTotal = sectors - 13;
    img[vtocOff + 1] = freeTotal & 0xff;
    img[vtocOff + 2] = (freeTotal >> 8) & 0xff;
    img[vtocOff + 3] = freeTotal & 0xff;
    img[vtocOff + 4] = (freeTotal >> 8) & 0xff;
    img.fill(0xff, vtocOff + 10, vtocOff + 100);
    return img;
}

// --- Apple II DOS 3.3 (.dsk, 140 KB) ---
export function createApple2Dsk() {
    const img = new Uint8Array(35 * 16 * 256); // 143,360 bytes
    const vtoc = 17 * 16 * 256;
    img[vtoc + 0x01] = 17;  // First catalog track
    img[vtoc + 0x02] = 15;  // First catalog sector
    img[vtoc + 0x03] = 3;   // DOS 3.3
    img[vtoc + 0x06] = 254; // Volume 254
    img[vtoc + 0x27] = 122; // Max T/S pairs
    img[vtoc + 0x30] = 18;  // Last allocated track
    img[vtoc + 0x31] = 1;   // Allocation direction
    img[vtoc + 0x34] = 35;  // Tracks per disk
    img[vtoc + 0x35] = 16;  // Sectors per track
    img[vtoc + 0x36] = 0x00;
    img[vtoc + 0x37] = 0x01; // 256 bytes/sector
    for (let t = 0; t < 35; t++) {
        const off = vtoc + 0x38 + t * 4;
        if (t === 0 || t === 17) continue;
        img[off] = 0xff;
        img[off + 1] = 0xff;
    }
    return img;
}

// --- MSX FAT12 720 KB (.dsk) ---
export function createMsxDsk(label = 'MSX DISK') {
    const img = new Uint8Array(737280); // 720 KB (80 tracks * 2 sides * 9 sectors * 512)
    img[0] = 0xeb; img[1] = 0xfe; img[2] = 0x90;
    writeAscii(img, 3, 'MSX-DOS ', 8);
    img[11] = 0x00; img[12] = 0x02; // 512 bytes/sector
    img[13] = 2;                    // 2 sectors/cluster
    img[14] = 1; img[15] = 0;       // 1 reserved sector
    img[16] = 2;                    // 2 FATs
    img[17] = 112; img[18] = 0;     // 112 root dir entries
    img[19] = 0xa0; img[20] = 0x05; // 1440 sectors
    img[21] = 0xf9;                 // 720 KB media descriptor
    img[22] = 3; img[23] = 0;       // 3 sectors/FAT
    img[24] = 9; img[25] = 0;       // 9 sectors/track
    img[26] = 2; img[27] = 0;       // 2 heads
    img[510] = 0x55; img[511] = 0xaa;
    // FAT 1 & FAT 2 media header
    for (const fatSector of [1, 4]) {
        const off = fatSector * 512;
        img[off] = 0xf9;
        img[off + 1] = 0xff;
        img[off + 2] = 0xff;
    }
    // Root directory volume label at sector 7
    const root = 7 * 512;
    writeAscii(img, root, label, 11);
    img[root + 11] = 0x08; // Volume label attribute
    return img;
}

// --- Dragon 32 (.vdk) & TRS-80 (.jv1) ---
export function createVdk() {
    const header = new Uint8Array(12);
    header[0] = 0x64; header[1] = 0x6b; // 'dk'
    header[2] = 12; header[3] = 0;      // Header length
    header[4] = 0x10; header[5] = 0x10; // VDK version
    header[8] = 40;                     // 40 tracks
    header[9] = 1;                      // 1 side
    const img = new Uint8Array(12 + 40 * 18 * 256);
    img.set(header, 0);
    return img;
}

export function createJv1() {
    return new Uint8Array(35 * 10 * 256); // 89,600 bytes single-sided TRS-80 JV1
}

// --- Blank Cassette Builders ---
export function createC64Tap() {
    const img = new Uint8Array(20);
    img.set(encoder.encode('C64-TAPE-RAW'), 0);
    img[12] = 1; // Version 1
    return img;
}

export function createTzx(type = 'tzx') {
    const img = new Uint8Array(10);
    img.set(encoder.encode('ZXTape!'), 0);
    img[7] = 0x1a;
    img[8] = 1;
    img[9] = type === 'cdt' ? 10 : 20;
    return img;
}

export function createTapBlank() {
    return new Uint8Array(0);
}

export function createMsxCas() {
    return new Uint8Array([0x1f, 0xa6, 0xde, 0xba, 0xcc, 0x13, 0x7d, 0x74]);
}

export function createUef() {
    const img = new Uint8Array(12);
    img.set(encoder.encode('UEF File!\0'), 0);
    img[10] = 10;
    img[11] = 0;
    return img;
}

export const MEDIA_PRESETS = {
    // Floppies
    d64: { kind: 'floppy', ext: 'd64', label: '1541 5.25" (.d64 · 170 KB)', create: (name, files) => createD64(name, files) },
    d71: { kind: 'floppy', ext: 'd71', label: '1571 5.25" (.d71 · 340 KB)', create: (name, files) => createD71(name, files) },
    ssd: { kind: 'floppy', ext: 'ssd', label: 'Acorn DFS 5.25" (.ssd · 200 KB)', create: name => createSsd(name) },
    dsd: { kind: 'floppy', ext: 'dsd', label: 'Acorn DFS Double (.dsd · 400 KB)', create: name => createDsd(name) },
    'dsk-cpc': { kind: 'floppy', ext: 'dsk', label: 'Amstrad / +3 3" (.dsk · 180 KB)', create: () => createExtendedDsk() },
    'dsk-msx': { kind: 'floppy', ext: 'dsk', label: 'MSX 3.5" FAT12 (.dsk · 720 KB)', create: name => createMsxDsk(name) },
    'dsk-apple': { kind: 'floppy', ext: 'dsk', label: 'Apple Disk II (.dsk · 140 KB)', create: () => createApple2Dsk() },
    atr: { kind: 'floppy', ext: 'atr', label: 'Atari 1050 (.atr · 90 KB SD)', create: () => createAtr('sd') },
    'atr-ed': { kind: 'floppy', ext: 'atr', label: 'Atari 1050 (.atr · 130 KB ED)', create: () => createAtr('ed') },
    vdk: { kind: 'floppy', ext: 'vdk', label: 'DragonDOS (.vdk · 180 KB)', create: () => createVdk() },
    jv1: { kind: 'floppy', ext: 'jv1', label: 'TRS-80 5.25" (.jv1 · 88 KB)', create: () => createJv1() },
    // Cassettes
    'tap-cbm': { kind: 'cassette', ext: 'tap', label: 'Commodore Datasette (.tap)', create: () => createC64Tap() },
    'tap-zx': { kind: 'cassette', ext: 'tap', label: 'ZX Spectrum / Oric Tape (.tap)', create: () => createTapBlank() },
    tzx: { kind: 'cassette', ext: 'tzx', label: 'Sinclair TZX Tape (.tzx)', create: () => createTzx('tzx') },
    cdt: { kind: 'cassette', ext: 'cdt', label: 'Amstrad CPC Tape (.cdt)', create: () => createTzx('cdt') },
    cas: { kind: 'cassette', ext: 'cas', label: 'MSX / Dragon / Atari Tape (.cas)', create: () => createMsxCas() },
    uef: { kind: 'cassette', ext: 'uef', label: 'BBC Micro Cassette (.uef)', create: () => createUef() },
};

export function presetsForExhibit(exhibit, kind) {
    const formats = new Set(
        (exhibit.mediaSlots || [])
            .filter(slot => slot.kind === kind)
            .flatMap(slot => slot.formats),
    );
    if (!formats.size) return [];
    const results = [];
    if (kind === 'floppy') {
        if (formats.has('d71')) results.push('d71');
        if (formats.has('d64')) results.push('d64');
        if (formats.has('ssd')) results.push('ssd', 'dsd');
        if (formats.has('atr')) results.push('atr', 'atr-ed');
        if (formats.has('vdk')) results.push('vdk');
        if (formats.has('jv1')) results.push('jv1');
        if (formats.has('dsk')) {
            if (exhibit.family === 'MSX') results.push('dsk-msx');
            else if (exhibit.family === 'Apple') results.push('dsk-apple');
            else results.push('dsk-cpc');
        }
    } else if (kind === 'cassette') {
        if (exhibit.family === 'Commodore' && formats.has('tap')) results.push('tap-cbm');
        else if (formats.has('tap')) results.push('tap-zx');
        if (formats.has('tzx')) results.push('tzx');
        if (formats.has('cdt')) results.push('cdt');
        if (formats.has('cas')) results.push('cas');
        if (formats.has('uef')) results.push('uef');
    }
    return results.map(id => ({ id, ...MEDIA_PRESETS[id] }));
}

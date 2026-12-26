import { periods } from '../periods.js';

export const rooms = [
    { accent: '#f0892f', label: '#ff9d45', wall: { base: '#c8672c', dark: '#a34d1e', light: '#e0894a' } },
    { accent: '#17b39e', label: '#2fd0b8', wall: { base: '#2b8576', dark: '#1f6a5f', light: '#48a08c' } },
    { accent: '#f2557b', label: '#ff7694', wall: { base: '#c24a63', dark: '#a33a52', light: '#d86a7e' } },
    { accent: '#4d8cff', label: '#7dabff', wall: { base: '#3a63ab', dark: '#2d4f8e', light: '#567fc4' } },
];

const poster = (motif, title, subtitle, background, primary, secondary, framed = false) =>
    ({ motif, title, subtitle, background, primary, secondary, framed });

const looks = {
    'pet-4032': {
        build: 'pet', outside: 'sunset', released: [10, 1],
        poster: poster('rocket', 'TRINITY', 'micro era 1977', '#15204f', '#5dff4a', '#ffd23e'),
    },
    'trs80-m3': {
        build: 'trs80', outside: 'day', released: [7, 1],
        poster: poster('grid', 'Z80 LAB', 'level II basic', '#1a202c', '#e2e8f0', '#ff7a1a'),
    },
    vic20: {
        build: 'breadbin', options: { vic: true }, outside: 'day', released: [1, 1],
        poster: poster('shapes', 'MILLION', 'friendly computer', '#fdf6e4', '#e8315a', '#2b6cf0'),
    },
    zx81: {
        build: 'zx81', outside: 'rain', released: [3, 5],
        poster: poster('tape', '1K MAGIC', 'cambridge 1981', '#101114', '#f4f4f4', '#e8315a'),
    },
    'bbc-b': {
        build: 'bbc', options: { master: false }, outside: 'day', released: [12, 1],
        poster: poster('grid', 'TELETEXT', 'mode 7 broadcast', '#0e1838', '#ff3b30', '#ffd23e'),
    },
    c64: {
        build: 'breadbin', options: { drive1541: true }, outside: 'sunset', released: [8, 1],
        poster: poster('tape', 'SID WAVE', '6581 live 1982', '#1b1b42', '#39d0ff', '#ff5a7a'),
    },
    'zx-spectrum-48': {
        build: 'spectrum48', outside: 'night', released: [4, 23],
        poster: poster('shapes', 'SPECTRUM', '48K rainbow', '#121212', '#ff3b30', '#29d3e8'),
    },
    dragon32: {
        build: 'dragon32', outside: 'rain', released: [8, 1],
        poster: poster('robot', '6809', 'wales micro 82', '#fff3d1', '#d92b2b', '#12a35a'),
    },
    apple2e: {
        build: 'apple2e', outside: 'day', released: [1, 1],
        poster: poster('sunset', 'CUPERTINO', 'enhanced 1983', '#fdf6e4', '#5dc04a', '#ff7a1a'),
    },
    coco2: {
        build: 'coco2', outside: 'day', released: [10, 1],
        poster: poster('shapes', 'COCO 2', '6809 color 1983', '#f4f1e6', '#e02c2c', '#18a558'),
    },
    'atari-800xl': {
        build: 'atari800xl', outside: 'sunset', released: [6, 1],
        poster: poster('rocket', 'POKEY', 'star raiders 83', '#1d1424', '#ffb800', '#39a8ff'),
    },
    msx1: {
        build: 'msx', options: { msx2: false }, outside: 'night', released: [10, 21],
        poster: poster('globe', 'MSX', 'tokyo to sao paulo', '#0c2a6b', '#ffd23e', '#ff3d8b'),
    },
    plus4: {
        build: 'plus4', outside: 'rain', released: [6, 1],
        poster: poster('grid', 'TED 121', 'plus four 1984', '#262933', '#2fd0b8', '#ff9d45'),
    },
    'oric-atmos': {
        build: 'oric', outside: 'sunset', released: [2, 1],
        poster: poster('shapes', 'ATMOS', 'paris & london', '#141414', '#e02c2c', '#f4f1e4'),
    },
    'cpc-464': {
        build: 'cpc464', outside: 'day', released: [6, 21],
        poster: poster('tape', 'CPC 464', 'cassette arcade', '#16233f', '#5dff4a', '#ffd23e'),
    },
    c128: {
        build: 'c128', outside: 'day', released: [1, 1],
        poster: poster('grid', '80 COL', 'dual cpu 1985', '#e9e2cf', '#1f49c8', '#c8321f', true),
    },
    'cpc-6128': {
        build: 'cpc6128', outside: 'sunset', released: [8, 1],
        poster: poster('disc', '3-INCH', 'amsdos & cp/m', '#1c1f2b', '#ffd23e', '#29d3e8'),
    },
    msx2: {
        build: 'msx', options: { msx2: true }, outside: 'night', released: [5, 1],
        poster: poster('robot', 'V9938', 'outer heaven 87', '#101114', '#ff3d8b', '#39d0ff'),
    },
    'bbc-master': {
        build: 'bbc', options: { master: true }, outside: 'day', released: [2, 1],
        poster: poster('globe', 'MASTER', 'acorn 128k 1986', '#e6ecf2', '#c8321f', '#1f3b6b', true),
    },
    'zx-spectrum-128': {
        build: 'spectrum128', outside: 'night', released: [6, 1],
        poster: poster('disc', 'PLUS 3', 'ay-3-8912 synth', '#121212', '#b6ff3a', '#ff4fa0'),
    },
};

const brLooks = {
    'trs80-m3': {
        build: 'cp500', outside: 'day', released: [7, 1],
        poster: poster('grid', 'CP-500', 'prologica 1982', '#1d1c19', '#f2e8cf', '#d93829'),
    },
    zx81: {
        build: 'tk85', outside: 'rain', released: [3, 5],
        poster: poster('tape', 'TK85', 'microdigital 16k', '#121318', '#ffd23e', '#e52521'),
    },
    'zx-spectrum-48': {
        build: 'tk90x', outside: 'night', released: [4, 23],
        poster: poster('shapes', 'TK90X', 'sao paulo 1985', '#121318', '#e52521', '#cfd4dc'),
    },
    apple2e: {
        build: 'unitronAp2', outside: 'day', released: [1, 1],
        poster: poster('sunset', 'UNITRON', 'ap II & tk2000', '#f7efe0', '#22b14c', '#d93829'),
    },
    coco2: {
        build: 'cp400', outside: 'day', released: [10, 1],
        poster: poster('shapes', 'CP-400', 'prologica color', '#1c1f26', '#22b14c', '#e52521'),
    },
    msx1: {
        build: 'expert', options: { msx2: false }, outside: 'night', released: [10, 21],
        poster: poster('globe', 'EXPERT', 'gradiente xp-800', '#121826', '#e52521', '#ffd23e'),
    },
    msx2: {
        build: 'expert', options: { msx2: true }, outside: 'night', released: [5, 1],
        poster: poster('robot', 'DD PLUS', 'msx2 brasil', '#101114', '#e52521', '#39d0ff'),
    },
    'zx-spectrum-128': {
        build: 'tk95', outside: 'night', released: [6, 1],
        poster: poster('disc', 'TK95', 'teclado prof.', '#15171c', '#e52521', '#cfd4dc'),
    },
};

export function furnish(exhibit, lang = 'en') {
    const era = Math.max(0, periods.findIndex(period => exhibit.year >= period.start && exhibit.year <= period.end));
    const baseLook = (lang === 'pt-BR' && brLooks[exhibit.id]) || looks[exhibit.id] || {
        build: 'breadbin',
        outside: 'day',
        poster: poster('grid', '8-BIT', String(exhibit.year), '#15204f', '#ffd23e', '#29d3e8'),
    };
    return {
        ...exhibit,
        era,
        look: { options: {}, ...baseLook },
    };
}

export function furnishTimeline(catalog, lang = 'en') {
    return catalog.map(ex => furnish(ex, lang));
}

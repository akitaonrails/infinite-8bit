import * as THREE from 'three';
import { canvasTexture, fillRect } from './textures.js';

const BOOT_SCREENS = {
    'pet-4032': {
        bg: '#08180a', fg: '#5dff4a', border: '#08180a',
        lines: ['*** COMMODORE BASIC 4.0 ***', '', ' 31743 BYTES FREE', '', 'READY.', '█'],
    },
    'trs80-m3': {
        bg: '#0e1114', fg: '#e6eef2', border: '#0e1114',
        lines: ['TRSDOS READY', 'MODEL III BASIC', '48K MEMORY SIZE', '', 'READY', '>_'],
    },
    vic20: {
        bg: '#ffffff', fg: '#2b38c8', border: '#55e5e5',
        lines: ['**** CBM BASIC V2 ****', '', ' 3583 BYTES FREE', '', 'READY.', '█'],
    },
    zx81: {
        bg: '#ecece6', fg: '#111111', border: '#ecece6',
        lines: ['', '', '', '', '', 'K'],
    },
    'bbc-b': {
        bg: '#080808', fg: '#f4f4f4', border: '#080808',
        lines: ['BBC Computer 32K', '', 'Acorn DFS', '', 'BASIC', '', '>_'],
    },
    c64: {
        bg: '#3632a8', fg: '#8682f2', border: '#7b77e8',
        lines: ['  **** COMMODORE 64 BASIC V2 ****', '', ' 64K RAM SYSTEM  38911 BASIC BYTES FREE', '', 'READY.', '█'],
    },
    'zx-spectrum-48': {
        bg: '#e5e5e5', fg: '#111111', border: '#dcdcdc',
        lines: ['', '', '', '', '', '© 1982 Sinclair Research Ltd'],
    },
    dragon32: {
        bg: '#3ce03c', fg: '#0a2b0a', border: '#0a180a',
        lines: ['(C) 1982 DRAGON DATA LTD', '16K BASIC INTERPRETER 1.0', '', 'OK', '█'],
    },
    apple2e: {
        bg: '#09180c', fg: '#54f064', border: '#09180c',
        lines: ['          Apple //e', '', '', '', ']█'],
    },
    'atari-800xl': {
        bg: '#1c4d9c', fg: '#bfe0ff', border: '#0f2d63',
        lines: ['READY', '█'],
    },
    msx1: {
        bg: '#2b40c4', fg: '#f4f8ff', border: '#2b40c4',
        lines: ['MSX BASIC version 1.0', 'Copyright 1983 by Microsoft', '28815 Bytes free', '', 'Ok', '█'],
    },
    plus4: {
        bg: '#f2f2f2', fg: '#222222', border: '#a8d8ff',
        lines: ['COMMODORE BASIC V3.5', '60671 BYTES FREE', '', 'READY.', '█'],
    },
    'oric-atmos': {
        bg: '#0a0a0a', fg: '#f2f2f2', border: '#0a0a0a',
        lines: ['ORIC EXTENDED BASIC V1.1', '© 1983 TANGERINE', '37631 BYTES FREE', '', 'Ready', '█'],
    },
    'cpc-464': {
        bg: '#0c1c94', fg: '#f8e838', border: '#0c1c94',
        lines: ['Amstrad 64K Microcomputer  (v1)', '©1984 Amstrad Consumer Electronics', 'BASIC 1.0', '', 'Ready', '█'],
    },
    c128: {
        bg: '#384238', fg: '#a8f8a8', border: '#7eb87e',
        lines: ['COMMODORE BASIC V7.0 122365 BYTES FREE', '(C)1985 COMMODORE ELECTRONICS, LTD.', '', 'READY.', '█'],
    },
    'cpc-6128': {
        bg: '#0c1c94', fg: '#f8e838', border: '#0c1c94',
        lines: ['Amstrad 128K Microcomputer (v3)', '©1985 Amstrad Consumer Electronics', 'BASIC 1.1', '', 'Ready', '█'],
    },
    msx2: {
        bg: '#2038b8', fg: '#ffffff', border: '#2038b8',
        lines: ['MSX BASIC version 2.0', 'Copyright 1985 by Microsoft', 'MSX-DOS READY', '', 'Ok', '█'],
    },
    'bbc-master': {
        bg: '#080808', fg: '#f4f4f4', border: '#080808',
        lines: ['Acorn MOS 3.20', '', 'Acorn 1770 DFS', '', 'BASIC', '', '>_'],
    },
    'zx-spectrum-128': {
        bg: '#e5e5e5', fg: '#111111', border: '#dcdcdc',
        lines: ['  +3 Loader', '  +3 BASIC', '  Calculator', '  48 BASIC', '', '© 1982, 1986, 1987 Amstrad'],
    },
};

export function placeholderTexture(exhibit) {
    const boot = BOOT_SCREENS[exhibit.id] || {
        bg: '#101813',
        fg: exhibit.phosphor === 'amber' ? '#ffb52e' : '#a2c484',
        border: '#101813',
        lines: [exhibit.name, '', 'READY.', '█'],
    };
    return canvasTexture(480, 360, (ctx, width, height) => {
        fillRect(ctx, boot.border, 0, 0, width, height);
        const pad = 26;
        fillRect(ctx, boot.bg, pad, pad, width - pad * 2, height - pad * 2);
        ctx.fillStyle = boot.fg;
        ctx.font = '26px VT323,monospace';
        let y = pad + 38;
        for (const line of boot.lines) {
            ctx.fillText(line, pad + 14, y, width - pad * 2 - 24);
            y += 30;
        }
    });
}

function averageColor(image) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, 1, 1);
    const [red, green, blue] = ctx.getImageData(0, 0, 1, 1).data;
    return new THREE.Color().setRGB(red / 255, green / 255, blue / 255, THREE.SRGBColorSpace);
}

export function loadPreview(station, onLoad) {
    const boot = BOOT_SCREENS[station.exhibit.id];
    station.glow = new THREE.Color(boot?.bg || '#1c2a20');
    if (!station.exhibit.preview) return;
    new THREE.TextureLoader().load(station.exhibit.preview, texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        station.screenMesh.material.map.dispose();
        station.screenMesh.material.map = texture;
        station.glow = averageColor(texture.image);
        onLoad();
    });
}

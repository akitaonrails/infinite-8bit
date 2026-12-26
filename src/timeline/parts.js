import * as THREE from 'three';
import { placeholderTexture } from './screens.js';
import {
    BEIGE,
    BEIGE_DARK,
    BLACK,
    GREY,
    GREY_DARK,
    addBox,
    addCylinder,
    addDisc,
    addGroup,
    addMesh,
    addRoundedBox,
    material,
    sharedGeometry,
} from './primitives.js';

const LED_GREEN = '#5dff4a';
const LED_RED = '#ff3b30';

export function addLed(parent, station, x, y, z, color = LED_GREEN) {
    const light = new THREE.MeshBasicMaterial({ color });
    station.leds.push({ light, color });
    addBox(parent, [0.12, 0.06, 0.04], light, x, y, z).castShadow = false;
}

export function addScreen(parent, station, width, height, x, y, z, bulge = 0.1, aperture = null) {
    const geometry = new THREE.PlaneGeometry(width, height, 18, 14);
    const { position } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
        const u = (position.getX(i) / width) * 2;
        const v = (position.getY(i) / height) * 2;
        position.setZ(i, bulge * (1 - (u * u + v * v) / 2));
    }
    const mesh = addMesh(parent, geometry, new THREE.MeshBasicMaterial({ map: placeholderTexture(station.exhibit) }), x, y, z);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    Object.assign(station, {
        screenMesh: mesh,
        screenSize: aperture || { width, height },
    });
}

export function addMonitor(
    parent,
    station,
    x,
    y,
    z,
    { scale = 1, color = BEIGE, darkColor = BEIGE_DARK, knobs = true, ped = true } = {},
) {
    const width = 3.65 * scale;
    const height = 3.2 * scale;
    const screenWidth = 2.86 * scale;
    const screenHeight = 2.14 * scale;
    const shell = material(color);
    const darkShell = material(darkColor);
    const monitor = addGroup(parent, x, y, z);

    if (ped) {
        addCylinder(monitor, 1.0 * scale, 0.12, darkShell, 0, 0.06, -0.85);
        addCylinder(monitor, 0.52 * scale, 0.24, darkShell, 0, 0.2, -0.85, 0.75 * scale);
    }

    const baseLift = ped ? 0.34 : 0.05;
    const centerY = baseLift + height / 2;
    const bottom = centerY - height / 2;
    const screenY = height / 2 - 0.32 * scale - screenHeight / 2;
    addRoundedBox(monitor, [width, height, 0.7], 0.16, shell, 0, centerY, 0, {
        width: screenWidth,
        height: screenHeight,
        y: screenY,
    });

    const tube = sharedGeometry(`tube8 ${scale}`, () => {
        const box = new THREE.BoxGeometry(width - 0.24, height - 0.24, 2.2 * scale);
        const { position } = box.attributes;
        for (let i = 0; i < position.count; i++) {
            if (position.getZ(i) >= 0) continue;
            position.setX(i, position.getX(i) * 0.62);
            position.setY(i, position.getY(i) * 0.62 - 0.12);
        }
        box.computeVertexNormals();
        return box;
    });
    addMesh(monitor, tube, darkShell, 0, centerY, -0.33 - 1.1 * scale);
    // Extend screenMesh slightly beyond the inner bezel bevel (screenWidth + 0.12) so the 3D bezel lip cleanly frames it
    addScreen(monitor, station, screenWidth + 0.18, screenHeight + 0.18, 0, centerY + screenY, 0.08, 0.08, {
        width: screenWidth,
        height: screenHeight,
        dz: 0.27,
    });
    addLed(monitor, station, width / 2 - 0.36, bottom + 0.24, 0.36, LED_RED);

    if (knobs) {
        addDisc(monitor, 0.11, 0.12, material(BLACK), width / 2 - 0.78, bottom + 0.26, 0.38);
        addDisc(monitor, 0.11, 0.12, material(BLACK), width / 2 - 1.1, bottom + 0.26, 0.38);
    }
}

export function addKeyGrid(parent, x, y, z, {
    cols = 13,
    rows = 4,
    width = 3.6,
    depth = 1.1,
    keyColor = '#3a342e',
    accentColor = null,
    accentRow = -1,
    accentCols = [],
    keyHeight = 0.065,
    tilt = 0,
    spacebar = cols >= 8,
    wellColor = null,
    wellPadding = 0.06,
} = {}) {
    const colStep = width / cols;
    const rowStep = depth / rows;
    const keyMat = material(keyColor);
    const accentMat = accentColor ? material(accentColor) : keyMat;
    const group = addGroup(parent, x, y, z);
    if (tilt) group.rotation.x = tilt;

    if (wellColor) {
        addBox(group, [width + wellPadding * 2, 0.02, depth + wellPadding * 2], material(wellColor), 0, -0.004, 0);
    }

    for (let r = 0; r < rows; r++) {
        const kz = -depth / 2 + (r + 0.5) * rowStep;
        if (spacebar && r === rows - 1) {
            // Strictly bounded bottom row: left modifier + centered spacebar + right modifier, all within [-width/2, +width/2]
            const sideW = width * 0.16;
            const gap = Math.min(colStep * 0.25, width * 0.03);
            const spaceW = Math.max(width * 0.36, width - 2 * sideW - 4 * gap);
            const sideOffset = width / 2 - sideW / 2 - gap * 0.5;
            addBox(group, [sideW, keyHeight, rowStep * 0.72], keyMat, -sideOffset, keyHeight / 2, kz);
            addBox(group, [spaceW, keyHeight, rowStep * 0.72], keyMat, 0, keyHeight / 2, kz);
            addBox(group, [sideW, keyHeight, rowStep * 0.72], keyMat, sideOffset, keyHeight / 2, kz);
            continue;
        }
        for (let c = 0; c < cols; c++) {
            const kx = -width / 2 + (c + 0.5) * colStep;
            const useAccent = r === accentRow || accentCols.includes(c);
            addBox(group, [colStep * 0.8, keyHeight, rowStep * 0.74], useAccent ? accentMat : keyMat, kx, keyHeight / 2, kz);
        }
    }
    return group;
}

export function addCassetteDeck(parent, x, y, z, { color = '#c9c4b8', trim = BLACK } = {}) {
    const deck = addGroup(parent, x, y, z);
    addRoundedBox(deck, [1.45, 0.32, 2.05], 0.06, material(color), 0, 0.16, 0);
    addBox(deck, [1.14, 0.03, 0.96], material('#1b1d22'), 0, 0.33, -0.24);
    addBox(deck, [0.88, 0.025, 0.56], material('#3a3e48'), 0, 0.345, -0.24);
    addCylinder(deck, 0.12, 0.03, material('#eee'), -0.24, 0.355, -0.24);
    addCylinder(deck, 0.12, 0.03, material('#eee'), 0.24, 0.355, -0.24);
    for (let i = 0; i < 5; i++) {
        const keyCol = i === 0 ? '#d92b2b' : trim;
        addBox(deck, [0.18, 0.075, 0.24], material(keyCol), -0.44 + i * 0.22, 0.35, 0.72);
    }
}

export function addDrive1541(parent, station, x, y, z, { color = '#b59f82', face = '#42362a' } = {}) {
    const drive = addGroup(parent, x, y, z);
    addRoundedBox(drive, [1.95, 0.84, 3.0], 0.07, material(color), 0, 0.42, 0);
    addBox(drive, [1.74, 0.66, 0.07], material(face), 0, 0.43, 1.49);
    addBox(drive, [1.26, 0.07, 0.07], material(BLACK), 0, 0.5, 1.53);
    addBox(drive, [0.28, 0.28, 0.09], material('#2a221c'), 0, 0.35, 1.55);
    addLed(drive, station, -0.64, 0.2, 1.54, LED_GREEN);
    addLed(drive, station, -0.42, 0.2, 1.54, LED_RED);
}

export function addDiskII(parent, station, x, y, z) {
    const drive = addGroup(parent, x, y, z);
    addRoundedBox(drive, [1.72, 0.74, 2.42], 0.05, material(BEIGE), 0, 0.37, 0);
    addBox(drive, [1.52, 0.56, 0.06], material('#262422'), 0, 0.37, 1.2);
    addBox(drive, [1.14, 0.06, 0.07], material('#0e0d0c'), 0, 0.41, 1.24);
    addBox(drive, [0.42, 0.22, 0.09], material('#1a1917'), 0, 0.27, 1.25);
    addLed(drive, station, -0.52, 0.17, 1.24, LED_RED);
}

export function addFloppyStack(parent, x, y, z, { count = 5, size = 1.05, color = '#242730' } = {}) {
    const labels = ['#f2557b', '#ffd23e', '#2fd0b8', '#f0892f', '#7dabff'];
    for (let i = 0; i < count; i++) {
        const dy = 0.025 + i * 0.055;
        const rot = ((i * 37) % 11 - 5) * 0.03;
        const g = addGroup(parent, x, y + dy, z);
        g.rotation.y = rot;
        addBox(g, [size, 0.04, size], material(color), 0, 0, 0);
        addBox(g, [size * 0.72, 0.044, size * 0.24], material(labels[i % labels.length]), 0, 0.002, -size * 0.26);
    }
}

export function addCassetteStack(parent, x, y, z, { count = 4 } = {}) {
    const colors = ['#f2557b', '#ffd23e', '#29d3e8', '#ff7a1a'];
    for (let i = 0; i < count; i++) {
        const g = addGroup(parent, x, y + 0.07 + i * 0.145, z);
        g.rotation.y = ((i * 23) % 9 - 4) * 0.04;
        addBox(g, [1.1, 0.13, 0.72], material('#f2efe6'), 0, 0, 0);
        addBox(g, [1.02, 0.04, 0.64], material(colors[i % colors.length]), 0, 0.06, 0);
    }
}

export function addJoystick(parent, x, y, z) {
    const joy = addGroup(parent, x, y, z);
    addRoundedBox(joy, [0.95, 0.36, 0.95], 0.08, material(BLACK), 0, 0.18, 0);
    addCylinder(joy, 0.08, 0.65, material('#181a1f'), 0, 0.62, 0);
    addCylinder(joy, 0.15, 0.14, material('#e02c2c'), 0, 0.96, 0);
    addCylinder(joy, 0.12, 0.08, material('#ff3b30'), -0.28, 0.39, -0.26);
}

export function addPlant(parent, x, y, z) {
    const pot = addGroup(parent, x, y, z);
    addCylinder(pot, 0.42, 0.7, material('#b85c38'), 0, 0.35, 0, 0.56);
    addCylinder(pot, 0.48, 0.08, material('#3a2314'), 0, 0.68, 0);
    const leaf = material('#2e7d47');
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const blade = addBox(pot, [0.18, 0.9 + (i % 2) * 0.25, 0.05], leaf, Math.cos(angle) * 0.18, 1.05, Math.sin(angle) * 0.18);
        blade.rotation.set(Math.sin(angle) * 0.35, angle, Math.cos(angle) * 0.35);
    }
}

export function addVents(parent, width, x, y, z, count = 6, color = GREY_DARK) {
    for (let i = 0; i < count; i++) {
        addBox(parent, [width, 0.04, 0.05], material(color), x, y - i * 0.09, z).castShadow = false;
    }
}

export { BEIGE, BEIGE_DARK, BLACK, GREY, GREY_DARK };

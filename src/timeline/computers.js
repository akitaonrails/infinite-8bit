import {
    BEIGE,
    BEIGE_DARK,
    BLACK,
    GREY,
    GREY_DARK,
    addBox,
    addCylinder,
    addGroup,
    addProfile,
    addRoundedBox,
    material,
    slopeAt,
} from './primitives.js';
import {
    addCassetteDeck,
    addCassetteStack,
    addDiskII,
    addDrive1541,
    addFloppyStack,
    addJoystick,
    addKeyGrid,
    addLed,
    addMonitor,
    addScreen,
    addVents,
} from './parts.js';

// Helper to place a horizontal/sloped trim strip cleanly on top of a sloped wedge surface.
function addSlopedStrip(parent, [width, thickness, depth], mat, x, zBack, yBack, zFront, yFront, zCenter, yOffset = 0.008) {
    const { y, tilt } = slopeAt(zBack, yBack, zFront, yFront, zCenter);
    const mesh = addBox(parent, [width, thickness, depth], mat, x, y + yOffset, zCenter);
    mesh.rotation.x = tilt;
    return mesh;
}

function buildPet(model, station) {
    // Authentic Commodore PET 4032: stamped sheet-metal wedge base + iconic trapezoidal angled CRT hood
    const chassis = material('#e4dfd2');
    const darkMetal = material('#1a1d22');
    const baseZ = 0.35;
    // Side profile (local z: -1.85 rear .. +1.75 front): flat rear deck stepping into steeply sloped keyboard well
    const baseProfile = [
        [-1.85, 0.0],
        [1.75, 0.0],
        [1.75, 0.14],
        [0.45, 0.56],
        [0.42, 0.68],
        [-1.85, 0.68],
    ];
    addProfile(model, 4.3, baseProfile, chassis, 0, 0, baseZ, 0.03);
    // Dark recessed keyboard well sitting flush along the front slope (local z: +0.45..+1.75)
    const kbZ = baseZ + 1.12;
    const kbSlope = slopeAt(baseZ + 0.45, 0.56, baseZ + 1.75, 0.14, kbZ);
    addKeyGrid(model, -0.52, kbSlope.y + 0.012, kbZ, {
        cols: 11,
        rows: 4,
        width: 2.68,
        depth: 0.96,
        keyColor: '#252830',
        keyHeight: 0.06,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#16181d',
        wellPadding: 0.07,
    });
    // Numeric keypad strictly inside right case edge (x = 1.40 ± 0.40 => max 1.80 < 2.15)
    addKeyGrid(model, 1.40, kbSlope.y + 0.012, kbZ, {
        cols: 4,
        rows: 4,
        width: 0.78,
        depth: 0.96,
        keyColor: '#3a3e48',
        keyHeight: 0.06,
        tilt: kbSlope.tilt,
        spacebar: false,
        wellColor: '#16181d',
        wellPadding: 0.05,
    });

    // Iconic tapered trapezoidal PET metal CRT hood mounted on the rear deck
    const hoodZ = baseZ - 0.68;
    const hoodProfile = [
        [-1.12, 0.66],
        [1.08, 0.66],
        [1.22, 0.92],
        [0.98, 2.74],
        [-0.86, 2.56],
        [-1.16, 1.48],
    ];
    addProfile(model, 3.25, hoodProfile, chassis, 0, 0, hoodZ, 0.04);
    // Dark recessed 4:3 CRT bezel + curved green phosphor screen angled slightly upward like a real PET
    const bezel = addGroup(model, 0, 1.78, hoodZ + 1.18);
    bezel.rotation.x = -0.14;
    addRoundedBox(bezel, [2.56, 1.96, 0.22], 0.07, darkMetal, 0, 0, 0.02, {
        width: 2.12,
        height: 1.59,
        y: 0.03,
    });
    addScreen(bezel, station, 2.28, 1.75, 0, 0.03, 0.0, 0.04, { width: 2.12, height: 1.59, dz: 0.13 });
    // Classic PET front stripe below CRT
    addBox(bezel, [2.36, 0.06, 0.04], material('#2a6fd6'), 0, -0.90, 0.13);

    addCassetteDeck(model, -3.45, 0, 1.65, { color: '#2b2e36', trim: '#c8c4b8' });
    addFloppyStack(model, 3.25, 0, 1.65, { count: 4 });
}

function buildTrs80(model, station) {
    // Sculpted silver-gray TRS-80 Model III: tapered curved rear hood + twin 5.25" drives + low angled keyboard deck
    const silver = material('#b9bfc8');
    const dark = material('#1f232b');
    const bodyZ = -0.35;

    // Unified sculpted side profile (rear tapered hood + sloped front keyboard deck)
    const bodyProfile = [
        [-1.78, 0.0],
        [3.12, 0.0],
        [3.12, 0.11],
        [1.56, 0.38],
        [1.50, 0.44],
        [1.14, 2.44],
        [-0.78, 2.50],
        [-1.76, 1.92],
        [-1.82, 0.62],
    ];
    addProfile(model, 4.95, bodyProfile, silver, 0, 0, bodyZ, 0.05);

    // Dark recessed front display & drive bay panel tilted to match front face
    const face = addGroup(model, 0, 1.48, bodyZ + 1.32);
    face.rotation.x = -0.175;
    addBox(face, [4.56, 1.98, 0.10], dark, 0, 0, 0);
    // Recessed 4:3 monochrome CRT bezel on left
    addRoundedBox(face, [2.42, 1.84, 0.20], 0.08, material('#2c313b'), -0.92, 0.02, 0.11, {
        width: 2.00,
        height: 1.50,
        y: 0.02,
    });
    addScreen(face, station, 2.18, 1.68, -0.92, 0.04, 0.07, 0.04, { width: 2.00, height: 1.50, dz: 0.14 });
    // Twin vertical 5.25" floppy bays stacked on right
    for (const dy of [0.42, -0.34]) {
        addBox(face, [1.44, 0.60, 0.08], material('#121418'), 1.34, dy, 0.07);
        addBox(face, [1.08, 0.06, 0.05], material('#050608'), 1.34, dy + 0.06, 0.11);
        addBox(face, [0.28, 0.18, 0.06], material('#2a2e38'), 1.34, dy - 0.08, 0.11);
        addLed(face, station, 0.78, dy - 0.16, 0.12, '#ff3b30');
    }

    // Sloped integrated keyboard on front lip (local z: +1.56..+3.12)
    const kbZ = bodyZ + 2.34;
    const kbSlope = slopeAt(bodyZ + 1.56, 0.38, bodyZ + 3.12, 0.11, kbZ);
    addKeyGrid(model, -0.32, kbSlope.y + 0.01, kbZ, {
        cols: 13,
        rows: 4,
        width: 3.35,
        depth: 1.12,
        keyColor: '#1d2026',
        keyHeight: 0.055,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#15171c',
    });
    addKeyGrid(model, 1.78, kbSlope.y + 0.01, kbZ, {
        cols: 3,
        rows: 4,
        width: 0.62,
        depth: 1.12,
        keyColor: '#2a2e38',
        keyHeight: 0.055,
        tilt: kbSlope.tilt,
        spacebar: false,
        wellColor: '#15171c',
        wellPadding: 0.04,
    });
    addFloppyStack(model, -3.55, 0, 1.95, { count: 5 });
}

function buildBreadbin(model, station) {
    // Classic rounded Commodore VIC-20 / C64 breadbin wedge (sleek low front rising to rounded rear hump)
    const { vic, drive1541 } = station.exhibit.look.options;
    const caseColor = vic ? '#e5dec8' : '#a89274';
    const badgeColor = vic ? '#262320' : '#3a3027';
    const cx = -0.25;
    const cz = 2.22;

    addMonitor(model, station, -0.62, 0, -1.12, { color: '#b8a588', darkColor: '#7a6c56', knobs: true });
    if (drive1541) {
        addDrive1541(model, station, 2.82, 0, -1.18);
    } else {
        addCassetteDeck(model, 2.75, 0, -0.75, { color: '#e2dccb' });
    }

    // Authentic rounded breadbin cross-section (depth 2.02, max height 0.44 at rear hump)
    const profile = [
        [-1.00, 0.04],
        [-0.94, 0.0],
        [0.96, 0.0],
        [1.02, 0.08],
        [1.00, 0.16],
        [-0.22, 0.33],
        [-0.50, 0.43],
        [-0.82, 0.44],
        [-0.98, 0.36],
        [-1.02, 0.20],
    ];
    addProfile(model, 4.05, profile, material(caseColor), cx, 0, cz, 0.04);

    // Classic nameplate + rainbow stripe + red power LED along rear hump
    addBox(model, [1.55, 0.025, 0.16], material(badgeColor), cx - 1.05, 0.44, cz - 0.66);
    const rainbow = ['#e52521', '#f0892f', '#ffd23e', '#29b658', '#2b6cf0'];
    rainbow.forEach((col, i) => {
        addBox(model, [0.16, 0.028, 0.04], material(col), cx - 0.16 + i * 0.17, 0.442, cz - 0.66);
    });
    addLed(model, station, cx + 1.66, 0.445, cz - 0.66, '#ff3b30');

    // Sloped recessed breadbin keyboard + 4 right-side F-keys
    const kbZ = cz + 0.38;
    const kbSlope = slopeAt(cz - 0.22, 0.33, cz + 1.00, 0.16, kbZ);
    addKeyGrid(model, cx - 0.20, kbSlope.y + 0.012, kbZ, {
        cols: 14,
        rows: 4,
        width: 3.16,
        depth: 1.02,
        keyColor: '#3b2e24',
        keyHeight: 0.065,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#251e18',
        wellPadding: 0.05,
    });
    // Iconic vertical stack of 4 gray function keys (F1/F3/F5/F7) on right
    addKeyGrid(model, cx + 1.64, kbSlope.y + 0.012, kbZ, {
        cols: 1,
        rows: 4,
        width: 0.28,
        depth: 1.02,
        keyColor: '#7a6c5a',
        keyHeight: 0.065,
        tilt: kbSlope.tilt,
        spacebar: false,
        wellColor: '#251e18',
        wellPadding: 0.04,
    });

    addJoystick(model, 2.85, 0, 2.42);
    addFloppyStack(model, -3.45, 0, 2.15, { count: 6 });
}

function buildZx81(model, station) {
    // Ultra-thin compact Sinclair ZX81 wedge + flush membrane keyboard + iconic rear 16K RAM Pack
    addMonitor(model, station, 0, 0, -1.15, { scale: 0.88, color: '#2b2e36', darkColor: '#17191f', knobs: true });
    const cz = 2.25;
    const profile = [
        [-0.90, 0.0],
        [0.90, 0.0],
        [0.90, 0.07],
        [-0.48, 0.18],
        [-0.50, 0.23],
        [-0.90, 0.23],
    ];
    addProfile(model, 2.48, profile, material('#181a1f'), 0, 0, cz, 0.02);

    // Flush red ZX81 logo stripe on top-left deck
    addSlopedStrip(model, [0.76, 0.012, 0.14], material('#d92b2b'), -0.74, cz - 0.48, 0.18, cz + 0.90, 0.07, cz - 0.30);
    // Flat touch-sensitive membrane keyboard (4x10 grid, no protruding spacebar)
    const kbZ = cz + 0.32;
    const kbSlope = slopeAt(cz - 0.48, 0.18, cz + 0.90, 0.07, kbZ);
    addKeyGrid(model, 0, kbSlope.y + 0.008, kbZ, {
        cols: 10,
        rows: 4,
        width: 2.16,
        depth: 0.96,
        keyColor: '#2e323c',
        keyHeight: 0.018,
        tilt: kbSlope.tilt,
        spacebar: false,
        wellColor: '#121418',
        wellPadding: 0.04,
    });
    // Iconic clip-on 16K RAM Pack on rear right
    addRoundedBox(model, [0.84, 0.30, 0.64], 0.03, material('#15171c'), 0.68, 0.15, cz - 1.16);
    addCassetteDeck(model, 2.8, 0, 1.5, { color: '#252830', trim: '#cfd4dc' });
    addCassetteStack(model, -2.85, 0, 2.1, { count: 4 });
}

function buildBbc(model, station) {
    // Authentic Acorn BBC Micro Model B / Master 128: steeply sloped cream wedge + brown F-key trough + red F0-F9 keys
    const { master } = station.exhibit.look.options;
    const cx = -0.12;
    const cz = 2.18;
    const width = master ? 4.72 : 4.28;

    addMonitor(model, station, -0.52, 0, -1.15, { color: '#2e2b28', darkColor: '#1b1917', knobs: true });
    addDrive1541(model, station, 2.75, 0, -1.15, { color: '#d8cfb8', face: '#242220' });

    // Authentic BBC Micro wedge profile (depth 2.36, low front 0.11 -> sloped keyboard -> stepped rear deck 0.46)
    const profile = [
        [-1.18, 0.0],
        [1.18, 0.0],
        [1.18, 0.11],
        [-0.38, 0.38],
        [-0.42, 0.46],
        [-1.18, 0.46],
    ];
    addProfile(model, width, profile, material('#e8dfc8'), cx, 0, cz, 0.03);

    // Recessed dark-brown rear fascia & red function-key strip
    addBox(model, [width - 0.24, 0.03, 0.44], material('#332920'), cx, 0.465, cz - 0.80);
    addVents(model, width * 0.42, cx - width * 0.18, 0.48, cz - 0.84, 3, '#221b15');

    // Sloped main keyboard with iconic bright-red F0-F9 top row
    const mainW = 3.24;
    const mainX = master ? cx - 0.44 : cx - 0.06;
    const kbZ = cz + 0.42;
    const kbSlope = slopeAt(cz - 0.38, 0.38, cz + 1.18, 0.11, kbZ);
    addKeyGrid(model, mainX, kbSlope.y + 0.012, kbZ, {
        cols: 14,
        rows: 5,
        width: mainW,
        depth: 1.24,
        keyColor: '#292522',
        accentColor: '#d93829',
        accentRow: 0,
        keyHeight: 0.06,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#211d1a',
        wellPadding: 0.05,
    });
    if (master) {
        // Strictly bounded 3x4 numeric keypad on BBC Master 128 (max x = cx + 1.66 + 0.34 = cx + 2.00 < cx + 2.36)
        addKeyGrid(model, cx + 1.66, kbSlope.y + 0.012, kbZ + 0.10, {
            cols: 3,
            rows: 4,
            width: 0.68,
            depth: 1.00,
            keyColor: '#292522',
            keyHeight: 0.06,
            tilt: kbSlope.tilt,
            spacebar: false,
            wellColor: '#211d1a',
            wellPadding: 0.04,
        });
    }
    addFloppyStack(model, -3.45, 0, 2.1, { count: 5 });
}

function buildSpectrum48(model, station) {
    // Iconic compact ultra-slim Sinclair ZX Spectrum 48K wedge + diagonal 4-color rainbow + 4x10 rubber keys
    addMonitor(model, station, -0.25, 0, -1.12, { scale: 0.92, color: '#2b2e36', darkColor: '#181a20', knobs: true });
    const cx = -0.2;
    const cz = 2.30;
    const profile = [
        [-0.82, 0.0],
        [0.82, 0.0],
        [0.82, 0.08],
        [-0.44, 0.21],
        [-0.48, 0.26],
        [-0.82, 0.26],
    ];
    addProfile(model, 2.90, profile, material('#16181d'), cx, 0, cz, 0.025);

    // Metallic dark faceplate + 4x10 rubber keys (Spectrum 48K has no separate spacebar; SPACE is bottom-right key)
    const kbZ = cz + 0.24;
    const kbSlope = slopeAt(cz - 0.44, 0.21, cz + 0.82, 0.08, kbZ);
    addKeyGrid(model, cx - 0.10, kbSlope.y + 0.01, kbZ, {
        cols: 10,
        rows: 4,
        width: 2.32,
        depth: 0.96,
        keyColor: '#565c68',
        keyHeight: 0.048,
        tilt: kbSlope.tilt,
        spacebar: false,
        wellColor: '#2b2e36',
        wellPadding: 0.06,
    });
    // Signature 4-color Sinclair diagonal rainbow tucked cleanly on bottom-right deck
    const stripes = ['#e52521', '#f7b500', '#29b658', '#22a7f0'];
    const rGroup = addGroup(model, cx + 1.06, kbSlope.y + 0.012, cz + 0.42);
    rGroup.rotation.x = kbSlope.tilt;
    stripes.forEach((col, i) => {
        const s = addBox(rGroup, [0.075, 0.014, 0.42], material(col), -0.10 + i * 0.082, 0, 0);
        s.rotation.y = 0.48;
    });

    addCassetteDeck(model, 2.72, 0, 1.55, { color: '#252830', trim: '#b8bec8' });
    addJoystick(model, -2.85, 0, 2.45);
    addCassetteStack(model, -2.95, 0, 1.0, { count: 5 });
}

function buildSpectrum128(model, station) {
    // Sleek Amstrad-era ZX Spectrum +3 wedge with built-in right-side 3" floppy drive
    addMonitor(model, station, -0.3, 0, -1.12, { scale: 0.95, color: '#2b2e36', darkColor: '#181a20', knobs: false });
    const cx = -0.1;
    const cz = 2.25;
    const profile = [
        [-1.02, 0.0],
        [1.02, 0.0],
        [1.02, 0.10],
        [-0.45, 0.30],
        [-0.50, 0.35],
        [-1.02, 0.35],
    ];
    addProfile(model, 4.45, profile, material('#191b21'), cx, 0, cz, 0.03);

    // Sloped sculpted keyboard cleanly on left two-thirds
    const kbZ = cz + 0.28;
    const kbSlope = slopeAt(cz - 0.45, 0.30, cz + 1.02, 0.10, kbZ);
    addKeyGrid(model, cx - 0.62, kbSlope.y + 0.012, kbZ, {
        cols: 12,
        rows: 4,
        width: 2.76,
        depth: 1.10,
        keyColor: '#2e313b',
        keyHeight: 0.055,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#111317',
        wellPadding: 0.05,
    });
    // Compact 4-color Sinclair rainbow accent strip on top-right rear deck
    ['#e52521', '#f7b500', '#29b658', '#22a7f0'].forEach((col, i) => {
        addBox(model, [0.16, 0.015, 0.12], material(col), cx + 1.10 + i * 0.17, 0.355, cz - 0.72);
    });
    // Integrated 3" floppy drive neatly recessed on right side of wedge
    addBox(model, [1.05, 0.22, 0.06], material('#101216'), cx + 1.48, 0.16, cz + 0.98);
    addBox(model, [0.80, 0.045, 0.05], material('#050608'), cx + 1.48, 0.17, cz + 1.01);
    addLed(model, station, cx + 1.88, 0.22, cz + 1.02, '#ff3b30');

    addJoystick(model, 3.05, 0, 2.42);
    addFloppyStack(model, -3.45, 0, 2.1, { count: 4, size: 0.85 });
}

function buildDragon32(model, station) {
    // Sleek low Welsh Dragon 32 cream wedge with dark recessed keyboard well & upper cooling louvers
    addMonitor(model, station, -0.2, 0, -1.12, { scale: 0.94, color: '#383b44', darkColor: '#22242a', knobs: true });
    const cx = -0.2;
    const cz = 2.20;
    const profile = [
        [-1.18, 0.0],
        [1.18, 0.0],
        [1.18, 0.12],
        [-0.36, 0.36],
        [-0.42, 0.42],
        [-1.18, 0.42],
    ];
    addProfile(model, 4.02, profile, material('#ece6d4'), cx, 0, cz, 0.03);
    // Dark rear grille strip + red Dragon badge
    addBox(model, [3.68, 0.025, 0.42], material('#1c1e24'), cx, 0.425, cz - 0.78);
    addBox(model, [0.62, 0.03, 0.12], material('#d92b2b'), cx - 1.38, 0.435, cz - 0.78);

    const kbZ = cz + 0.42;
    const kbSlope = slopeAt(cz - 0.36, 0.36, cz + 1.18, 0.12, kbZ);
    addKeyGrid(model, cx, kbSlope.y + 0.012, kbZ, {
        cols: 13,
        rows: 4,
        width: 3.32,
        depth: 1.12,
        keyColor: '#24272f',
        keyHeight: 0.055,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#17191f',
        wellPadding: 0.06,
    });
    addCassetteDeck(model, 2.9, 0, 1.6, { color: '#d8d2c4' });
    addJoystick(model, -3.1, 0, 2.4);
}

function buildApple2e(model, station) {
    // Iconic Apple IIe: flat raised rear cover lid + crisp step down into ~13° sloped front keyboard deck!
    addMonitor(model, station, -0.72, 0, -1.16, { color: BEIGE, darkColor: BEIGE_DARK, knobs: true, ped: false });
    addDiskII(model, station, 2.42, 0, -1.16);
    addDiskII(model, station, 2.42, 0.76, -1.16);

    const cx = -0.35;
    const cz = 2.02;
    // Authentic stepped Apple IIe side profile (depth 2.72: flat lid y=0.52 at rear, step down at z=-0.08 to sloped deck y=0.33 -> 0.11)
    const profile = [
        [-1.36, 0.0],
        [1.36, 0.0],
        [1.36, 0.11],
        [-0.08, 0.33],
        [-0.14, 0.52],
        [-1.36, 0.52],
    ];
    addProfile(model, 4.08, profile, material(BEIGE), cx, 0, cz, 0.03);

    // Subtle lid seam on top cover + iconic rainbow Apple badge on front-left of upper lid
    addBox(model, [3.62, 0.014, 1.02], material('#d4c297'), cx, 0.522, cz - 0.76);
    const appleColors = ['#61bb46', '#fdb827', '#f5821f', '#e03a3e', '#963d97', '#009ddc'];
    appleColors.forEach((col, i) => {
        addBox(model, [0.18, 0.02, 0.032], material(col), cx - 1.68, 0.526, cz - 0.32 + i * 0.033);
    });

    // Authentic angled Apple IIe keyboard flush on the ~13° front slope
    const kbZ = cz + 0.64;
    const kbSlope = slopeAt(cz - 0.08, 0.33, cz + 1.36, 0.11, kbZ);
    addKeyGrid(model, cx, kbSlope.y + 0.012, kbZ, {
        cols: 14,
        rows: 4,
        width: 3.44,
        depth: 1.08,
        keyColor: '#c7b58e',
        keyHeight: 0.058,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#8d7d5e',
        wellPadding: 0.05,
    });
    addFloppyStack(model, -3.5, 0, 2.1, { count: 6 });
}

function buildAtari800xl(model, station) {
    // Sleek Regan-designed Atari 800XL: low cream wedge + brushed aluminum bar + 5 metallic console keys + dark brown ribbed rear!
    addMonitor(model, station, -0.5, 0, -1.15, { color: '#3b342e', darkColor: '#24201c', knobs: true });
    addDrive1541(model, station, 2.75, 0, -1.15, { color: '#42362d', face: '#c9c2b2' });

    const cx = -0.2;
    const cz = 2.20;
    const profile = [
        [-1.08, 0.0],
        [1.08, 0.0],
        [1.08, 0.10],
        [-0.22, 0.30],
        [-0.26, 0.36],
        [-1.08, 0.36],
    ];
    addProfile(model, 4.15, profile, material('#e6dec8'), cx, 0, cz, 0.025);

    // Dark espresso-brown ribbed rear deck + signature brushed aluminum metallic strip
    addBox(model, [4.05, 0.035, 0.72], material('#3a2e25'), cx, 0.365, cz - 0.68);
    addBox(model, [4.05, 0.04, 0.16], material('#cfd5de', 0.32), cx, 0.365, cz - 0.25);

    // Sloped dark-brown keyboard on cream deck
    const kbZ = cz + 0.44;
    const kbSlope = slopeAt(cz - 0.22, 0.30, cz + 1.08, 0.10, kbZ);
    addKeyGrid(model, cx - 0.18, kbSlope.y + 0.012, kbZ, {
        cols: 13,
        rows: 4,
        width: 3.16,
        depth: 1.02,
        keyColor: '#3a2e25',
        keyHeight: 0.055,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#251d17',
        wellPadding: 0.05,
    });
    // Iconic 5 vertical metallic silver console keys (HELP/START/SELECT/OPTION/RESET) inside right edge
    addKeyGrid(model, cx + 1.66, kbSlope.y + 0.014, kbZ, {
        cols: 1,
        rows: 5,
        width: 0.24,
        depth: 0.96,
        keyColor: '#cfd5de',
        keyHeight: 0.045,
        tilt: kbSlope.tilt,
        spacebar: false,
        wellColor: '#3a2e25',
        wellPadding: 0.04,
    });

    addJoystick(model, 2.92, 0, 2.45);
    addFloppyStack(model, -3.45, 0, 2.1, { count: 5 });
}

function buildMsx(model, station) {
    // Sleek Japanese / Brazilian hi-fi MSX1 & MSX2 wedge with twin top cartridge slots & sloped keyboard
    const { msx2 } = station.exhibit.look.options;
    const body = msx2 ? '#1a1d24' : '#2a2e38';
    const cx = -0.15;
    const cz = 2.20;

    addMonitor(model, station, -0.5, 0, -1.15, { color: '#262930', darkColor: '#15171c', knobs: false });
    if (msx2) {
        addDrive1541(model, station, 2.7, 0, -1.15, { color: '#23262e', face: '#121418' });
    }

    const profile = [
        [-1.12, 0.0],
        [1.12, 0.0],
        [1.12, 0.10],
        [-0.32, 0.30],
        [-0.38, 0.36],
        [-1.12, 0.36],
    ];
    addProfile(model, 4.38, profile, material(body), cx, 0, cz, 0.025);

    // Twin top cartridge slots + MSX accent badge
    addBox(model, [1.18, 0.03, 0.22], material('#0b0d11'), cx - 1.15, 0.368, cz - 0.74);
    addBox(model, [1.18, 0.03, 0.22], material('#0b0d11'), cx + 0.22, 0.368, cz - 0.74);
    addBox(model, [0.68, 0.025, 0.12], material(msx2 ? '#e8315a' : '#2b6cf0'), cx + 1.54, 0.368, cz - 0.74);

    // Sloped MSX keyboard + cursor cluster on right
    const kbZ = cz + 0.40;
    const kbSlope = slopeAt(cz - 0.32, 0.30, cz + 1.12, 0.10, kbZ);
    addKeyGrid(model, cx - 0.24, kbSlope.y + 0.012, kbZ, {
        cols: 13,
        rows: 4,
        width: 3.22,
        depth: 1.08,
        keyColor: '#484d59',
        accentColor: msx2 ? '#e8315a' : '#29d3e8',
        accentCols: [12],
        keyHeight: 0.055,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#13151b',
        wellPadding: 0.05,
    });
    // Dedicated MSX cursor pad inside right edge
    addKeyGrid(model, cx + 1.66, kbSlope.y + 0.012, kbZ + 0.06, {
        cols: 2,
        rows: 3,
        width: 0.44,
        depth: 0.74,
        keyColor: '#666c7a',
        keyHeight: 0.055,
        tilt: kbSlope.tilt,
        spacebar: false,
        wellColor: '#13151b',
        wellPadding: 0.04,
    });

    addJoystick(model, 2.95, 0, 2.45);
    addFloppyStack(model, -3.45, 0, 2.1, { count: 5, size: 0.85, color: '#2b6cf0' });
}

function buildPlus4(model, station) {
    // Ultra-sleek dark charcoal Commodore Plus/4 wedge with silver trim & 4-key diamond cursor cluster
    addMonitor(model, station, -0.55, 0, -1.15, { color: '#3b3d44', darkColor: '#22242a', knobs: true });
    addDrive1541(model, station, 2.75, 0, -1.15, { color: '#32353d', face: '#1a1c22' });

    const cx = -0.2;
    const cz = 2.24;
    const profile = [
        [-0.98, 0.0],
        [0.98, 0.0],
        [0.98, 0.09],
        [-0.36, 0.27],
        [-0.42, 0.31],
        [-0.98, 0.31],
    ];
    addProfile(model, 3.92, profile, material('#2b2e37'), cx, 0, cz, 0.025);
    // Silver badge strip along rear deck
    addBox(model, [3.68, 0.02, 0.14], material('#b4b9c4', 0.35), cx, 0.315, cz - 0.66);

    const kbZ = cz + 0.30;
    const kbSlope = slopeAt(cz - 0.36, 0.27, cz + 0.98, 0.09, kbZ);
    addKeyGrid(model, cx - 0.22, kbSlope.y + 0.012, kbZ, {
        cols: 13,
        rows: 4,
        width: 3.04,
        depth: 1.00,
        keyColor: '#6b707d',
        keyHeight: 0.052,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#1d1f26',
        wellPadding: 0.05,
    });
    // Signature 4-key diamond cursor cluster on right
    const cur = addGroup(model, cx + 1.56, kbSlope.y + 0.02, kbZ + 0.04);
    cur.rotation.x = kbSlope.tilt;
    const curMat = material('#9096a4');
    for (const [dx, dz] of [[0, -0.18], [0, 0.18], [-0.18, 0], [0.18, 0]]) {
        addBox(cur, [0.16, 0.05, 0.16], curMat, dx, 0.025, dz);
    }
    addJoystick(model, 2.88, 0, 2.45);
}

function buildOric(model, station) {
    // Razor-sleek matte-black & vivid crimson-red Oric Atmos wedge
    addMonitor(model, station, -0.2, 0, -1.12, { scale: 0.94, color: '#262830', darkColor: '#16181e', knobs: true });
    const cx = -0.2;
    const cz = 2.25;
    const profile = [
        [-0.92, 0.0],
        [0.92, 0.0],
        [0.92, 0.08],
        [-0.36, 0.24],
        [-0.42, 0.29],
        [-0.92, 0.29],
    ];
    addProfile(model, 3.68, profile, material('#16181d'), cx, 0, cz, 0.025);
    // Bold bright-red upper collar & front lip accent
    addBox(model, [3.60, 0.05, 0.44], material('#d92b2b'), cx, 0.285, cz - 0.66);
    addSlopedStrip(model, [3.60, 0.03, 0.10], material('#d92b2b'), cx, cz - 0.36, 0.24, cz + 0.92, 0.08, cz + 0.84, 0.01);

    const kbZ = cz + 0.24;
    const kbSlope = slopeAt(cz - 0.36, 0.24, cz + 0.92, 0.08, kbZ);
    addKeyGrid(model, cx, kbSlope.y + 0.012, kbZ, {
        cols: 13,
        rows: 4,
        width: 3.16,
        depth: 0.96,
        keyColor: '#252830',
        accentColor: '#d92b2b',
        accentCols: [0],
        keyHeight: 0.05,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#0e1014',
        wellPadding: 0.05,
    });
    addCassetteDeck(model, 2.75, 0, 1.6, { color: '#1f222a', trim: '#d92b2b' });
    addCassetteStack(model, -3.05, 0, 2.0, { count: 4 });
}

function buildCpc464(model, station) {
    // Long, low-profile Amstrad CPC 464 wedge: multi-colored keys on left + built-in Datacorder on right!
    addMonitor(model, station, -0.45, 0, -1.15, { color: '#383b42', darkColor: '#23252a', knobs: true });
    const cx = -0.1;
    const cz = 2.22;
    const profile = [
        [-0.98, 0.0],
        [0.98, 0.0],
        [0.98, 0.10],
        [-0.46, 0.30],
        [-0.50, 0.33],
        [-0.98, 0.33],
    ];
    addProfile(model, 4.88, profile, material('#262931'), cx, 0, cz, 0.025);

    // Sloped keyboard with iconic green/blue/red Amstrad color-coded keys
    const kbZ = cz + 0.24;
    const kbSlope = slopeAt(cz - 0.46, 0.30, cz + 0.98, 0.10, kbZ);
    const kb = addKeyGrid(model, cx - 0.78, kbSlope.y + 0.012, kbZ, {
        cols: 12,
        rows: 4,
        width: 2.86,
        depth: 1.06,
        keyColor: '#3a3e48',
        accentColor: '#25b562',
        accentCols: [0, 11],
        keyHeight: 0.054,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#16181e',
        wellPadding: 0.05,
    });
    // Crimson ESC key & royal-blue Enter/Ctrl highlights inside keyboard group
    addBox(kb, [0.22, 0.06, 0.20], material('#e0314b'), -1.32, 0.032, -0.39);
    addBox(kb, [0.28, 0.06, 0.20], material('#2b6cf0'), 1.24, 0.032, 0.13);

    // Integrated Datacorder cassette deck on right side of wedge
    const tape = addGroup(model, cx + 1.54, kbSlope.y + 0.012, cz + 0.10);
    tape.rotation.x = kbSlope.tilt;
    addBox(tape, [1.22, 0.03, 1.06], material('#14161c'), 0, 0.01, -0.04);
    addBox(tape, [0.94, 0.032, 0.56], material('#2e333e'), 0, 0.02, -0.14);
    addCylinder(tape, 0.11, 0.02, material('#d8dde6'), -0.22, 0.036, -0.14);
    addCylinder(tape, 0.11, 0.02, material('#d8dde6'), 0.22, 0.036, -0.14);
    for (let i = 0; i < 5; i++) {
        addBox(tape, [0.18, 0.045, 0.20], material(i === 0 ? '#e0314b' : '#bfc5d0'), -0.40 + i * 0.20, 0.028, 0.34);
    }

    addJoystick(model, 3.2, 0, 2.4);
    addCassetteStack(model, -3.45, 0, 2.0, { count: 5 });
}

function buildCpc6128(model, station) {
    // Sleek refined Amstrad CPC 6128 charcoal wedge with built-in 3" Hitachi floppy drive on right
    addMonitor(model, station, -0.4, 0, -1.15, { color: '#34373e', darkColor: '#1f2126', knobs: true });
    const cx = -0.1;
    const cz = 2.22;
    const profile = [
        [-0.98, 0.0],
        [0.98, 0.0],
        [0.98, 0.09],
        [-0.44, 0.28],
        [-0.50, 0.31],
        [-0.98, 0.31],
    ];
    addProfile(model, 4.78, profile, material('#2c2f37'), cx, 0, cz, 0.025);

    const kbZ = cz + 0.26;
    const kbSlope = slopeAt(cz - 0.44, 0.28, cz + 0.98, 0.09, kbZ);
    addKeyGrid(model, cx - 0.68, kbSlope.y + 0.012, kbZ, {
        cols: 13,
        rows: 4,
        width: 2.98,
        depth: 1.06,
        keyColor: '#4a505d',
        accentColor: '#2b6cf0',
        accentCols: [12],
        keyHeight: 0.052,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#16181e',
        wellPadding: 0.05,
    });
    // Built-in 3" floppy drive neatly recessed on right side
    addBox(model, [1.08, 0.20, 0.06], material('#15171d'), cx + 1.56, 0.14, cz + 0.95);
    addBox(model, [0.80, 0.045, 0.05], material('#060709'), cx + 1.56, 0.15, cz + 0.98);
    addLed(model, station, cx + 1.98, 0.20, cz + 0.99, '#ff3b30');

    addJoystick(model, 3.15, 0, 2.4);
    addFloppyStack(model, -3.45, 0, 2.1, { count: 5, size: 0.82 });
}

function buildC128(model, station) {
    // Sleek, low-profile Amiga-inspired Commodore 128 wedge — strictly bounded top F-row, main keyboard, and right numeric keypad!
    addMonitor(model, station, -0.6, 0, -1.15, { color: '#dcd7c8', darkColor: '#9c9688', knobs: false });
    addDrive1541(model, station, 2.75, 0, -1.15, { color: '#dcd7c8', face: '#8d877a' });

    const cx = -0.1;
    const cz = 2.18;
    const width = 4.78;
    const profile = [
        [-1.12, 0.0],
        [1.12, 0.0],
        [1.12, 0.10],
        [-0.44, 0.32],
        [-0.50, 0.35],
        [-1.12, 0.35],
    ];
    addProfile(model, width, profile, material('#e5e0d3'), cx, 0, cz, 0.025);

    // Classic angled cooling louvers along rear left + C128 rainbow badge & power LED on rear right
    addVents(model, 1.85, cx - 1.20, 0.355, cz - 0.78, 3, '#b8b2a2');
    ['#e52521', '#f0892f', '#ffd23e', '#29b658', '#2b6cf0'].forEach((col, i) => {
        addBox(model, [0.14, 0.015, 0.08], material(col), cx + 1.05 + i * 0.15, 0.355, cz - 0.78);
    });
    addLed(model, station, cx + 2.02, 0.358, cz - 0.78, '#ff3b30');

    // Top row of silver-gray C128 function/cursor keys (strictly inside [-2.12, +2.06])
    const topRowZ = cz - 0.24;
    const topSlope = slopeAt(cz - 0.44, 0.32, cz + 1.12, 0.10, topRowZ);
    addKeyGrid(model, cx - 0.02, topSlope.y + 0.012, topRowZ, {
        cols: 15,
        rows: 1,
        width: 4.10,
        depth: 0.22,
        keyColor: '#bdb7aa',
        keyHeight: 0.05,
        tilt: topSlope.tilt,
        spacebar: false,
        wellColor: '#a6a092',
        wellPadding: 0.03,
    });

    // Main typewriter block (cx - 0.46 ± 1.60 => spans [cx - 2.06, cx + 1.14])
    const kbZ = cz + 0.44;
    const kbSlope = slopeAt(cz - 0.44, 0.32, cz + 1.12, 0.10, kbZ);
    addKeyGrid(model, cx - 0.46, kbSlope.y + 0.012, kbZ, {
        cols: 13,
        rows: 4,
        width: 3.20,
        depth: 1.02,
        keyColor: '#d1cbbd',
        keyHeight: 0.052,
        tilt: kbSlope.tilt,
        spacebar: true,
        wellColor: '#a6a092',
        wellPadding: 0.04,
    });

    // Strictly bounded 3x4 numeric keypad (cx + 1.67 ± 0.36 => max cx + 2.03 < right edge cx + 2.39!)
    addKeyGrid(model, cx + 1.67, kbSlope.y + 0.012, kbZ, {
        cols: 3,
        rows: 4,
        width: 0.72,
        depth: 1.02,
        keyColor: '#c2bcb0',
        keyHeight: 0.052,
        tilt: kbSlope.tilt,
        spacebar: false,
        wellColor: '#a6a092',
        wellPadding: 0.04,
    });

    addJoystick(model, 3.22, 0, 2.42);
    addFloppyStack(model, -3.5, 0, 2.1, { count: 5 });
}

const builders = {
    pet: buildPet,
    trs80: buildTrs80,
    breadbin: buildBreadbin,
    zx81: buildZx81,
    bbc: buildBbc,
    spectrum48: buildSpectrum48,
    spectrum128: buildSpectrum128,
    dragon32: buildDragon32,
    apple2e: buildApple2e,
    atari800xl: buildAtari800xl,
    msx: buildMsx,
    plus4: buildPlus4,
    oric: buildOric,
    cpc464: buildCpc464,
    cpc6128: buildCpc6128,
    c128: buildC128,
};

export function buildComputer(station) {
    const build = builders[station.exhibit.look.build] || buildBreadbin;
    build(station.model, station);
}

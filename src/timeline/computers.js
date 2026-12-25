import {
    BEIGE,
    BEIGE_DARK,
    BLACK,
    GREY,
    GREY_DARK,
    addBox,
    addGroup,
    addRoundedBox,
    material,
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

function buildPet(model, station) {
    // Classic all-in-one metal wedge with raised CRT hood & green phosphor screen
    addRoundedBox(model, [4.6, 1.15, 4.1], 0.08, material('#e4e0d5'), 0, 0.58, -0.2);
    addBox(model, [4.45, 0.4, 1.55], material('#1a1c20'), 0, 0.92, 1.18);
    // Raised CRT hood
    addRoundedBox(model, [3.35, 2.35, 2.55], 0.12, material('#e4e0d5'), 0, 2.28, -0.75, {
        width: 2.58,
        height: 1.72,
        y: 0.04,
    });
    addScreen(model, station, 2.66, 1.8, 0, 2.32, 0.45, 0.08);
    // Keyboard & numeric pad
    addKeyGrid(model, -0.45, 1.12, 1.18, { cols: 11, rows: 4, width: 2.9, depth: 1.12, keyColor: '#252830' });
    addKeyGrid(model, 1.62, 1.12, 1.18, { cols: 4, rows: 4, width: 0.85, depth: 1.12, keyColor: '#3a3e48' });
    addCassetteDeck(model, -3.55, 0, 1.8, { color: '#2b2e36', trim: '#c8c4b8' });
    addFloppyStack(model, 3.35, 0, 1.8, { count: 4 });
}

function buildTrs80(model, station) {
    // Silver-gray unified Model III body with twin 5.25" drives on right
    const silver = '#b8bec6';
    const dark = '#242830';
    addRoundedBox(model, [5.4, 2.95, 3.7], 0.18, material(silver), 0, 1.48, -0.5);
    addBox(model, [5.0, 2.45, 0.14], material(dark), 0, 1.52, 1.32);
    addRoundedBox(model, [2.8, 2.15, 0.2], 0.1, material('#323742'), -1.05, 1.62, 1.38, {
        width: 2.28,
        height: 1.66,
        y: 0.04,
    });
    addScreen(model, station, 2.36, 1.74, -1.05, 1.66, 1.42, 0.08);
    // Twin drives
    addBox(model, [1.5, 0.65, 0.12], material('#14161a'), 1.45, 2.02, 1.42);
    addBox(model, [1.5, 0.65, 0.12], material('#14161a'), 1.45, 1.24, 1.42);
    addLed(model, station, 0.88, 1.82, 1.5, '#ff3b30');
    addLed(model, station, 0.88, 1.04, 1.5, '#ff3b30');
    // Integrated keyboard lip
    addRoundedBox(model, [4.9, 0.42, 1.65], 0.08, material(silver), 0, 0.22, 2.1);
    addKeyGrid(model, 0, 0.43, 2.15, { cols: 14, rows: 4, width: 4.3, depth: 1.25, keyColor: '#1f2228' });
    addFloppyStack(model, -3.7, 0, 2.0, { count: 5 });
}

function buildBreadbin(model, station) {
    const { vic, drive1541 } = station.exhibit.look.options;
    const caseColor = vic ? '#e6dec8' : '#a99375';
    const darkTrim = vic ? '#736552' : '#4a3d2e';
    addMonitor(model, station, -0.65, 0, -1.1, { color: '#b8a588', darkColor: '#7a6c56', knobs: true });
    if (drive1541) {
        addDrive1541(model, station, 2.85, 0, -1.2);
    } else {
        addCassetteDeck(model, 2.75, 0, -0.7, { color: '#ded8c8' });
    }
    // Classic rounded breadbin wedge
    addRoundedBox(model, [4.25, 0.68, 2.15], 0.18, material(caseColor), -0.25, 0.34, 2.25);
    addBox(model, [4.0, 0.08, 0.24], material(darkTrim), -0.25, 0.68, 1.38);
    addLed(model, station, 1.55, 0.69, 1.38, '#ff3b30');
    addKeyGrid(model, -0.35, 0.68, 2.35, {
        cols: 14,
        rows: 4,
        width: 3.65,
        depth: 1.32,
        keyColor: '#3d3026',
        accentColor: '#7a6c5a',
        accentCols: [13],
    });
    addJoystick(model, 2.9, 0, 2.45);
    addFloppyStack(model, -3.55, 0, 2.15, { count: 6 });
}

function buildZx81(model, station) {
    addMonitor(model, station, 0, 0, -1.15, { scale: 0.88, color: '#2b2e36', darkColor: '#17191f', knobs: true });
    // Ultra-flat black wedge + 16K RAM pack
    addRoundedBox(model, [2.75, 0.24, 1.9], 0.06, material('#181a1f'), 0, 0.12, 2.25);
    addBox(model, [2.5, 0.04, 1.1], material('#2a2d36'), 0, 0.25, 2.48);
    addBox(model, [0.95, 0.36, 0.72], material('#14161a'), 0.75, 0.18, 1.05); // 16K RAM pack
    addBox(model, [0.8, 0.04, 0.18], material('#e02c2c'), -0.82, 0.25, 1.58);
    addCassetteDeck(model, 2.85, 0, 1.45, { color: '#252830', trim: '#cfd4dc' });
    addCassetteStack(model, -2.9, 0, 2.1, { count: 4 });
}

function buildBbc(model, station) {
    const { master } = station.exhibit.look.options;
    addMonitor(model, station, -0.55, 0, -1.15, { color: '#2e2b28', darkColor: '#1b1917', knobs: true });
    addDrive1541(model, station, 2.75, 0, -1.15, { color: '#d8cfb8', face: '#242220' });
    // Wide cream wedge with dark brown rear tray & bright red function keys
    const width = master ? 4.85 : 4.45;
    addRoundedBox(model, [width, 0.64, 2.5], 0.1, material('#e9e0c9'), -0.15, 0.32, 2.2);
    addBox(model, [width - 0.35, 0.14, 0.56], material('#362c24'), -0.15, 0.65, 1.32);
    // Iconic red function keys along top row!
    addKeyGrid(model, -0.45, 0.64, 2.38, {
        cols: 14,
        rows: 5,
        width: 3.65,
        depth: 1.55,
        keyColor: '#2a2623',
        accentColor: '#d93829',
        accentRow: 0,
    });
    if (master) {
        addKeyGrid(model, 1.72, 0.64, 2.52, { cols: 3, rows: 4, width: 0.72, depth: 1.2, keyColor: '#2a2623' });
    }
    addFloppyStack(model, -3.5, 0, 2.1, { count: 5 });
}

function buildSpectrum48(model, station) {
    addMonitor(model, station, -0.25, 0, -1.1, { scale: 0.92, color: '#2b2e36', darkColor: '#181a20', knobs: true });
    // Tiny black wedge with iconic diagonal 4-color Sinclair rainbow
    addRoundedBox(model, [3.15, 0.32, 1.95], 0.08, material('#181a1f'), -0.2, 0.16, 2.3);
    addBox(model, [2.85, 0.08, 1.32], material('#30333c'), -0.2, 0.34, 2.45);
    const stripes = ['#e52521', '#f7b500', '#29b658', '#22a7f0'];
    stripes.forEach((col, i) => {
        const s = addBox(model, [0.13, 0.04, 0.72], material(col), 0.78 + i * 0.14, 0.35, 1.66);
        s.rotation.y = 0.52;
    });
    addKeyGrid(model, -0.2, 0.36, 2.46, { cols: 10, rows: 4, width: 2.6, depth: 1.15, keyColor: '#5a606c', keyHeight: 0.08 });
    addCassetteDeck(model, 2.75, 0, 1.55, { color: '#252830', trim: '#b8bec8' });
    addJoystick(model, -2.85, 0, 2.45);
    addCassetteStack(model, -2.95, 0, 1.0, { count: 5 });
}

function buildSpectrum128(model, station) {
    addMonitor(model, station, -0.3, 0, -1.1, { scale: 0.95, color: '#2b2e36', darkColor: '#181a20', knobs: false });
    // Amstrad-era Spectrum +3 with built-in right-side 3" floppy drive
    addRoundedBox(model, [4.45, 0.48, 2.2], 0.08, material('#1a1c22'), -0.1, 0.24, 2.25);
    addKeyGrid(model, -0.65, 0.48, 2.32, { cols: 12, rows: 4, width: 2.9, depth: 1.3, keyColor: '#2f323c' });
    // Built-in 3" floppy drive
    addBox(model, [1.1, 0.3, 0.1], material('#111216'), 1.45, 0.28, 3.34);
    addBox(model, [0.85, 0.06, 0.06], material('#050608'), 1.45, 0.3, 3.39);
    addLed(model, station, 1.85, 0.38, 3.38, '#ff3b30');
    addJoystick(model, 3.1, 0, 2.45);
    addFloppyStack(model, -3.45, 0, 2.1, { count: 4, size: 0.85 });
}

function buildDragon32(model, station) {
    addMonitor(model, station, -0.2, 0, -1.1, { scale: 0.94, color: '#383b44', darkColor: '#22242a', knobs: true });
    addRoundedBox(model, [4.2, 0.62, 2.55], 0.1, material('#ece6d4'), -0.2, 0.31, 2.2);
    addBox(model, [3.95, 0.08, 0.52], material('#1c1e24'), -0.2, 0.63, 1.32);
    addBox(model, [0.65, 0.05, 0.12], material('#d92b2b'), -1.55, 0.68, 1.32);
    addKeyGrid(model, -0.2, 0.62, 2.42, { cols: 13, rows: 4, width: 3.45, depth: 1.28, keyColor: '#25272e' });
    addCassetteDeck(model, 2.95, 0, 1.6, { color: '#d8d2c4' });
    addJoystick(model, -3.15, 0, 2.4);
}

function buildApple2e(model, station) {
    addMonitor(model, station, -0.75, 0, -1.15, { color: BEIGE, darkColor: BEIGE_DARK, knobs: true, ped: false });
    addDiskII(model, station, 2.45, 0, -1.15);
    addDiskII(model, station, 2.45, 0.92, -1.15);
    // Iconic sloped Apple IIe case
    addRoundedBox(model, [4.25, 0.72, 2.85], 0.1, material(BEIGE), -0.35, 0.36, 2.05);
    addBox(model, [0.22, 0.06, 0.22], material('#5dc04a'), -2.05, 0.73, 1.05);
    addKeyGrid(model, -0.35, 0.72, 2.42, { cols: 14, rows: 4, width: 3.65, depth: 1.32, keyColor: '#c9b892' });
    addFloppyStack(model, -3.55, 0, 2.1, { count: 6 });
}

function buildAtari800xl(model, station) {
    addMonitor(model, station, -0.5, 0, -1.15, { color: '#3b342e', darkColor: '#24201c', knobs: true });
    addDrive1541(model, station, 2.75, 0, -1.15, { color: '#42362d', face: '#c9c2b2' });
    // Iconic Atari XL cream + dark brown rear + brushed silver function bar!
    addRoundedBox(model, [4.35, 0.52, 2.4], 0.1, material('#e6dec8'), -0.2, 0.26, 2.2);
    addBox(model, [4.2, 0.14, 0.85], material('#3a2e25'), -0.2, 0.53, 1.48);
    addBox(model, [4.2, 0.06, 0.22], material('#cfd4dc'), -0.2, 0.56, 1.92); // Brushed aluminum strip
    addKeyGrid(model, -0.25, 0.52, 2.52, { cols: 14, rows: 4, width: 3.65, depth: 1.25, keyColor: '#3a2e25' });
    addJoystick(model, 2.95, 0, 2.45);
    addFloppyStack(model, -3.5, 0, 2.1, { count: 5 });
}

function buildMsx(model, station) {
    const { msx2 } = station.exhibit.look.options;
    const body = msx2 ? '#1c1f26' : '#2c303a';
    addMonitor(model, station, -0.5, 0, -1.15, { color: '#262930', darkColor: '#15171c', knobs: false });
    if (msx2) {
        addDrive1541(model, station, 2.7, 0, -1.15, { color: '#262930', face: '#14161a' });
    }
    // Sleek Japanese / Brazilian hi-fi MSX chassis with dual top cartridge slots
    addRoundedBox(model, [4.5, 0.54, 2.45], 0.08, material(body), -0.15, 0.27, 2.2);
    addBox(model, [1.25, 0.06, 0.24], material('#0e1014'), -1.25, 0.56, 1.32); // Cart slot 1
    addBox(model, [1.25, 0.06, 0.24], material('#0e1014'), 0.25, 0.56, 1.32);  // Cart slot 2
    addBox(model, [0.75, 0.05, 0.16], material(msx2 ? '#e8315a' : '#2b6cf0'), 1.5, 0.56, 1.32);
    addKeyGrid(model, -0.25, 0.54, 2.46, {
        cols: 14,
        rows: 4,
        width: 3.85,
        depth: 1.35,
        keyColor: '#484d59',
        accentColor: msx2 ? '#ff5a7a' : '#29d3e8',
        accentCols: [13],
    });
    addJoystick(model, 3.0, 0, 2.45);
    addFloppyStack(model, -3.5, 0, 2.1, { count: 5, size: 0.85, color: '#2b6cf0' });
}

function buildPlus4(model, station) {
    addMonitor(model, station, -0.55, 0, -1.15, { color: '#3b3d44', darkColor: '#22242a', knobs: true });
    addDrive1541(model, station, 2.75, 0, -1.15, { color: '#32353d', face: '#1a1c22' });
    addRoundedBox(model, [4.1, 0.44, 2.1], 0.08, material('#2c2f38'), -0.2, 0.22, 2.25);
    addBox(model, [3.9, 0.06, 0.26], material('#b4b8c2'), -0.2, 0.45, 1.44);
    addKeyGrid(model, -0.2, 0.44, 2.38, { cols: 14, rows: 4, width: 3.55, depth: 1.28, keyColor: '#5c606c' });
    addJoystick(model, 2.9, 0, 2.45);
}

function buildOric(model, station) {
    addMonitor(model, station, -0.2, 0, -1.1, { scale: 0.94, color: '#262830', darkColor: '#16181e', knobs: true });
    // Vivid red & black Oric Atmos!
    addRoundedBox(model, [3.85, 0.42, 2.05], 0.08, material('#181a1f'), -0.2, 0.21, 2.25);
    addBox(model, [3.75, 0.14, 0.56], material('#d92b2b'), -0.2, 0.4, 1.48);
    addBox(model, [3.75, 0.12, 0.14], material('#d92b2b'), -0.2, 0.36, 3.22);
    addKeyGrid(model, -0.2, 0.42, 2.4, { cols: 13, rows: 4, width: 3.25, depth: 1.22, keyColor: '#252830', accentColor: '#d92b2b', accentCols: [0] });
    addCassetteDeck(model, 2.8, 0, 1.6, { color: '#1f222a', trim: '#d92b2b' });
    addCassetteStack(model, -3.1, 0, 2.0, { count: 4 });
}

function buildCpc464(model, station) {
    addMonitor(model, station, -0.45, 0, -1.15, { color: '#383b42', darkColor: '#23252a', knobs: true });
    // Charcoal wedge with green/red/blue colored keys + integrated cassette deck on right!
    addRoundedBox(model, [4.95, 0.56, 2.25], 0.08, material('#2a2d35'), -0.1, 0.28, 2.2);
    addKeyGrid(model, -0.8, 0.56, 2.3, {
        cols: 12,
        rows: 4,
        width: 2.95,
        depth: 1.3,
        keyColor: '#3e424c',
        accentColor: '#27b864',
        accentCols: [0, 11],
    });
    // Red/blue accent keys
    addBox(model, [0.35, 0.12, 0.28], material('#e8315a'), -2.05, 0.62, 1.8);
    addBox(model, [0.35, 0.12, 0.28], material('#2b6cf0'), 0.45, 0.62, 2.7);
    // Built-in datacorder on right side of chassis
    addBox(model, [1.22, 0.06, 1.1], material('#16181e'), 1.55, 0.58, 2.02);
    addBox(model, [0.95, 0.04, 0.62], material('#323640'), 1.55, 0.6, 2.02);
    addJoystick(model, 3.25, 0, 2.4);
    addCassetteStack(model, -3.45, 0, 2.0, { count: 5 });
}

function buildCpc6128(model, station) {
    addMonitor(model, station, -0.4, 0, -1.15, { color: '#34373e', darkColor: '#1f2126', knobs: true });
    addRoundedBox(model, [4.75, 0.48, 2.15], 0.08, material('#2e3139'), -0.1, 0.24, 2.2);
    addKeyGrid(model, -0.75, 0.48, 2.28, {
        cols: 13,
        rows: 4,
        width: 3.05,
        depth: 1.28,
        keyColor: '#4c515e',
        accentColor: '#2b6cf0',
        accentCols: [12],
    });
    // Built-in 3" floppy drive
    addBox(model, [1.15, 0.34, 0.08], material('#16181e'), 1.55, 0.26, 3.28);
    addBox(model, [0.85, 0.06, 0.06], material('#060709'), 1.55, 0.28, 3.33);
    addLed(model, station, 1.98, 0.36, 3.32, '#ff3b30');
    addJoystick(model, 3.2, 0, 2.4);
    addFloppyStack(model, -3.45, 0, 2.1, { count: 5, size: 0.82 });
}

function buildC128(model, station) {
    addMonitor(model, station, -0.6, 0, -1.15, { color: '#dcd7c8', darkColor: '#9c9688', knobs: false });
    addDrive1541(model, station, 2.75, 0, -1.15, { color: '#dcd7c8', face: '#8d877a' });
    addRoundedBox(model, [5.05, 0.48, 2.3], 0.08, material('#e4dfd2'), -0.1, 0.24, 2.2);
    addVents(model, 1.4, -1.5, 0.49, 1.35, 3, '#b8b2a2');
    addKeyGrid(model, -0.55, 0.48, 2.38, { cols: 14, rows: 5, width: 3.65, depth: 1.42, keyColor: '#cfc9bc' });
    addKeyGrid(model, 1.85, 0.48, 2.45, { cols: 3, rows: 4, width: 0.72, depth: 1.2, keyColor: '#bdb7aa' });
    addLed(model, station, 2.15, 0.49, 1.35, '#ff3b30');
    addJoystick(model, 3.35, 0, 2.45);
    addFloppyStack(model, -3.55, 0, 2.1, { count: 5 });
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

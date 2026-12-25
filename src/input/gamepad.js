// Gamepad API -> classic 8-bit joystick & key-emulation mapper.
// Supports DB9 digital (Commodore/Atari), Spectrum (Kempston/Sinclair/Cursor/QAOP),
// 2-button digital (CPC/MSX), analog (BBC/Apple II/Dragon), Port 1/2 swap, and autofire.

export const JOY_UP = 1 << 0;
export const JOY_DOWN = 1 << 1;
export const JOY_LEFT = 1 << 2;
export const JOY_RIGHT = 1 << 3;
export const JOY_FIRE1 = 1 << 4;
export const JOY_FIRE2 = 1 << 5;
export const JOY_START = 1 << 6;
export const JOY_SELECT = 1 << 7;
export const JOY_OPTION = 1 << 8;

const KEYBOARD_PRESETS = {
    sinclair1: { up: 'Digit9', down: 'Digit8', left: 'Digit6', right: 'Digit7', fire1: 'Digit0', fire2: 'Space' },
    sinclair2: { up: 'Digit4', down: 'Digit3', left: 'Digit1', right: 'Digit2', fire1: 'Digit5', fire2: 'Space' },
    cursor: { up: 'Digit7', down: 'Digit6', left: 'Digit5', right: 'Digit8', fire1: 'Digit0', fire2: 'Space' },
    qaop: { up: 'KeyQ', down: 'KeyA', left: 'KeyO', right: 'KeyP', fire1: 'Space', fire2: 'KeyM' },
    'bbc-zx-return': { up: 'Quote', down: 'Slash', left: 'KeyZ', right: 'KeyX', fire1: 'Enter', fire2: 'Space' },
    'arrows-space': { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', fire1: 'Space', fire2: 'Enter' },
    'wasd-space': { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', fire1: 'Space', fire2: 'Enter' },
    'zx81-5678': { up: 'Digit7', down: 'Digit6', left: 'Digit5', right: 'Digit8', fire1: 'Digit0', fire2: 'Space' },
    'zx81-qaop': { up: 'KeyQ', down: 'KeyA', left: 'KeyO', right: 'KeyP', fire1: 'Space', fire2: 'Enter' },
    ijk: { up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', fire1: 'Space', fire2: 'Enter' },
};

const pressed = btn => Boolean(btn && (typeof btn === 'object' ? btn.pressed || btn.value > 0.5 : btn > 0.5));

export function mapGamepadSnapshot(pad, config = {}, nowMs = 0) {
    const deadzone = config.deadzone ?? 0.3;
    const autofire = Boolean(config.autofire);
    const autofireHz = config.autofireHz ?? 12;
    const axX = pad?.axes?.[0] ?? 0;
    const axY = pad?.axes?.[1] ?? 0;
    const b = pad?.buttons || [];

    const up = pressed(b[12]) || axY < -deadzone;
    const down = pressed(b[13]) || axY > deadzone;
    const left = pressed(b[14]) || axX < -deadzone;
    const right = pressed(b[15]) || axX > deadzone;

    const rawFire1 = pressed(b[0]) || pressed(b[2]); // A or X
    const rawFire2 = pressed(b[1]) || pressed(b[3]); // B or Y
    const turboBtn = pressed(b[5]); // RB acts as momentary autofire
    const pulseOn = Math.floor((nowMs * autofireHz * 2) / 1000) % 2 === 0;
    const fire1 = (autofire && rawFire1) || turboBtn ? pulseOn : rawFire1;
    const fire2 = rawFire2;
    const start = pressed(b[9]);
    const select = pressed(b[8]);
    const option = pressed(b[4]); // LB

    let mask = 0;
    if (up) mask |= JOY_UP;
    if (down) mask |= JOY_DOWN;
    if (left) mask |= JOY_LEFT;
    if (right) mask |= JOY_RIGHT;
    if (fire1) mask |= JOY_FIRE1;
    if (fire2) mask |= JOY_FIRE2;
    if (start) mask |= JOY_START;
    if (select) mask |= JOY_SELECT;
    if (option) mask |= JOY_OPTION;

    const analogX = Math.abs(axX) < deadzone ? (left ? -1 : right ? 1 : 0) : Math.max(-1, Math.min(1, axX));
    const analogY = Math.abs(axY) < deadzone ? (up ? -1 : down ? 1 : 0) : Math.max(-1, Math.min(1, axY));

    const keys = new Set();
    const mode = config.mode || 'hardware';
    const preset = KEYBOARD_PRESETS[mode];
    if (preset) {
        if (up) keys.add(preset.up);
        if (down) keys.add(preset.down);
        if (left) keys.add(preset.left);
        if (right) keys.add(preset.right);
        if (fire1) keys.add(preset.fire1);
        if (fire2 && preset.fire2) keys.add(preset.fire2);
    }
    // Universal helper keys on Start/Select for 8-bit menus (unless handled natively)
    if (config.auxKeys !== false) {
        if (start && config.startKey) keys.add(config.startKey);
        if (select && config.selectKey) keys.add(config.selectKey);
        if (pressed(b[3]) && config.yKey) keys.add(config.yKey);
    }

    return { mask, analogX, analogY, keys };
}

export function createGamepadManager(exhibit, { onJoystick, onKey, onStatus }) {
    const joySpec = exhibit.joystick || { type: 'db9', ports: 1, defaultPort: 1 };
    const state = {
        port: joySpec.defaultPort || 1,
        mode: joySpec.defaultMode || (joySpec.type === 'keyboard' ? (joySpec.presets?.[0] || 'arrows-space') : 'hardware'),
        autofire: false,
        deadzone: 0.3,
        connected: [],
    };
    const prevMask = new Map();
    const prevKeys = new Set();
    let rafId = 0;
    let running = false;

    const auxDefaults = {
        c64: { startKey: 'F1', selectKey: 'Space', yKey: 'Space' },
        vic20: { startKey: 'F1', selectKey: 'Space', yKey: 'Return' },
        c128: { startKey: 'F1', selectKey: 'Space', yKey: 'Space' },
        plus4: { startKey: 'F1', selectKey: 'Space' },
        'atari-800xl': { startKey: 'F2', selectKey: 'F3', yKey: 'Space' },
    }[exhibit.id] || { startKey: 'Enter', selectKey: 'Space' };

    function reportConnected() {
        const pads = [...(navigator.getGamepads?.() || [])].filter(Boolean);
        state.connected = pads.map(p => ({ index: p.index, id: p.id }));
        onStatus?.({ ...state });
    }

    function tick(now) {
        if (!running) return;
        const pads = [...(navigator.getGamepads?.() || [])].filter(Boolean);
        const nextKeys = new Set();

        pads.slice(0, 2).forEach((pad, idx) => {
            const targetPort = idx === 0 ? state.port : (state.port === 1 ? 2 : 1);
            const mapped = mapGamepadSnapshot(pad, {
                mode: state.mode,
                autofire: state.autofire,
                deadzone: state.deadzone,
                ...auxDefaults,
            }, now);

            for (const code of mapped.keys) nextKeys.add(code);

            if (!KEYBOARD_PRESETS[state.mode]) {
                const key = `${targetPort}:${mapped.mask}:${Math.round(mapped.analogX * 20)}:${Math.round(mapped.analogY * 20)}`;
                if (prevMask.get(idx) !== key) {
                    prevMask.set(idx, key);
                    onJoystick?.(targetPort, mapped.mask, mapped.analogX, mapped.analogY, state.mode);
                }
            }
        });

        for (const code of prevKeys) {
            if (!nextKeys.has(code)) onKey?.(code, false);
        }
        for (const code of nextKeys) {
            if (!prevKeys.has(code)) onKey?.(code, true);
        }
        prevKeys.clear();
        for (const code of nextKeys) prevKeys.add(code);

        rafId = requestAnimationFrame(tick);
    }

    const onConnect = () => reportConnected();
    const onDisconnect = () => {
        for (const code of prevKeys) onKey?.(code, false);
        prevKeys.clear();
        prevMask.clear();
        onJoystick?.(1, 0, 0, 0, state.mode);
        onJoystick?.(2, 0, 0, 0, state.mode);
        reportConnected();
    };

    return {
        getState: () => ({ ...state }),
        setPort(port) {
            state.port = Number(port) === 2 ? 2 : 1;
            prevMask.clear();
            onStatus?.({ ...state });
        },
        swapPorts() {
            state.port = state.port === 1 ? 2 : 1;
            prevMask.clear();
            onStatus?.({ ...state });
        },
        setMode(mode) {
            state.mode = mode;
            prevMask.clear();
            onStatus?.({ ...state });
        },
        setAutofire(enabled) {
            state.autofire = Boolean(enabled);
            onStatus?.({ ...state });
        },
        start() {
            if (running) return;
            running = true;
            window.addEventListener('gamepadconnected', onConnect);
            window.addEventListener('gamepaddisconnected', onDisconnect);
            reportConnected();
            rafId = requestAnimationFrame(tick);
        },
        stop() {
            running = false;
            cancelAnimationFrame(rafId);
            window.removeEventListener('gamepadconnected', onConnect);
            window.removeEventListener('gamepaddisconnected', onDisconnect);
            onDisconnect();
        },
    };
}

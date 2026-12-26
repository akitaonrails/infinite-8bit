// Unified EmulatorDriver interface + shared audio sink and RETROK keycode translation.

// Standard libretro keycodes (subset of RETROK_* matching ASCII + special keys)
export const CODE_TO_RETROK = {
    Backspace: 8, Tab: 9, Enter: 13, Pause: 19, Escape: 27, Space: 32,
    Quote: 39, Comma: 44, Minus: 45, Period: 46, Slash: 47,
    SymAsterisk: 42, SymPlus: 43, SymLess: 60, SymGreater: 62, SymUnderscore: 95,
    Digit0: 48, Digit1: 49, Digit2: 50, Digit3: 51, Digit4: 52,
    Digit5: 53, Digit6: 54, Digit7: 55, Digit8: 56, Digit9: 57,
    Semicolon: 59, Equal: 61, BracketLeft: 91, Backslash: 92, BracketRight: 93, Backquote: 96,
    KeyA: 97, KeyB: 98, KeyC: 99, KeyD: 100, KeyE: 101, KeyF: 102, KeyG: 103,
    KeyH: 104, KeyI: 105, KeyJ: 106, KeyK: 107, KeyL: 108, KeyM: 109, KeyN: 110,
    KeyO: 111, KeyP: 112, KeyQ: 113, KeyR: 114, KeyS: 115, KeyT: 116, KeyU: 117,
    KeyV: 118, KeyW: 119, KeyX: 120, KeyY: 121, KeyZ: 122,
    Delete: 127,
    Numpad0: 256, Numpad1: 257, Numpad2: 258, Numpad3: 259, Numpad4: 260,
    Numpad5: 261, Numpad6: 262, Numpad7: 263, Numpad8: 264, Numpad9: 265,
    NumpadDecimal: 266, NumpadDivide: 267, NumpadMultiply: 268, NumpadSubtract: 269,
    NumpadAdd: 270, NumpadEnter: 271,
    ArrowUp: 273, ArrowDown: 274, ArrowRight: 275, ArrowLeft: 276,
    Insert: 277, Home: 278, End: 279, PageUp: 280, PageDown: 281,
    F1: 282, F2: 283, F3: 284, F4: 285, F5: 286, F6: 287,
    F7: 288, F8: 289, F9: 290, F10: 291, F11: 292, F12: 293,
    CapsLock: 301, ScrollLock: 302, ShiftRight: 303, ShiftLeft: 304,
    ControlRight: 305, ControlLeft: 306, AltRight: 307, AltLeft: 308,
    MetaRight: 309, MetaLeft: 310,
};

// Lightweight ring-buffer Web Audio output sink for emulator stereo float32 frames
export function createAudioSink() {
    const RING_SIZE = 16384;
    const leftRing = new Float32Array(RING_SIZE);
    const rightRing = new Float32Array(RING_SIZE);
    let writePos = 0;
    let readPos = 0;
    let muted = false;
    let ctx = null;
    let node = null;
    let gain = null;

    function ensureContext(sampleRate = 44100) {
        if (ctx) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        ctx = new AudioCtx({ sampleRate: Math.round(sampleRate) || 44100 });
        gain = ctx.createGain();
        gain.gain.value = muted ? 0 : 0.85;
        node = ctx.createScriptProcessor(1024, 0, 2);
        node.onaudioprocess = ev => {
            const outL = ev.outputBuffer.getChannelData(0);
            const outR = ev.outputBuffer.getChannelData(1);
            for (let i = 0; i < outL.length; i++) {
                if (readPos !== writePos) {
                    outL[i] = leftRing[readPos];
                    outR[i] = rightRing[readPos];
                    readPos = (readPos + 1) & (RING_SIZE - 1);
                } else {
                    outL[i] = 0;
                    outR[i] = 0;
                }
            }
        };
        node.connect(gain);
        gain.connect(ctx.destination);
    }

    return {
        unlock(sampleRate) {
            ensureContext(sampleRate);
            if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
        },
        setMuted(next) {
            muted = Boolean(next);
            if (gain) gain.gain.value = muted ? 0 : 0.85;
        },
        pushInterleaved(samples, frames, sampleRate) {
            if (!frames || muted) return;
            ensureContext(sampleRate);
            for (let i = 0; i < frames; i++) {
                const nextWrite = (writePos + 1) & (RING_SIZE - 1);
                if (nextWrite === readPos) readPos = (readPos + 1) & (RING_SIZE - 1);
                leftRing[writePos] = samples[i * 2];
                rightRing[writePos] = samples[i * 2 + 1];
                writePos = nextWrite;
            }
        },
        destroy() {
            node?.disconnect();
            gain?.disconnect();
            ctx?.close().catch(() => {});
            ctx = node = gain = null;
        },
    };
}

export async function createEmulatorDriver(exhibit, callbacks) {
    if (exhibit.driver === 'libretro') {
        const { createLibretroDriver } = await import('./libretro-driver.js');
        return createLibretroDriver(exhibit, callbacks);
    }
    const { createWebDriver } = await import('./web-drivers.js');
    return createWebDriver(exhibit, callbacks);
}

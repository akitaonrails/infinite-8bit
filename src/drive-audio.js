// Synthesized period-authentic Foley audio:
// - Tactile insert & eject sounds for 5.25" / 3.5" floppies, cassettes, and ROM cartridges
// - Real-time floppy stepper / spindle & cassette transport I/O Foley
// - Period rocker power switch + subtle CRT degauss pulse
// Zero external copyrighted sound files needed—pure procedural Web Audio synthesis!

export function createDriveAudio() {
    let ctx = null;
    let noiseBuffer = null;
    let enabled = { floppy: true, cassette: true, cartridge: true, power: true };
    let lastFloppyIoAt = 0;
    let lastCassetteIoAt = 0;

    function ensure() {
        if (typeof window === 'undefined') return null;
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
        return ctx;
    }

    function getNoiseBuffer(audio) {
        if (noiseBuffer && noiseBuffer.sampleRate === audio.sampleRate) return noiseBuffer;
        const len = Math.floor(audio.sampleRate * 0.6);
        const buf = audio.createBuffer(1, len, audio.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        noiseBuffer = buf;
        return buf;
    }

    function tone(audio, {
        type = 'triangle',
        startFreq = 300,
        endFreq = 120,
        start = 0,
        duration = 0.05,
        gain = 0.12,
    }) {
        const t0 = audio.currentTime + start;
        const osc = audio.createOscillator();
        const amp = audio.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, startFreq), t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
        amp.gain.setValueAtTime(0.0001, t0);
        amp.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.006, duration * 0.25));
        amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.connect(amp);
        amp.connect(audio.destination);
        osc.start(t0);
        osc.stop(t0 + duration + 0.01);
    }

    function noiseBurst(audio, {
        start = 0,
        duration = 0.09,
        filterType = 'bandpass',
        startFreq = 1200,
        endFreq = 700,
        q = 1.6,
        gain = 0.1,
    }) {
        const t0 = audio.currentTime + start;
        const src = audio.createBufferSource();
        src.buffer = getNoiseBuffer(audio);
        const filter = audio.createBiquadFilter();
        filter.type = filterType;
        filter.Q.setValueAtTime(q, t0);
        filter.frequency.setValueAtTime(Math.max(60, startFreq), t0);
        filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), t0 + duration);
        const amp = audio.createGain();
        amp.gain.setValueAtTime(0.0001, t0);
        amp.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.012, duration * 0.25));
        amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        src.connect(filter);
        filter.connect(amp);
        amp.connect(audio.destination);
        src.start(t0, Math.random() * 0.15, duration + 0.01);
    }

    function stepTick(audio, offset, pitchOffset = 0, gain = 0.085) {
        // Mechanical stepper thump + crisp lead-screw transient
        tone(audio, { type: 'triangle', startFreq: 135 + pitchOffset, endFreq: 58, start: offset, duration: 0.024, gain });
        noiseBurst(audio, { start: offset, duration: 0.014, startFreq: 2100 + pitchOffset * 8, endFreq: 950, q: 2.2, gain: gain * 0.55 });
    }

    return {
        setEnabled(opts) {
            enabled = { ...enabled, ...opts };
        },
        getEnabled() {
            return { ...enabled };
        },

        powerSwitch(on = true) {
            if (!enabled.power) return;
            const audio = ensure();
            if (!audio) return;
            if (on) {
                // Crisp rocker switch snap + warm CRT degauss thump
                tone(audio, { type: 'triangle', startFreq: 520, endFreq: 190, start: 0, duration: 0.035, gain: 0.16 });
                noiseBurst(audio, { start: 0, duration: 0.02, startFreq: 2600, endFreq: 1200, q: 1.4, gain: 0.1 });
                tone(audio, { type: 'sine', startFreq: 112, endFreq: 54, start: 0.035, duration: 0.22, gain: 0.075 });
            } else {
                tone(audio, { type: 'triangle', startFreq: 340, endFreq: 110, start: 0, duration: 0.045, gain: 0.15 });
                noiseBurst(audio, { start: 0.01, duration: 0.025, startFreq: 1600, endFreq: 700, q: 1.5, gain: 0.08 });
            }
        },

        floppyInsert(variant = '525') {
            if (!enabled.floppy) return;
            const audio = ensure();
            if (!audio) return;
            if (variant === '35') {
                // 3.5" / 3" hard shell slide + metal shutter click + spring-loaded drop clunk + quick spin-up
                noiseBurst(audio, { start: 0, duration: 0.11, startFreq: 1500, endFreq: 900, q: 1.4, gain: 0.08 });
                tone(audio, { type: 'square', startFreq: 980, endFreq: 420, start: 0.09, duration: 0.018, gain: 0.065 });
                tone(audio, { type: 'triangle', startFreq: 260, endFreq: 85, start: 0.125, duration: 0.055, gain: 0.15 });
                noiseBurst(audio, { start: 0.125, duration: 0.035, startFreq: 1900, endFreq: 650, q: 1.8, gain: 0.11 });
                tone(audio, { type: 'sawtooth', startFreq: 62, endFreq: 92, start: 0.19, duration: 0.22, gain: 0.025 });
                stepTick(audio, 0.25, 18, 0.07);
                stepTick(audio, 0.31, 6, 0.07);
            } else {
                // 5.25" flexible sleeve slide + heavy lever flip-latch clack + spindle spin-up + track-0 seek
                noiseBurst(audio, { start: 0, duration: 0.15, startFreq: 1100, endFreq: 620, q: 1.2, gain: 0.085 });
                tone(audio, { type: 'triangle', startFreq: 210, endFreq: 72, start: 0.16, duration: 0.065, gain: 0.16 });
                noiseBurst(audio, { start: 0.165, duration: 0.04, startFreq: 1400, endFreq: 480, q: 1.6, gain: 0.12 });
                tone(audio, { type: 'triangle', startFreq: 380, endFreq: 130, start: 0.205, duration: 0.032, gain: 0.1 });
                tone(audio, { type: 'sawtooth', startFreq: 52, endFreq: 78, start: 0.26, duration: 0.26, gain: 0.028 });
                stepTick(audio, 0.31, 0, 0.085);
                stepTick(audio, 0.375, 10, 0.085);
                stepTick(audio, 0.44, -6, 0.075);
            }
        },

        floppyEject(variant = '525') {
            if (!enabled.floppy) return;
            const audio = ensure();
            if (!audio) return;
            if (variant === '35') {
                // Button press click + spring-loaded metallic eject snap + shell slide out
                tone(audio, { type: 'triangle', startFreq: 420, endFreq: 190, start: 0, duration: 0.025, gain: 0.11 });
                tone(audio, { type: 'square', startFreq: 780, endFreq: 260, start: 0.045, duration: 0.035, gain: 0.08 });
                noiseBurst(audio, { start: 0.045, duration: 0.11, startFreq: 900, endFreq: 1850, q: 1.5, gain: 0.095 });
            } else {
                // 5.25" latch unflip + spring push-out rustle
                tone(audio, { type: 'triangle', startFreq: 310, endFreq: 140, start: 0, duration: 0.04, gain: 0.14 });
                noiseBurst(audio, { start: 0.02, duration: 0.035, startFreq: 1600, endFreq: 800, q: 1.7, gain: 0.1 });
                noiseBurst(audio, { start: 0.065, duration: 0.14, startFreq: 640, endFreq: 1250, q: 1.2, gain: 0.08 });
            }
        },

        floppySeek(steps = 4) {
            if (!enabled.floppy) return;
            const audio = ensure();
            if (!audio) return;
            const count = Math.max(1, Math.min(8, steps));
            tone(audio, { type: 'sawtooth', startFreq: 68, endFreq: 74, start: 0, duration: count * 0.062 + 0.08, gain: 0.02 });
            for (let i = 0; i < count; i++) {
                stepTick(audio, i * 0.06, ((i % 3) - 1) * 12, 0.075);
            }
        },

        floppyIO() {
            if (!enabled.floppy) return;
            const now = Date.now();
            if (now - lastFloppyIoAt < 260) return;
            lastFloppyIoAt = now;
            this.floppySeek(3);
        },

        cassetteInsert() {
            if (!enabled.cassette) return;
            const audio = ensure();
            if (!audio) return;
            // Plastic cassette well seat + door snap shut + heavy PLAY transport key clunk
            noiseBurst(audio, { start: 0, duration: 0.07, startFreq: 950, endFreq: 520, q: 1.5, gain: 0.08 });
            tone(audio, { type: 'triangle', startFreq: 240, endFreq: 88, start: 0.065, duration: 0.055, gain: 0.15 });
            noiseBurst(audio, { start: 0.07, duration: 0.03, startFreq: 1700, endFreq: 720, q: 1.8, gain: 0.11 });
            // Mechanical PLAY key lock-in
            tone(audio, { type: 'triangle', startFreq: 320, endFreq: 115, start: 0.18, duration: 0.05, gain: 0.14 });
            tone(audio, { type: 'sine', startFreq: 95, endFreq: 135, start: 0.24, duration: 0.18, gain: 0.03 });
        },

        cassetteEject() {
            if (!enabled.cassette) return;
            const audio = ensure();
            if (!audio) return;
            // Heavy STOP/EJECT key press + damped spring door swing open
            tone(audio, { type: 'triangle', startFreq: 290, endFreq: 95, start: 0, duration: 0.048, gain: 0.15 });
            noiseBurst(audio, { start: 0.01, duration: 0.03, startFreq: 1450, endFreq: 650, q: 1.7, gain: 0.11 });
            noiseBurst(audio, { start: 0.07, duration: 0.15, startFreq: 520, endFreq: 1050, q: 1.3, gain: 0.075 });
            tone(audio, { type: 'triangle', startFreq: 190, endFreq: 120, start: 0.19, duration: 0.035, gain: 0.07 });
        },

        cassetteClick() {
            if (!enabled.cassette) return;
            const audio = ensure();
            if (!audio) return;
            tone(audio, { type: 'triangle', startFreq: 280, endFreq: 110, start: 0, duration: 0.045, gain: 0.13 });
            noiseBurst(audio, { start: 0.04, duration: 0.03, startFreq: 1300, endFreq: 680, q: 1.6, gain: 0.08 });
        },

        cassetteIO() {
            if (!enabled.cassette) return;
            const now = Date.now();
            if (now - lastCassetteIoAt < 360) return;
            lastCassetteIoAt = now;
            const audio = ensure();
            if (!audio) return;
            // Audible capstan motor hum + classic band-passed 1200/2400 Hz FSK cassette data tone
            tone(audio, { type: 'sine', startFreq: 118, endFreq: 124, start: 0, duration: 0.36, gain: 0.042 });
            noiseBurst(audio, { start: 0, duration: 0.34, startFreq: 2200, endFreq: 1800, q: 2.4, gain: 0.025 });
            const freqs = [1200, 2400, 1200, 2400, 2400, 1200, 2400];
            freqs.forEach((f, idx) => {
                tone(audio, { type: 'square', startFreq: f, endFreq: f, start: 0.015 + idx * 0.046, duration: 0.038, gain: 0.048 });
            });
        },

        cassetteLoadBurst() {
            if (!enabled.cassette) return;
            const audio = ensure();
            if (!audio) return;
            // Period datasette leader pilot tone -> sync chirp -> alternating FSK data blocks (~1.05s)
            tone(audio, { type: 'sine', startFreq: 115, endFreq: 122, start: 0.28, duration: 0.95, gain: 0.045 });
            tone(audio, { type: 'square', startFreq: 1200, endFreq: 1200, start: 0.32, duration: 0.24, gain: 0.042 });
            const pattern = [2400, 1200, 2400, 2400, 1200, 1200, 2400, 1200, 2400, 2400, 1200, 2400];
            pattern.forEach((f, idx) => {
                tone(audio, { type: 'square', startFreq: f, endFreq: f, start: 0.58 + idx * 0.048, duration: 0.04, gain: 0.046 });
            });
            noiseBurst(audio, { start: 0.32, duration: 0.85, startFreq: 2100, endFreq: 1650, q: 2.2, gain: 0.022 });
        },

        cartridgeInsert() {
            if (!enabled.cartridge) return;
            const audio = ensure();
            if (!audio) return;
            // ABS cartridge shell sliding down slot guides + firm PCB edge-connector ka-chunk!
            noiseBurst(audio, { start: 0, duration: 0.085, startFreq: 1850, endFreq: 920, q: 1.6, gain: 0.09 });
            tone(audio, { type: 'triangle', startFreq: 185, endFreq: 62, start: 0.08, duration: 0.06, gain: 0.18 });
            tone(audio, { type: 'square', startFreq: 640, endFreq: 240, start: 0.085, duration: 0.022, gain: 0.085 });
            noiseBurst(audio, { start: 0.082, duration: 0.032, startFreq: 2400, endFreq: 850, q: 2.0, gain: 0.13 });
        },

        cartridgeEject() {
            if (!enabled.cartridge) return;
            const audio = ensure();
            if (!audio) return;
            // Edge-connector tug + hollow ABS shell release pop
            tone(audio, { type: 'triangle', startFreq: 240, endFreq: 120, start: 0, duration: 0.04, gain: 0.14 });
            noiseBurst(audio, { start: 0.015, duration: 0.09, startFreq: 950, endFreq: 2100, q: 1.5, gain: 0.1 });
            tone(audio, { type: 'triangle', startFreq: 420, endFreq: 210, start: 0.085, duration: 0.028, gain: 0.09 });
        },

        destroy() {
            noiseBuffer = null;
            ctx?.close().catch(() => {});
            ctx = null;
        },
    };
}

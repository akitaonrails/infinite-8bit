// Synthesized period-authentic Foley audio (power click, 5.25"/3" floppy seek, cassette transport).
// Zero external copyrighted sound files needed—pure procedural Web Audio synthesis!

export function createDriveAudio() {
    let ctx = null;
    let enabled = { floppy: true, cassette: true, power: true };

    function ensure() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
        return ctx;
    }

    function click(freq, duration, gainLevel = 0.14) {
        const audio = ensure();
        if (!audio) return;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audio.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.35, audio.currentTime + duration);
        gain.gain.setValueAtTime(gainLevel, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start();
        osc.stop(audio.currentTime + duration);
    }

    return {
        setEnabled(opts) { enabled = { ...enabled, ...opts }; },
        powerSwitch() {
            if (!enabled.power) return;
            click(420, 0.045, 0.18);
            setTimeout(() => click(220, 0.055, 0.14), 38);
        },
        floppySeek() {
            if (!enabled.floppy) return;
            [0, 65, 130, 195].forEach((delay, idx) => {
                setTimeout(() => click(145 + idx * 14, 0.032, 0.1), delay);
            });
        },
        cassetteClick() {
            if (!enabled.cassette) return;
            click(280, 0.05, 0.14);
            setTimeout(() => click(160, 0.08, 0.09), 50);
        },
        destroy() {
            ctx?.close().catch(() => {});
            ctx = null;
        },
    };
}

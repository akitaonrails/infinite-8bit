// Recessed FDD / TAPE hardware activity LED controller for the CRT bezel.

export function createDriveLedController(root) {
    const timers = { floppy: 0, cassette: 0 };
    const held = { floppy: false, cassette: false };

    function render(kind) {
        const chip = root.querySelector(`[data-drive-led="${kind}"]`);
        if (!chip) return;
        chip.classList.toggle('is-active', Boolean(held[kind] || timers[kind]));
    }

    function pulse(kind, durationMs = 950) {
        if (kind !== 'floppy' && kind !== 'cassette') return;
        clearTimeout(timers[kind]);
        timers[kind] = setTimeout(() => {
            timers[kind] = 0;
            render(kind);
        }, durationMs);
        render(kind);
    }

    function setHeld(kind, active) {
        if (kind !== 'floppy' && kind !== 'cassette') return;
        held[kind] = Boolean(active);
        if (active) pulse(kind, 900);
        else render(kind);
    }

    function clear() {
        for (const kind of ['floppy', 'cassette']) {
            clearTimeout(timers[kind]);
            timers[kind] = 0;
            held[kind] = false;
            render(kind);
        }
    }

    return { pulse, setHeld, clear };
}

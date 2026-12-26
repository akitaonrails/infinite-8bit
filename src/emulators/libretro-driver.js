// Standalone Libretro-WASM driver (zero RetroArch dependency).
// Drives our minimal C/Emscripten host compiled with VICE, Fuse, Caprice32, Atari800, or EightyOne.
import { CODE_TO_RETROK, createAudioSink } from './driver.js';
import { extractMachineText } from './screen-copy.js';
import { resolveCoreHardwareOptions } from '../hardware-slots.js';
import {
    JOY_DOWN,
    JOY_FIRE1,
    JOY_FIRE2,
    JOY_LEFT,
    JOY_OPTION,
    JOY_RIGHT,
    JOY_SELECT,
    JOY_START,
    JOY_UP,
} from '../input/gamepad.js';
import { runtimeUrl } from '../media-url.js';

function toLibretroJoyMask(mask) {
    let retro = 0;
    if (mask & JOY_UP) retro |= 1 << 4;
    if (mask & JOY_DOWN) retro |= 1 << 5;
    if (mask & JOY_LEFT) retro |= 1 << 6;
    if (mask & JOY_RIGHT) retro |= 1 << 7;
    if (mask & JOY_FIRE1) retro |= 1 << 0; // B (primary fire)
    if (mask & JOY_FIRE2) retro |= 1 << 8; // A (secondary fire)
    if (mask & JOY_START) retro |= 1 << 3;
    if (mask & JOY_SELECT) retro |= 1 << 2;
    if (mask & JOY_OPTION) retro |= 1 << 10; // L
    return retro;
}

function driveAudioOptions(exhibit, enabled) {
    switch (exhibit.id) {
        case 'pet-4032':
        case 'vic20':
        case 'c64':
        case 'plus4':
        case 'c128':
            return {
                vice_drive_sound_emulation: enabled ? '50%' : 'disabled',
                vice_datasette_sound: enabled ? 'enabled' : 'disabled',
            };
        case 'zx-spectrum-48':
        case 'zx-spectrum-128':
            return {
                fuse_load_sound: enabled ? 'enabled' : 'disabled',
            };
        case 'cpc-464':
        case 'cpc-6128':
            return {
                cap32_floppy_sound: enabled ? 'enabled' : 'disabled',
            };
        default:
            return {};
    }
}

function defaultCoreOptions(exhibit, driveAudio = true, hardwareConfig = null) {
    // Safe era-correct baseline hardware configurations; optional/compatibility-sensitive
    // expansion cards are controlled via the Expansion Cards drawer (hardware-slots.js).
    const mediaAudio = driveAudioOptions(exhibit, driveAudio);
    const hwOpts = resolveCoreHardwareOptions(exhibit.id, hardwareConfig);
    let base = {};
    switch (exhibit.id) {
        case 'pet-4032':
            base = {
                vice_pet_model: '3032B',
                vice_autostart: 'warp',
                vice_autoloadwarp: 'tape_mute',
                vice_drive_true_emulation: 'enabled',
            };
            break;
        case 'vic20':
            base = {
                vice_vic20_model: 'VIC20 NTSC',
                vice_vic20_memory_expansions: '35kB',
                vice_autostart: 'warp',
                vice_autoloadwarp: 'tape_mute',
                vice_drive_true_emulation: 'enabled',
            };
            break;
        case 'c64':
            base = {
                vice_c64_model: 'C64 PAL',
                vice_ram_expansion_unit: 'none',
                vice_joyport: '2',
                vice_autostart: 'warp',
                vice_autoloadwarp: 'tape_mute',
                vice_warp_boost: 'enabled',
                vice_drive_true_emulation: 'enabled',
                vice_sid_engine: 'ReSID',
                vice_sid_model: '6581',
            };
            break;
        case 'plus4':
            base = {
                vice_plus4_model: 'PLUS4 PAL',
                vice_autostart: 'warp',
                vice_autoloadwarp: 'tape_mute',
                vice_drive_true_emulation: 'disabled',
            };
            break;
        case 'c128':
            base = {
                vice_c128_model: 'C128 DCR PAL',
                vice_ram_expansion_unit: 'none',
                vice_joyport: '2',
                vice_autostart: 'warp',
                vice_autoloadwarp: 'tape_mute',
                vice_warp_boost: 'enabled',
                vice_drive_true_emulation: 'enabled',
                vice_sid_engine: 'ReSID',
                vice_sid_model: '6581',
            };
            break;
        case 'zx-spectrum-48':
            base = {
                fuse_machine: 'Spectrum 48K',
                fuse_fast_load: 'enabled',
                fuse_ay_stereo_separation: 'abc',
            };
            break;
        case 'zx-spectrum-128':
            base = {
                fuse_machine: 'Spectrum +3',
                fuse_fast_load: 'enabled',
                fuse_ay_stereo_separation: 'abc',
                fuse_turbosound: 'disabled',
            };
            break;
        case 'cpc-464':
            base = {
                cap32_model: '464DDI',
                cap32_ram: '64',
                cap32_autorun: 'enabled',
                cap32_gfx_colors: '24bit',
                cap32_retrojoy0: 'enabled',
                cap32_retrojoy1: 'enabled',
            };
            break;
        case 'cpc-6128':
            base = {
                cap32_model: '6128',
                cap32_ram: '128',
                cap32_autorun: 'enabled',
                cap32_gfx_colors: '24bit',
                cap32_retrojoy0: 'enabled',
                cap32_retrojoy1: 'enabled',
            };
            break;
        case 'atari-800xl':
            base = {
                atari800_system: '800XL (64K)',
                atari800_internalbasic: 'enabled',
                atari800_ntscpal: 'NTSC',
                atari800_pokey_stereo: 'disabled',
                atari800_sioaccel: 'enabled',
            };
            break;
        case 'zx81':
            base = {
                '81_fast_load': 'enabled',
                '81_highres': 'auto',
                '81_sound': 'ZonX',
                '81_chroma_81': 'disabled',
            };
            break;
        default:
            base = {};
    }
    return { ...base, ...mediaAudio, ...hwOpts };
}

export async function createLibretroDriver(exhibit, { onFrame, onStatus, onDriveActivity, driveAudio = true, hardwareConfig = null }) {
    const coreName = exhibit.core;
    const coreFile = coreName === '81' ? '81-v2' : coreName;
    const coreRev = '20261226-4';
    const moduleUrl = runtimeUrl(`/runtime/cores/${coreFile}.js?v=${coreRev}`);
    const audio = createAudioSink();
    let mod = null;
    let running = false;
    let rafId = 0;
    let lastTick = 0;
    let accumMs = 0;
    let fps = 50;
    let factoryMod = null;
    let driveAudioEnabled = Boolean(driveAudio);
    const mountedPaths = new Map(); // slotId -> memfs path
    const pendingOptions = new Map();
    let modifiers = 0;
    let wasFastForward = false;
    let activeLoadKind = 'cassette';
    let lastWarpPulseAt = 0;

    function updateModifiers(code, down) {
        const bit = {
            ShiftLeft: 1, ShiftRight: 1,
            ControlLeft: 2, ControlRight: 2,
            AltLeft: 4, AltRight: 4,
            MetaLeft: 8, MetaRight: 8,
        }[code];
        if (!bit) return;
        if (down) modifiers |= bit;
        else modifiers &= ~bit;
    }

    async function loadSystemRoms(FS) {
        FS.mkdirTree('/system');
        FS.mkdirTree('/saves');
        FS.mkdirTree('/content');
        const romIndex = await fetch(runtimeUrl(`/runtime/roms/${exhibit.id}/index.json`))
            .then(r => (r.ok ? r.json() : null))
            .catch(() => null);
        if (!romIndex?.files?.length) return;
        await Promise.all(romIndex.files.map(async entry => {
            const resp = await fetch(runtimeUrl(entry.url));
            if (!resp.ok) return;
            const bytes = new Uint8Array(await resp.arrayBuffer());
            const dest = `/system/${entry.path}`;
            const dir = dest.slice(0, dest.lastIndexOf('/'));
            if (dir) FS.mkdirTree(dir);
            FS.writeFile(dest, bytes);
        }));
    }

    function presentVideo() {
        const w = mod._host_get_video_width();
        const h = mod._host_get_video_height();
        const ptr = mod._host_get_video_ptr();
        if (w > 0 && h > 0 && ptr) {
            const rgba = mod.HEAPU8.subarray(ptr, ptr + w * h * 4);
            onFrame?.(rgba, w, h);
        }
    }

    function stepFrame({ silent = false, present = true } = {}) {
        if (!mod || !running) return;
        mod._host_run_frame();
        if (present) presentVideo();
        if (!silent) {
            const aFrames = mod._host_get_audio_frames();
            if (aFrames > 0) {
                const aPtr = mod._host_get_audio_ptr();
                const rate = mod._host_get_sample_rate() || 44100;
                const samples = mod.HEAPF32.subarray(aPtr >> 2, (aPtr >> 2) + aFrames * 2);
                audio.pushInterleaved(samples, aFrames, rate);
            }
        }
    }

    function loop(now) {
        if (!running) return;
        const fastForward = Boolean(mod?._host_get_fastforward?.());
        if (fastForward) {
            const nowMs = performance.now();
            if (!wasFastForward) {
                wasFastForward = true;
                lastWarpPulseAt = nowMs;
                onStatus?.(activeLoadKind === 'floppy' ? 'Fast-forwarding disk loader…' : 'Fast-forwarding tape loader…');
                onDriveActivity?.(activeLoadKind, true);
            } else if (nowMs - lastWarpPulseAt >= 420) {
                lastWarpPulseAt = nowMs;
                onDriveActivity?.(activeLoadKind, true);
            }
            const deadline = performance.now() + 12;
            let ran = 0;
            while (running && ran < 32 && performance.now() < deadline) {
                mod._host_run_frame();
                ran++;
                if (!mod._host_get_fastforward?.()) break;
            }
            presentVideo();
            lastTick = performance.now();
            accumMs = 0;
            if (!mod._host_get_fastforward?.()) {
                wasFastForward = false;
                onDriveActivity?.(activeLoadKind, false);
                onStatus?.(`${exhibit.name} running (${Math.round(fps)} Hz).`);
            }
            rafId = requestAnimationFrame(loop);
            return;
        }
        if (wasFastForward) {
            wasFastForward = false;
            onDriveActivity?.(activeLoadKind, false);
            onStatus?.(`${exhibit.name} running (${Math.round(fps)} Hz).`);
        }
        const dt = Math.min(100, now - lastTick);
        lastTick = now;
        const frameMs = 1000 / fps;
        accumMs += dt;
        let steps = 0;
        while (accumMs >= frameMs && steps < 3) {
            stepFrame();
            accumMs -= frameMs;
            steps++;
        }
        if (accumMs > frameMs * 3) accumMs = 0;
        rafId = requestAnimationFrame(loop);
    }

    async function bootInstance(initialMedia = null) {
        running = false;
        cancelAnimationFrame(rafId);
        mountedPaths.clear();
        if (!factoryMod) {
            factoryMod = await import(/* @vite-ignore */ moduleUrl).catch(() => null);
            if (!factoryMod?.default) {
                throw new Error(
                    `WASM core "${coreName}" is not built yet. Run "emulators/build-cores.sh ${coreName}" to compile it into your XDG runtime directory.`,
                );
            }
        }
        mod = await factoryMod.default({
            locateFile: file => runtimeUrl(`/runtime/cores/${coreName === '81' && file === '81.wasm' ? '81-v2.wasm' : file}?v=${coreRev}`),
            print: () => {},
            printErr: msg => {
                if (msg && !/DriveROM: (2000|4000|CMDHD)/.test(msg)) console.warn(`[${coreName}]`, msg);
            },
        });
        await loadSystemRoms(mod.FS);

        const setOpt = mod.cwrap('host_set_option', null, ['string', 'string']);
        for (const [k, v] of Object.entries(defaultCoreOptions(exhibit, driveAudioEnabled, hardwareConfig))) {
            setOpt(k, v);
        }
        for (const [k, v] of pendingOptions.entries()) {
            setOpt(k, v);
        }
        if (initialMedia?.disableCoreAutorun && coreName === 'cap32') {
            setOpt('cap32_autorun', 'disabled');
        }
        if (coreName === 'atari800' && initialMedia?.filename && /\.cas$/i.test(initialMedia.filename)) {
            setOpt('atari800_cassboot', 'enabled');
            setOpt('atari800_sioaccel', 'enabled');
            setOpt('atari800_internalbasic', 'disabled');
        }

        const initFn = mod.cwrap('host_init', 'number', ['string', 'string']);
        initFn('/system', '/saves');

        let startPath = '';
        if (initialMedia?.bytes) {
            const safeName = (initialMedia.filename || 'media.bin').replace(/[^a-zA-Z0-9._-]/g, '_');
            const ext = safeName.split('.').pop()?.toLowerCase() || '';
            activeLoadKind = ['d64', 'd71', 'd81', 'g64', 'dsk', 'atr', 'ssd', 'dsd'].includes(ext) ? 'floppy' : 'cassette';
            startPath = `/content/${initialMedia.slot || 'disk0'}_${safeName}`;
            mod.FS.writeFile(startPath, initialMedia.bytes);
            mountedPaths.set(initialMedia.slot || 'disk0', startPath);
        } else if (['vice_x64sc', 'vice_xvic', 'vice_xpet', 'vice_xplus4', 'vice_x128', 'fuse', 'cap32', 'atari800', '81'].includes(coreName)) {
            // Boot straight to BASIC (pass empty string / null)
            startPath = '';
        }

        const loadFn = mod.cwrap('host_load_game', 'number', ['string']);
        const ok = loadFn(startPath);
        if (!ok && !startPath) {
            const dummy = `/content/boot.${exhibit.mediaSlots?.[0]?.formats?.[0] || 'd64'}`;
            mod.FS.writeFile(dummy, new Uint8Array(0));
            loadFn(dummy);
        }
        // Run one frame synchronously so cores with lazy init (e.g. VICE libco threads)
        // are fully initialized before any immediate mountMedia() / swap call.
        mod._host_run_frame();
        fps = mod._host_get_fps() || 50;
        audio.unlock(mod._host_get_sample_rate() || 44100);
        running = true;
        lastTick = performance.now();
        accumMs = 0;
        rafId = requestAnimationFrame(loop);
    }

    const keyDownAt = new Map();
    const pendingKeyReleases = new Map();
    const MIN_KEY_HOLD_MS = coreName === '81' ? 75 : 0;

    return {
        kind: 'libretro',
        supportsSaveState: true,
        async start(initialMedia = null) {
            onStatus?.(`Loading ${coreName} WebAssembly core…`);
            await bootInstance(initialMedia);
            if (coreName === '81' && !initialMedia?.bytes) {
                onStatus?.(`${exhibit.name} ready (K = Keyword BASIC prompt — press P for PRINT, or pick a game in Software Library).`);
            } else {
                onStatus?.(`${exhibit.name} running (${Math.round(fps)} Hz).`);
            }
        },
        setOption(key, value) {
            pendingOptions.set(key, String(value));
            if (!mod) return;
            mod.ccall('host_set_option', null, ['string', 'string'], [key, String(value)]);
        },
        setDriveAudioEnabled(enabled) {
            driveAudioEnabled = Boolean(enabled);
            if (!mod) return;
            for (const [k, v] of Object.entries(driveAudioOptions(exhibit, driveAudioEnabled))) {
                mod.ccall('host_set_option', null, ['string', 'string'], [k, String(v)]);
            }
        },
        async mountMedia(slotId, bytes, filename, { autostart = false, disableCoreAutorun = false } = {}) {
            if (!mod) return;
            if (autostart) {
                // Boot a fresh WASM instance with the media so VICE/libretro cores reliably
                // execute cartridge, PRG, disk, and tape autostart (reusing a running VICE
                // instance ignores subsequent retro_load_game calls).
                await bootInstance({ slot: slotId, bytes, filename, disableCoreAutorun });
                return;
            }
            const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
            const path = `/content/${slotId}_${safeName}`;
            mod.FS.writeFile(path, bytes);
            mountedPaths.set(slotId, path);
            const swap = mod.cwrap('host_swap_disk', 'number', ['string']);
            swap(path);
        },
        async extractText() {
            if (!mod) return null;
            const size = mod._host_serialize_size();
            if (!size) return null;
            const ptr = mod._malloc(size);
            try {
                if (!mod._host_serialize(ptr, size)) return null;
                const snap = new Uint8Array(mod.HEAPU8.subarray(ptr, ptr + size));
                return extractMachineText(exhibit.id, snap);
            } finally {
                mod._free(ptr);
            }
        },
        async readMedia(slotId) {
            if (!mod) return null;
            const path = mountedPaths.get(slotId);
            if (!path) return null;
            try { return new Uint8Array(mod.FS.readFile(path)); }
            catch { return null; }
        },
        async ejectMedia(slotId) {
            const hadPath = mountedPaths.has(slotId);
            mountedPaths.delete(slotId);
            // Physically unload media from the running Libretro core by rebooting a clean bare instance
            // when ejecting a cartridge or when no other mounted media remain, so Reset never resurrects it.
            if (mod && (slotId === 'cart0' || (hadPath && mountedPaths.size === 0))) {
                await bootInstance(null);
            }
        },
        sendKey(code, down, meta = {}) {
            if (!mod) return;
            // Commodore Plus/4 and Atari 800XL libretro cores toggle Shift via RETROK_RSHIFT
            const effectiveCode = ((exhibit.id === 'plus4' || exhibit.id === 'atari-800xl') && code === 'ShiftLeft') ? 'ShiftRight' : code;
            const retrok = CODE_TO_RETROK[effectiveCode] || 0;
            const ch = meta.key && meta.key.length === 1 ? meta.key.charCodeAt(0) : 0;
            if (!retrok) return;
            // Sinclair ZX81 / TK82-C scans its keyboard matrix once per 50Hz frame (20ms) and debounces
            // across multiple frames; enforce a minimum hold window so quick key taps never drop.
            if (MIN_KEY_HOLD_MS > 0) {
                const existing = pendingKeyReleases.get(effectiveCode);
                if (existing) {
                    clearTimeout(existing);
                    pendingKeyReleases.delete(effectiveCode);
                }
                if (down) {
                    keyDownAt.set(effectiveCode, performance.now());
                    updateModifiers(effectiveCode, true);
                    mod._host_key_event(1, retrok, ch, modifiers);
                    return;
                }
                const elapsed = performance.now() - (keyDownAt.get(effectiveCode) || 0);
                const remaining = MIN_KEY_HOLD_MS - elapsed;
                if (remaining > 4) {
                    pendingKeyReleases.set(effectiveCode, setTimeout(() => {
                        pendingKeyReleases.delete(effectiveCode);
                        if (!mod) return;
                        updateModifiers(effectiveCode, false);
                        mod._host_key_event(0, retrok, ch, modifiers);
                    }, remaining));
                    return;
                }
            }
            updateModifiers(effectiveCode, down);
            mod._host_key_event(down ? 1 : 0, retrok, ch, modifiers);
        },
        setJoystick(port, mask, analogX = 0, analogY = 0) {
            if (!mod) return;
            const idx = Math.max(0, Number(port) - 1);
            mod._host_set_joypad(idx, toLibretroJoyMask(mask));
            mod._host_set_analog(idx, Math.round(analogX * 32767), Math.round(analogY * 32767));
        },
        setMuted(muted) {
            audio.setMuted(muted);
        },
        reset() {
            mod?._host_reset();
        },
        async saveState() {
            if (!mod) return null;
            const size = mod._host_serialize_size();
            if (!size) return null;
            const ptr = mod._malloc(size);
            try {
                const ok = mod._host_serialize(ptr, size);
                if (!ok) return null;
                return new Uint8Array(mod.HEAPU8.subarray(ptr, ptr + size));
            } finally {
                mod._free(ptr);
            }
        },
        async loadState(bytes) {
            if (!mod || !bytes?.byteLength) return false;
            const ptr = mod._malloc(bytes.byteLength);
            try {
                mod.HEAPU8.set(bytes, ptr);
                return Boolean(mod._host_unserialize(ptr, bytes.byteLength));
            } finally {
                mod._free(ptr);
            }
        },
        destroy() {
            running = false;
            cancelAnimationFrame(rafId);
            audio.destroy();
            mod = null;
        },
    };
}

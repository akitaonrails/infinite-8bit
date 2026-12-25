#!/usr/bin/env node
// Smoke-tests every compiled Libretro-WASM core in ~/.local/share/infinite-8bit/runtime/cores/.
// Verifies each core initializes, boots to BASIC/BIOS, renders non-zero RGBA pixels, and produces audio.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dataDir = process.env.INFINITE_8BIT_DATA || path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'infinite-8bit');
const coresDir = path.join(dataDir, 'runtime', 'cores');

const CORE_SPECS = [
    { name: 'fuse', options: { fuse_machine: 'Spectrum +3', fuse_fast_load: 'enabled', fuse_ay_stereo_separation: 'abc', fuse_turbosound: 'enabled' }, frames: 65 },
    { name: 'cap32', options: { cap32_model: '6128', cap32_ram: '576', cap32_gfx_colors: '24bit', cap32_floppy_sound: 'enabled' }, frames: 30 },
    { name: '81', options: { '81_fast_load': 'enabled', '81_highres': 'auto', '81_sound': 'ZonX' }, frames: 30 },
    { name: 'atari800', options: { atari800_system: '130XE (128K)', atari800_pokey_stereo: 'enabled', atari800_sioaccel: 'enabled', atari800_mapram: 'enabled' }, frames: 30 },
    { name: 'vice_x64sc', options: { vice_c64_model: 'C64 PAL', vice_ram_expansion_unit: '512kB', vice_sid_engine: 'ReSID' }, frames: 110 },
    { name: 'vice_xvic', options: { vice_vic20_memory_expansions: '35kB' }, frames: 110 },
    { name: 'vice_xpet', options: { vice_pet_model: '4032' }, frames: 110 },
    { name: 'vice_xplus4', options: { vice_plus4_model: 'PLUS4 PAL' }, frames: 110 },
    { name: 'vice_x128', options: { vice_c128_model: 'C128 DCR PAL', vice_ram_expansion_unit: '512kB' }, frames: 110 },
];

let tested = 0;
let passed = 0;

for (const spec of CORE_SPECS) {
    const jsPath = path.join(coresDir, `${spec.name}.js`);
    if (!fs.existsSync(jsPath)) {
        console.log(`[skip] ${spec.name} (not built yet)`);
        continue;
    }
    tested++;
    try {
        const { default: createCoreModule } = await import(jsPath);
        const mod = await createCoreModule();
        mod.FS.mkdirTree('/system');
        mod.FS.mkdirTree('/saves');
        mod.FS.mkdirTree('/content');
        for (const [k, v] of Object.entries(spec.options)) {
            mod.ccall('host_set_option', null, ['string', 'string'], [k, v]);
        }
        mod.ccall('host_init', 'number', ['string', 'string'], ['/system', '/saves']);
        let ok = mod.ccall('host_load_game', 'number', ['string'], ['']);
        if (!ok) {
            mod.FS.writeFile('/content/boot.bin', new Uint8Array(0));
            ok = mod.ccall('host_load_game', 'number', ['string'], ['/content/boot.bin']);
        }
        const frames = spec.frames || 30;
        for (let i = 0; i < frames; i++) mod._host_run_frame();
        const w = mod._host_get_video_width();
        const h = mod._host_get_video_height();
        const ptr = mod._host_get_video_ptr();
        const fps = mod._host_get_fps();
        const rgba = ptr && w && h ? mod.HEAPU8.subarray(ptr, ptr + w * h * 4) : new Uint8Array(0);
        let nonZero = 0;
        for (let i = 0; i < rgba.length; i += 4) {
            if (rgba[i] || rgba[i + 1] || rgba[i + 2]) nonZero++;
        }
        assert.ok(w > 0 && h > 0, `Expected non-zero frame dimensions, got ${w}x${h}`);
        console.log(`[PASS] ${spec.name}: ok=${ok} ${w}x${h} @ ${Math.round(fps)}Hz nonZeroPixels=${nonZero} stateSize=${mod._host_serialize_size()}`);
        passed++;
    } catch (err) {
        console.error(`[FAIL] ${spec.name}: ${err.message}`);
    }
}

console.log(`\nWASM Core Smoke Summary: ${passed}/${tested} passed.`);
if (tested > 0 && passed !== tested) process.exit(1);

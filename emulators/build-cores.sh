#!/usr/bin/env bash
# Reproducible WASM & web emulator core builder for Infinite 8-Bit.
# Compiles Libretro C/C++ cores linked with our standalone ~350 LOC libretro-host shim
# inside a pinned Emscripten Docker container, and stages native web cores (jsbeeb, WebMSX, etc.).
#
# Usage:
#   emulators/build-cores.sh [core...]
#   emulators/build-cores.sh all
#   emulators/build-cores.sh fuse cap32 atari800 81 vice_x64sc vice_xvic vice_xpet vice_xplus4 vice_x128
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/paths.sh"

CORES_OUT="$INFINITE_8BIT_RUNTIME/cores"
SRC_CACHE="$INFINITE_8BIT_CACHE/emulator-src"
BUILD_CACHE="$INFINITE_8BIT_CACHE/emulator-build"
IMAGE="infinite-8bit-emsdk:3.1.51"

mkdir -p "$CORES_OUT" "$SRC_CACHE" "$BUILD_CACHE"

ensure_docker_image() {
    if ! docker image inspect "$IMAGE" >/dev/null 2>&1; then
        echo "Building Emscripten toolchain image $IMAGE..."
        docker build -t "$IMAGE" -f "$ROOT/emulators/docker/emsdk.Dockerfile" "$ROOT/emulators/docker"
    fi
}

clone_or_update() {
    local name=$1 url=$2 ref=${3:-}
    local dir="$SRC_CACHE/$name"
    if [[ ! -d "$dir/.git" ]]; then
        git clone --depth 1 ${ref:+--branch "$ref"} "$url" "$dir"
    fi
}

link_libretro_wasm() {
    local name=$1 archive=$2 extra_flags=${3:-}
    echo "Linking standalone WASM module for $name..."
    docker run --rm \
        -u "$(id -u):$(id -g)" \
        -v "$ROOT/emulators/libretro-host:/host:ro" \
        -v "$BUILD_CACHE:/build" \
        -v "$CORES_OUT:/out" \
        "$IMAGE" bash -c "set -euo pipefail
            emcc -O2 -c /host/host.c -I/host -o /build/host_${name}.o
            em++ -O2 /build/host_${name}.o -Wl,--whole-archive /build/$archive -Wl,--no-whole-archive $extra_flags \
                -sWASM=1 \
                -sMODULARIZE=1 \
                -sEXPORT_ES6=1 \
                -sEXPORT_NAME=createCoreModule \
                -sALLOW_MEMORY_GROWTH=1 \
                -sINITIAL_MEMORY=67108864 \
                -sFORCE_FILESYSTEM=1 \
                -sEXIT_RUNTIME=0 \
                -sERROR_ON_UNDEFINED_SYMBOLS=0 \
                -sEXPORTED_FUNCTIONS='[\"_malloc\",\"_free\",\"_host_set_option\",\"_host_init\",\"_host_load_game\",\"_host_swap_disk\",\"_host_run_frame\",\"_host_reset\",\"_host_set_joypad\",\"_host_set_analog\",\"_host_key_event\",\"_host_get_video_ptr\",\"_host_get_video_width\",\"_host_get_video_height\",\"_host_get_audio_ptr\",\"_host_get_audio_frames\",\"_host_get_fps\",\"_host_get_sample_rate\",\"_host_get_fastforward\",\"_host_serialize_size\",\"_host_serialize\",\"_host_unserialize\"]' \
                -sEXPORTED_RUNTIME_METHODS='[\"FS\",\"cwrap\",\"ccall\",\"UTF8ToString\",\"stringToUTF8\"]' \
                -o /out/${name}.js
        "
    echo "Built $CORES_OUT/${name}.{js,wasm}"
}

RELINK_ONLY=0
if [[ "${1:-}" == "--relink" ]]; then
    RELINK_ONLY=1
    shift
fi

build_libretro_core() {
    local core=$1 repo=$2 make_args=${3:-} bc_name=$4 extra_link=${5:-}
    ensure_docker_image
    if [[ $RELINK_ONLY -eq 0 || ! -f "$BUILD_CACHE/${core}.a" ]]; then
        clone_or_update "$core" "$repo"
        echo "Compiling $core for Emscripten..."
        docker run --rm \
            -u "$(id -u):$(id -g)" \
            -v "$SRC_CACHE/$core:/src" \
            -v "$BUILD_CACHE:/build" \
            "$IMAGE" bash -c "set -euo pipefail
                cd /src
                mk=Makefile.libretro
                [[ -f \"\$mk\" ]] || mk=Makefile
                emmake make -f \"\$mk\" platform=emscripten STATIC_LINKING=0 $make_args clean || true
                emmake make -f \"\$mk\" platform=emscripten STATIC_LINKING=0 $make_args -j\$(nproc) || true
                rm -f /build/${core}.a
                objs=\$(find . -name '*.o' | sort)
                if [[ -z \"\$objs\" ]]; then echo 'No object files produced for $core' >&2; exit 1; fi
                emar rcs /build/${core}.a \$objs
            "
    fi
    link_libretro_wasm "$core" "${core}.a" "$extra_link"
}

build_vice() {
    local emutype=$1
    local core="vice_${emutype}"
    ensure_docker_image
    if [[ $RELINK_ONLY -eq 0 || ! -f "$BUILD_CACHE/${core}.a" ]]; then
        clone_or_update "vice-libretro" "https://github.com/libretro/vice-libretro.git"
        echo "Compiling $core (EMUTYPE=$emutype)..."
        docker run --rm \
            -u "$(id -u):$(id -g)" \
            -v "$SRC_CACHE/vice-libretro:/src" \
            -v "$BUILD_CACHE:/build" \
            "$IMAGE" bash -c "set -euo pipefail
                cd /src
                mk=Makefile.libretro
                [[ -f \"\$mk\" ]] || mk=Makefile
                emmake make -f \"\$mk\" platform=emscripten STATIC_LINKING=0 EMUTYPE=$emutype clean || true
                emmake make -f \"\$mk\" platform=emscripten STATIC_LINKING=0 EMUTYPE=$emutype -j\$(nproc) || true
                rm -f /build/${core}.a
                objs=\$(find . -name '*.o' | sort)
                if [[ -z \"\$objs\" ]]; then echo 'No object files produced for $core' >&2; exit 1; fi
                emar rcs /build/${core}.a \$objs
            "
    fi
    link_libretro_wasm "$core" "${core}.a" "-sUSE_ZLIB=1"
}

stage_webmsx() {
    echo "Staging WebMSX (MSX1 / MSX2)..."
    clone_or_update "WebMSX" "https://github.com/ppeccin/WebMSX.git"
    mkdir -p "$CORES_OUT/webmsx"
    if [[ -d "$SRC_CACHE/WebMSX/release/stable/6.0/embedded" ]]; then
        cp -r "$SRC_CACHE/WebMSX/release/stable/6.0/embedded/"* "$CORES_OUT/webmsx/"
    else
        find "$SRC_CACHE/WebMSX/release" -name 'wmsx.js' | sort | tail -n 1 | xargs -r -I{} cp {} "$CORES_OUT/webmsx/wmsx.js"
    fi
    cp "$ROOT/emulators/harnesses/webmsx.html" "$CORES_OUT/webmsx/index.html"
    cp "$ROOT/emulators/harnesses/webmsx.html" "$CORES_OUT/webmsx/embed-v2.html"
    cp "$ROOT/emulators/harnesses/webmsx.html" "$CORES_OUT/webmsx/embed-v3.html"
    cp "$ROOT/emulators/harnesses/webmsx.html" "$CORES_OUT/webmsx/embed-v4.html"
    cp "$ROOT/emulators/harnesses/webmsx.html" "$CORES_OUT/webmsx/embed-v5.html"
    cp "$ROOT/emulators/harnesses/webmsx.html" "$CORES_OUT/webmsx/embed-v6.html"
    cp "$ROOT/emulators/harnesses/webmsx.html" "$CORES_OUT/webmsx/embed-v7.html"
    echo "Staged WebMSX in $CORES_OUT/webmsx"
}

stage_jsbeeb() {
    echo "Building and staging jsbeeb (BBC Micro Model B & Master 128)..."
    clone_or_update "jsbeeb" "https://github.com/mattgodbolt/jsbeeb.git"
    (
        cd "$SRC_CACHE/jsbeeb"
        python3 - <<'PY'
import pathlib, subprocess
p = pathlib.Path("src/main.js")
if p.exists():
    subprocess.run(["git", "checkout", "--", str(p)], check=False)
    txt = p.read_text()
    hook = r'''
window.addEventListener("message", (ev) => {
    const msg = ev.data || {};
    if (msg.type === "infinite8bit:type" && msg.text) {
        try {
            beeb.keyboard.type(String(msg.text).replace(/\r\n?/g, "\n")).catch(() => {});
        } catch (err) {}
    } else if (msg.type === "infinite8bit:extract") {
        try {
            const ram = new Uint8Array(processor.ramRomOs.subarray(0, 0x8000));
            window.parent.postMessage({ type: "infinite8bit:extracted", requestId: msg.requestId, ram }, "*", [ram.buffer]);
        } catch (err) {
            window.parent.postMessage({ type: "infinite8bit:extracted", requestId: msg.requestId, ram: null }, "*");
        }
    }
});
'''
    if 'infinite8bit:extract' not in txt:
        txt = txt.replace('window.jsbeebStartupFinished?.();', hook + '\nwindow.jsbeebStartupFinished?.();')
        p.write_text(txt)
PY
        npm ci --no-audit --no-fund
        npm run build
        rm -rf "$CORES_OUT/jsbeeb"
        mkdir -p "$CORES_OUT/jsbeeb"
        if [[ -d dist ]]; then cp -r dist/* "$CORES_OUT/jsbeeb/"; else cp -r out/dist/* "$CORES_OUT/jsbeeb/"; fi
        cp "$CORES_OUT/jsbeeb/index.html" "$CORES_OUT/jsbeeb/embed-v2.html"
        cp "$CORES_OUT/jsbeeb/index.html" "$CORES_OUT/jsbeeb/embed-v3.html"
        cp "$CORES_OUT/jsbeeb/index.html" "$CORES_OUT/jsbeeb/embed-v4.html"
        cp "$CORES_OUT/jsbeeb/index.html" "$CORES_OUT/jsbeeb/embed-v5.html"
    )
    echo "Staged jsbeeb in $CORES_OUT/jsbeeb"
}

stage_apple2ts() {
    echo "Building and staging Apple2TS (Apple IIe)..."
    clone_or_update "apple2ts" "https://github.com/ct6502/apple2ts.git"
    (
        cd "$SRC_CACHE/apple2ts"
        python3 - <<'PY'
import pathlib, re
for rel in (
    "src/ui/devices/audio/mockingboard_audio.ts",
    "src/ui/devices/audio/iigs_ensoniq_audio.ts",
):
    p = pathlib.Path(rel)
    if p.exists():
        txt = p.read_text()
        txt = re.sub(r'void\s+(mboardContext|ctx)\.(resume|suspend)\(\)(?!\.catch)', r'void \1.\2().catch(() => {})', txt)
        p.write_text(txt)

# Allow embedding host (window.parent) to mount/boot disks across CDN/custom-domain origins
# and reboot automatically on autostart mounts even when ProDOS is already running.
ml = pathlib.Path("src/ui/api/messagelistener.ts")
if ml.exists():
    import subprocess
    subprocess.run(["git", "checkout", "--", str(ml)], check=False)
    txt = ml.read_text()
    txt = txt.replace(
        'import { passSetRunMode, handleGetState6502, passSetBinaryBlock, handleGetRunMode } from "../main2worker"',
        'import { passSetRunMode, handleGetState6502, passSetBinaryBlock, handleGetRunMode, passPasteText, requestMemoryView, handleGetTextPageAsString } from "../main2worker"'
    )
    txt = txt.replace(
        'import { handleSetDiskOrFileFromBuffer, prepWritableFile } from "../devices/disk/driveprops"',
        'import { handleSetDiskOrFileFromBuffer, prepWritableFile, resetAllDiskDrives, ejectAllDisks } from "../devices/disk/driveprops"'
    )
    txt = txt.replace(
        'event.origin === "null" // VS Code webview sometimes reports null origin',
        'event.origin === "null" || event.origin === window.location.origin || (window.parent !== window && event.source === window.parent)'
    )
    txt = txt.replace(
        '  if (event.data.type === "loadDisk") {\n    try {\n      showGlobalProgressModal()\n      const { filename, filePath, data } = event.data',
        '  if (event.data.type === "loadDisk") {\n    try {\n      showGlobalProgressModal()\n      const { filename, filePath, data, driveIndex = 0, autostart = true } = event.data'
    )
    txt = txt.replace(
        'handleSetDiskOrFileFromBuffer(0, diskData.buffer, filename, null, customSaveHandler)',
        'if (autostart !== false) { resetAllDiskDrives() }\n      handleSetDiskOrFileFromBuffer(Number(driveIndex) || 0, diskData.buffer, filename, null, customSaveHandler)'
    )
    txt = txt.replace(
        'if (handleGetRunMode() === RUN_MODE.IDLE) {\n        passSetRunMode(RUN_MODE.NEED_BOOT)\n      }',
        'if (autostart !== false || handleGetRunMode() === RUN_MODE.IDLE) {\n        setTimeout(() => passSetRunMode(RUN_MODE.NEED_BOOT), 40)\n      }'
    )
    if 'event.data.type === "infinite8bit:reset"' not in txt:
        txt = txt.replace(
            'if (event.data.type === "updateParameters") {',
            'if (event.data.type === "infinite8bit:reset") {\n    passSetRunMode(RUN_MODE.NEED_BOOT)\n    return\n  }\n\n  if (event.data.type === "infinite8bit:eject") {\n    const driveIndex = Number(event.data.driveIndex) || 0\n    if (typeof ejectAllDisks === "function") { ejectAllDisks(driveIndex) } else { resetAllDiskDrives() }\n    if (driveIndex === 0) { setTimeout(() => passSetRunMode(RUN_MODE.NEED_BOOT), 40) }\n    return\n  }\n\n  if (event.data.type === "infinite8bit:type") {\n    const raw = String(event.data.text || "").replace(/\\r?\\n/g, "\\r")\n    if (raw) passPasteText(raw)\n    return\n  }\n\n  if (event.data.type === "infinite8bit:extract") {\n    const requestId = event.data.requestId\n    const textPage = (() => { try { return handleGetTextPageAsString() || "" } catch { return "" } })()\n    const prevMode = handleGetRunMode()\n    if (prevMode === RUN_MODE.RUNNING) passSetRunMode(RUN_MODE.PAUSED)\n    setTimeout(() => {\n      requestMemoryView({ address: 0x0000, length: 0xC000, space: "main" }, 1200)\n        .then((view) => {\n          if (prevMode === RUN_MODE.RUNNING) passSetRunMode(RUN_MODE.RUNNING)\n          const ram = view && view.bytes ? new Uint8Array(view.bytes) : null\n          if (ram) {\n            window.parent.postMessage({ type: "infinite8bit:extracted", requestId, ram, textPage }, "*", [ram.buffer])\n          } else {\n            window.parent.postMessage({ type: "infinite8bit:extracted", requestId, ram: null, textPage }, "*")\n          }\n        })\n        .catch(() => {\n          if (prevMode === RUN_MODE.RUNNING) passSetRunMode(RUN_MODE.RUNNING)\n          window.parent.postMessage({ type: "infinite8bit:extracted", requestId, ram: null, textPage }, "*")\n        })\n    }, 30)\n    return\n  }\n\n  if (event.data.type === "updateParameters") {'
        )
    ml.write_text(txt)
PY
        npm ci --no-audit --no-fund
        npm run build
        rm -rf "$CORES_OUT/apple2"
        mkdir -p "$CORES_OUT/apple2"
        cp -r dist/* "$CORES_OUT/apple2/"
        cp "$CORES_OUT/apple2/index.html" "$CORES_OUT/apple2/embed-v2.html"
        cp "$CORES_OUT/apple2/index.html" "$CORES_OUT/apple2/embed-v3.html"
        cp "$CORES_OUT/apple2/index.html" "$CORES_OUT/apple2/embed-v5.html"
        cp "$CORES_OUT/apple2/index.html" "$CORES_OUT/apple2/embed-v6.html"
        cp "$CORES_OUT/apple2/index.html" "$CORES_OUT/apple2/embed-v7.html"
    )
    echo "Staged Apple2TS in $CORES_OUT/apple2"
}

stage_oricutron() {
    echo "Staging Oricutron WASM (Oric Atmos + Microdisc)..."
    clone_or_update "oricutron" "https://github.com/pete-gordon/oricutron.git"
    mkdir -p "$CORES_OUT/oricutron"
    cp "$SRC_CACHE/oricutron/www/"{Oricutron.js,Oricutron.wasm,Oricutron.data} "$CORES_OUT/oricutron/"
    cp "$ROOT/emulators/harnesses/oricutron.html" "$CORES_OUT/oricutron/index.html"
    cp "$ROOT/emulators/harnesses/oricutron.html" "$CORES_OUT/oricutron/embed-v2.html"
    echo "Staged Oricutron in $CORES_OUT/oricutron"
}

stage_xroar() {
    echo "Staging XRoar WASM (Dragon 32/64 + DragonDOS)..."
    mkdir -p "$CORES_OUT/xroar"
    for f in xroar.js xroar.wasm d32.rom d64_1.rom d64_2.rom dplus49b.rom bas13.rom extbas11.rom disk11.rom; do
        [[ -f "$CORES_OUT/xroar/$f" ]] || curl -fsSL "https://www.6809.org.uk/xroar/online/$f" -o "$CORES_OUT/xroar/$f"
    done
    cp "$ROOT/emulators/harnesses/xroar.html" "$CORES_OUT/xroar/index.html"
    cp "$ROOT/emulators/harnesses/xroar.html" "$CORES_OUT/xroar/embed-v2.html"
    cp "$ROOT/emulators/harnesses/xroar.html" "$CORES_OUT/xroar/embed-v3.html"
    cp "$ROOT/emulators/harnesses/xroar.html" "$CORES_OUT/xroar/embed-v4.html"
    cp "$ROOT/emulators/harnesses/xroar.html" "$CORES_OUT/xroar/embed-v5.html"
    cp "$ROOT/emulators/harnesses/xroar.html" "$CORES_OUT/xroar/embed-v6.html"
    echo "Staged XRoar in $CORES_OUT/xroar"
}

stage_trs80() {
    echo "Building and staging TRS-80 Model III embed..."
    clone_or_update "trs80" "https://github.com/lkesteloot/trs80.git"
    (
        cd "$SRC_CACHE/trs80"
        [[ -d node_modules ]] || npm ci --no-audit --no-fund
        npm run generateRoms -w packages/trs80-emulator
        mkdir -p packages/trs80-embed
        cp "$ROOT/emulators/trs80-embed/"* packages/trs80-embed/
        npx vite build packages/trs80-embed --base=./ --outDir "$CORES_OUT/trs80" --emptyOutDir
        cp "$CORES_OUT/trs80/index.html" "$CORES_OUT/trs80/embed-v2.html"
        cp "$CORES_OUT/trs80/index.html" "$CORES_OUT/trs80/embed-v3.html"
        cp "$CORES_OUT/trs80/index.html" "$CORES_OUT/trs80/embed-v4.html"
        cp "$CORES_OUT/trs80/index.html" "$CORES_OUT/trs80/embed-v5.html"
        cp "$CORES_OUT/trs80/index.html" "$CORES_OUT/trs80/embed-v6.html"
        cp "$CORES_OUT/trs80/index.html" "$CORES_OUT/trs80/embed-v7.html"
    )
    echo "Staged TRS-80 in $CORES_OUT/trs80"
}

targets=("$@")
if [[ ${#targets[@]} -eq 0 || "${targets[0]}" == "all" ]]; then
    targets=(fuse cap32 81 atari800 vice_x64sc vice_xvic vice_xpet vice_xplus4 vice_x128 webmsx jsbeeb apple2ts oricutron xroar trs80)
fi

for target in "${targets[@]}"; do
    case "$target" in
        fuse)
            build_libretro_core fuse "https://github.com/libretro/fuse-libretro.git" "" "fuse_libretro_emscripten.bc" "-sUSE_ZLIB=1"
            ;;
        cap32)
            build_libretro_core cap32 "https://github.com/libretro/libretro-cap32.git" "" "cap32_libretro_emscripten.bc" "-sUSE_ZLIB=1"
            ;;
        81)
            build_libretro_core 81 "https://github.com/libretro/81-libretro.git" "" "81_libretro_emscripten.bc" ""
            cp "$CORES_OUT/81.js" "$CORES_OUT/81-v2.js"
            cp "$CORES_OUT/81.wasm" "$CORES_OUT/81-v2.wasm"
            ;;
        atari800)
            build_libretro_core atari800 "https://github.com/libretro/libretro-atari800.git" "" "atari800_libretro_emscripten.bc" "-sUSE_ZLIB=1"
            ;;
        vice_x64sc) build_vice x64sc ;;
        vice_xvic)  build_vice xvic ;;
        vice_xpet)  build_vice xpet ;;
        vice_xplus4) build_vice xplus4 ;;
        vice_x128)  build_vice x128 ;;
        webmsx)     stage_webmsx ;;
        jsbeeb)     stage_jsbeeb ;;
        apple2ts)   stage_apple2ts ;;
        oricutron)  stage_oricutron ;;
        xroar)      stage_xroar ;;
        trs80)      stage_trs80 ;;
        *)
            echo "Unknown core target: $target" >&2
            exit 2
            ;;
    esac
done

echo "Core build finished. Outputs in $CORES_OUT"

import { CGChip, Config, ModelType, RamSize, RunningState, Trs80, CassettePlayer } from "trs80-emulator";
import { CanvasScreen, WebKeyboard, WebSoundPlayer } from "trs80-emulator-web";
import { decodeTrs80File } from "trs80-base";

const params = new URLSearchParams(location.search);
const initialModel = params.get("model") === "4" ? ModelType.MODEL4 : ModelType.MODEL3;
const initialCg = params.get("cg") === "original" ? CGChip.ORIGINAL : CGChip.LOWER_CASE;

function buildConfig(modelType: ModelType) {
    return Config.makeDefault()
        .edit()
        .withModelType(modelType)
        .withRamSize(modelType === ModelType.MODEL4 ? RamSize.RAM_128_KB : RamSize.RAM_48_KB)
        .withCGChip(modelType === ModelType.MODEL4 ? CGChip.LOWER_CASE : initialCg)
        .build();
}

function decodeWithShortCasFallback(bytes: Uint8Array, filename: string) {
    let decoded = decodeTrs80File(bytes, { filename });
    if (decoded.className === "RawBinaryFile" && filename.toLowerCase().endsWith(".cas")) {
        // Many classic archival .cas tapes have a short 500-baud sync leader (< 128 zero bytes before 0xA5);
        // pad leading zeros so trs80-base recognizes the Cassette/SystemProgram/BasicProgram cleanly.
        const padded = new Uint8Array(256 + bytes.length);
        padded.set(bytes, 256);
        const retry = decodeTrs80File(padded, { filename });
        if (retry.className !== "RawBinaryFile") decoded = retry;
    }
    return decoded;
}

const container = document.getElementById("screen")!;
const screen = new CanvasScreen(640);
container.appendChild(screen.getNode());

const keyboard = new WebKeyboard();
const cassette = new CassettePlayer();
const soundPlayer = new WebSoundPlayer();
const trs80 = new Trs80(buildConfig(initialModel), screen, keyboard, cassette, soundPlayer);

let typeQueue: Promise<void> = Promise.resolve();
let hasMountedMedia = false;
let bareBootTimer: ReturnType<typeof setTimeout> | null = null;

function cancelBareBootAutoReady() {
    if (bareBootTimer !== null) {
        clearTimeout(bareBootTimer);
        bareBootTimer = null;
    }
}

function scheduleBareBootAutoReady() {
    cancelBareBootAutoReady();
    if (hasMountedMedia) return;
    // Bare Model III / CP-500 ROM stops at "Cass?" -> "Memory Size?" before Level II BASIC "READY".
    // Auto-confirm both defaults after a short grace window so cold Power On lands at READY (>_),
    // while immediately cancelling if software is mounted or the user presses a key.
    bareBootTimer = setTimeout(() => {
        bareBootTimer = null;
        if (hasMountedMedia) return;
        typeText("\n\n");
    }, 850);
}

function typeText(raw: string): void {
    const text = String(raw || "").replace(/\r\n?/g, "\n");
    typeQueue = typeQueue.then(async () => {
        for (const ch of text) {
            const key = ch === "\n" ? "Enter" : ch;
            keyboard.keyEvent(key, true);
            await new Promise(r => setTimeout(r, 80));
            keyboard.keyEvent(key, false);
            await new Promise(r => setTimeout(r, ch === "\n" ? 420 : 65));
        }
    });
}

window.addEventListener("keydown", cancelBareBootAutoReady, true);

window.addEventListener("message", ev => {
    const msg = ev.data || {};
    if (msg.type === "infinite8bit:mount" && msg.bytes) {
        hasMountedMedia = true;
        cancelBareBootAutoReady();
        const bytes = new Uint8Array(msg.bytes);
        const name = String(msg.filename || "disk.dsk");
        try {
            if (msg.model === "4" || msg.model === "3") {
                const targetModel = msg.model === "4" ? ModelType.MODEL4 : ModelType.MODEL3;
                if (trs80.getConfig().modelType !== targetModel) {
                    trs80.setConfig(buildConfig(targetModel));
                }
            }
            const isTape = name.toLowerCase().endsWith(".cas") || name.toLowerCase().endsWith(".wav");
            const decoded = decodeWithShortCasFallback(bytes, name);
            try {
                window.parent.postMessage({ type: "infinite8bit:io", kind: isTape ? "cassette" : "floppy", active: true }, "*");
            } catch {}
            if (decoded.className === "FloppyDisk" || "readSector" in decoded) {
                trs80.loadFloppyDisk(decoded as any, 0);
                if (msg.autostart !== false) {
                    trs80.reset();
                }
            } else if (decoded.className !== "RawBinaryFile") {
                trs80.runTrs80File(decoded);
            }
        } catch (err) {
            console.warn("[trs80 mount]", err);
        }
    } else if (msg.type === "infinite8bit:type" && msg.text) {
        cancelBareBootAutoReady();
        typeText(String(msg.text));
    } else if (msg.type === "infinite8bit:key" && msg.key) {
        cancelBareBootAutoReady();
        keyboard.keyEvent(String(msg.key), Boolean(msg.down));
    } else if (msg.type === "infinite8bit:eject") {
        hasMountedMedia = false;
        trs80.loadFloppyDisk(undefined, 0);
        trs80.reset();
        scheduleBareBootAutoReady();
    } else if (msg.type === "infinite8bit:reset") {
        trs80.reset();
        scheduleBareBootAutoReady();
    } else if (msg.type === "infinite8bit:extract") {
        try {
            const ram = trs80.getMemory();
            window.parent.postMessage(
                { type: "infinite8bit:extracted", requestId: msg.requestId, ram },
                "*",
                [ram.buffer],
            );
        } catch (err) {
            console.warn("[trs80 extract]", err);
            window.parent.postMessage({ type: "infinite8bit:extracted", requestId: msg.requestId, ram: null }, "*");
        }
    } else if (msg.type === "infinite8bit:mute") {
        if (msg.muted) soundPlayer.mute();
        else soundPlayer.unmute();
    }
});

trs80.reset();
trs80.setRunningState(RunningState.STARTED);
scheduleBareBootAutoReady();
try { window.parent.postMessage({ type: "infinite8bit:ready", driver: "trs80" }, "*"); } catch {}

import { CGChip, Config, ModelType, RamSize, RunningState, Trs80, CassettePlayer } from "trs80-emulator";
import { CanvasScreen, WebKeyboard, WebSoundPlayer } from "trs80-emulator-web";
import { decodeTrs80File, decodeTrs80CassetteFile } from "trs80-base";

const params = new URLSearchParams(location.search);
const initialModel = params.get("model") === "4" ? ModelType.MODEL4 : ModelType.MODEL3;
const initialCg = params.get("cg") === "lowercase" ? CGChip.LOWER_CASE : CGChip.ORIGINAL;

function buildConfig(modelType: ModelType) {
    return Config.makeDefault()
        .edit()
        .withModelType(modelType)
        .withRamSize(modelType === ModelType.MODEL4 ? RamSize.RAM_128_KB : RamSize.RAM_48_KB)
        .withCGChip(modelType === ModelType.MODEL4 ? CGChip.LOWER_CASE : initialCg)
        .build();
}

const container = document.getElementById("screen")!;
const screen = new CanvasScreen(640);
container.appendChild(screen.getNode());

const keyboard = new WebKeyboard();
const cassette = new CassettePlayer();
const soundPlayer = new WebSoundPlayer();
const trs80 = new Trs80(buildConfig(initialModel), screen, keyboard, cassette, soundPlayer);

trs80.reset();
trs80.setRunningState(RunningState.STARTED);
try { window.parent.postMessage({ type: "infinite8bit:ready", driver: "trs80" }, "*"); } catch {}

let typeQueue: Promise<void> = Promise.resolve();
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

window.addEventListener("message", ev => {
    const msg = ev.data || {};
    if (msg.type === "infinite8bit:mount" && msg.bytes) {
        const bytes = new Uint8Array(msg.bytes);
        const name = String(msg.filename || "disk.dsk");
        try {
            if (msg.model === "4" || msg.model === "3") {
                const targetModel = msg.model === "4" ? ModelType.MODEL4 : ModelType.MODEL3;
                if (trs80.getConfig().modelType !== targetModel) {
                    trs80.setConfig(buildConfig(targetModel));
                }
            }
            if (name.toLowerCase().endsWith(".cas") || name.toLowerCase().endsWith(".wav")) {
                const cas = decodeTrs80CassetteFile(bytes);
                if (cas) {
                    try { window.parent.postMessage({ type: "infinite8bit:io", kind: "cassette", active: true }, "*"); } catch {}
                    if (msg.autostart !== false && cas.files && cas.files.length > 0 && cas.files[0]?.file) {
                        cassette.setCasFile(cas, 1);
                        trs80.runTrs80File(cas.files[0].file);
                    } else {
                        cassette.setCasFile(cas, 0);
                    }
                }
            } else {
                const decoded = decodeTrs80File(bytes, { filename: name });
                try { window.parent.postMessage({ type: "infinite8bit:io", kind: "floppy", active: true }, "*"); } catch {}
                if (decoded.className === "FloppyDisk" || "readSector" in decoded) {
                    trs80.loadFloppyDisk(decoded as any, 0);
                    if (msg.autostart !== false) {
                        trs80.reset();
                    }
                } else {
                    trs80.runTrs80File(decoded);
                }
            }
        } catch (err) {
            console.warn("[trs80 mount]", err);
        }
    } else if (msg.type === "infinite8bit:type" && msg.text) {
        typeText(String(msg.text));
    } else if (msg.type === "infinite8bit:key" && msg.key) {
        keyboard.keyEvent(String(msg.key), Boolean(msg.down));
    } else if (msg.type === "infinite8bit:eject") {
        trs80.loadFloppyDisk(undefined, 0);
    } else if (msg.type === "infinite8bit:reset") {
        trs80.reset();
    } else if (msg.type === "infinite8bit:mute") {
        if (msg.muted) soundPlayer.mute();
        else soundPlayer.unmute();
    }
});

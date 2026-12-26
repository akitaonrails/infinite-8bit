import { Config, ModelType, RunningState, Trs80, CassettePlayer } from "trs80-emulator";
import { CanvasScreen, WebKeyboard, WebSoundPlayer } from "trs80-emulator-web";
import { decodeTrs80File, decodeTrs80CassetteFile } from "trs80-base";

const container = document.getElementById("screen")!;
// Maxed era-correct TRS-80 Model III: 48 KB RAM, Level II BASIC ROM, 4 floppy drives, cassette, sound
const config = Config.makeDefault(ModelType.MODEL3);
const screen = new CanvasScreen(640);
container.appendChild(screen.getNode());

const keyboard = new WebKeyboard();
const cassette = new CassettePlayer();
const soundPlayer = new WebSoundPlayer();
const trs80 = new Trs80(config, screen, keyboard, cassette, soundPlayer);

trs80.reset();
trs80.setRunningState(RunningState.STARTED);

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
                    trs80.reset();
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

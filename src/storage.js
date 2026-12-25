const DB_NAME = 'infinite-8bit';
const DB_VERSION = 1;
const STORES = ['personal-media', 'save-states'];

function openDb() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            for (const name of STORES) {
                if (!db.objectStoreNames.contains(name)) {
                    db.createObjectStore(name, { keyPath: 'id' });
                }
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function runTx(storeName, mode, work) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;
        const req = work(store, value => { result = value; });
        if (req && typeof req.onsuccess !== 'undefined') {
            req.onsuccess = () => { result = req.result; };
        }
        tx.oncomplete = () => { db.close(); resolve(result); };
        tx.onerror = () => { db.close(); reject(tx.error); };
        tx.onabort = () => { db.close(); reject(tx.error || new Error('Transaction aborted.')); };
    });
}

export async function mediaStore(id, updater) {
    if (arguments.length === 0) {
        return runTx('personal-media', 'readonly', store => store.getAll());
    }
    if (arguments.length === 1) {
        return runTx('personal-media', 'readonly', store => store.get(id));
    }
    const db = await openDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('personal-media', 'readwrite');
        const store = tx.objectStore('personal-media');
        const getReq = store.get(id);
        let finalValue;
        getReq.onsuccess = () => {
            finalValue = updater(getReq.result);
            if (finalValue === undefined) {
                store.delete(id);
            } else {
                store.put({ ...finalValue, id });
            }
        };
        tx.oncomplete = () => { db.close(); resolve(finalValue); };
        tx.onerror = () => { db.close(); reject(tx.error); };
    });
}

export async function saveStateStore(id, value) {
    if (arguments.length === 1) {
        return runTx('save-states', 'readonly', store => store.get(id));
    }
    if (value === undefined) {
        return runTx('save-states', 'readwrite', store => store.delete(id));
    }
    return runTx('save-states', 'readwrite', store => store.put({ id, ...value, updatedAt: Date.now() }));
}

export async function clearSaveStates(prefix) {
    const all = await runTx('save-states', 'readonly', store => store.getAll());
    const matches = all.filter(item => item.id === prefix || item.id.startsWith(prefix + ':'));
    for (const item of matches) {
        await saveStateStore(item.id, undefined);
    }
    return matches.length;
}

export function download(data, filename) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

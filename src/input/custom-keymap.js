// Per-machine custom host-keyboard remapping store with browser persistence & conflict handling.

const STORAGE_PREFIX = 'infinite-8bit-keymap-v1:';

const HOST_LABELS = {
    ShiftLeft: 'LShift',
    ShiftRight: 'RShift',
    ControlLeft: 'LCtrl',
    ControlRight: 'RCtrl',
    AltLeft: 'LAlt',
    AltRight: 'RAlt',
    MetaLeft: 'LMeta',
    MetaRight: 'RMeta',
    Backspace: 'Bksp',
    Escape: 'Esc',
    Enter: 'Enter',
    NumpadEnter: 'NumEnt',
    Space: 'Space',
    Tab: 'Tab',
    CapsLock: 'Caps',
    ScrollLock: 'ScrLk',
    Pause: 'Pause',
    Insert: 'Ins',
    Delete: 'Del',
    Home: 'Home',
    End: 'End',
    PageUp: 'PgUp',
    PageDown: 'PgDn',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Backquote: '`',
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    IntlBackslash: '\\|',
    Semicolon: ';',
    Quote: "'",
    Comma: ',',
    Period: '.',
    Slash: '/',
    ContextMenu: 'Menu',
};

const MODIFIER_HOST_CODES = new Set([
    'ShiftLeft', 'ShiftRight',
    'ControlLeft', 'ControlRight',
    'AltLeft', 'AltRight',
    'MetaLeft', 'MetaRight',
    'CapsLock',
]);

export function formatHostCode(code) {
    if (!code) return 'Unbound';
    if (HOST_LABELS[code]) return HOST_LABELS[code];
    if (code.startsWith('Key') && code.length === 4) return code.slice(3);
    if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
    if (code.startsWith('Numpad')) return 'Num' + code.slice(6);
    return code;
}

export function isModifierHostCode(code) {
    return MODIFIER_HOST_CODES.has(code);
}

function defaultStorage() {
    try {
        if (typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage;
    } catch { /* ignore */ }
    try {
        if (typeof globalThis.sessionStorage !== 'undefined') return globalThis.sessionStorage;
    } catch { /* ignore */ }
    return null;
}

export function flattenLayoutKeys(layout) {
    const keys = [];
    if (!layout?.rows) return keys;
    layout.rows.forEach((row, r) => {
        row.forEach((key, c) => {
            const id = key.id || `r${r}c${c}_${key.code}`;
            const hostCode = key.hostCode ?? key.code;
            const emits = key.emits || { code: key.code };
            keys.push({
                ...key,
                id,
                hostCode,
                emits,
            });
        });
    });
    return keys;
}

export function createCustomKeymapStore(exhibitId, layout, storage = defaultStorage()) {
    const storageKey = `${STORAGE_PREFIX}${exhibitId}`;
    const keys = flattenLayoutKeys(layout);
    const keyById = new Map(keys.map(k => [k.id, k]));
    const listeners = new Set();
    let overrides = load();

    function load() {
        if (!storage) return {};
        try {
            const raw = storage.getItem(storageKey);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return {};
            const clean = {};
            for (const [id, val] of Object.entries(parsed)) {
                if (keyById.has(id) && (typeof val === 'string' || val === null)) {
                    clean[id] = val;
                }
            }
            return clean;
        } catch {
            return {};
        }
    }

    function save() {
        if (!storage) return;
        try {
            if (Object.keys(overrides).length === 0) storage.removeItem(storageKey);
            else storage.setItem(storageKey, JSON.stringify(overrides));
        } catch { /* ignore */ }
    }

    function notify() {
        for (const fn of listeners) fn();
    }

    function getHostCode(keyId) {
        if (Object.prototype.hasOwnProperty.call(overrides, keyId)) return overrides[keyId];
        return keyById.get(keyId)?.hostCode ?? null;
    }

    function isCustomized(keyId) {
        if (!Object.prototype.hasOwnProperty.call(overrides, keyId)) return false;
        return overrides[keyId] !== keyById.get(keyId)?.hostCode;
    }

    function customCount() {
        let count = 0;
        for (const id of Object.keys(overrides)) {
            if (isCustomized(id)) count++;
        }
        return count;
    }

    function setBinding(keyId, newHostCode) {
        const target = keyById.get(keyId);
        if (!target || !newHostCode) return { displaced: null };

        let displaced = null;
        // Prevent two vintage keys from colliding on the same physical host key
        for (const other of keys) {
            if (other.id === keyId) continue;
            if (getHostCode(other.id) === newHostCode) {
                displaced = other.label.replace(/\n/g, ' ');
                if (other.hostCode === newHostCode) {
                    overrides[other.id] = null;
                } else {
                    delete overrides[other.id];
                }
            }
        }

        if (newHostCode === target.hostCode) {
            delete overrides[keyId];
        } else {
            overrides[keyId] = newHostCode;
        }

        save();
        notify();
        return { displaced };
    }

    function resetKey(keyId) {
        const target = keyById.get(keyId);
        if (!target) return;
        // If another key stole our default host key, unbind that steal cleanly
        for (const other of keys) {
            if (other.id !== keyId && overrides[other.id] === target.hostCode) {
                delete overrides[other.id];
            }
        }
        delete overrides[keyId];
        save();
        notify();
    }

    function resetAll() {
        overrides = {};
        save();
        notify();
    }

    function resolveHostKey(hostCode) {
        if (!hostCode || Object.keys(overrides).length === 0) return null;
        // 1. Explicit custom binding targeting this physical host key
        for (const [id, bound] of Object.entries(overrides)) {
            if (bound === hostCode) {
                const key = keyById.get(id);
                if (key) {
                    return {
                        key,
                        emits: key.emits,
                        isModifier: Boolean(key.sticky),
                        isCustom: true,
                    };
                }
            }
        }
        // 2. If this physical key's default vintage key was explicitly remapped or unbound, suppress the old default
        for (const key of keys) {
            if (key.hostCode === hostCode && Object.prototype.hasOwnProperty.call(overrides, key.id)) {
                return { unbound: true, key, isCustom: true };
            }
        }
        return null;
    }

    return {
        keys,
        getKey: id => keyById.get(id) || null,
        getHostCode,
        isCustomized,
        customCount,
        setBinding,
        resetKey,
        resetAll,
        resolveHostKey,
        exportOverrides: () => ({ ...overrides }),
        subscribe(fn) {
            listeners.add(fn);
            return () => listeners.delete(fn);
        },
    };
}

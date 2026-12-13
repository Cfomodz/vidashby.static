// User preferences and "seen" notification kinds, kept in localStorage.
import { bus } from './util.js';
import { WALLPAPERS, DEFAULT_WALLPAPER } from './wallpapers.js';

const PREFS_KEY = 'vdos.prefs.v1';
const SEEN_KEY = 'vdos.seen.v1';
const BOOT_KEY = 'vdos.session.booted';

export const PALETTE = [
  { name: 'White', rgb: [255, 255, 255] },
  { name: 'Red', rgb: [239, 68, 68] },
  { name: 'Orange', rgb: [251, 146, 60] },
  { name: 'Amber', rgb: [251, 191, 36] },
  { name: 'Green', rgb: [74, 222, 128] },
  { name: 'Teal', rgb: [45, 212, 191] },
  { name: 'Blue', rgb: [59, 130, 246] },
  { name: 'Purple', rgb: [168, 85, 247] },
  { name: 'Pink', rgb: [244, 114, 182] },
  { name: 'Gray', rgb: [156, 163, 175] },
];

const DEFAULTS = {
  wallpaper: DEFAULT_WALLPAPER,
  dockPosition: 'bottom',
  dockSize: 'medium',
  magnify: true,
  iconColor: 'Blue',
  termColor: 'White',
};

// Touching window.localStorage can itself throw (for example with storage
// disabled), so the store is looked up inside the try.
const local = () => window.localStorage;
function read(store, key) {
  try { return JSON.parse(store().getItem(key)); } catch { return null; }
}
function write(store, key, value) {
  try { store().setItem(key, JSON.stringify(value)); } catch { /* storage unavailable: not remembered */ }
}

const saved = read(local, PREFS_KEY) || {};
const state = { ...DEFAULTS };
for (const k of Object.keys(DEFAULTS)) if (k in saved && typeof saved[k] === typeof DEFAULTS[k]) state[k] = saved[k];
if (!WALLPAPERS.some((w) => w.id === state.wallpaper)) state.wallpaper = DEFAULT_WALLPAPER;
if (!['bottom', 'left', 'right'].includes(state.dockPosition)) state.dockPosition = 'bottom';
if (!['small', 'medium', 'large'].includes(state.dockSize)) state.dockSize = 'medium';
if (!PALETTE.some((p) => p.name === state.iconColor)) state.iconColor = DEFAULTS.iconColor;
if (!PALETTE.some((p) => p.name === state.termColor)) state.termColor = DEFAULTS.termColor;

export const prefs = {
  get(k) { return state[k]; },
  set(k, v) {
    if (state[k] === v) return;
    state[k] = v;
    write(local, PREFS_KEY, state);
    applyCssVars();
    bus.emit('prefs', { key: k, value: v });
  },
};

export function rgbOf(name) {
  return (PALETTE.find((p) => p.name === name) || PALETTE[6]).rgb.join(',');
}

export function applyCssVars() {
  const root = document.documentElement.style;
  root.setProperty('--icon-rgb', rgbOf(state.iconColor));
  root.setProperty('--term-rgb', rgbOf(state.termColor));
}
applyCssVars();

// ---------------------------------------------------------------- seen notifications
const seen = new Set(read(local, SEEN_KEY) || []);
export const seenKinds = {
  has: (k) => seen.has(k),
  add(k) { seen.add(k); write(local, SEEN_KEY, [...seen]); },
};

// ---------------------------------------------------------------- session boot flag
export const session = {
  get booted() { try { return sessionStorage.getItem(BOOT_KEY) === '1'; } catch { return false; } },
  markBooted() { try { sessionStorage.setItem(BOOT_KEY, '1'); } catch { /* ignore */ } },
};

// Window manager: one window per app, focus stacking, drag, resize,
// minimise, fullscreen and the mobile layout rules.
import { h, env, bus, clamp, anim, dur, EASE_SNAP, nextId } from './util.js';

const APPS = {
  about: { title: 'About', w: 860, h: 600, edge: true, load: () => import('./apps/about.js') },
  terminal: { title: 'Terminal', w: 780, h: 520, edge: true, load: () => import('./apps/terminal.js') },
  settings: { title: 'Settings', w: 680, h: 480, edge: true, load: () => import('./apps/settings.js') },
  browser: { title: 'Browser', w: 0, h: 0, edge: true, maximised: true, load: () => import('./apps/browser.js') },
  projects: { title: 'Projects', w: 700, h: 450, load: () => import('./apps/folder.js'), params: { folder: 'projects' } },
  certifications: { title: 'Certifications', w: 700, h: 450, load: () => import('./apps/folder.js'), params: { folder: 'certifications' } },
  doc: { title: 'Document', w: 900, h: 650, load: () => import('./apps/docviewer.js') },
};

const DOCK_STRIP = 80;
const MIN_W = 300;
const MIN_H = 200;

const wins = new Map(); // key -> win
let order = []; // keys, back to front
let layer;

export function initWindowLayer(el) {
  layer = el;
  window.addEventListener('resize', onViewportChange);
  window.visualViewport?.addEventListener('resize', onViewportChange);
}

export const isOpen = (key) => wins.has(key);
export const getWin = (key) => wins.get(key);
export const openKeys = () => [...wins.keys()];
export const activeKey = () => {
  for (let i = order.length - 1; i >= 0; i--) {
    const w = wins.get(order[i]);
    if (w && !w.minimized) return w.key;
  }
  return null;
};

function emitState() {
  bus.emit('windows', { keys: openKeys(), active: activeKey() });
  const fs = [...wins.values()].some((w) => w.fullscreen && !w.minimized);
  bus.emit('fullscreen', fs);
}

// ------------------------------------------------------------------ geometry
function vp() { return { vw: env.vw, vh: env.vh }; }

function initialRect(def) {
  const { vw, vh } = vp();
  if (def.maximised) return { x: 32, y: 16, w: Math.max(MIN_W, vw - 64), h: Math.max(MIN_H, vh - 112) };
  const w = Math.min(def.w, Math.max(MIN_W, vw - 32));
  const h = Math.min(def.h, Math.max(MIN_H, vh - DOCK_STRIP - 16));
  const n = wins.size % 6;
  const off = 24 * n;
  const x = Math.max(16, Math.round((vw - w) / 2) + off);
  const y = Math.max(8, Math.round((vh - DOCK_STRIP - h) / 2) + off);
  return { x, y, w, h };
}

function mobileRect(win) {
  const { vw, vh } = vp();
  if (win.def.edge) return { x: 0, y: 0, w: vw, h: vh - DOCK_STRIP };
  const w = Math.min(win.def.w, vw - 16);
  const h = Math.min(win.def.h, vh - 96);
  return { x: Math.round((vw - w) / 2), y: 8, w, h };
}

function bounds(win) {
  const { vw, vh } = vp();
  if (env.mobile) return { minX: 8, maxX: vw - win.w - 8, minY: 8, maxY: vh - DOCK_STRIP - win.h };
  return { minX: 16, maxX: vw - win.w - 16, minY: 8, maxY: vh - win.h - 16 };
}

function clampPos(win) {
  const b = bounds(win);
  win.x = Math.round(Math.max(b.minX, Math.min(win.x, b.maxX)));
  win.y = Math.round(Math.max(b.minY, Math.min(win.y, b.maxY)));
}

function place(win) {
  const s = win.el.style;
  const mobile = env.mobile;
  win.el.classList.toggle('edge', mobile && !!win.def.edge);
  if (mobile && win.def.edge) {
    s.left = '0px'; s.top = '0px'; s.width = '100%'; s.height = `calc(var(--vh) - ${DOCK_STRIP}px)`;
    return;
  }
  s.left = `${win.x}px`; s.top = `${win.y}px`; s.width = `${win.w}px`; s.height = `${win.h}px`;
}

let wasMobile = env.mobile;
function onViewportChange() {
  document.documentElement.style.setProperty('--vh', `${env.vh}px`);
  const mobile = env.mobile;
  for (const win of wins.values()) {
    if (mobile) {
      if (!wasMobile || !win.def.edge) {
        if (!wasMobile) win.desktopRect = { x: win.x, y: win.y, w: win.w, h: win.h };
        if (!win.def.edge) Object.assign(win, mobileRect(win));
      }
    } else if (wasMobile && win.desktopRect) {
      Object.assign(win, win.desktopRect);
      win.desktopRect = null;
    }
    if (!(mobile && win.def.edge)) {
      const { vw, vh } = vp();
      win.w = Math.min(win.w, Math.max(MIN_W, vw - 32));
      win.h = Math.min(win.h, Math.max(MIN_H, vh - 24));
      clampPos(win);
    }
    place(win);
    win.el.classList.toggle('no-resize', mobile);
  }
  wasMobile = mobile;
}
document.documentElement.style.setProperty('--vh', `${env.vh}px`);

// ------------------------------------------------------------------ focus
export function focusWin(key) {
  const win = wins.get(key);
  if (!win) return;
  order = order.filter((k) => k !== key);
  order.push(key);
  restack();
}

function restack() {
  const act = activeKey();
  order.forEach((k, i) => {
    const w = wins.get(k);
    w.el.style.zIndex = String((w.fullscreen ? 400 : 10) + i);
    const on = k === act;
    w.el.classList.toggle('active', on);
  });
  emitState();
}

// ------------------------------------------------------------------ open / close
/**
 * Open an app window, or bring the existing one to the front, restoring it if
 * minimised and passing it any new params (new document, settings panel...).
 */
export async function openApp(key, params = {}, { animate = true } = {}) {
  const def = APPS[key];
  if (!def) return null;
  const merged = { ...(def.params || {}), ...params };
  let win = wins.get(key);
  if (win) {
    if (win.minimized) restore(win);
    focusWin(key);
    if (win.app?.update) win.app.update(merged);
    else win.pendingParams = merged;
    if (merged.title) setTitle(win, merged.title);
    return win;
  }
  win = createWindow(key, def, merged);
  wins.set(key, win);
  order.push(key);
  layer.append(win.el);
  restack();
  if (animate && !env.reduced) {
    anim(win.el, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, easing: EASE_SNAP }).then((a) => a?.cancel?.());
  }
  bus.emit('win-open', { key });
  try {
    const mod = await def.load();
    if (!wins.has(key) || wins.get(key) !== win) return win;
    const api = {
      key,
      setTitle: (t) => setTitle(win, t),
      close: () => closeWin(key),
      el: win.el,
      get mobile() { return env.mobile; },
    };
    const app = mod.default(api, win.pendingParams || merged);
    win.pendingParams = null;
    win.app = app;
    win.body.replaceChildren(app.el);
    win.el.classList.toggle('flush', !!app.flush);
    if (app.title) setTitle(win, app.title);
    app.mounted?.();
  } catch (err) {
    console.error(err);
    win.body.replaceChildren(h('div.win-error', 'This app failed to start.'));
  }
  return win;
}

function setTitle(win, t) {
  win.title = t;
  win.titleEl.textContent = t;
  win.el.setAttribute('aria-label', `${t} window`);
}

function createWindow(key, def, params) {
  const title = params.title || def.title;
  const btn = (cls, label, onClick) => h(`button.wbtn.${cls}`, { type: 'button', 'aria-label': label, on: { click: onClick, pointerdown: (e) => e.stopPropagation() } }, h('span.wbtn-glyph', { 'aria-hidden': 'true' }));
  const titleEl = h('div.win-title', title);
  const fsBtn = btn('fs', 'Enter fullscreen', () => toggleFullscreen(key));
  const head = h('header.win-head', {},
    h('div.wbtns', { role: 'group', 'aria-label': 'Window controls' },
      btn('close', 'Close window', () => closeWin(key)),
      btn('min', 'Minimise window', () => minimise(key)),
      fsBtn),
    titleEl,
    h('div.win-spacer', { 'aria-hidden': 'true' }));
  const body = h('div.win-body', {}, h('div.win-loading', { 'aria-hidden': 'true' }, h('div.wl-box'), h('div.wl-bar')));
  const el = h('section.win', { role: 'dialog', 'aria-modal': 'false', 'aria-label': `${title} window`, id: nextId('win'), dataset: { app: key } }, head, body);
  const handles = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map((d) => h(`div.rz.rz-${d}`, { dataset: { dir: d }, 'aria-hidden': 'true' }));
  el.append(...handles);

  const win = { key, def, el, head, body, titleEl, fsBtn, title, minimized: false, fullscreen: false, app: null, ...initialRect(def) };
  if (env.mobile) {
    win.desktopRect = { x: win.x, y: win.y, w: win.w, h: win.h };
    Object.assign(win, mobileRect(win));
  }
  el.classList.toggle('no-resize', env.mobile);
  place(win);

  el.addEventListener('pointerdown', () => { if (activeKey() !== key) focusWin(key); }, true);
  el.addEventListener('focusin', () => { if (activeKey() !== key) focusWin(key); });
  head.addEventListener('pointerdown', (e) => startDrag(win, e));
  head.addEventListener('dblclick', (e) => { if (!e.target.closest('.wbtn')) centre(win); });
  for (const hd of handles) hd.addEventListener('pointerdown', (e) => startResize(win, e, hd.dataset.dir));
  return win;
}

export function closeWin(key) {
  const win = wins.get(key);
  if (!win) return;
  wins.delete(key);
  order = order.filter((k) => k !== key);
  win.app?.destroy?.();
  const done = () => win.el.remove();
  if (win.minimized) done();
  else anim(win.el, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: env.reduced ? 'none' : 'scale(.96)' }], { duration: dur(150), easing: 'ease-in' }).then(done);
  bus.emit('win-close', { key });
  restack();
  moveFocusAfterHide();
}

function moveFocusAfterHide() {
  const k = activeKey();
  if (k) wins.get(k).el.focus?.({ preventScroll: true });
}

export function minimise(key) {
  const win = wins.get(key);
  if (!win || win.minimized) return;
  if (win.fullscreen) setFullscreen(win, false);
  win.minimized = true;
  const r = win.el.getBoundingClientRect();
  const target = dockTarget(key);
  const dx = target.x - (r.left + r.width / 2);
  const dy = target.y - (r.top + r.height / 2);
  win.minAnim = { dx, dy };
  const finish = () => { win.el.hidden = true; };
  if (env.reduced) {
    anim(win.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).then((a) => { finish(); a?.cancel(); });
  } else {
    const a = win.el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1, offset: 0 },
      { opacity: 0, offset: 0.62 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0, offset: 1 },
    ], { duration: 400, easing: 'cubic-bezier(.36,0,.66,-0.3)', fill: 'forwards' });
    a.finished.then(() => { finish(); a.cancel(); }).catch(() => {});
  }
  win.el.classList.remove('active');
  restack();
  moveFocusAfterHide();
}

function dockTarget(key) {
  const item = document.querySelector(`.dock-item[data-app="${key}"]`);
  if (item) {
    const r = item.getBoundingClientRect();
    if (r.width) return { x: r.left + r.width / 2, y: Math.min(r.top + r.height / 2, env.vh - 40) };
  }
  return { x: env.vw / 2, y: env.vh - 40 };
}

function restore(win) {
  win.minimized = false;
  win.el.hidden = false;
  if (!env.reduced && win.minAnim) {
    const { dx, dy } = win.minAnim;
    const a = win.el.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0 },
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
    ], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
    a.finished.catch(() => {});
  }
}

export function toggleFullscreen(key) {
  const win = wins.get(key);
  if (!win) return;
  setFullscreen(win, !win.fullscreen);
  focusWin(key);
}

function setFullscreen(win, on) {
  win.fullscreen = on;
  win.el.classList.toggle('fullscreen', on);
  win.fsBtn.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Enter fullscreen');
  restack();
}

// ------------------------------------------------------------------ drag / resize
function draggable(win) {
  return !win.fullscreen && !(env.mobile && win.def.edge);
}

function startDrag(win, e) {
  if (e.button !== 0 || e.target.closest('.wbtn, button, a, input') || !draggable(win)) return;
  e.preventDefault();
  const sx = e.clientX, sy = e.clientY, ox = win.x, oy = win.y;
  const head = win.head;
  head.setPointerCapture(e.pointerId);
  win.el.classList.add('dragging');
  const move = (ev) => {
    win.x = ox + ev.clientX - sx;
    win.y = oy + ev.clientY - sy;
    clampPos(win);
    place(win);
  };
  const up = () => {
    head.removeEventListener('pointermove', move);
    head.removeEventListener('pointerup', up);
    head.removeEventListener('pointercancel', up);
    win.el.classList.remove('dragging');
    clampPos(win);
    place(win);
  };
  head.addEventListener('pointermove', move);
  head.addEventListener('pointerup', up);
  head.addEventListener('pointercancel', up);
}

function centre(win) {
  if (!draggable(win)) return;
  const { vw, vh } = vp();
  win.x = Math.round((vw - win.w) / 2);
  win.y = Math.max(8, Math.round((vh - 16 - win.h) / 2));
  clampPos(win);
  if (env.reduced) { place(win); return; }
  win.el.classList.add('springing');
  place(win);
  setTimeout(() => win.el.classList.remove('springing'), 520);
}

function startResize(win, e, dir) {
  if (e.button !== 0 || env.mobile || win.fullscreen) return;
  e.preventDefault();
  e.stopPropagation();
  const t = e.currentTarget;
  t.setPointerCapture(e.pointerId);
  const sx = e.clientX, sy = e.clientY;
  const o = { x: win.x, y: win.y, w: win.w, h: win.h };
  const { vw, vh } = vp();
  win.el.classList.add('resizing');
  const move = (ev) => {
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (dir.includes('e')) win.w = clamp(o.w + dx, MIN_W, vw - o.x);
    if (dir.includes('s')) win.h = clamp(o.h + dy, MIN_H, vh - o.y);
    if (dir.includes('w')) {
      const nx = clamp(o.x + dx, 0, o.x + o.w - MIN_W);
      win.w = o.w + (o.x - nx);
      win.x = nx;
    }
    if (dir.includes('n')) {
      const ny = clamp(o.y + dy, 0, o.y + o.h - MIN_H);
      win.h = o.h + (o.y - ny);
      win.y = ny;
    }
    place(win);
  };
  const up = () => {
    t.removeEventListener('pointermove', move);
    t.removeEventListener('pointerup', up);
    t.removeEventListener('pointercancel', up);
    win.el.classList.remove('resizing');
  };
  t.addEventListener('pointermove', move);
  t.addEventListener('pointerup', up);
  t.addEventListener('pointercancel', up);
}

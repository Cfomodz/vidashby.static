// Desktop surface: wallpaper, icons, rubber-band selection, context menus,
// the "About This System" modal and the lock screen.
import { h, env, bus, anim, dur, EASE_SPRING, uptimeSeconds } from './util.js';
import { prefs, PALETTE } from './prefs.js';
import { findWallpaper, wallpaperUrl, DEFAULT_WALLPAPER } from './wallpapers.js';
import { icon, folderGlyph, fileGlyph } from './icons.js';
import { DATA } from './data.js';

const ICONS = [
  { label: 'Projects', kind: 'folder', open: ['projects'] },
  { label: 'Certifications', kind: 'folder', open: ['certifications'] },
  { label: 'Résumé', kind: 'file', open: ['doc', { slug: 'resume', title: 'Résumé' }] },
  { label: 'Portfolio', kind: 'file', open: ['browser'] },
];

let openApp; // (key, params, source) => void
let wallEl, deskEl, iconWrap, overlays;
let iconEls = [];
const selected = new Set();
let devNativeOnce = false;

export function initDesktop({ wallpaper, desktop, overlayRoot, open }) {
  wallEl = wallpaper;
  deskEl = desktop;
  overlays = overlayRoot;
  openApp = open;
  applyWallpaper();
  bus.on('prefs', ({ key }) => { if (key === 'wallpaper') applyWallpaper(); });
  buildIcons();
  setupRubberBand();
  document.addEventListener('contextmenu', onContextMenu);
}

// ------------------------------------------------------------------ wallpaper
function applyWallpaper() {
  const wp = findWallpaper(prefs.get('wallpaper')) || findWallpaper(DEFAULT_WALLPAPER);
  if (!wp) { wallEl.className = 'wallpaper no-wp'; return; }
  wallEl.classList.remove('no-wp');
  wallEl.style.backgroundColor = wp.color;
  const url = wallpaperUrl(wp.id);
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    if (prefs.get('wallpaper') !== wp.id && findWallpaper(prefs.get('wallpaper'))) return;
    wallEl.style.backgroundImage = `url("${url}")`;
  };
  img.onerror = () => { wallEl.style.backgroundImage = ''; wallEl.classList.add('no-wp'); };
  img.src = url;
}

// ------------------------------------------------------------------ icons
function buildIcons() {
  iconWrap = deskEl.querySelector('.desk-icons');
  iconWrap.replaceChildren();
  iconEls = ICONS.map((ic, i) => {
    const graphic = h('span.dicon-graphic', {}, ic.kind === 'folder' ? folderGlyph(56) : fileGlyph(40));
    const el = h('div.dicon', {
      role: 'button', tabindex: '0',
      'aria-label': `Open ${ic.label} ${ic.kind}`,
      'aria-pressed': 'false',
      dataset: { iconMenu: '1', kind: ic.kind },
    }, graphic, h('span.dicon-label', ic.label));
    el.addEventListener('pointerdown', (e) => onIconPointerDown(e, i));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIcon(i); }
    });
    iconWrap.append(el);
    return el;
  });
  window.addEventListener('blur', () => cancelDrag?.());
}

function setSelection(indices) {
  selected.clear();
  indices.forEach((i) => selected.add(i));
  iconEls.forEach((el, i) => {
    const on = selected.has(i);
    el.classList.toggle('selected', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

function openIcon(i) {
  const el = iconEls[i];
  if (!env.reduced) {
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.92)', offset: 0.35 }, { transform: 'scale(1.02)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
  }
  setSelection([]);
  const [key, params] = ICONS[i].open;
  setTimeout(() => openApp(key, params || {}, 'desktop'), 100);
}

let lastClick = { i: -1, t: 0 };
let cancelDrag = null;

function onIconPointerDown(e, i) {
  if (e.button !== 0) return;
  e.stopPropagation();
  const el = iconEls[i];
  const sx = e.clientX, sy = e.clientY;
  let dragging = false;
  const canDrag = !env.mobile && !env.coarse;
  el.setPointerCapture(e.pointerId);

  const snapBack = (instant) => {
    el.classList.remove('lifted');
    if (instant || env.reduced) {
      el.style.transition = 'none';
      el.style.transform = '';
      void el.offsetWidth;
      el.style.transition = '';
    } else {
      el.style.transition = `transform 450ms ${EASE_SPRING}`;
      el.style.transform = '';
      setTimeout(() => { el.style.transition = ''; }, 460);
    }
  };
  const move = (ev) => {
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!dragging && canDrag && Math.hypot(dx, dy) > 5) {
      dragging = true;
      el.classList.add('lifted');
      el.style.transition = 'none';
    }
    if (dragging) el.style.transform = `translate(${dx}px, ${dy}px) scale(1.05)`;
  };
  const cleanup = () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel);
    cancelDrag = null;
  };
  const up = () => {
    cleanup();
    if (dragging) { snapBack(false); return; }
    const now = performance.now();
    if (lastClick.i === i && now - lastClick.t < 300) {
      lastClick = { i: -1, t: 0 };
      openIcon(i);
    } else {
      lastClick = { i, t: now };
      setSelection([i]);
    }
  };
  const cancel = () => { cleanup(); if (dragging) snapBack(true); };
  cancelDrag = cancel;
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', cancel);
}

// ------------------------------------------------------------------ rubber band
function setupRubberBand() {
  const band = h('div.rubber', { 'aria-hidden': 'true', hidden: true });
  document.getElementById('os').append(band);
  const onBare = (t) => !t.closest('.win, .dock, .dicon, .ntf-region, .ctx, .modal-root, .lock, .welcome');
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !onBare(e.target) || !deskEl.isConnected) return;
    if (!e.target.closest('#os')) return;
    const sx = e.clientX, sy = e.clientY;
    let moved = false;
    const rects = iconEls.map((el) => el.getBoundingClientRect());
    const move = (ev) => {
      const x1 = Math.min(sx, ev.clientX), y1 = Math.min(sy, ev.clientY);
      const x2 = Math.max(sx, ev.clientX), y2 = Math.max(sy, ev.clientY);
      if (!moved && Math.hypot(x2 - x1, y2 - y1) < 3) return;
      moved = true;
      band.hidden = false;
      Object.assign(band.style, { left: `${x1}px`, top: `${y1}px`, width: `${x2 - x1}px`, height: `${y2 - y1}px` });
      const hit = [];
      rects.forEach((r, i) => { if (r.right >= x1 && r.left <= x2 && r.bottom >= y1 && r.top <= y2) hit.push(i); });
      setSelection(hit);
    };
    const up = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      band.hidden = true;
      if (!moved) setSelection([]);
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  });
}

/** Play the icons' entrance animation. */
export function animateIconsIn() {
  iconWrap.classList.add('shown');
  anim(iconWrap, [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1)' }],
    { duration: dur(400), delay: env.reduced ? 0 : 300, easing: env.reduced ? 'linear' : 'ease-out' })
    .then((a) => a?.cancel?.());
}

// ------------------------------------------------------------------ context menus
let menuEl = null;
let menuCleanup = null;

function onContextMenu(e) {
  if (devNativeOnce) { devNativeOnce = false; closeMenu(); return; }
  e.preventDefault();
  closeMenu();
  const t = e.target;
  if (!(t instanceof Element) || !t.closest('#os')) return;
  if (t.closest('.win, .ctx, .modal-root, .lock, .welcome, .boot')) return;
  if (t.closest('[data-icon-menu]')) { showMenu(e.clientX, e.clientY, iconColourMenu()); return; }
  if (t.closest('.dock, .ntf-region')) return;
  showMenu(e.clientX, e.clientY, desktopMenu());
}

function item(iconName, label, action, cls = '') {
  return h(`button.ctx-item${cls}`, { type: 'button', role: 'menuitem', tabindex: '-1', on: { click: () => { closeMenu(); action(); } } }, icon(iconName, 16, 'ctx-ico'), h('span', label));
}
const sep = () => h('div.ctx-sep', { role: 'separator' });

function desktopMenu() {
  return [
    item('info', 'About This System', openAboutSystem),
    item('terminal', 'Open Terminal', () => openApp('terminal', {}, 'menu')),
    item('image', 'Change Wallpaper…', () => openApp('settings', { panel: 'wallpaper' }, 'menu')),
    item('refresh', 'Refresh Desktop', () => bus.emit('refresh')),
    sep(),
    item('code', 'Developer Menu', () => { devNativeOnce = true; bus.emit('notify', 'developer'); }),
    sep(),
    item('padlock', 'Lock Screen', openLock, '.danger'),
  ];
}

function iconColourMenu() {
  const current = prefs.get('iconColor');
  const grid = h('div.ctx-swatches', { role: 'group', 'aria-label': 'Icon colours' },
    PALETTE.map((p) => h('button.swatch', {
      type: 'button', role: 'menuitemradio', tabindex: '-1',
      'aria-checked': p.name === current ? 'true' : 'false',
      'aria-label': p.name, title: p.name,
      style: { '--sw': p.rgb.join(',') },
      on: { click: () => { prefs.set('iconColor', p.name); closeMenu(); } },
    })));
  return [
    h('div.ctx-heading', { role: 'presentation' }, 'Icon Colour'),
    grid,
    sep(),
    item('palette', 'More in Settings…', () => openApp('settings', { panel: 'icons' }, 'menu')),
  ];
}

function showMenu(x, y, children) {
  const prev = document.activeElement;
  menuEl = h('div.ctx', { role: 'menu', 'aria-label': 'Context menu' }, children);
  overlays.append(menuEl);
  const r = menuEl.getBoundingClientRect();
  const left = Math.max(8, Math.min(x, env.vw - r.width - 8));
  const top = Math.max(8, Math.min(y, env.vh - r.height - 8));
  Object.assign(menuEl.style, { left: `${left}px`, top: `${top}px` });
  anim(menuEl, [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1)' }], { duration: env.reduced ? 50 : 100, easing: 'ease-out' });
  const focusables = () => [...menuEl.querySelectorAll('[role^="menuitem"]')];
  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); prev?.focus?.({ preventScroll: true }); return; }
    const f = focusables();
    const i = f.indexOf(document.activeElement);
    let n = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = i < 0 ? 0 : (i + 1) % f.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = i < 0 ? f.length - 1 : (i - 1 + f.length) % f.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = f.length - 1;
    else if (e.key === 'Tab') { e.preventDefault(); n = e.shiftKey ? (i - 1 + f.length) % f.length : (i + 1) % f.length; }
    if (n != null) { e.preventDefault(); f[n].focus(); }
  };
  const outside = (e) => { if (!menuEl?.contains(e.target)) closeMenu(); };
  document.addEventListener('keydown', key, true);
  setTimeout(() => document.addEventListener('pointerdown', outside, true));
  window.addEventListener('blur', closeMenu);
  menuCleanup = () => {
    document.removeEventListener('keydown', key, true);
    document.removeEventListener('pointerdown', outside, true);
    window.removeEventListener('blur', closeMenu);
  };
}

export function closeMenu() {
  menuCleanup?.();
  menuCleanup = null;
  menuEl?.remove();
  menuEl = null;
}

// ------------------------------------------------------------------ modal
function formatUptimeShort() {
  const m = Math.floor(uptimeSeconds() / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

function trapFocus(root, e) {
  if (e.key !== 'Tab') return;
  const f = [...root.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

export function openAboutSystem() {
  if (overlays.querySelector('.modal-root')) return;
  const prev = document.activeElement;
  const P = DATA.profile, O = DATA.os;
  const upVal = h('span.mrow-val', formatUptimeShort());
  const closeBtn = h('button.modal-x', { type: 'button', 'aria-label': 'Close' }, icon('x', 14));
  const card = h('div.modal-card', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modal-name' },
    closeBtn,
    h('img.modal-avatar', { src: '/assets/brand/avatar.png', alt: '', width: 80, height: 80 }),
    h('h2#modal-name.modal-name', P.name),
    h('p.modal-title', P.title),
    h('hr.modal-hr'),
    h('div.mrow', h('span.mrow-label', 'Uptime'), upVal),
    h('div.mrow', h('span.mrow-label', 'Version'), h('span.mrow-val', O.version)),
    h('div.mrow', h('span.mrow-label', 'Kernel'), h('span.mrow-val', O.kernel)));
  const backdrop = h('div.modal-backdrop');
  const root = h('div.modal-root', {}, backdrop, card);
  overlays.append(root);
  anim(backdrop, [{ opacity: 0 }, { opacity: 1 }], { duration: env.reduced ? 100 : 200 });
  anim(card, env.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }],
    { duration: env.reduced ? 100 : 380, easing: env.reduced ? 'linear' : EASE_SPRING });
  const timer = setInterval(() => { upVal.textContent = formatUptimeShort(); }, 60000);
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else trapFocus(card, e);
  };
  let closing = false;
  function close() {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    document.removeEventListener('keydown', onKey, true);
    anim(backdrop, [{ opacity: 1 }, { opacity: 0 }], { duration: env.reduced ? 100 : 180 });
    anim(card, env.reduced ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.98)' }], { duration: env.reduced ? 100 : 180, easing: 'ease-in' })
      .then(() => { root.remove(); prev?.focus?.({ preventScroll: true }); });
  }
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', onKey, true);
  closeBtn.focus();
}

// ------------------------------------------------------------------ lock screen
export function openLock() {
  if (overlays.querySelector('.lock')) return;
  const prev = document.activeElement;
  const P = DATA.profile;
  const clock = h('div.lock-clock');
  const date = h('div.lock-date');
  const tick = () => {
    const d = new Date();
    clock.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    date.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };
  tick();
  const timer = setInterval(tick, 1000);
  const top = h('div.lock-top', {}, clock, date);
  const who = h('div.lock-who', {}, h('img.lock-avatar', { src: '/assets/brand/avatar.png', alt: '', width: 96, height: 96 }), h('div.lock-name', P.name));
  const hint = h('div.lock-hint', 'Click anywhere to unlock');
  const lock = h('div.lock', { role: 'button', tabindex: '0', 'aria-label': 'Unlock vidashbyOS' }, h('div.lock-center', {}, top, who), hint);
  overlays.append(lock);
  const r = env.reduced;
  anim(lock, [{ opacity: 0 }, { opacity: 1 }], { duration: r ? 100 : 400 });
  anim(top, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'none' }], { duration: r ? 100 : 600, delay: r ? 0 : 100, easing: r ? 'linear' : EASE_SPRING });
  anim(who, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: r ? 100 : 600, delay: r ? 0 : 200, easing: r ? 'linear' : EASE_SPRING });
  anim(hint, [{ opacity: 0 }, { opacity: 1 }], { duration: r ? 100 : 400, delay: r ? 0 : 500 });
  const unlock = () => {
    clearInterval(timer);
    lock.removeEventListener('click', unlock);
    anim(lock, [{ opacity: 1 }, { opacity: 0 }], { duration: r ? 100 : 300 }).then(() => { lock.remove(); prev?.focus?.({ preventScroll: true }); });
  };
  lock.addEventListener('click', unlock);
  lock.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); unlock(); }
    else if (e.key === 'Tab') e.preventDefault();
  });
  lock.focus();
}

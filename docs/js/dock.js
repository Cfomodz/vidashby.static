// The dock: four app launchers with magnification, tooltips, running dots,
// a happy bounce and roving keyboard focus.
import { h, env, bus } from './util.js';
import { prefs } from './prefs.js';
import { icon } from './icons.js';

const ITEMS = [
  { app: 'about', label: 'About', glyph: 'info' },
  { app: 'terminal', label: 'Terminal', glyph: 'terminal' },
  { app: 'browser', label: 'Browser', glyph: 'globe' },
  { app: 'settings', label: 'Settings', glyph: 'gear' },
];
const SIZES = { small: 40, medium: 50, large: 64 };
const MAX_SCALE = 1.54;
const RANGE = 150;

let root, bar, items = [], onOpen;
let shown = false;
let fullscreen = false;
let pausedUntil = 0;
const springs = [];
let pointer = null; // pointer coordinate along dock axis, or null
let raf = 0;

export function initDock(el, open) {
  root = el;
  onOpen = open;
  root.replaceChildren();
  root.setAttribute('aria-label', 'Application dock');
  bar = h('div.dock-bar', { role: 'toolbar', 'aria-label': 'Application shortcuts' }, h('div.dock-plat', { 'aria-hidden': 'true' }));
  root.append(bar);
  items = ITEMS.map((it, i) => {
    const a = h('button.dock-item', {
      type: 'button',
      dataset: { app: it.app, iconMenu: '1' },
      'aria-label': `Open ${it.label}`,
      tabindex: i === 0 ? '0' : '-1',
    },
    h('span.dock-icon', {}, h('span.dock-gloss', { 'aria-hidden': 'true' }), icon(it.glyph, 24, 'dock-glyph')),
    h('span.dock-tip', { 'aria-hidden': 'true' }, it.label),
    h('span.dock-dot', { 'aria-hidden': 'true' }));
    a.addEventListener('click', () => activate(i));
    a.addEventListener('keydown', (e) => onKey(e, i));
    a.addEventListener('pointerdown', (e) => e.stopPropagation());
    bar.append(a);
    springs.push({ s: 0, v: 0, t: 0 });
    return a;
  });
  bar.addEventListener('pointermove', onMove);
  bar.addEventListener('pointerleave', () => { pointer = null; kick(); });
  root.addEventListener('pointerdown', (e) => e.stopPropagation());

  applyPrefs(false);
  bus.on('prefs', ({ key }) => {
    if (key === 'dockPosition') reposition();
    else if (key === 'dockSize' || key === 'magnify') applyPrefs(false);
  });
  bus.on('windows', ({ keys }) => {
    items.forEach((a) => a.classList.toggle('running', keys.includes(a.dataset.app)));
  });
  bus.on('fullscreen', (fs) => { fullscreen = fs; updateVisibility(); });
  window.addEventListener('resize', () => { applyPrefs(false); });
}

function base() { return SIZES[prefs.get('dockSize')] || 50; }
function axisVertical() { return prefs.get('dockPosition') !== 'bottom'; }

function applyPrefs() {
  const pos = prefs.get('dockPosition');
  root.dataset.pos = pos;
  root.dataset.mobile = env.mobile ? '1' : '0';
  root.style.setProperty('--ds', `${base()}px`);
  bar.setAttribute('aria-orientation', pos === 'bottom' ? 'horizontal' : 'vertical');
  springs.forEach((sp) => { sp.s = base(); sp.t = base(); sp.v = 0; });
  render();
}

function render() {
  items.forEach((a, i) => {
    const s = springs[i].s || base();
    a.style.width = `${s}px`;
    a.style.height = `${s}px`;
  });
}

// ------------------------------------------------------------------ magnification
function magnifyOn() {
  return prefs.get('magnify') && !env.mobile && !env.coarse && performance.now() > pausedUntil;
}

function onMove(e) {
  pointer = axisVertical() ? e.clientY : e.clientX;
  kick();
}

function targets() {
  const b = base();
  items.forEach((a, i) => {
    let t = b;
    if (pointer != null && magnifyOn()) {
      const r = a.getBoundingClientRect();
      const c = axisVertical() ? r.top + r.height / 2 : r.left + r.width / 2;
      const d = Math.abs(pointer - c);
      if (d < RANGE) t = b + b * (MAX_SCALE - 1) * (0.5 + 0.5 * Math.cos((Math.PI * d) / RANGE));
    }
    springs[i].t = t;
  });
}

let last = 0;
function kick() {
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
}
function step(now) {
  const dt = Math.min(0.032, (now - last) / 1000);
  last = now;
  targets();
  let moving = false;
  for (const sp of springs) {
    const k = 520, c = 34; // snappy, slightly soft
    const a = k * (sp.t - sp.s) - c * sp.v;
    sp.v += a * dt;
    sp.s += sp.v * dt;
    if (Math.abs(sp.t - sp.s) > 0.1 || Math.abs(sp.v) > 0.1) moving = true;
    else { sp.s = sp.t; sp.v = 0; }
  }
  render();
  raf = moving ? requestAnimationFrame(step) : 0;
}

// ------------------------------------------------------------------ actions
function activate(i) {
  const a = items[i];
  pausedUntil = performance.now() + 500;
  pointer = null;
  kick();
  bounce(a);
  a.classList.add('tip-off');
  setTimeout(() => a.classList.remove('tip-off'), 700);
  if (env.coarse || env.mobile) a.blur();
  onOpen(a.dataset.app, 'dock');
}

function bounce(a) {
  const ic = a.querySelector('.dock-icon');
  if (env.reduced) return;
  const pos = prefs.get('dockPosition');
  const mk = (n) => (pos === 'bottom' ? `translateY(${-n}px)` : pos === 'left' ? `translateX(${n}px)` : `translateX(${-n}px)`);
  ic.animate([
    { transform: mk(0), easing: 'cubic-bezier(.2,.7,.4,1)' },
    { transform: mk(18), offset: 0.3, easing: 'cubic-bezier(.5,0,.8,.4)' },
    { transform: mk(0), offset: 0.58, easing: 'cubic-bezier(.2,.7,.4,1)' },
    { transform: mk(6), offset: 0.78, easing: 'cubic-bezier(.5,0,.8,.4)' },
    { transform: mk(0), offset: 1 },
  ], { duration: 500 });
}

function onKey(e, i) {
  let n = null;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % items.length;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + items.length) % items.length;
  else if (e.key === 'Home') n = 0;
  else if (e.key === 'End') n = items.length - 1;
  if (n != null) {
    e.preventDefault();
    items.forEach((a, k) => a.setAttribute('tabindex', k === n ? '0' : '-1'));
    items[n].focus();
  }
  // Enter and Space trigger the native button click, which calls activate().
}

// ------------------------------------------------------------------ visibility
export function showDock({ animate = true } = {}) {
  shown = true;
  updateVisibility(animate);
}

/** Replay the entrance (used by the desktop "Refresh" item). */
export function replayDock() {
  root.style.transition = 'none';
  root.classList.add('dock-hidden');
  void root.offsetWidth;
  updateVisibility(true);
}

function updateVisibility(animate = true) {
  const visible = shown && !fullscreen;
  if (visible) {
    const t = !animate ? 'none'
      : env.reduced ? 'transform 50ms linear, opacity 50ms linear'
      : env.mobile ? 'transform 300ms cubic-bezier(.16,1,.3,1)'
      : 'transform 600ms cubic-bezier(.34,1.35,.64,1) 100ms';
    root.style.transition = t;
    root.classList.remove('dock-hidden');
  } else {
    root.style.transition = env.reduced ? 'opacity 50ms linear' : 'transform 260ms cubic-bezier(.4,0,1,1)';
    root.classList.add('dock-hidden');
  }
  root.setAttribute('aria-hidden', visible ? 'false' : 'true');
  root.inert = !visible;
}

function reposition() {
  if (!shown) { applyPrefs(); return; }
  root.style.transition = env.reduced ? 'opacity 50ms linear' : 'transform 220ms cubic-bezier(.4,0,1,1)';
  root.classList.add('dock-hidden');
  setTimeout(() => {
    root.style.transition = 'none';
    applyPrefs();
    void root.offsetWidth;
    updateVisibility(true);
  }, env.reduced ? 60 : 240);
}

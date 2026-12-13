// Small DOM and environment helpers shared by every module.

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Create an element: h('div.cls#id', {attr: v, on: {click}}, children...) */
export function h(tag, attrs, ...children) {
  let [name, ...rest] = tag.split(/(?=[.#])/);
  const el = document.createElement(name || 'div');
  for (const r of rest) {
    if (r[0] === '.') el.classList.add(r.slice(1));
    else if (r[0] === '#') el.id = r.slice(1);
  }
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    children.unshift(attrs);
    attrs = null;
  }
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k in el && typeof v !== 'string' && k !== 'role') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** Parse an SVG string into a node. */
export function svg(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------------------------------------------------------------- environment
const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
const mqCoarse = matchMedia('(pointer: coarse)');
export const env = {
  get reduced() { return mqReduce.matches; },
  get mobile() { return window.innerWidth < 768; },
  get coarse() { return mqCoarse.matches; },
  get vw() { return window.innerWidth; },
  get vh() { return window.visualViewport ? Math.round(window.visualViewport.height) : window.innerHeight; },
};
mqReduce.addEventListener?.('change', () => document.documentElement.classList.toggle('reduce', mqReduce.matches));
document.documentElement.classList.toggle('reduce', mqReduce.matches);

/** Duration helper: returns the reduced-motion duration when needed. */
export const dur = (ms, reducedMs = 50) => (env.reduced ? reducedMs : ms);

export const EASE_SPRING = 'cubic-bezier(.34,1.56,.64,1)';
export const EASE_SNAP = 'cubic-bezier(.22,1.2,.36,1)';
export const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';

/** Promise-returning Web Animations helper. */
export function anim(el, keyframes, opts) {
  if (!el.animate) return Promise.resolve();
  const a = el.animate(keyframes, { fill: 'both', ...opts });
  return a.finished.catch(() => {}).then(() => a);
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- tiny event bus
const listeners = new Map();
export const bus = {
  on(ev, fn) { (listeners.get(ev) || listeners.set(ev, new Set()).get(ev)).add(fn); return () => listeners.get(ev).delete(fn); },
  emit(ev, data) { listeners.get(ev)?.forEach((fn) => fn(data)); },
};

/** Open an external link in a new tab with no opener and no referrer. */
export function openExternal(url) {
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.append(a);
  a.click();
  a.remove();
}

/** An external anchor that always opens in a new tab, even inside draggable windows. */
export function extLink(url, attrs = {}, ...children) {
  return h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', ...attrs }, ...children);
}

export const PAGE_LOADED_AT = performance.timeOrigin || Date.now();
export function uptimeSeconds() {
  return Math.max(0, Math.floor((Date.now() - PAGE_LOADED_AT) / 1000));
}

let uid = 0;
export const nextId = (p = 'id') => `${p}-${++uid}`;

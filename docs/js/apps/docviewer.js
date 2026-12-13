// Document viewer: fetches an allowed Markdown file and renders it.
import { h, esc } from '../util.js';
import { icon, iconMarkup } from '../icons.js';
import { renderMarkdown } from '../markdown.js';

const DOC_HOSTS = ['raw.githubusercontent.com', 'gist.githubusercontent.com'];
const BAD_SCHEMES = /^(javascript|vbscript|data|file|ftp):/i;

function fullyDecoded(s) {
  let out = s;
  for (let i = 0; i < 4; i++) {
    try { const d = decodeURIComponent(out); if (d === out) break; out = d; } catch { break; }
  }
  return out;
}

/** Documents: same-origin/relative, or https on the two GitHub raw hosts. */
export function isAllowedDocSource(src) {
  if (typeof src !== 'string' || !src.trim()) return false;
  const raw = src.trim();
  const dec = fullyDecoded(raw).replace(/\\/g, '/');
  if (/(^|\/)\.\.(\/|$)/.test(dec) || /%2e%2e|\.%2e|%2e\./i.test(raw)) return false;
  const compact = dec.replace(/[\u0000- ]/g, '');
  if (BAD_SCHEMES.test(compact)) return false;
  let url;
  try { url = new URL(raw, location.href); } catch { return false; }
  const absolute = /^[a-z][a-z0-9+.-]*:/i.test(compact) || compact.startsWith('//');
  if (!absolute) return url.origin === location.origin;
  if (url.origin === location.origin) return true;
  return url.protocol === 'https:' && DOC_HOSTS.includes(url.hostname);
}

/** Images inside documents: same-origin/relative or data:image/* only. */
export function isAllowedImage(src) {
  if (typeof src !== 'string') return false;
  const s = src.trim();
  if (/^data:image\/[a-z0-9.+-]+[;,]/i.test(s)) return true;
  const compact = s.replace(/[\u0000- ]/g, '');
  if (/^[a-z][a-z0-9+.-]*:/i.test(compact) || compact.startsWith('//')) {
    try { return new URL(s).origin === location.origin; } catch { return false; }
  }
  return true;
}

function imageHook(src, alt) {
  if (isAllowedImage(src)) return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  return `<span class="img-blocked" role="img" aria-label="Blocked image: ${esc(alt)}">${iconMarkup('imageOff', 20)}<span class="ib-line">External image blocked</span>${alt ? `<span class="ib-alt">${esc(alt)}</span>` : ''}</span>`;
}

/** Markdown embedded in the route's HTML, so deep-linked documents need no fetch. */
function prefilled(src) {
  const el = document.getElementById('prefill');
  if (el && el.dataset.src === src) return el.textContent;
  return null;
}

export function renderDoc(md) {
  return renderMarkdown(md, { image: imageHook });
}

export default function createDocViewer(win, params) {
  const content = h('div.md-wrap');
  const scroller = h('div.doc-scroll.scroll', {}, content);
  const root = h('div.doc', {}, h('div.doc-fade-top', { 'aria-hidden': 'true' }), scroller, h('div.doc-fade-bot', { 'aria-hidden': 'true' }));
  let token = 0;

  function showError(detail) {
    content.replaceChildren(h('div.doc-error', { role: 'alert' },
      icon('alert', 28, 'doc-err-ico'),
      h('div.doc-err-head', 'File not found'),
      h('div.doc-err-detail', detail)));
  }

  async function load({ src, title }) {
    const my = ++token;
    if (title) win.setTitle(title);
    scroller.scrollTop = 0;
    if (!src) { showError('No file was given to open.'); return; }
    if (!isAllowedDocSource(src)) { showError('That location is not on the list of allowed sources.'); return; }
    const pre = prefilled(src);
    if (pre != null) { content.innerHTML = renderDoc(pre); return; }
    content.replaceChildren(h('div.doc-loading', { role: 'status' },
      h('span.doc-spin', {}, h('span.doc-ping', { 'aria-hidden': 'true' }), icon('loader', 24)),
      h('span.doc-load-text', 'Opening document…')));
    try {
      const res = await fetch(src, { credentials: 'same-origin' });
      if (my !== token) return;
      if (!res.ok) { showError(`The server answered with HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''}.`); return; }
      const md = await res.text();
      if (my !== token) return;
      content.innerHTML = renderDoc(md);
    } catch {
      if (my === token) showError('The request failed before a response arrived.');
    }
  }

  load(params);
  return { el: root, flush: true, title: params.title, update: load };
}

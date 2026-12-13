// Settings app: About, Wallpaper, Dock, Icons and Terminal panels.
import { h, env, bus, nextId, uptimeSeconds } from '../util.js';
import { icon, folderGlyph, fileGlyph } from '../icons.js';
import { prefs, PALETTE } from '../prefs.js';
import { WALLPAPERS, wallpaperThumb } from '../wallpapers.js';
import { DATA } from '../data.js';
import { BANNER } from './term-text.js';

const PANELS = [
  { id: 'about', label: 'About', desc: 'System info and version', icon: 'info' },
  { id: 'wallpaper', label: 'Wallpaper', desc: 'Change your background', icon: 'image' },
  { id: 'dock', label: 'Dock', desc: 'Position, size, behaviour', icon: 'dock' },
  { id: 'icons', label: 'Icons', desc: 'Desktop icon colours', icon: 'grid' },
  { id: 'terminal', label: 'Terminal', desc: 'Font colour and look', icon: 'terminal' },
];

export function formatUptime(total) {
  const d = Math.floor(total / 86400), hh = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60), s = total % 60;
  const parts = [];
  if (d) parts.push(`${d}d`);
  if (d || hh) parts.push(`${hh}h`);
  if (d || hh || m) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(' ');
}

export default function createSettings(win, params) {
  let panel = params.panel || null; // null = mobile list / desktop default
  let mobile = env.mobile;
  const root = h('div.settings');
  const cleanups = [];
  let panelCleanup = null;

  const unsub = bus.on('prefs', () => { if (panel === 'dock' || panel === 'icons' || panel === 'terminal' || panel === 'wallpaper') renderPanelOnly(); });
  cleanups.push(unsub);
  const onResize = () => { if (env.mobile !== mobile) { mobile = env.mobile; render(); } };
  window.addEventListener('resize', onResize);
  cleanups.push(() => window.removeEventListener('resize', onResize));

  let panelHost = null;

  function render() {
    panelCleanup?.();
    panelCleanup = null;
    root.replaceChildren();
    root.classList.toggle('mobile', mobile);
    if (mobile) {
      if (!panel) {
        root.append(h('div.st-list.scroll', {}, PANELS.map((p) =>
          h('button.st-card', { type: 'button', on: { click: () => { panel = p.id; render(); } } },
            h('span.st-card-ico', {}, icon(p.icon, 22)),
            h('span.st-card-text', {}, h('span.st-card-label', p.label), h('span.st-card-desc', p.desc)),
            icon('chevronRight', 18, 'st-chev')))));
        return;
      }
      const meta = PANELS.find((p) => p.id === panel);
      panelHost = h('div.st-panel.scroll');
      root.append(h('div.st-mhead', {},
        h('button.st-back', { type: 'button', on: { click: () => { panel = null; render(); } } }, icon('chevronLeft', 16), 'Settings'),
        h('span.st-mtitle', meta.label),
        h('span.st-mspacer')), panelHost);
    } else {
      const cur = panel || 'about';
      const nav = h('nav.st-side', { 'aria-label': 'Settings sections' }, PANELS.map((p) =>
        h('button.st-nav', {
          type: 'button', 'aria-current': p.id === cur ? 'page' : null,
          on: { click: () => { panel = p.id; render(); } },
        }, icon(p.icon, 16), h('span', p.label))));
      panelHost = h('div.st-panel.scroll');
      root.append(nav, panelHost);
    }
    renderPanelOnly();
  }

  function renderPanelOnly() {
    if (!panelHost) return;
    const id = panel || 'about';
    const keepScroll = panelHost.scrollTop;
    panelCleanup?.();
    panelCleanup = null;
    const builders = { about: aboutPanel, wallpaper: wallpaperPanel, dock: dockPanel, icons: iconsPanel, terminal: terminalPanel };
    const out = builders[id]();
    panelCleanup = out.cleanup || null;
    const active = document.activeElement;
    const focusKey = active && panelHost.contains(active) ? active.dataset.fkey : null;
    panelHost.replaceChildren(out.el);
    panelHost.scrollTop = keepScroll;
    if (focusKey) panelHost.querySelector(`[data-fkey="${CSS.escape(focusKey)}"]`)?.focus();
  }

  // ---------------------------------------------------------------- panels
  function aboutPanel() {
    const up = h('td.mono', formatUptime(uptimeSeconds()));
    const t = setInterval(() => { up.textContent = formatUptime(uptimeSeconds()); }, 1000);
    const row = (k, v) => h('tr', {}, h('th', { scope: 'row' }, k), typeof v === 'string' ? h('td.mono', v) : v);
    return {
      el: h('div.st-about', {},
        h('div.st-logo', { 'aria-hidden': 'true' }, DATA.os.monogram),
        h('div.st-osname', DATA.os.name),
        h('table.st-table', {}, h('tbody', {},
          row('Name', DATA.os.name), row('Version', DATA.os.version), row('Uptime', up), row('Kernel', DATA.os.kernel)))),
      cleanup: () => clearInterval(t),
    };
  }

  function header(title, sub) {
    return h('header.st-head', {}, h('h2.st-h', title), h('p.st-sub', sub));
  }

  function wallpaperPanel() {
    const cur = prefs.get('wallpaper');
    return {
      el: h('div', {},
        mobile ? header('Wallpaper', 'Choose a portrait background for your mobile wallpaper.') : header('Wallpaper', 'Pick a backdrop for your desktop wallpaper.'),
        h('div.wp-grid', {}, WALLPAPERS.map((w) => {
          const sel = w.id === cur;
          return h('button.wp-opt', {
            type: 'button', 'aria-pressed': sel ? 'true' : 'false', dataset: { fkey: `wp-${w.id}` },
            'aria-label': `${w.name}${sel ? ' (selected)' : ''}`, class: sel ? 'wp-opt selected' : 'wp-opt',
            style: { backgroundColor: w.color },
            on: { click: () => { prefs.set('wallpaper', w.id); bus.emit('notify', 'wallpaper'); } },
          },
          h('img', { src: wallpaperThumb(w.id), alt: '', loading: 'lazy', decoding: 'async' }),
          h('span.wp-name', w.name),
          sel ? h('span.wp-check', { 'aria-hidden': 'true' }, icon('check', 12)) : null);
        }))),
    };
  }

  function dockPanel() {
    const setDock = (k, v) => { prefs.set(k, v); bus.emit('notify', 'dock'); };
    const name = nextId('dockpos');
    const pos = prefs.get('dockPosition');
    const posGroup = h('fieldset.st-field', {}, h('legend.st-label', 'Position'),
      h('div.pos-grid', {}, ['left', 'bottom', 'right'].map((p) => {
        const input = h('input.sr-only', { type: 'radio', name, value: p, checked: p === pos, dataset: { fkey: `pos-${p}` }, on: { change: () => setDock('dockPosition', p) } });
        return h('label', { class: `pos-card${p === pos ? ' selected' : ''}` }, input,
          h('span', { class: `pos-screen pos-${p}`, 'aria-hidden': 'true' }, h('span.pos-bar')),
          h('span.pos-label', p[0].toUpperCase() + p.slice(1)));
      })));
    const sizeName = nextId('docksize');
    const size = prefs.get('dockSize');
    const sizeGroup = h('fieldset.st-field', {}, h('legend.st-label', 'Size'),
      h('div.seg', {}, ['small', 'medium', 'large'].map((s) => {
        const input = h('input.sr-only', { type: 'radio', name: sizeName, value: s, checked: s === size, dataset: { fkey: `size-${s}` }, on: { change: () => setDock('dockSize', s) } });
        return h('label', { class: `seg-opt${s === size ? ' selected' : ''}` }, input, h('span', s[0].toUpperCase() + s.slice(1)));
      })));
    const magId = nextId('mag');
    const mag = h('div.st-field.st-row', {},
      h('div', {}, h('label.st-label', { for: magId }, 'Magnification'), h('p.st-hint', 'Icons swell as the pointer glides past.')),
      h('label.switch', {},
        h('input.sr-only', { type: 'checkbox', role: 'switch', id: magId, checked: prefs.get('magnify'), dataset: { fkey: 'mag' }, on: { change: (e) => setDock('magnify', e.target.checked) } }),
        h('span.switch-track', { 'aria-hidden': 'true' }, h('span.switch-knob'))));
    return { el: h('div', {}, header('Dock', 'Where it sits, how big it is and how it behaves.'), posGroup, sizeGroup, mag) };
  }

  function colourGrid(prefKey, sample) {
    const cur = prefs.get(prefKey);
    return h('div.col-grid', {}, PALETTE.map((p) => {
      const sel = p.name === cur;
      return h('button', {
        type: 'button', class: `col-opt${sel ? ' selected' : ''}`, 'aria-pressed': sel ? 'true' : 'false',
        dataset: { fkey: `${prefKey}-${p.name}` }, style: { '--c': p.rgb.join(',') },
        on: { click: () => prefs.set(prefKey, p.name) },
      }, h('span.col-box', { 'aria-hidden': 'true' }, sample()), h('span.col-name', p.name));
    }));
  }

  function iconsPanel() {
    return {
      el: h('div', {},
        header('Icons', 'One tint for every desktop and dock icon.'),
        colourGrid('iconColor', () => fileGlyph(22)),
        h('div.icon-preview', { 'aria-label': 'Preview', role: 'img' },
          h('div.pv-icon', {}, h('span.dicon-graphic', {}, folderGlyph(48)), h('span.dicon-label', 'Projects')),
          h('div.pv-icon.selected', {}, h('span.dicon-graphic', {}, fileGlyph(36)), h('span.dicon-label', 'field-notes.md')))),
    };
  }

  function terminalPanel() {
    return {
      el: h('div', {},
        header('Terminal', 'Pick the text colour for the command line.'),
        colourGrid('termColor', () => h('span.mono', '>_')),
        h('div.term-preview', { 'aria-label': 'Terminal preview', role: 'img' },
          h('div.tp-80', BANNER[0]),
          h('div.tp-40', BANNER[1]),
          h('div', {}, h('span.tp-50', '❯ '), h('span.tp-90', 'ls projects')),
          h('div.tp-70', 'n8n-workflows.md  browser-use.md  streamdrop.md'))),
    };
  }

  render();
  return {
    el: root,
    flush: true,
    update(p) { if (p.panel) { panel = p.panel; render(); } },
    destroy() { panelCleanup?.(); cleanups.forEach((c) => c()); },
  };
}

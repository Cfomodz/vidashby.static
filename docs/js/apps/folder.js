// Folder app: a file browser over the Projects and Certifications documents.
import { h } from '../util.js';
import { icon, folderGlyph } from '../icons.js';
import { DATA } from '../data.js';
import { openApp } from '../wm.js';

// Folder trees. Sub-folders are supported ({type:'folder', name, children}),
// though none exist at the moment.
const TREES = {
  projects: DATA.folders.projects.map((slug) => ({ type: 'file', name: `${slug}.md`, slug })),
  certifications: DATA.folders.certifications.map((slug) => ({ type: 'file', name: `${slug}.md`, slug })),
};

export default function createFolder(win, params) {
  let folder = params.folder;
  let path = []; // stack of sub-folder entries
  const crumbs = h('div.fd-crumbs');
  const grid = h('div.fd-grid.scroll', { role: 'list' });
  const status = h('div.fd-status');
  const root = h('div.folder', {}, crumbs, grid, status);

  const entries = () => (path.length ? path[path.length - 1].children : TREES[folder]) || [];

  function openEntry(e) {
    if (e.type === 'folder') { path.push(e); render(); return; }
    openApp('doc', { src: `/readmes/${e.slug}.md`, title: e.name });
  }

  function tile(e) {
    let last = 0;
    const graphic = e.type === 'folder'
      ? h('span.fd-graphic', {}, folderGlyph(40))
      : h('span.fd-graphic', {}, icon('file', 32, 'fd-doc'), h('span.fd-badge', 'MD'));
    const b = h('button.fd-tile', {
      type: 'button', role: 'listitem', title: e.name,
      'aria-label': e.type === 'folder' ? `Open folder ${e.name}` : `Open ${e.name}`,
    }, graphic, h('span.fd-name', e.name));
    b.addEventListener('click', (ev) => {
      if (ev.detail === 0) return; // keyboard activation handled below
      const now = performance.now();
      if (now - last < 300) { last = 0; openEntry(e); } else last = now;
    });
    b.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openEntry(e); }
    });
    return b;
  }

  function render() {
    const list = entries();
    crumbs.hidden = !path.length;
    if (path.length) {
      crumbs.replaceChildren(
        h('button.fd-back', { type: 'button', on: { click: () => { path.pop(); render(); } } }, icon('chevronLeft', 14), 'Back'),
        h('span.fd-path', [folder[0].toUpperCase() + folder.slice(1), ...path.map((p) => p.name)].join(' / ')));
    }
    if (!list.length) {
      grid.replaceChildren(h('div.fd-empty', {},
        h('div.fd-empty-box', {}, folderGlyph(64)),
        h('p', 'Nothing in here yet.'),
        h('p.fd-empty-count', '0 items')));
    } else {
      grid.replaceChildren(...list.map(tile));
    }
    status.textContent = `${list.length} ${list.length === 1 ? 'item' : 'items'}`;
  }

  render();
  return {
    el: root,
    flush: true,
    update(p) { if (p.folder && p.folder !== folder) { folder = p.folder; path = []; render(); } },
  };
}

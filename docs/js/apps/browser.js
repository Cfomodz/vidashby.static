// Browser ("Portfolio") app: a mock tabbed browser showing the project gallery,
// project pages and the repository index.
import { h, extLink } from '../util.js';
import { icon } from '../icons.js';
import { DATA } from '../data.js';
import { projectThumb, projectChips, repoLine, repoIndex } from './shared.js';

const B = DATA.browser;
let tabSeq = 0;

export default function createBrowser(win) {
  const tabs = [{ id: ++tabSeq, slug: null }];
  let active = tabs[0].id;

  const strip = h('div.br-tabs', { role: 'tablist', 'aria-label': 'Browser tabs' });
  const back = h('button.br-nav', { type: 'button', 'aria-label': 'Back' }, icon('arrowLeft', 14));
  const fwd = h('button.br-nav', { type: 'button', 'aria-label': 'Forward', disabled: true }, icon('arrowRight', 14));
  const url = h('span.br-url');
  const address = h('div.br-address', {}, back, fwd, h('div.br-field', {}, icon('padlock', 12, 'br-lock'), url));
  const page = h('div.br-page.scroll', { role: 'tabpanel' });
  const root = h('div.browser', {}, strip, address, page);

  back.addEventListener('click', () => {
    const t = cur();
    if (t.slug) { t.slug = null; render(); }
  });

  function cur() { return tabs.find((t) => t.id === active); }
  const label = (t) => (t.slug ? DATA.projects.find((p) => p.slug === t.slug).title : 'Portfolio');

  function openProject(slug) {
    const existing = tabs.find((t) => t.slug === slug);
    if (existing) active = existing.id;
    else {
      const t = { id: ++tabSeq, slug };
      tabs.push(t);
      active = t.id;
    }
    render();
  }

  function closeTab(id) {
    const i = tabs.findIndex((t) => t.id === id);
    if (tabs.length === 1) { win.close(); return; }
    tabs.splice(i, 1);
    if (active === id) active = tabs[Math.min(i, tabs.length - 1)].id;
    render(true);
  }

  function renderStrip(focusActive) {
    strip.replaceChildren(...tabs.map((t) => {
      const on = t.id === active;
      const tab = h('div.br-tab', {
        role: 'tab', tabindex: on ? '0' : '-1', 'aria-selected': on ? 'true' : 'false', 'aria-controls': 'br-page',
        on: {
          click: (e) => { if (!e.target.closest('.br-close')) { active = t.id; render(); } },
          keydown: (e) => onTabKey(e, t),
        },
      }, h('span.br-tab-label', label(t)),
      h('button.br-close', { type: 'button', tabindex: '-1', 'aria-label': `Close tab ${label(t)}`, on: { click: () => closeTab(t.id) } }, icon('x', 10)));
      if (on) tab.classList.add('active');
      return tab;
    }), h('button.br-new', { type: 'button', 'aria-label': 'New tab', on: { click: () => { const t = { id: ++tabSeq, slug: null }; tabs.push(t); active = t.id; render(true); } } }, icon('plus', 14)));
    if (focusActive) strip.querySelector('.br-tab.active')?.focus();
  }

  function onTabKey(e, t) {
    const i = tabs.indexOf(t);
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); active = t.id; render(true); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); closeTab(t.id); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      strip.querySelectorAll('.br-tab')[tabs.indexOf(n)]?.focus();
    }
  }

  function render(focusTab = false) {
    const t = cur();
    renderStrip(focusTab);
    url.textContent = t.slug ? `${B.addressBase}/${t.slug}` : B.addressBase;
    back.disabled = !t.slug;
    page.id = 'br-page';
    page.replaceChildren(t.slug ? projectPage(t.slug) : home());
    page.scrollTop = 0;
  }

  function home() {
    return h('div.br-home', {},
      h('header.br-header', {},
        h('p.tagline', `> ${DATA.profile.tagline}`),
        h('h1.br-h1', B.heading),
        h('p.br-intro', B.intro)),
      h('div.br-grid', {}, DATA.projects.map((p) =>
        h('button.br-card', { type: 'button', 'aria-label': `Open ${p.title}`, on: { click: () => openProject(p.slug) } },
          projectThumb(p),
          h('div.br-card-body', {},
            h('span.br-card-title', p.title),
            h('span.br-card-desc', p.description),
            h('span.br-more', 'Read more →'))))),
      h('h2.br-h2', B.moreHeading),
      repoIndex());
  }

  function projectPage(slug) {
    const p = DATA.projects.find((x) => x.slug === slug);
    return h('article.br-proj', {},
      h('div.br-proj-repo', repoLine(p)),
      h('h1.br-h1', p.title),
      projectThumb(p, 'br-proj-img'),
      h('p.br-proj-desc', p.description),
      projectChips(p),
      h('hr.br-hr'),
      h('div.br-links', {}, p.links.map((l) => extLink(l.url, { class: 'pill-link' }, `${l.label} ↗`))));
  }

  render();
  return { el: root, flush: true };
}

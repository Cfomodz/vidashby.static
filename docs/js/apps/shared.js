// Pieces shared by the About and Browser apps.
import { h, extLink } from '../util.js';
import { DATA } from '../data.js';

export function repoLine(p) {
  return p.meta ? `${p.repo} | ${p.meta}` : p.repo;
}

export function projectThumb(p, cls = 'thumb') {
  if (p.image) {
    return h(`div.${cls}`, {}, h('img', { src: p.image, alt: `${p.title} preview`, loading: 'lazy', decoding: 'async' }));
  }
  return h(`div.${cls}.thumb-text`, {}, h('span', p.thumb || p.title));
}

export function projectChips(p) {
  return h('div.chips', {},
    p.highlight ? h('span.chip.chip-hl', p.highlight) : null,
    p.tags.map((t) => h('span.chip', t)));
}

/** Filterable repository index (filter chips + grid + "All N" link). */
export function repoIndex({ heading } = {}) {
  let current = 'all';
  const grid = h('div.repo-grid');
  const chipEls = [];
  const render = () => {
    grid.replaceChildren(...DATA.repos
      .filter((r) => current === 'all' || r.category === current)
      .map((r) => extLink(r.url, { class: 'repo-card', 'aria-label': `${r.name} on GitHub (opens in a new tab)` },
        h('span.repo-name', r.name),
        h('span.repo-desc', r.description),
        h('span.repo-meta', r.meta))));
    chipEls.forEach((c) => c.setAttribute('aria-pressed', c.dataset.id === current ? 'true' : 'false'));
  };
  const filters = h('fieldset.repo-filters', {},
    h('legend.sr-only', 'Filter repositories by category'),
    DATA.repoCategories.map((c) => {
      const b = h('button.filter-chip', { type: 'button', dataset: { id: c.id }, 'aria-pressed': 'false', on: { click: () => { current = c.id; render(); } } }, c.label);
      chipEls.push(b);
      return b;
    }));
  render();
  const total = DATA.stats[0].value;
  return h('section.repo-index', {},
    heading ? h('h3.sec-head', heading) : null,
    filters,
    grid,
    extLink(DATA.allReposUrl, { class: 'all-repos' }, `All ${total} repositories on GitHub`));
}

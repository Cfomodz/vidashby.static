// About app: profile sidebar plus Overview / Projects / Certifications /
// Experience / System Manual tabs.
import { h, extLink, nextId, env } from '../util.js';
import { icon } from '../icons.js';
import { DATA } from '../data.js';
import { projectThumb, projectChips, repoLine, repoIndex } from './shared.js';

const P = DATA.profile;
const HD = DATA.headings;
const EFFECTIVE = 'December 13, 2026';

export default function createAbout() {
  const root = h('div.about');
  root.append(sidebar(), main());
  return { el: root, flush: true };
}

// ------------------------------------------------------------------ sidebar
function sidebar() {
  const actions = [
    { label: 'Email', icon: 'mail', href: `mailto:${P.email}`, aria: 'Send email to David' },
    { label: 'GitHub', icon: 'github', href: P.github, aria: 'View GitHub profile (opens in a new tab)', ext: true },
    { label: 'LinkedIn', icon: 'linkedin', href: P.linkedin, aria: 'View LinkedIn profile (opens in a new tab)', ext: true },
    { label: 'n8n', icon: 'workflow', href: P.n8n, aria: 'View n8n creator profile (opens in a new tab)', ext: true },
  ];
  return h('aside.about-side', {},
    h('div.about-id', {},
      h('div.avatar-wrap', {},
        h('img.avatar', { src: '/assets/brand/avatar.png', alt: `${P.name} monogram`, width: 80, height: 80 }),
        h('span.online', { 'aria-label': 'Online', role: 'img' }, h('span.online-ping'), h('span.online-dot'))),
      h('div.about-text', {},
        h('div.about-name', P.name),
        h('div.about-title', P.title),
        h('div.about-meta', {},
          h('span.meta-item', {}, icon('pin', 12), P.location),
          h('span.meta-item', {}, h('span.tz', 'TZ'), h('span.mono', P.timezone))))),
    h('div.side-div', { role: 'presentation' }),
    h('div.about-actions', {}, actions.map((a) => {
      const attrs = { class: 'act-btn', 'aria-label': a.aria };
      const kids = [icon(a.icon, 16), h('span.act-label', a.label)];
      return a.ext ? extLink(a.href, attrs, ...kids) : h('a', { href: a.href, ...attrs }, ...kids);
    })));
}

// ------------------------------------------------------------------ tabs
function main() {
  const tabs = [
    { id: 'overview', label: 'Overview', render: overview },
    { id: 'projects', label: 'Projects', render: projects },
    { id: 'certs', label: 'Certifications', render: certifications },
    { id: 'exp', label: 'Experience', render: experience },
    { id: 'manual', label: 'System Manual', render: manual },
  ];
  const base = nextId('about');
  const indicator = h('span.tab-ind', { 'aria-hidden': 'true' });
  const list = h('div.tablist', { role: 'tablist', 'aria-label': 'About sections' });
  const panelsWrap = h('div.tab-panels.scroll');
  const btns = [];
  const panels = [];
  tabs.forEach((t, i) => {
    const b = h('button.tab', {
      type: 'button', role: 'tab', id: `${base}-tab-${t.id}`, 'aria-controls': `${base}-panel-${t.id}`,
      'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1',
      on: { click: () => select(i, true), keydown: (e) => onKey(e, i) },
    }, t.label);
    btns.push(b);
    list.append(b);
    const p = h('div.tab-panel', { role: 'tabpanel', id: `${base}-panel-${t.id}`, 'aria-labelledby': b.id, tabindex: '0', hidden: i !== 0 });
    panels.push(p);
    panelsWrap.append(p);
  });
  list.append(indicator);
  const rendered = new Set();
  let cur = 0;

  function moveIndicator(animate) {
    const b = btns[cur];
    if (!b.offsetWidth) { requestAnimationFrame(() => moveIndicator(false)); return; }
    indicator.style.transition = animate && !env.reduced ? '' : 'none';
    indicator.style.width = `${b.offsetWidth}px`;
    indicator.style.transform = `translateX(${b.offsetLeft}px)`;
  }

  function select(i, animate, focus = false) {
    if (!rendered.has(i)) { panels[i].append(tabs[i].render()); rendered.add(i); }
    btns.forEach((b, k) => {
      b.setAttribute('aria-selected', k === i ? 'true' : 'false');
      b.setAttribute('tabindex', k === i ? '0' : '-1');
      panels[k].hidden = k !== i;
    });
    const changed = cur !== i;
    cur = i;
    moveIndicator(animate);
    if (focus) btns[i].focus();
    btns[i].scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    if (changed) {
      panelsWrap.scrollTop = 0;
      if (!env.reduced) panels[i].animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 150, easing: 'ease-out' });
    }
  }
  function onKey(e, i) {
    const n = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (n != null) { e.preventDefault(); select(n, true, true); }
  }
  select(0, false);
  new ResizeObserver(() => moveIndicator(false)).observe(list);
  return h('div.about-main', {}, h('div.tabbar', {}, list), panelsWrap);
}

const secHead = (t) => h('h3.sec-head', t);

// ------------------------------------------------------------------ overview
function overview() {
  return h('div.tabc', {},
    h('section.ov-intro', {},
      h('p.tagline', `> ${P.tagline}`),
      h('p.lede', P.lede),
      h('div.contact-row', {},
        h('a', { href: `mailto:${P.email}` }, P.email),
        h('a', { href: P.phoneLink }, P.phoneDisplay),
        h('span', P.location))),
    h('section.stats', { 'aria-label': 'Stats' }, DATA.stats.map((s) =>
      h('div.stat', {}, h('div.stat-val', s.value), h('div.stat-label', s.label)))),
    h('section', {}, secHead(HD.skills), h('div.skill-groups', {}, DATA.skills.map((g) =>
      h('div.skill-group', {}, h('h4.skill-name', g.label), h('div.chips', {}, g.items.map((s) => h('span.chip.chip-mono', s))))))),
    h('section', {}, secHead(HD.highlights), h('div.card-grid', {}, DATA.highlights.map((x) =>
      h('div.card', {}, h('div.card-title', x.title), h('div.card-detail', x.detail))))),
    h('section', {}, secHead(HD.communities), h('div.card-grid', {}, DATA.communities.map((c) =>
      h('div.card.community', {},
        h('span', { class: `chip badge${c.featured ? ' chip-hl' : ''}` }, c.badge),
        h('div.comm-name', c.name),
        h('div.card-detail', c.description),
        extLink(c.url, { class: 'cta' }, c.cta))))));
}

// ------------------------------------------------------------------ projects
function projects() {
  return h('div.tabc', {},
    h('section', {}, secHead(HD.portfolio),
      h('div.proj-grid', {}, DATA.projects.map((p) =>
        h('article.proj-card', {},
          projectThumb(p),
          h('div.proj-body', {},
            h('div.proj-repo', repoLine(p)),
            h('h4.proj-title', p.title),
            h('p.proj-desc', p.description),
            projectChips(p),
            h('div.proj-links', {}, p.links.map((l) => extLink(l.url, { 'aria-label': `${l.label}: ${p.title} (opens in a new tab)` }, l.label)))))))),
    repoIndex({ heading: HD.moreFromGithub }));
}

// ------------------------------------------------------------------ certifications
function certList(rows) {
  return h('ul.cert-list', {}, rows.map((r) => h('li', {}, h('div.cert-name', r.name), h('div.cert-meta', r.meta))));
}
function certifications() {
  return h('div.tabc', {},
    DATA.certGroups.map((g) => h('section', {}, secHead(g.label), certList(g.items.map((c) => ({ name: c.name, meta: `${c.issuer} | ${c.dates}` }))))),
    h('section', {}, secHead(HD.education), certList(DATA.education.map((e) => ({ name: e.name, meta: `${e.school} | ${e.dates}` })))));
}

// ------------------------------------------------------------------ experience
function experience() {
  return h('div.tabc', {},
    secHead(HD.experience),
    h('ol.timeline', {}, DATA.experience.map((e) =>
      h('li', { class: `tl-item${e.current ? ' current' : ''}` },
        h('span.tl-node', { 'aria-hidden': 'true' }),
        h('div.tl-when', e.when),
        h('div.tl-role', e.role, ' | ', h('span.tl-org', e.org)),
        h('p.tl-desc', e.description)))));
}

// ------------------------------------------------------------------ manual
function collapsible(title, children) {
  const id = nextId('coll');
  const body = h('div.coll-body', { id, hidden: true }, children);
  const btn = h('button.coll-head', { type: 'button', 'aria-expanded': 'false', 'aria-controls': id },
    h('span.coll-titles', {}, h('span.coll-title', title), h('span.coll-sub', `Effective ${EFFECTIVE}`)),
    h('span.coll-tri', { 'aria-hidden': 'true' }, '▸'));
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    body.hidden = !open;
  });
  return h('div.coll', {}, btn, body);
}
const para = (head, ...body) => h('div.coll-para', {}, h('h4', head), h('p', ...body));
const mail = () => h('a', { href: `mailto:${P.email}` }, P.email);

function manual() {
  const cards = [
    ['What this is', 'A portfolio that behaves like a small operating system: launch apps, browse folders, read documents or drop into the terminal.'],
    ['Easter eggs', 'The terminal knows more commands than it lets on. Start with help, then get curious.'],
    ['Built with', 'Hand-written HTML, CSS and vanilla JavaScript. Plain static files: no frameworks, no build step, no trackers.'],
    ['Source code', extLink(P.sourceUrl, {}, P.sourceUrl.replace(/^https:\/\//, ''))],
    ['Colophon', 'Wallpapers are generated procedurally for this site. Type is set in your own system fonts.'],
    ['Contact', mail()],
  ];
  const privacy = collapsible('Privacy Policy', [
    para('What this site is', 'vidashby.com is the personal portfolio of David Ashby. It is built to collect as little about you as possible.'),
    para('No tracking', 'There are no third-party analytics, advertising scripts, tracking pixels or fingerprinting on this site.'),
    para('Local storage', 'Your browser\'s local storage keeps a few interface preferences, such as wallpaper, dock and colour choices and which system notices you have already seen. They never leave your device, and you can clear them at any time from your browser settings.'),
    para('Personal data', 'No personal data is collected unless you choose to get in touch, for example by email. Anything you send is used only to reply to you.'),
    para('Cookies', 'This site sets no cookies.'),
    para('Hosting logs', 'The static hosting provider may keep standard access logs, such as IP address, browser type and time of request, for security and reliability. Those logs fall under the host\'s own policies.'),
    para('Children', 'This site is not directed at children under 13 and does not knowingly collect information from them.'),
    para('Your rights', 'You can ask what information, if any, is held about you, or ask for it to be deleted, by writing to ', mail(), '.'),
    para('Changes', 'If this policy changes, the new version will be posted here with a new effective date.'),
  ]);
  const terms = collapsible('Terms of Use', [
    para('About these terms', 'This site is a personal portfolio operated by David Ashby. By using it, you agree to these terms.'),
    para('Permitted use', 'You may browse and view the site for personal, non-commercial purposes.'),
    h('div.coll-para', {}, h('h4', 'Prohibited conduct'), h('p', 'You agree not to:'), h('ul', {},
      h('li', 'use the site for any unlawful purpose;'),
      h('li', 'probe, scan or test the site for vulnerabilities without written permission;'),
      h('li', 'scrape or harvest content with automated tools without consent;'),
      h('li', 'send spam or upload malware or other harmful code;'),
      h('li', 'interfere with or disrupt the site or its hosting.'))),
    para('Intellectual property', 'All content and code on this site are owned by David Ashby. All rights reserved. The source code is publicly viewable, but no licence is granted to copy, modify or redistribute it.'),
    para('Third-party links', 'Links to GitHub, LinkedIn, n8n, Skool and other sites are provided for convenience. Those sites are outside my control, and I am not responsible for their content or practices.'),
    para('No warranty', 'The site is provided "as is", without warranties of any kind, express or implied.'),
    para('Governing law', 'These terms are governed by the laws of the State of Utah, United States.'),
    para('Contact', 'Questions about these terms can go to ', mail(), '.'),
  ]);
  return h('div.tabc', {},
    h('div.manual-grid', {}, cards.map(([label, value]) =>
      h('div.man-card', {}, h('div.man-label', label), h('div.man-value', value)))),
    privacy,
    terms,
    h('p.copyright', '© 2026 David Ashby. All rights reserved.'));
}

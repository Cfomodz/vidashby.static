// Read-only virtual filesystem for the terminal, built from the owner content.
import { DATA } from '../data.js';

const dir = (name, children) => ({ type: 'dir', name, children });
const file = (name, lines) => ({ type: 'file', name, lines });

export function buildFs() {
  const projects = DATA.projects.map((p) => file(`${p.slug}.md`, [
    p.title,
    p.meta ? `${p.repo} | ${p.meta}` : p.repo,
    '',
    p.description,
    '',
    ...(p.highlight ? [`Highlight: ${p.highlight}`] : []),
    `Stack: ${p.tags.join(' | ')}`,
    ...p.links.map((l) => `${l.label}: ${l.url}`),
  ]));

  const repos = DATA.repoCategories.filter((c) => c.id !== 'all').map((c) => file(`${c.id}.txt`, [
    c.label,
    '',
    ...DATA.repos.filter((r) => r.category === c.id).flatMap((r) => [`${r.name}  (${r.meta})`, `  ${r.description}`, `  ${r.url}`]),
  ]));

  const certs = [
    ...DATA.certGroups.map((g) => file(`${g.slug}.txt`, [g.label, '', ...g.items.flatMap((c) => [c.name, `  ${c.issuer} | ${c.dates}`])])),
    file('education.txt', ['Education', '', ...DATA.education.flatMap((e) => [e.name, `  ${e.school} | ${e.dates}`])]),
  ];

  const timeline = [];
  DATA.experience.forEach((e, i) => {
    if (i) timeline.push('');
    timeline.push(`${e.when.padStart(20)} ${e.role} @ ${e.org}`);
    timeline.push(`${' '.repeat(20)} ${e.description}`);
  });

  const P = DATA.profile;
  const contactRows = [['Email', P.email], ['Phone', P.phoneDisplay], ['Location', P.location], ['GitHub', P.github], ['LinkedIn', P.linkedin], ['n8n', P.n8n]];
  const width = Math.max(...contactRows.map(([k]) => k.length)) + 2;
  const contact = contactRows.map(([k, v]) => `${`${k}:`.padEnd(width)}${v}`);

  const about = [
    file('about.txt', [P.lede, '', ...DATA.highlights.map((x) => `* ${x.title}: ${x.detail}`)]),
    file('skills.txt', DATA.skills.map((g) => `${g.label}: ${g.items.join(', ')}`)),
    file('contact.txt', contact),
    file('communities.txt', DATA.communities.flatMap((c) => [`${c.name} (${c.badge})`, `  ${c.description}`, `  ${c.url}`])),
  ];

  return dir('', [
    dir('projects', projects),
    dir('repos', repos),
    dir('certifications', certs),
    dir('experience', [file('timeline.txt', timeline)]),
    dir('about', about),
  ]);
}

/**
 * Resolve a path against cwd (array of names).
 * Returns { node, path } or { error: 'missing' | 'notdir' }.
 */
export function resolve(root, cwd, input) {
  let parts;
  let s = input == null || input === '' ? '.' : input;
  if (s === '~' || s.startsWith('~/')) { s = s.slice(1); parts = []; }
  else if (s.startsWith('/')) parts = [];
  else parts = [...cwd];
  const segs = s.split('/').filter(Boolean);
  let node = walk(root, parts);
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    if (node.type !== 'dir') return { error: 'notdir' };
    if (seg === '.') continue;
    if (seg === '..') { parts.pop(); node = walk(root, parts); continue; }
    const next = node.children.find((c) => c.name === seg);
    if (!next) return { error: 'missing' };
    parts.push(seg);
    node = next;
  }
  if (s.endsWith('/') && node.type !== 'dir') return { error: 'notdir' };
  return { node, path: parts };
}

function walk(root, parts) {
  let n = root;
  for (const p of parts) n = n.children.find((c) => c.name === p);
  return n;
}

export const displayPath = (parts) => (parts.length ? `~/${parts.join('/')}` : '~');

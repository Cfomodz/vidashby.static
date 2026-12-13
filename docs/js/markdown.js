// A compact GitHub-flavoured Markdown renderer written for vidashbyOS.
// Supports headings, paragraphs, emphasis, strikethrough, inline code, fenced
// and indented code, links, autolinks, images, block quotes, ordered/unordered
// (nested) lists, task items, tables with alignment and horizontal rules.
// Raw HTML is never passed through: everything is escaped.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

const BAD_SCHEME = /^\s*(javascript|vbscript|data|file):/i;

export function safeHref(url) {
  const u = String(url).trim();
  if (BAD_SCHEME.test(u.replace(/[\u0000-\u001f\s]/g, ''))) return null;
  return u;
}

function slugify(text) {
  return text.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '')
    .replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
}

// ------------------------------------------------------------------ inline
const PH_OPEN = '\u0001';
const PH_CLOSE = '\u0002';

function inline(text, ctx) {
  const toks = ctx.toks;
  const stash = (html) => `${PH_OPEN}${toks.push(html) - 1}${PH_CLOSE}`;

  // backslash escapes
  text = text.replace(/\\([\\`*_{}\[\]()#+\-.!|>~<])/g, (_, c) => stash(escapeHtml(c)));
  // code spans
  text = text.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, _t, code) => stash(`<code>${escapeHtml(code.replace(/^ (.*) $/s, '$1'))}</code>`));
  // images
  text = text.replace(/!\[([^\]]*)\]\(\s*<?((?:[^()\s>]|\([^()\s]*\))*)>?(?:\s+"([^"]*)")?\s*\)/g,
    (_, alt, src, title) => stash(ctx.image(src, alt, title || '')));
  // links (text may contain one level of brackets, e.g. badge images)
  text = text.replace(/\[((?:[^\[\]]|\[[^\]]*\])*)\]\(\s*<?((?:[^()\s>]|\([^()\s]*\))*)>?(?:\s+"([^"]*)")?\s*\)/g, (m, label, href, title) => {
    const inner = inline(label, ctx);
    const safe = safeHref(href);
    if (safe == null) return stash(inner);
    return stash(ctx.link(safe, inner, title || ''));
  });
  // autolinks
  text = text.replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/g, (_, url) => stash(ctx.link(url, escapeHtml(url.replace(/^mailto:/, '')), '')));
  text = text.replace(/(^|[\s(])((?:https?:\/\/|www\.)[^\s<]*[^\s<.,:;"')\]!?*_~])/g, (_, pre, url) =>
    pre + stash(ctx.link(url.startsWith('www.') ? `https://${url}` : url, escapeHtml(url), '')));

  text = escapeHtml(text);

  text = text.replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>');
  text = text.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^\w])__(?=\S)([\s\S]*?\S)__(?!\w)/g, '$1<strong>$2</strong>');
  text = text.replace(/\*(?=[^\s*])([\s\S]*?[^\s*])\*/g, '<em>$1</em>');
  text = text.replace(/(^|[^\w])_(?=[^\s_])([\s\S]*?[^\s_])_(?!\w)/g, '$1<em>$2</em>');
  text = text.replace(/(?: {2,}|\\)\n/g, '<br>\n');
  return text;
}

function restore(html, toks) {
  const re = new RegExp(`${PH_OPEN}(\\d+)${PH_CLOSE}`, 'g');
  let prev;
  do { prev = html; html = html.replace(re, (_, i) => toks[+i]); } while (html !== prev);
  return html;
}

// ------------------------------------------------------------------ blocks
const RE = {
  fence: /^ {0,3}(`{3,}|~{3,})\s*([^`\s]*)[^`]*$/,
  heading: /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,
  hr: /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,
  quote: /^ {0,3}> ?(.*)$/,
  list: /^( {0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)(.*)$/,
  tableDelim: /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/,
  indentCode: /^(?: {4}|\t)(.*)$/,
  blank: /^\s*$/,
};

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') { cur += '|'; i++; continue; }
    if (s[i] === '|') { cells.push(cur.trim()); cur = ''; continue; }
    cur += s[i];
  }
  cells.push(cur.trim());
  return cells;
}

function startsBlock(line, next) {
  return RE.fence.test(line) || RE.heading.test(line) || RE.hr.test(line) || RE.quote.test(line)
    || RE.list.test(line) || (line.includes('|') && next != null && RE.tableDelim.test(next) && next.includes('-'));
}

function blocks(lines, ctx) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (RE.blank.test(line)) { i++; continue; }

    let m;
    if ((m = line.match(RE.fence))) {
      const fence = m[1];
      const lang = m[2];
      const body = [];
      i++;
      while (i < lines.length && !new RegExp(`^ {0,3}${fence[0]}{${fence.length},}\\s*$`).test(lines[i])) body.push(lines[i++]);
      i++;
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      out.push(`<pre><code${cls}>${escapeHtml(body.join('\n'))}</code></pre>`);
      continue;
    }
    if ((m = line.match(RE.heading))) {
      const lvl = m[1].length;
      const content = inline(m[2] || '', ctx);
      const id = slugify(restore(content, ctx.toks));
      out.push(`<h${lvl}${id ? ` id="${id}"` : ''}>${content}</h${lvl}>`);
      i++;
      continue;
    }
    if (RE.hr.test(line)) { out.push('<hr>'); i++; continue; }
    if (RE.quote.test(line)) {
      const body = [];
      while (i < lines.length && !RE.blank.test(lines[i])) {
        const q = lines[i].match(RE.quote);
        body.push(q ? q[1] : lines[i]);
        i++;
      }
      out.push(`<blockquote>\n${blocks(body, ctx)}\n</blockquote>`);
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && RE.tableDelim.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      const head = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : ''));
      i += 2;
      const rows = [];
      while (i < lines.length && !RE.blank.test(lines[i]) && lines[i].includes('|')) rows.push(splitRow(lines[i++]));
      const al = (k) => (aligns[k] ? ` style="text-align:${aligns[k]}"` : '');
      const th = head.map((c, k) => `<th${al(k)}>${inline(c, ctx)}</th>`).join('');
      const tb = rows.map((r) => `<tr>${head.map((_, k) => `<td${al(k)}>${inline(r[k] || '', ctx)}</td>`).join('')}</tr>`).join('\n');
      out.push(`<div class="md-table"><table>\n<thead><tr>${th}</tr></thead>\n<tbody>\n${tb}\n</tbody>\n</table></div>`);
      continue;
    }
    if ((m = line.match(RE.list))) {
      const ordered = /\d/.test(m[2]);
      const bullet = m[2].slice(-1);
      const start = ordered ? parseInt(m[2], 10) : 1;
      const items = [];
      let loose = false;
      let sawBlank = false;
      while (i < lines.length) {
        const lm = lines[i].match(RE.list);
        if (!lm || /\d/.test(lm[2]) !== ordered || lm[2].slice(-1) !== bullet) break;
        if (sawBlank) loose = true;
        const indent = lm[1].length + lm[2].length + Math.max(1, Math.min(lm[3].length, 4));
        const body = [lm[4]];
        i++;
        sawBlank = false;
        while (i < lines.length) {
          const l = lines[i];
          if (RE.blank.test(l)) {
            // a blank line continues the item only if the next line is indented
            const nxt = lines[i + 1];
            if (nxt != null && /^\s+/.test(nxt) && nxt.match(/^\s*/)[0].length >= indent) { body.push(''); i++; continue; }
            sawBlank = true;
            i++;
            break;
          }
          const lead = l.match(/^\s*/)[0].length;
          if (lead >= indent) { body.push(l.slice(indent)); i++; continue; }
          if (RE.list.test(l) || startsBlock(l, lines[i + 1])) break;
          body.push(l.trim()); // lazy continuation
          i++;
        }
        if (body.includes('')) loose = true;
        items.push(body);
        if (sawBlank) {
          const nl = lines[i];
          const nm = nl && nl.match(RE.list);
          if (!nm || /\d/.test(nm[2]) !== ordered || nm[2].slice(-1) !== bullet) break;
        }
      }
      const lis = items.map((body) => {
        let task = '';
        const tm = body[0].match(/^\[([ xX])\]\s+(.*)$/);
        if (tm) {
          task = `<input type="checkbox" disabled${tm[1] !== ' ' ? ' checked' : ''}> `;
          body[0] = tm[2];
        }
        let html = blocks(body, ctx);
        if (!loose) html = html.replace(/<p>([\s\S]*?)<\/p>/g, '$1');
        return `<li${task ? ' class="task"' : ''}>${task}${html}</li>`;
      }).join('\n');
      const tag = ordered ? 'ol' : 'ul';
      const st = ordered && start !== 1 ? ` start="${start}"` : '';
      out.push(`<${tag}${st}>\n${lis}\n</${tag}>`);
      continue;
    }
    if (RE.indentCode.test(line)) {
      const body = [];
      while (i < lines.length && (RE.indentCode.test(lines[i]) || RE.blank.test(lines[i]))) {
        body.push(lines[i].replace(/^(?: {4}|\t)/, ''));
        i++;
      }
      while (body.length && RE.blank.test(body[body.length - 1])) body.pop();
      out.push(`<pre><code>${escapeHtml(body.join('\n'))}</code></pre>`);
      continue;
    }
    // paragraph
    const para = [line.replace(/^\s+/, '')];
    i++;
    while (i < lines.length && !RE.blank.test(lines[i]) && !startsBlock(lines[i], lines[i + 1])) {
      para.push(lines[i].replace(/^\s+/, ''));
      i++;
    }
    out.push(`<p>${inline(para.join('\n').replace(/\s+$/, ''), ctx)}</p>`);
  }
  return out.join('\n');
}

const defaultImage = (src, alt, title) => {
  const s = safeHref(src);
  if (s == null) return escapeHtml(alt);
  return `<img src="${escapeHtml(s)}" alt="${escapeHtml(alt)}"${title ? ` title="${escapeHtml(title)}"` : ''} loading="lazy">`;
};
const defaultLink = (href, inner, title) =>
  `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"${title ? ` title="${escapeHtml(title)}"` : ''}>${inner}</a>`;

/**
 * Render Markdown to an HTML string.
 * @param {string} md
 * @param {{image?: (src:string, alt:string, title:string)=>string, link?: (href:string, innerHtml:string, title:string)=>string}} [opts]
 */
export function renderMarkdown(md, opts = {}) {
  const ctx = { toks: [], image: opts.image || defaultImage, link: opts.link || defaultLink };
  const lines = String(md).replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
  return restore(blocks(lines, ctx), ctx.toks);
}

export { escapeHtml };

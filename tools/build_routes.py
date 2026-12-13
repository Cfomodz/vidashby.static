#!/usr/bin/env python3
"""Regenerate the per-route HTML pages of vidashbyOS.

OPTIONAL. The site needs no build step to be served: everything in docs/ is
plain static files and is already committed. Run this only after editing the
content in docs/js/data.js or the documents in docs/readmes/, to rewrite the
route pages (their head tags, hidden crawler content and pre-filled
documents) plus 404.html, sitemap.xml, robots.txt, the web manifest and
.nojekyll.

Usage:  python3 tools/build_routes.py
Uses only the Python standard library.
"""

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "docs"
SITE = "https://vidashby.com"
LASTMOD = "2026-12-13"


# --------------------------------------------------------------------------- data
def load_data():
    src = (ROOT / "js" / "data.js").read_text(encoding="utf-8")
    body = src.split("/*JSON-START*/", 1)[1].split("/*JSON-END*/", 1)[0]
    return json.loads(body)


def esc(s):
    return html.escape(str(s), quote=True)


# --------------------------------------------------------------------------- markdown
# A small renderer for the projection of each document into the page. It
# covers what the documents use: headings, paragraphs, lists, tables, rules,
# fenced code, block quotes, images, links, emphasis and inline code.
def slugify(text):
    s = html.unescape(re.sub(r"<[^>]+>", "", text)).lower()
    s = re.sub(r"[^\w\s-]", "", s)
    return re.sub(r"\s+", "-", s.strip())


def safe_href(url):
    u = url.strip()
    if re.match(r"(?i)^\s*(javascript|vbscript|data|file):", u):
        return None
    return u


def inline(text):
    tokens = []

    def stash(markup):
        tokens.append(markup)
        return "\u0001%d\u0002" % (len(tokens) - 1)

    text = re.sub(r"`([^`]+)`", lambda m: stash("<code>%s</code>" % esc(m.group(1))), text)

    def img(m):
        href = safe_href(m.group(2))
        if not href:
            return stash(esc(m.group(1)))
        return stash('<img src="%s" alt="%s" loading="lazy">' % (esc(href), esc(m.group(1))))

    text = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", img, text)

    def link(m):
        href = safe_href(m.group(2))
        label = inline(m.group(1))
        if not href:
            return stash(label)
        rel = ' rel="noopener noreferrer"' if href.startswith("http") else ""
        return stash('<a href="%s"%s>%s</a>' % (esc(href), rel, label))

    text = re.sub(r"\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)", link, text)
    text = re.sub(r"<(https?://[^>\s]+)>", lambda m: stash('<a href="%s">%s</a>' % (esc(m.group(1)), esc(m.group(1)))), text)
    text = esc(text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"(?<!\w)_(?!\s)(.+?)(?<!\s)_(?!\w)", r"<em>\1</em>", text)
    text = re.sub(r"~~(.+?)~~", r"<del>\1</del>", text)
    while "\u0001" in text:
        text = re.sub(r"\u0001(\d+)\u0002", lambda m: tokens[int(m.group(1))], text)
    return text


def split_row(line):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|") and not line.endswith("\\|"):
        line = line[:-1]
    return [c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", line)]


def render_markdown(md, heading_shift=0):
    lines = md.replace("\r\n", "\n").split("\n")
    out = []
    i = 0
    para = []

    def flush():
        if para:
            out.append("<p>%s</p>" % inline(" ".join(p.strip() for p in para)))
            para.clear()

    while i < len(lines):
        line = lines[i]
        if not line.strip():
            flush()
            i += 1
            continue
        m = re.match(r"^```(\w*)", line)
        if m:
            flush()
            code = []
            i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                code.append(lines[i])
                i += 1
            i += 1
            out.append("<pre><code>%s</code></pre>" % esc("\n".join(code)))
            continue
        m = re.match(r"^(#{1,6})\s+(.*?)\s*#*\s*$", line)
        if m:
            flush()
            level = min(6, len(m.group(1)) + heading_shift)
            text = inline(m.group(2))
            out.append('<h%d id="%s">%s</h%d>' % (level, slugify(text), text, level))
            i += 1
            continue
        if re.match(r"^ {0,3}([-*_])(\s*\1){2,}\s*$", line):
            flush()
            out.append("<hr>")
            i += 1
            continue
        if line.lstrip().startswith(">"):
            flush()
            quote = []
            while i < len(lines) and lines[i].lstrip().startswith(">"):
                quote.append(re.sub(r"^\s*>\s?", "", lines[i]))
                i += 1
            out.append("<blockquote>%s</blockquote>" % render_markdown("\n".join(quote)))
            continue
        if "|" in line and i + 1 < len(lines) and re.match(r"^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$", lines[i + 1]):
            flush()
            head = split_row(line)
            aligns = []
            for c in split_row(lines[i + 1]):
                aligns.append("center" if c.startswith(":") and c.endswith(":") else "right" if c.endswith(":") else "left" if c.startswith(":") else "")
            i += 2
            rows = []
            while i < len(lines) and "|" in lines[i] and lines[i].strip():
                rows.append(split_row(lines[i]))
                i += 1

            def cell(tag, text, n):
                a = aligns[n] if n < len(aligns) and aligns[n] else ""
                style = ' style="text-align:%s"' % a if a else ""
                return "<%s%s>%s</%s>" % (tag, style, inline(text), tag)

            thead = "".join(cell("th", c, n) for n, c in enumerate(head))
            tbody = "".join("<tr>%s</tr>" % "".join(cell("td", (r[n] if n < len(r) else ""), n) for n in range(len(head))) for r in rows)
            out.append("<table><thead><tr>%s</tr></thead><tbody>%s</tbody></table>" % (thead, tbody))
            continue
        m = re.match(r"^(\s*)([-*+]|\d+[.)])\s+", line)
        if m:
            flush()
            ordered = m.group(2)[0].isdigit()
            items = []
            while i < len(lines):
                mm = re.match(r"^(\s*)([-*+]|\d+[.)])\s+(.*)$", lines[i])
                if mm and len(mm.group(1)) < 2:
                    items.append([mm.group(3)])
                    i += 1
                elif items and lines[i].strip() and (lines[i].startswith("  ") or not re.match(r"^\S", lines[i])):
                    items[-1].append(lines[i][2:] if lines[i].startswith("  ") else lines[i])
                    i += 1
                else:
                    break
            tag = "ol" if ordered else "ul"
            parts = []
            for it in items:
                if len(it) == 1:
                    parts.append("<li>%s</li>" % inline(it[0]))
                else:
                    first, rest = it[0], "\n".join(it[1:])
                    parts.append("<li>%s%s</li>" % (inline(first), render_markdown(rest)))
            out.append("<%s>%s</%s>" % (tag, "".join(parts), tag))
            continue
        para.append(line)
        i += 1
    flush()
    return "\n".join(out)


# --------------------------------------------------------------------------- routes
def build_routes(d):
    seo = d["seo"]
    routes = [
        {"path": "/", "title": seo["defaultTitle"], "desc": seo["description"], "label": "Homepage"},
    ]
    for p in ("/about", "/resume", "/projects", "/certifications"):
        r = seo["routes"][p]
        routes.append({"path": p, "title": r["title"], "desc": r["description"], "label": r["title"]})
    routes[2]["doc"] = "resume"
    routes[2]["win"] = "Résumé"
    for p in d["projects"]:
        if p["slug"] in d["folders"]["projects"]:
            routes.append({"path": "/projects/" + p["slug"], "title": p["title"], "desc": p["description"],
                           "doc": p["slug"], "win": p["slug"] + ".md"})
    for slug in d["folders"]["certifications"]:
        if slug == "education":
            title = "Education"
            desc = "; ".join("%s, %s" % (e["name"], e["school"]) for e in d["education"])
        else:
            g = next(g for g in d["certGroups"] if g["slug"] == slug)
            title = "Certifications: " + g["label"]
            desc = ", ".join(c["name"] for c in g["items"])
        routes.append({"path": "/certifications/" + slug, "title": title, "desc": desc, "doc": slug, "win": slug + ".md"})
    for r in routes:
        r.setdefault("label", r["path"].rsplit("/", 1)[-1].replace("-", " "))
    return routes


# --------------------------------------------------------------------------- page parts
BOOT_SCRIPT = (
    "try{if(sessionStorage.getItem('vdos.session.booted')==='1')"
    "document.documentElement.classList.add('booted')}catch(e){}"
    "if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)"
    "document.documentElement.classList.add('reduce');"
)


def json_ld(d):
    seo, prof = d["seo"], d["profile"]
    skills = [s for g in d["skills"] for s in g["items"]]
    person = {
        "@type": "Person",
        "@id": SITE + "/#person",
        "name": prof["name"],
        "givenName": prof["givenName"],
        "familyName": prof["familyName"],
        "jobTitle": prof["title"],
        "description": seo["description"],
        "url": SITE,
        "image": SITE + "/og.png",
        "sameAs": [s["url"] for s in seo["social"]],
        "worksFor": {"@type": "Organization", "name": d["currentEmployer"]["name"]},
        "alumniOf": [{"@type": "EducationalOrganization", "name": n} for n in seo["schools"]],
        "knowsAbout": skills,
    }
    graph = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "ProfilePage", "@id": SITE + "/#profilepage", "name": seo["defaultTitle"],
             "description": seo["description"], "url": SITE, "mainEntity": {"@id": SITE + "/#person"}},
            person,
            {"@type": "WebSite", "@id": SITE + "/#website", "name": "vidashbyOS", "description": seo["description"],
             "url": SITE, "publisher": {"@id": SITE + "/#person"}},
        ],
    }
    text = json.dumps(graph, ensure_ascii=False, separators=(",", ":"))
    return text.replace("</", "<\\/")


def head(d, route, noindex=False):
    is_home = route["path"] == "/"
    title = route["title"]
    social_title = title if is_home else title + " | vidashbyOS"
    url = SITE if is_home else SITE + route["path"]
    desc = route["desc"]
    lines = [
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, interactive-widget=resizes-content, viewport-fit=cover">',
        '<meta name="color-scheme" content="dark">',
        '<meta name="theme-color" content="#0a0a0a">',
        "<title>%s</title>" % esc(title),
        '<meta name="description" content="%s">' % esc(desc),
    ]
    if noindex:
        lines.append('<meta name="robots" content="noindex">')
    else:
        lines.append('<link rel="canonical" href="%s">' % esc(url))
    lines += [
        '<link rel="icon" href="/favicon.ico" sizes="any">',
        '<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">',
        '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
        '<link rel="manifest" href="/manifest.json">',
        '<meta property="og:type" content="website">',
        '<meta property="og:locale" content="en_US">',
        '<meta property="og:site_name" content="vidashbyOS">',
        '<meta property="og:title" content="%s">' % esc(social_title),
        '<meta property="og:description" content="%s">' % esc(desc),
        '<meta property="og:url" content="%s">' % esc(url),
        '<meta property="og:image" content="%s/og.png">' % SITE,
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:image:alt" content="%s">' % esc(("David Ashby" if is_home else title) + " - vidashbyOS"),
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="twitter:title" content="%s">' % esc(social_title),
        '<meta name="twitter:description" content="%s">' % esc(desc),
        '<meta name="twitter:image" content="%s/og.png">' % SITE,
        '<script type="application/ld+json">%s</script>' % json_ld(d),
        "<script>%s</script>" % BOOT_SCRIPT,
        '<link rel="stylesheet" href="/css/os.css">',
        '<script type="module" src="/js/main.js"></script>',
    ]
    return "\n".join("  " + l for l in lines)


def shell():
    return """<div id="os" class="os" data-phase="hidden">
  <div id="surface" class="surface">
    <div id="wallpaper" class="wallpaper" aria-hidden="true"></div>
    <div class="vignette" aria-hidden="true"></div>
    <div id="desktop" class="desktop" role="region" aria-label="Desktop">
      <div class="desk-icons">
        <a href="/projects">Projects</a>
        <a href="/certifications">Certifications</a>
        <a href="/resume">Résumé</a>
        <a href="/">Portfolio</a>
      </div>
    </div>
  </div>
  <div id="windows" class="windows"></div>
  <nav id="dock" class="dock dock-hidden" aria-label="Application dock">
    <a href="/about">About</a>
    <a href="/">Terminal</a>
    <a href="/">Browser</a>
    <a href="/">Settings</a>
  </nav>
  <div id="notifications" class="ntf-region" role="region" aria-label="System notifications"></div>
  <div id="overlays" class="overlays"></div>
  <div id="boot" class="boot" role="status" aria-live="polite">
    <div class="boot-tile" aria-hidden="true">DA</div>
    <div class="boot-track" aria-hidden="true"><div class="boot-fill"></div></div>
    <span class="boot-sr sr-only">Starting up</span>
  </div>
</div>"""


def noscript(d):
    links = "".join(
        '<li><a href="/readmes/%s.md">%s</a></li>' % (s, esc(t))
        for s, t in [("resume", "Résumé")]
        + [(p["slug"], p["title"]) for p in d["projects"]]
        + [(g["slug"], g["label"]) for g in d["certGroups"]]
        + [("education", "Education")]
    )
    prof = d["profile"]
    return (
        '<noscript><div class="noscript-card"><div>'
        "<h1>%s</h1>"
        "<p>%s. This site is a small desktop that runs in your browser, so it needs JavaScript. "
        "The documents behind it are plain text and still open without it:</p><ul>%s</ul>"
        '<p><a href="mailto:%s">%s</a></p>'
        "</div></div></noscript>"
    ) % (esc(prof["name"]), esc(prof["title"]), links, esc(prof["email"]), esc(prof["email"]))


def site_index(routes):
    items = "".join('<li><a href="%s">%s</a></li>' % (esc(SITE + (r["path"] if r["path"] != "/" else "")), esc(r["label"])) for r in routes)
    return '<nav aria-label="Site index"><h2>Site index</h2><ul>%s</ul></nav>' % items


def identity(d, with_h1):
    p, seo = d["profile"], d["seo"]
    skills = ", ".join(s for g in d["skills"] for s in g["items"])
    emp = d["currentEmployer"]
    social = "".join('<li><a href="%s" rel="me" itemprop="sameAs">%s: %s</a></li>' % (esc(s["url"]), esc(s["platform"]), esc(s["url"])) for s in seo["social"])
    schools = "".join("<p>Alumnus of: %s</p>" % esc(s) for s in seo["schools"])
    h1 = "<h1>%s - %s</h1>" % (esc(p["name"]), esc(p["title"])) if with_h1 else ""
    return (
        '<section aria-label="About the author" itemscope itemtype="https://schema.org/Person">%s'
        '<p><span itemprop="givenName">%s</span> <span itemprop="familyName">%s</span>, '
        '<span itemprop="jobTitle">%s</span></p>'
        '<p itemprop="description">%s</p>'
        '<p itemprop="address" itemscope itemtype="https://schema.org/PostalAddress"><span itemprop="addressLocality">%s</span></p>'
        '<p><a href="mailto:%s" itemprop="email">%s</a></p>'
        "<ul>%s</ul>"
        "<p>Works at: %s as %s</p>%s"
        "<p>Expertise: %s</p>"
        '<p><a href="%s" itemprop="url">%s</a></p>'
        "</section>"
    ) % (h1, esc(p["givenName"]), esc(p["familyName"]), esc(p["title"]), esc(seo["description"]),
         esc(p["location"]), esc(p["email"]), esc(p["email"]), social, esc(emp["name"]), esc(emp["role"]),
         schools, esc(skills), SITE, SITE)


def resume_block(md):
    """Semantic résumé, parsed from the résumé document."""
    sections = {}
    current = None
    for line in md.split("\n"):
        m = re.match(r"^## (.+)$", line)
        if m:
            current = m.group(1).strip()
            sections[current] = []
        elif current:
            sections[current].append(line)
    name = re.search(r"^# (.+)$", md, re.M).group(1)
    title = re.search(r"^\*\*(.+)\*\*$", md, re.M).group(1)
    summary = next(l for l in sections.get("Summary", []) if l.strip() and not l.startswith("**"))

    skills = []
    lines = [l for l in sections.get("Technical Skills", []) if l.strip() and l.strip() != "---"]
    for a, b in zip(lines[0::2], lines[1::2]):
        skills.append((a.strip("* "), b.strip()))

    def entries(sec):
        result, cur = [], None
        for l in sections.get(sec, []):
            m = re.match(r"^### (.+)$", l)
            if m:
                cur = {"h": m.group(1).strip(), "items": []}
                result.append(cur)
            elif cur and l.startswith("- "):
                cur["items"].append(l[2:])
        return result

    def block(es):
        return "".join("<h3>%s</h3><ul>%s</ul>" % (esc(e["h"]), "".join("<li>%s</li>" % inline(i) for i in e["items"])) for e in es)

    dl = "".join("<dt>%s</dt><dd>%s</dd>" % (esc(a), esc(b)) for a, b in skills)
    return (
        '<article aria-label="Résumé summary" itemscope itemtype="https://schema.org/Person">'
        '<header><h1 itemprop="name">%s</h1><p itemprop="jobTitle">%s</p></header>'
        "<section><h2>Professional Summary</h2><p>%s</p></section>"
        "<section><h2>Technical Skills</h2><dl>%s</dl></section>"
        "<section><h2>Featured Projects</h2>%s</section>"
        "<section><h2>Professional Experience</h2>%s</section>"
        "</article>"
    ) % (esc(name), esc(title), esc(summary), dl, block(entries("Featured Projects")), block(entries("Professional Experience")))


def page(d, routes, route, not_found=False):
    doc = route.get("doc")
    md = (ROOT / "readmes" / (doc + ".md")).read_text(encoding="utf-8") if doc else None
    hidden = [site_index(routes), identity(d, with_h1=not doc and not not_found)]
    if doc:
        hidden.append('<article aria-label="Document"><h1>%s</h1>%s</article>' % (esc(route["win"]), render_markdown(md, heading_shift=1)))
    if route["path"] == "/resume":
        hidden.append(resume_block(md))
    if not_found:
        hidden.insert(0, "<h1>Page not found</h1>")
    parts = [
        "<!DOCTYPE html>",
        '<html lang="en">',
        "<head>",
        head(d, route, noindex=not_found),
        "</head>",
        "<body>",
        shell(),
    ]
    if not_found:
        parts.append(
            '<div id="not-found" class="nf-card" role="alertdialog" aria-labelledby="nf-title">'
            '<div class="nf-code">404</div>'
            '<h1 id="nf-title">This path isn\'t on the map</h1>'
            "<p>Nothing lives at this address. The desktop is still all here.</p>"
            '<div class="nf-actions"><a href="/">Go home</a><button type="button" data-dismiss>Stay on the desktop</button></div>'
            "</div>"
        )
    parts.append('<div class="sr-only">%s</div>' % "".join(hidden))
    if doc:
        safe = md.replace("</script", "<\\/script")
        parts.append('<script type="text/markdown" id="prefill" data-src="/readmes/%s.md">%s</script>' % (doc, safe))
    parts += [noscript(d), "</body>", "</html>", ""]
    return "\n".join(parts)


# --------------------------------------------------------------------------- side files
def manifest(d):
    m = d["seo"]["manifest"]
    icons = []
    for size in (192, 512):
        for purpose in ("maskable", "any"):
            icons.append({"src": "/icon-%d.png" % size, "sizes": "%dx%d" % (size, size), "type": "image/png", "purpose": purpose})
    return json.dumps({
        "name": m["name"], "short_name": m["shortName"], "description": m["description"],
        "start_url": "/", "display": "standalone", "background_color": "#0a0a0a", "theme_color": "#0a0a0a",
        "icons": icons,
    }, ensure_ascii=False, indent=2) + "\n"


def sitemap(routes):
    urls = []
    for r in routes:
        loc = SITE + ("/" if r["path"] == "/" else r["path"])
        pri = "1.0" if r["path"] == "/" else "0.7"
        urls.append("  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>%s</priority>\n  </url>" % (loc, LASTMOD, pri))
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s\n</urlset>\n' % "\n".join(urls)


def main():
    d = load_data()
    routes = build_routes(d)
    for r in routes:
        out = ROOT / r["path"].lstrip("/") / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page(d, routes, r), encoding="utf-8")
    nf = {"path": "/404", "title": "Page not found | vidashbyOS", "desc": d["seo"]["description"], "label": "404"}
    (ROOT / "404.html").write_text(page(d, routes, nf, not_found=True), encoding="utf-8")
    (ROOT / "sitemap.xml").write_text(sitemap(routes), encoding="utf-8")
    (ROOT / "robots.txt").write_text("User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n" % SITE, encoding="utf-8")
    man = manifest(d)
    (ROOT / "manifest.json").write_text(man, encoding="utf-8")
    (ROOT / "site.webmanifest").write_text(man, encoding="utf-8")
    (ROOT / ".nojekyll").write_text("", encoding="utf-8")
    print("wrote %d route pages, 404.html, sitemap.xml, robots.txt, manifest.json, site.webmanifest, .nojekyll" % len(routes))


if __name__ == "__main__":
    main()

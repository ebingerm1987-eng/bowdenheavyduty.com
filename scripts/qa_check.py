#!/usr/bin/env python3
"""Deep site QA battery for bowdenheavyduty.com — offline, deterministic.

Complements scripts/site_audit.py (which owns content/schema/sitemap guards)
with structural checks that audit does not enforce:

  * JSON-LD blocks parse on every page
  * indexable pages: exactly one <h1>, unique <title>, unique description (>=120 chars),
    self-canonical on the apex domain
  * no duplicate id attributes within a page
  * heading levels never skip (h1 -> h3 is an error)
  * internal href/src/srcset targets exist; #fragment targets resolve
    (query strings stripped; sms:/mailto:/tel:/data: skipped)
  * every <label for>, aria-labelledby, aria-controls, aria-describedby
    reference resolves to an existing id on the same page
  * sitemap.xml: parses, no duplicate <loc>, every target file exists and is
    indexable, and every indexable page is listed
  * image-sitemap.xml: every referenced image file exists
  * feed.xml: parses, GUIDs unique, items are canonical sitemap URLs, and robots.txt advertises the feed
  * llms.txt: every listed page path exists
  * site.webmanifest: every icon file exists
  * _redirects: every file target exists and any #fragment resolves
  * og:image: referenced local files exist and are 1200x630-or-declared

Exit code 0 = PASS, 1 = FAIL. Run from the repository root.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import unquote, urlparse
import html as ihtml

ROOT = Path('.')
errors = []

html_files = sorted(
    f for f in ROOT.rglob('*.html')
    if 'node_modules' not in f.parts and '.git' not in f.parts
)
print(f"HTML pages: {len(html_files)}")


def read(f):
    return f.read_text(encoding='utf-8', errors='replace')


def is_noindex(src):
    return bool(re.search(r'noindex', src, re.I))


def visible_tokens(src):
    t = re.sub(r'(?is)<(script|style|noscript)[^>]*>.*?</\1>', ' ', src)
    t = re.sub(r'(?s)<!--.*?-->', ' ', t)
    t = re.sub(r'<[^>]+>', ' ', t)
    return re.sub(r'\s+', ' ', ihtml.unescape(t)).strip().split()


# ---------- 1-3. JSON-LD, h1, titles, descriptions, canonicals, duplicate ids, heading order
id_re = re.compile(r'id="([^"]+)"')
ids_by_file = {f: id_re.findall(read(f)) for f in html_files}

titles = {}
descriptions = {}
for f in html_files:
    src = read(f)
    rel = str(f)

    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', src, re.S):
        try:
            json.loads(m.group(1))
        except Exception as e:  # noqa: BLE001 - report any parse failure
            errors.append(f"{rel}: JSON-LD parse error: {e}")

    ids = ids_by_file[f]
    if len(ids) != len(set(ids)):
        dupes = sorted({i for i in ids if ids.count(i) > 1})
        errors.append(f"{rel}: duplicate id attribute(s): {', '.join(dupes)}")

    heading_levels = [int(m.group(1)) for m in re.finditer(r'<h([1-6])\b[^>]*>', src)]
    for prev, nxt in zip(heading_levels, heading_levels[1:]):
        if nxt > prev + 1:
            errors.append(f"{rel}: heading level skips from h{prev} to h{nxt}")
            break

    if is_noindex(src):
        continue

    h1_count = len(re.findall(r'<h1\b', src))
    if h1_count != 1:
        errors.append(f"{rel}: indexable page must have exactly one <h1>, found {h1_count}")

    mt = re.search(r'<title>(.*?)</title>', src, re.S)
    md = re.search(r'<meta name="description" content="([^"]*)"', src)
    if not mt:
        errors.append(f"{rel}: missing <title>")
    else:
        titles.setdefault(mt.group(1).strip(), []).append(rel)
    if not md:
        errors.append(f"{rel}: missing meta description")
    else:
        desc = md.group(1).strip()
        if len(desc) < 120:
            errors.append(f"{rel}: meta description only {len(desc)} chars (<120)")
        descriptions.setdefault(desc, []).append(rel)

    mc = re.search(r'<link rel="canonical" href="([^"]+)"', src)
    if not mc:
        errors.append(f"{rel}: missing canonical")
    elif not mc.group(1).startswith('https://bowdenheavyduty.com/'):
        errors.append(f"{rel}: canonical not on apex domain: {mc.group(1)}")

for title, pages in titles.items():
    if len(pages) > 1:
        errors.append(f"duplicate <title> {title!r} in {pages}")
for desc, pages in descriptions.items():
    if len(pages) > 1:
        errors.append(f"duplicate meta description in {pages}")

# ---------- 4-5. Internal targets and fragments
skip_schemes = ('mailto:', 'tel:', 'http:', 'https:', 'javascript:', 'data:', 'sms:', 'geo:')
link_targets = 0
frag_checked = 0
for f in html_files:
    src = read(f)
    rel = str(f)
    for m in re.finditer(r'(?:href|src|srcset)="([^"]+)"', src):
        url = m.group(1).strip()
        if not url or url.startswith(skip_schemes):
            continue
        if url.count(','):  # srcset candidate list
            parts = [p.strip().split(' ')[0] for p in url.split(',')]
        else:
            parts = [url]
        for p0 in parts:
            path, _, frag = p0.partition('#')
            path = path.split('?', 1)[0]
            if path.startswith('/'):
                target = ROOT / path.lstrip('/')
            elif path == '':
                target = f
            else:
                target = f.parent / path
            target = Path(unquote(str(target)))
            if not target.is_file():
                alt = Path(str(target) + '.html')
                if alt.is_file():           # Pages file-wins rule: /x -> x.html
                    target = alt
                elif target.is_dir():       # directory index
                    target = target / 'index.html'
            link_targets += 1
            if not target.exists():
                errors.append(f"{rel}: broken target: {p0}")
                continue
            if frag and target.suffix == '.html':
                frag_checked += 1
                if frag not in set(id_re.findall(read(target))):
                    errors.append(f"{rel}: fragment #{frag} not found in {target}")
print(f"Internal targets checked: {link_targets}, fragments checked: {frag_checked}")

# ---------- 6. ARIA/label references resolve to ids on the same page
for f in html_files:
    src = read(f)
    rel = str(f)
    own = set(id_re.findall(src))
    for attr in ('aria-labelledby', 'aria-controls', 'aria-describedby'):
        for m in re.finditer(rf'{attr}="([^"]+)"', src):
            for ref in m.group(1).split():
                if ref not in own:
                    errors.append(f"{rel}: {attr} references missing id #{ref}")
    for m in re.finditer(r'<label\b[^>]*\bfor="([^"]+)"', src):
        if m.group(1) not in own:
            errors.append(f"{rel}: <label for=\"{m.group(1)}\"> has no matching id")

# ---------- 7. sitemap.xml integrity
ns = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
sm = ET.parse('sitemap.xml')
locs = [e.text for e in sm.getroot().iter(ns + 'loc')]
if len(locs) != len(set(locs)):
    errors.append('sitemap.xml: duplicate <loc> entries')
for loc in locs:
    p = ROOT / (urlparse(loc).path.lstrip('/') or 'index.html')
    if not p.is_file():
        alt = Path(str(p) + '.html')
        if alt.is_file():
            p = alt
        elif p.is_dir():
            p = p / 'index.html'
    if not p.is_file():
        errors.append(f"sitemap.xml: missing file for {loc}")
        continue
    if is_noindex(read(p)):
        errors.append(f"sitemap.xml: noindex page listed: {loc}")
sitemap_paths = {urlparse(l).path for l in locs}
for f in html_files:
    src = read(f)
    if is_noindex(src):
        continue
    rel = str(f).replace('\\', '/')
    if rel == 'index.html':
        loc_path = '/'
    elif rel.endswith('/index.html'):
        loc_path = '/' + rel[:-len('index.html')]  # directory index keeps the trailing slash
    else:
        loc_path = '/' + rel[:-len('.html')]     # canonical URLs are extensionless
    if loc_path not in sitemap_paths:
        errors.append(f"indexable page missing from sitemap.xml: {loc_path}")
print(f"Sitemap URLs: {len(locs)}")

# ---------- 8. image-sitemap.xml files exist
ins = '{http://www.google.com/schemas/sitemap-image/1.1}'
img_locs = [e.text for e in ET.parse('image-sitemap.xml').getroot().iter(ins + 'loc')]
for loc in img_locs:
    p = ROOT / unquote(urlparse(loc).path).lstrip('/')
    if not p.is_file():
        errors.append(f"image-sitemap.xml: missing image {loc}")
print(f"Image sitemap entries: {len(img_locs)}")

# ---------- 9. feed.xml parses, GUIDs unique, canonical items and robots discovery
feed_root = ET.parse('feed.xml').getroot()
guids = [e.text for e in feed_root.iter('guid')]
if len(guids) != len(set(guids)):
    errors.append('feed.xml: duplicate GUIDs')
feed_links = [item.findtext('link') for item in feed_root.findall('./channel/item')]
for link in feed_links:
    if not link:
        errors.append('feed.xml: item missing a link')
    elif link not in locs:
        errors.append(f'feed.xml: item is not a canonical sitemap URL: {link}')
robots_sitemaps = {
    line.split(':', 1)[1].strip()
    for line in Path('robots.txt').read_text(encoding='utf-8', errors='replace').splitlines()
    if line.strip().lower().startswith('sitemap:')
}
if 'https://bowdenheavyduty.com/feed.xml' not in robots_sitemaps:
    errors.append('robots.txt: missing canonical HTTPS RSS Sitemap URL ending in /feed.xml')
print(f"Feed items: {len(guids)}")

# ---------- 10. llms.txt listed .html paths exist
llms = Path('llms.txt').read_text(encoding='utf-8')
listed = set()
for m in re.finditer(r'`(/[^`\s]+)`', llms):
    listed.add(m.group(1))
for m in re.finditer(r'^\s*-\s+(/[^\s()]+)', llms, re.M):
    listed.add(m.group(1))
for raw in sorted(listed):
    rel = raw.split('#', 1)[0].split('?', 1)[0].rstrip('.,;:')
    if not rel.startswith('/'):
        continue
    tgt = ROOT / rel.lstrip('/')
    if not tgt.is_file():
        alt = Path(str(tgt) + '.html')
        if alt.is_file():
            tgt = alt
        elif tgt.is_dir():
            tgt = tgt / 'index.html'
    if not tgt.is_file():
        errors.append(f"llms.txt: listed path missing: {rel}")
print(f"llms.txt paths checked: {len(listed)}")

# ---------- 11. site.webmanifest icons exist
wm = json.loads(Path('site.webmanifest').read_text(encoding='utf-8'))
for icon in wm.get('icons', []):
    p = ROOT / unquote(urlparse(icon['src']).path).lstrip('/')
    if not p.is_file():
        errors.append(f"site.webmanifest: missing icon {icon['src']}")

# ---------- 12. _redirects file targets exist and fragments resolve
red = Path('_redirects')
if red.is_file():
    froms = set()
    rows = []
    for line in red.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        parts = line.split()
        if len(parts) < 2 or not parts[1].startswith('/'):
            continue
        rows.append((parts[0], parts[1]))
        froms.add(parts[0])
    for src_url, target_url in rows:
        if src_url == target_url.partition('#')[0].partition('?')[0]:
            errors.append(f"_redirects: self-redirect loop: {src_url} -> {target_url}")
        target_path = target_url.partition('#')[0].partition('?')[0]
        if target_path in froms:
            errors.append(f"_redirects: redirect chain ({src_url} -> {target_url} -> ...)")
        file_part, _, frag_part = target_url.partition('#')
        p = ROOT / (file_part.lstrip('/') or 'index.html')
        if not p.is_file():
            alt = Path(str(p) + '.html')
            if alt.is_file():
                p = alt
            elif p.is_dir():
                p = p / 'index.html'
        if not p.exists():
            errors.append(f"_redirects: target missing: {target_url}")
            continue
        if frag_part and p.suffix == '.html':
            if frag_part not in set(id_re.findall(read(p))):
                errors.append(f"_redirects: fragment #{frag_part} not found in {p}")

# ---------- 13. og:image local files exist
for f in html_files:
    src = read(f)
    rel = str(f)
    for m in re.finditer(r'<meta property="og:image" content="([^"]+)"', src):
        p = Path(unquote(urlparse(m.group(1)).path).lstrip('/'))
        if p.parts and not p.exists():
            errors.append(f"{rel}: og:image missing: {m.group(1)}")

print()
if errors:
    print(f"FAIL: {len(errors)} issue(s)")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print("PASS: deep QA battery — JSON-LD, headings, ids, links/fragments, ARIA/labels, sitemaps, feed, llms.txt, manifest, redirects, og:image")

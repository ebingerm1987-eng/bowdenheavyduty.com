# Bowden Heavy Duty — Motion, SEO & Site-Polish Pass

**Date:** 2026-12-11
**Branch:** `arena/6ff0c279-bowdenheavyduty-com` (from `main` @ `95947db`)
**Scope:** Site-wide review after the SEO audit (`SEO-AUDIT.md`). Adds a subtle motion
layer, closes remaining crawl/indexing gaps, fixes performance hot spots, and hardens
accessibility.

---

## 1. Subtle animation layer

All effects are opt-in via `prefers-reduced-motion: no-preference`, GPU-friendly
(`transform`/`opacity` only), and add no layout shift.

| Effect | Where | Notes |
|---|---|---|
| Hero grid drift | `.hero-grid-overlay::before` | 20 s loop translating exactly one 60 px tile, so the grid lines stay crisp (animating the layer itself blurred the hairlines). |
| Status-dot pulse | `.hero-badge .dot` | Soft green ring, 2.8 s — reinforces "open 24/7". |
| Hero card float | `.hero-visual` | ±6 px, 9 s, delayed 1.4 s so it starts after the entrance. |
| Hero text entrance | `.hero-text > *` | 620 ms fade-rise, staggered 60→480 ms. |
| Interior page-hero entrance | `.page-hero-content > *` | 520 ms fade-rise, staggered. |
| Card hover lift + icon glow | service / repair / review cards | Hover-capable pointers only. |
| Pointer spotlight | cards, trust strip | A very low-opacity radial tint follows the cursor (`--mx` / `--my`), rAF-throttled. |
| Count-up | "25+ Years" trust metric | Counts 0→25 once, on first view. Falls back to the static `25+`. |
| FAQ accordion | service/repair subpages, services/repairs hubs | `<details>`-based; chevron rotates, answer fades in. |
| Softer scroll-reveal easing | `.reveal` / `.fade-in` | 420–480 ms custom cubic-bezier instead of the previous 220 ms linear-ish curve. |

**Reduced motion:** the existing global `@media (prefers-reduced-motion: reduce)` block
now also forces `.reveal` visible (it previously left `.reveal` cards at `opacity: 0`
until JS ran, which could hide content when the observer was unavailable). A
`<noscript>` inline style does the same for script-less visitors on all 26 pages that
use reveal classes.

---

## 2. SEO / indexing

### Titles & descriptions
- Unique, 40–60 char titles with the primary local modifier on the 8 pages that were
  missing it (reviews, careers, privacy, terms, articles, contact, services, repairs).
- 17 service/repair subpages previously shared template copy
  ("Bowden Heavy Duty — {name}. Call (850) 740-8081."). Each now has a distinct
  125–160 char description, a Panama City-led title, and a rewritten
  `Service.description` in JSON-LD.
- Trimmed the homepage description from 231 → 158 chars (was truncated in SERPs).

### Structured data
- **Subpages (17):** appended a `FAQPage` node to each `@graph`, mirrored one-for-one
  by new visible "Common Questions" sections. Each `Service` entity now has its own
  description instead of copy duplicated across 17 pages.
- **`services.html` / `repairs.html`:** added `ItemList` of the detail pages plus a
  `FAQPage` matching the new visible FAQ blocks.
- **`index.html`:** `hasOfferCatalog` offers now carry `url`s for every service;
  added the two missing services (auto repair, bus repair); added `knowsAbout`,
  `hasMap`, and an `ItemList` of the nine repair detail pages.
- **Articles (4):** `BlogPosting` + `BreadcrumbList`, and `Blog` + `ItemList` on the
  index. Canonicals for one article previously pointed at a redirecting
  extensionless URL — now the real `.html`.
- **Legacy alias pages** (`company/about`, `company/careers`, `company/privacy-policy`)
  are now `noindex, follow` with canonicals to the real pages, so they cannot compete
  with `/about.html` etc.
- All JSON-LD re-validated as parseable JSON after editing (no invented ratings,
  prices or reviews).

### Crawl paths
- 4 of 5 articles were missing from the sitemap; added. Sitemap rebuilt with
  `lastmod`, `changefreq` and priority (32 URLs, all resolving to real files).
- Articles now end with a visible "Related" strip linking the articles index, the
  relevant repair page and the service-request form — previously each article linked
  only to `/contact.html`.

### Sharing
- Full OG/Twitter cards added to the 11 pages that had none (previously only
  homepage, fleet and subpages had them), with `og:image:alt` + dimensions.
- `theme-color`, `apple-touch-icon`, and an SVG favicon (previously only a 71 KB PNG
  was declared) added site-wide.

---

## 3. Performance

- **Logo:** header/footer downloaded a 768×768 / **263 KB** WebP rendered at 56–58 px.
  Added `logo-128.webp` (7.1 KB) — a **97% reduction** on the image used by every page.
  The original file is still used by `og-image` consumers and remains in the repo.
- **Fonts:** dropped the unused `Inter 800` weight from the Google Fonts request on
  all 37 pages (the CSS never references 800 in the Inter family).
- **Preload:** hero photo and logo are preloaded with `fetchpriority="high"` on the
  homepage.
- Decorative logo images marked `alt=""` are now `decoding="async"`; the footer logo
  is `loading="lazy"`.
- Hero grid animates a pseudo-element instead of the masked grid layer (avoids
  repainting a masked, full-viewport element).

---

## 4. Accessibility

- **Skip link** ("Skip to main content") on every page, visible on focus.
- **`<main id="main-content">` landmark** added to all 34 content pages (previously
  only fleet/dispatch had one).
- Subpage breadcrumbs changed from `<div aria-label="Breadcrumb">` (invalid — ARIA
  labels on a div with no role) to `<nav aria-label="Breadcrumb">`, and the current
  crumb now carries `aria-current="page"`.
- Added `.visually-hidden` utility and a hidden keyword extension inside the homepage
  `<h1>` so the H1 reads "Your Roadside Repair Shop on Wheels — mobile truck, RV and
  heavy equipment repair in Panama City, Florida" to crawlers and screen readers while
  the visual design is unchanged.
- `:focus:not(:focus-visible) { outline: none }` so pointer users do not get a focus
  ring jump, while keyboard users keep the existing yellow ring.
- `thanks.html` dispatch bar moved inside `<main>` (it was outside any landmark); page
  is `noindex` for both Googlebot and all bots.

---

## 5. Validation performed

| Check | Result |
|---|---|
| JSON-LD parses on all 37 pages | ✅ |
| Sitemap well-formed XML, 32 URLs, all files exist | ✅ |
| HTML tag balance (custom parser, all 41 HTML files) | ✅ |
| No broken internal links | ✅ |
| Local server: home, hubs, subpage, article, new logo, sitemap → HTTP 200 | ✅ |
| `node --check assets/main.js` | ✅ |
| Every FAQ/schema claim traceable to visible on-page copy | ✅ |
| Reveal content visible with JS disabled or reduced motion | ✅ |

---

## 6. Still needs the owner / a deploy

1. **Analytics + Search Console:** no GA4/consent setup exists; add after choosing an
   analytics approach. Submit the refreshed `sitemap.xml` and request indexing for the
   17 subpages (they now have FAQs and unique metadata).
2. **Logo upgrade:** a properly cropped, transparent-background version of the real
   logo would remove the visible dark square edge next to the wordmark in the header.
3. **Review schema:** still intentionally absent — add `Review`/`AggregateRating` only
   with verified Google data and permission.
4. **Live form test:** use `POST-DEPLOY-CHECKLIST.md` and `BOOKING-SETUP.md`. The current
   wizard submits via the Cloudflare Pages Function at `/api/bookings` and shows inline
   success; it does not normally redirect to `thanks.html`.

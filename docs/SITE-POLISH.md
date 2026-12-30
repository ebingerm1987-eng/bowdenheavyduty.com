# Bowden Heavy Duty — Motion, SEO & Site-Polish Pass

**Date:** 2026-12-11
**Original audit branch:** `arena/6ff0c279-bowdenheavyduty-com` (from `main` @ `95947db`)
**Scope:** Site-wide review after earlier site audits. Adds a subtle motion
layer, closes remaining crawl/indexing gaps, fixes performance hot spots, and hardens
accessibility.

---

> **Current source note (updated 2026-12-30):** The experimental reveal and entrance effects described in this original work log were later removed. The unused `.fade-in`, `.reveal`, and `.stagger` marker classes and their redundant no-JavaScript reveal fallbacks have been removed from page markup; no page content depends on a reveal class or observer. The homepage/contact no-JavaScript booking-wizard guard remains. Subpage hero text is static on first paint. Reduced-motion preferences disable animations, transitions, smooth scrolling, and hover/active transforms. Decorative reading-progress, chapter-reveal, parallax, pointer-lit, and count-up behavior was removed in the 2026-12-30 optimization pass; remaining motion is limited to purposeful UI feedback. Red text accents and solid CTA backgrounds use contrast-checked palette values. Treat the dated entries below as historical unless they agree with current source.

## 1. Current motion and visibility policy

- No page section, card, photo, or text block is hidden pending an `IntersectionObserver` callback.
- Subpage headings do not depend on opacity entrance animations.
- Hover lifts are gated to appropriate input/motion preferences; decorative parallax, pointer highlights, and count-up code were removed rather than retained as reduced-motion-only effects.
- The hero status-dot pulse and FAQ open animation run only under `prefers-reduced-motion: no-preference`.
- The global reduced-motion stylesheet disables animation and transitions outright and removes hover/active transforms. Inactive wizard steps, the closed mobile menu, and the closed photo lightbox are intentional interactive states—not page content hidden by an entrance effect.

## 1a. Historical animation experiment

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
- Experimental hero-grid drift, hero-card float, and unused motion keyframes were removed; the static CSS hero grid remains as a non-animated texture, and the homepage lead image retains its explicit high-priority preload.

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

### Current repository audit (latest source)

The extended `scripts/site_audit.py` checks all 38 HTML files for local references and fragments; unique titles/descriptions, Open Graph and canonical consistency on indexable pages; image alt text, dimensions, loading and decoding attributes; JSON-LD syntax, business phone consistency and restricted review/rating schema; conversion links for fleet, DOT, preventive maintenance and RV service; visibility safeguards; and sitemap/redirect/deployment config rules. Latest run passed. This static audit does not replace browser or production checks.

### Historical results from the original pass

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
4. **Live form test:** use `POST-DEPLOY-CHECKLIST.md`. The homepage/contact service-request wizard is configured for Web3Forms; test both pages and confirm delivery in the intended inbox. Fleet inquiry and dispatch still call `/api/bookings`, which GitHub Pages does not run. `BOOKING-SETUP.md` documents Web3Forms plus the separate legacy Cloudflare backend.

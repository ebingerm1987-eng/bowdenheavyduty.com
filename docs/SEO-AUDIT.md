# Bowden Heavy Duty — Local SEO, Subpage & Forms Audit

> **Historical audit:** This document records the PR #12/Netlify-era state. Its form, hosting, sitemap-count, and branch notes below are not current deployment guidance. GitHub Pages is the configured static publisher; the owner confirms GoDaddy is registrar/DNS only. GitHub Pages does not execute the repository's Cloudflare Function, so the form/API backend is unverified. Use [`POST-DEPLOY-CHECKLIST.md`](POST-DEPLOY-CHECKLIST.md) for current host checks and treat [`BOOKING-SETUP.md`](BOOKING-SETUP.md) as legacy Cloudflare-only setup. The old Netlify `thanks.html` redirect assumptions are also superseded.

**Date:** 2026-12-11
**Branch:** `arena/1f94b56b-bowdenheavyduty-com` (includes PR #12, merged to `main` as `13b3037`)
**Scope:** Post-PR #12 audit of local SEO schema (AutoRepair / EmergencyService JSON-LD for Youngstown & Panama City, FL), service/repair subpage next steps & image alt text, and service-request forms + `thanks.html` flow.

> PR #12 ("Polish subpages, indexing, and brand identity") was already **MERGED** to `main` at audit start. This branch was fast-forwarded to include it before auditing. All fixes below are on this branch, uncommitted (saved automatically).

---

## 1. Local SEO Schema — AutoRepair / EmergencyService JSON-LD

### Finding: No structured data existed anywhere (critical gap)
- **Before:** 0 of 27 audited pages (`index.html`, `services.html`, `repairs.html`, `contact.html`, `about.html`, 8 service subpages, 9 repair subpages) contained any `application/ld+json`, `@context`, `schema.org`, `AutoRepair`, `EmergencyService`, or `LocalBusiness` markup.
- **Impact:** Google could not programmatically understand the business type, address (748 Greyhound Ln, Youngstown, FL 32466), geo, 24/7 hours, phone, or service area (Panama City, FL + Florida Panhandle). This directly limits Local Pack / map eligibility and rich-result potential.
- **Location targeting was inconsistent:** homepage title targeted Youngstown, FL; subpage meta descriptions targeted Panama City, FL. Both are correct (Youngstown = base, Panama City = service hub), but without schema there was no machine-readable reconciliation.

### Fix applied
- **`index.html`** — full `@graph` with:
  - `AutoRepair` + `EmergencyService` (dual `@type`) as the primary entity, `@id: https://bowdenheavyduty.com/#business`
  - Name, URL, `+1-850-740-8081`, email, description, postal address, geo (`30.37, -85.54` — Youngstown, matching the site's own coverage-map coordinates), `openingHours: Mo-Su 00:00-23:59`, `areaServed` (Panama City + Youngstown + Florida Panhandle + Bay/Gulf/Washington/Holmes/Jackson/Walton counties), `sameAs` (Facebook), founders (Kevin & Melony Bowden), and `hasOfferCatalog` (6 core services)
  - `WebSite` entity referencing the business as publisher
- **`services.html`, `repairs.html`, `contact.html`, `about.html`** — single-entity `AutoRepair`/`EmergencyService` JSON-LD with the same `@id` (consistent entity across pages; address, geo, hours, area served, phone).
- **All 17 service/repair subpages** — `@graph` with:
  - `Service` (page-specific name/description/URL, `provider: {"@id": ".../#business"}`, `areaServed`: Panama City + Youngstown + Florida Panhandle)
  - `BreadcrumbList` (Home → Services/Repairs → page)
- **Deliberately omitted** (no invented data): `priceRange`, `aggregateRating`/`reviewCount`, `FAQPage` (no visible FAQ content to match — schema must reflect visible content).

### Validation
- All 22 JSON-LD blocks parse as valid JSON with `https://schema.org` context (verified via `json.loads`).
- No duplicate `@id` conflicts; subpage `provider` correctly references the homepage business entity.

---

## 2. Service & Repair Subpages — Next Steps & Image Alt Text

### Finding A: Subpages had no content images (only logos)
- **Before:** Each of the 17 subpages contained exactly 2 `<img>` tags — both the header/footer logo (`bowden-heavy-duty-real-logo.webp`) with `alt=""`. There were **zero content images** per subpage.
- **Alt-text note:** The empty logo alt is actually *correct* (decorative logo inside a link with `aria-label`, and footer logo inside `aria-hidden`). The problem was not logo alt — it was the complete absence of illustrative imagery, which hurts both UX and image SEO.
- **Homepage/hubs were fine:** `index.html` (2 shop photos with descriptive alt), `services.html` (`equipment/truck.webp` with alt), `about.html` (25 images, mostly descriptive alt; the one `src=""` is the lightbox placeholder, not a broken content image).

### Fix applied
- Added one content image per subpage (existing shop photos, `1200×800`, `loading="lazy"`, `decoding="async"`), each with service-specific, location-inclusive alt text (37–81 chars). Examples:
  - `services/mobile-truck-repair.html` → `shop-008.webp`, alt *"Mobile heavy-duty truck repair in Panama City, FL — diesel truck serviced on site"*
  - `services/roadside-assistance.html` → `shop-011.webp`, alt *"24/7 emergency roadside assistance for trucks in Panama City, FL"*
  - `repairs/egr-dpf-repair.html` → `shop-017.webp`, alt *"Mobile EGR and DPF emissions repair in Panama City, FL"*
- All 17 image `src` paths verified to exist on disk.

### Finding B: Next steps were present but weak
- **Before:** Each subpage had a "Call or Request Service" card + a single "Request Service" button linking to generic `/contact.html`. No numbered steps, no response-time expectation, no "what to have ready" guidance. `services.html` had a good "How It Works" section (Call or Submit → We Dispatch → We Arrive → You're Rolling), but `repairs.html` and all subpages lacked an equivalent.
- **CTA friction:** Subpage buttons linked to `/contact.html` (top of page) instead of the form anchor `/contact.html#service-form`, forcing extra scrolling.

### Fix applied
- Added a **"How to Get Started"** 3-step section to all 17 subpages (1. Call or request service → 2. We confirm & dispatch → 3. We arrive & get you rolling), plus a **"What to have ready"** checklist (location, vehicle year/make/model, problem description; call immediately for emergencies).
- Fixed all subpage CTAs: `/contact.html` → `/contact.html#service-form` (both the nav "Service Request" button and the in-page "Request Service" button). `tel:+18507408081` links retained on every subpage.

### Finding C: Subpages were orphaned (no internal links)
- **Before:** `services.html` and `repairs.html` contained **zero links** to any `services/*.html` or `repairs/*.html` subpage. Subpages had no cross-links either. The only references were canonical tags (which pointed to redirecting URLs — see §4) and a partial sitemap. Google had almost no crawl path to these pages.
- **Fix applied:** Added "Detailed Service Pages" (8 links) to `services.html` and "Detailed Repair Pages" (9 links) to `repairs.html`, each card linking to the corresponding `.html` subpage with a short description. Verified: 8/8 service links, 9/9 repair links resolve to existing files.

### Finding D: Missing social/OG meta on subpages
- **Before:** Only `index.html` had Open Graph / Twitter Card tags. All subpages and hubs had none.
- **Fix applied:** Added full OG (`type`, `title`, `description`, `url`, `image`, `site_name`, `locale`) + Twitter Card (`summary_large_image`) to all 17 subpages, using each page's title/description and the shared `og-image.png`.

---

## 3. Service Request Forms & `thanks.html` Flow

### Finding: Netlify Forms structure was correct, but the two forms were inconsistent
- **Before (both forms structurally sound):** `data-netlify="true"`, `netlify-honeypot="bot-field"`, hidden `form-name`, `method="POST"`, `action="/thanks.html"` — all present on both `index.html` (`service-request`) and `contact.html` (`contact`). No JS intercepts submission (only the coverage ZIP checker and GPS buttons use JS), so the native Netlify → `thanks.html` redirect flow is intact. No duplicate IDs, all labels correctly `for`-linked.
- **Inconsistencies found:**
  1. **Required fields diverged:** `index.html` required `service_needed` + `location`; `contact.html` required neither — allowing incomplete dispatch requests from the contact page.
  2. **Field names diverged:** `index.html` used `issue_description` (+ `preferred_time`); `contact.html` used `message` (no `preferred_time`) — complicating Netlify notification handling.
  3. **No `autocomplete` attributes** on name/phone/email (minor UX).
  4. **No `aria-required`** on required fields (minor a11y).
  5. **Contact labels lacked `*` indicators** for service/location (since they weren't required).

### Fix applied
- **`contact.html`:** Added `required` + `aria-required="true"` to `cf_service` and `cf_location`; added `*` to their labels; renamed `message` → `issue_description` (matching `index.html`); added `autocomplete="name|tel|email"`; added `aria-required` to name/phone.
- **`index.html`:** Added `autocomplete` + `aria-required` to name/phone/email/service/location (required attributes were already correct).
- **Coverage ZIP checker** (both pages): Verified `method="get"`, `novalidate`, JS `preventDefault` + ZIP validation + distance messaging — works independently of the service-request forms. No changes needed.
- **GPS "Share Current Location" buttons:** Verified explicit-click-only, populates the location field, shared only on submit — privacy copy is accurate. No changes needed.

### Finding: `thanks.html` had no H1 and thin next-steps copy
- **Before:** Heading was `<h2>Message Received</h2>` (page had 0 H1s). Copy said only "Your message has been submitted." Correctly `noindex, follow` and excluded from sitemap (verified — not in sitemap, correct).
- **Fix applied:** Changed heading to `<h1>` (kept `id="ty-heading"` so `aria-labelledby` still works); expanded confirmation copy with **"What happens next"** (dispatch confirms → dispatch time + scope → tech comes to your rig; call if no quick reply). Emergency `tel:` prompt, dispatch/email/address summary, and Back to Home / All Services / Call Now buttons retained.

### Flow verification (static)
- Both forms POST to `/thanks.html` with Netlify Forms attributes → on successful submission Netlify redirects to `thanks.html`. `thanks.html` renders (200 via local preview), has H1, noindex, tel link, and next-steps copy. **Live submission testing still required** (see §6).

---

## 4. Additional SEO Fixes (sitemap, canonicals, redirects)

### Finding: Sitemap was incomplete and pointed to redirects
- **Before:** 16 URLs; 14 of 17 subpages missing. The 3 subpage URLs present were extensionless (repair and service paths without `.html`) — which `netlify.toml` 301-redirects to hub anchors (`/repairs.html#...`, `/services.html#...`), so the sitemap listed redirecting URLs.
- **Fix applied:** Sitemap now has **30 URLs**. Added all 14 missing subpages; converted all subpage + 3 article URLs to `.html` (always resolves; extensionless only works with pretty-URL hosts). `thanks.html` correctly remains excluded (noindex). Validated as well-formed XML; every URL maps to an existing file.

### Finding: Subpage canonicals pointed to redirecting URLs
- **Before:** All 17 canonicals were extensionless (e.g., `https://bowdenheavyduty.com/services/mobile-truck-repair`), which `netlify.toml` redirects to `/services.html#mobile-truck`. Canonical must be the final URL, not a redirect.
- **Fix applied:** All 17 canonicals changed to `.html` (matching actual files). The legacy extensionless redirects in `netlify.toml` were left untouched (they handle old bookmarks by sending to hub anchors; the `.html` subpages are the canonical detailed pages).

### Finding: Hub pages lacked LocalBusiness signals (fixed in §1)
- `services.html`, `repairs.html`, `contact.html`, `about.html` had no schema. Added consistent `AutoRepair`/`EmergencyService` entities (same `@id`).

### Not changed (intentional)
- `careers.html`, `privacy.html`, `terms.html`, `reviews.html`, `thanks.html` have no JSON-LD — appropriate (not local-business landing pages; no invented `Review`/`AggregateRating` data).
- `about.html` lightbox `<img src="">` left as-is (JS sets `src` on open; not a broken content image).
- `netlify.toml` redirects left as-is (legacy URL handling; see above).

---

## 5. Validation Summary

| Check | Result |
|---|---|
| JSON-LD valid JSON (22 blocks) | ✅ Pass |
| Sitemap valid XML, 30 URLs, all resolve to files | ✅ Pass |
| Canonicals match actual `.html` files (17/17) | ✅ Pass |
| Subpage images exist + descriptive alt (17/17) | ✅ Pass |
| Next steps + `#service-form` CTA + `tel:` on all subpages (17/17) | ✅ Pass |
| Hub linking (8 services + 9 repairs) | ✅ Pass |
| Forms: Netlify attrs, honeypot, `form-name`, required aligned, `issue_description` standardized | ✅ Pass |
| `thanks.html`: H1, noindex, next-steps, tel link | ✅ Pass |
| HTML tag balance + no duplicate IDs (23 modified HTML files) | ✅ Pass |
| Local preview: index/subpage/thanks/sitemap/image all HTTP 200; JSON-LD + next-steps served | ✅ Pass |

**Files changed (24):** `index.html`, `services.html`, `repairs.html`, `contact.html`, `about.html`, `thanks.html`, `sitemap.xml`, 8× `services/*.html`, 9× `repairs/*.html`.

---

## 6. Manual Follow-Ups (require deployment / owner action)

1. **Test live form submissions** on the deployed site (both `index.html` and `contact.html` forms): confirm submissions appear in Netlify Forms, notifications arrive, and the browser lands on `/thanks.html`. Confirm the two forms (`service-request`, `contact`) are both detected after deploy.
2. **Confirm hosting platform:** repo contains `netlify.toml` (Netlify Forms assumed), but PR #12 checks showed a Cloudflare Workers build. If the live site is on Cloudflare (not Netlify), `data-netlify` forms will not submit — a form backend (e.g., Workers handler, Formspree) would be needed. Verify where `bowdenheavyduty.com` is actually served.
3. **Resubmit sitemap** in Google Search Console (`https://bowdenheavyduty.com/sitemap.xml`) and request indexing for the 17 subpages now that they are linked from hubs.
4. **Validate schema** in Google Rich Results Test / Schema Markup Validator for `index.html` and one subpage after deploy.
5. **Optional:** Add `Review` schema to `reviews.html` only if/when verified Google review data (with permission) is available — do not invent ratings.

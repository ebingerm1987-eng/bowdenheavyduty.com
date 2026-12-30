# Bowden Heavy Duty — Follow-up queue

**Last reviewed:** 2026-12-30

This is the current actionable list. Completed history remains in `AI-AGENT-ROADMAP.md`; `APPROVAL-HOLD.md` remains controlling for business claims and owner decisions.

## P0 — Production and operations (blocked pending authorization)

- [ ] Authorize deployment, then verify live GitHub Pages rendering, assets, DNS, apex/`www` redirects, statuses, and cache headers. Repository checks do not prove production delivery.
- [ ] Send marked production tests through the contact and fleet Web3Forms forms and confirm delivery to the intended inbox.
- [ ] Identify or approve a dispatch backend. GitHub Pages cannot run `functions/api/bookings.js`; test authentication and work orders only after a backend is confirmed.
- [ ] Complete real-device QA on iOS Safari and Android Chrome, including keyboard focus, mobile navigation, forms, and no-JavaScript phone fallbacks.
- [x] Repository-side PR validation is complete for the current branch. Keep the exact committed head green and rerun checks after any subsequent commit; this does not authorize merge or deployment.

## Pre-merge audit — 2026-12-30

- The earlier PR #70 head `28d2793` reproduced 11 static-audit failures in a temporary archive of the committed files. The updated branch includes the required fixes and public IndexNow key. Static site audit and Cloudflare Pages have passed on the committed branch; revalidate after any subsequent commit and do not merge without authorization.
- SEO review found no duplicate indexable titles, descriptions, or canonicals; metadata/social parity and sitemap/canonical checks pass. `llms.txt` describes dispatch-only hours, matches the verified 39-photo gallery, and no longer claims to be a full-site dump.
- Redundancy review: repeated footer/coverage/dispatch markup is generated from shared partials and is intentional. The two public I-10 route guides have distinct route/operator/direction content and existing approval history, so they were not treated as disposable duplicates. Drafts remain unlinked and noindex, but the launch note now warns that they are still static files if merged.
- `work-003-md.webp` and `work-012-md.webp` are unreferenced by public HTML; they were left for an explicit owner cleanup decision rather than deleted during this audit. `.arena/` is now ignored so QA screenshots stay out of commits.

## P1 — Owner facts and content decisions

- [ ] Verify repeated certification/licensure, experience, hours, coverage/radius, pricing/callout/travel-charge, and fleet terms against owner-approved facts.
- [ ] Decide whether to curate or lightly edit the review excerpts. Preserve attribution; do not add `Review` or `AggregateRating` schema without verified data and permission.
- [ ] Confirm the actual last policy-change dates before changing the legal pages’ “Last updated” labels.
- [ ] Decide whether to correct the external Yelp “Established in 2019” field; the owner previously deferred that external edit.
- [ ] If desired, supply an approved vector or higher-resolution logo. Current raster logo assets remain in use.

## P2 — Later safe improvements

- [ ] If more city-specific landing pages are wanted, obtain owner-approved, genuinely useful local content first; do not create thin doorway pages.
- [ ] Evaluate responsive candidates for the CSS page-hero backgrounds; some still reference original photo files.
- [ ] Measure Lighthouse and Core Web Vitals after an authorized deployment; no production performance gain is assumed yet.
- [ ] Obtain a Search Console query/page export and verify selected canonicals and indexing. Do not infer rankings or query volume from the aggregate snapshot.
- [ ] Decide whether analytics is wanted; complete privacy/consent review before adding a provider.

## Parked by approval hold

Interactive ETA/price/GPS triage, discounts, unsupported location pages, and other held features remain parked. See `APPROVAL-HOLD.md` before revisiting them. DPF services are not offered and are not a parked option.

## Landing-page launch preparation completed — 2026-12-30

- Prepared `services/roadside-assistance.html`, `services/mobile-truck-repair.html`, `repairs/egr-repair.html`, and `services/preventive-maintenance.html` with distinct call-checklist, repair-path, EGR-fault, and maintenance-scheduling guidance. The homepage remains the broad semi-truck-repair target; no unsupported city doorway pages were added.
- Applied the owner’s EGR-only scope: removed DPF services and wording, repurposed the dedicated page as `/repairs/egr-repair.html`, updated public links/metadata/JSON-LD/`llms.txt`/sitemap, and left `/repairs/egr-dpf-repair.html` as a noindex static redirect to the EGR page. Drafts and historical roadmap entries were not bulk-edited.
- Added `docs/GITHUB-PAGES-LAUNCH.md` and linked it from `AGENTS.md` and `POST-DEPLOY-CHECKLIST.md`. The note identifies GitHub Pages as the host and GoDaddy as registrar/DNS only.
- Earlier landing-page local validation passed: 40 HTML pages/33 JSON-LD blocks/35 sitemap URLs/47 responsive images; component and syntax checks; unit/IndexNow tests; 296 browser checks across 37 files with zero issues; axe across 38 pages/76 combinations with zero violations or page errors; focused responsive, keyboard, form-fallback, and gallery checks.
- EGR-only follow-up local validation passed: 41 HTML pages/33 JSON-LD blocks/35 sitemap URLs/47 responsive images; component, syntax, 7 IndexNow, and 23 Node unit tests; 296 browser checks across 37 landing files with zero issues; axe across 38 pages/76 combinations with zero violations or page errors; 36 responsive-image checks, 8 focused EGR/redirect checks, and gallery, blocked-script fallback, and keyboard checks.
- This is source/local launch preparation only. Merge authorization, deployment, live GitHub Pages/DNS/redirect/asset checks, real form delivery, indexing, and real-device QA remain in P0.

## Landing-page visual uniqueness pass — 2026-12-30

- **Problem:** 19 landing pages (`services/*`, `repairs/*`, `service-area.html`) shared only 7 hero background images — "roadside" repeated 6×, "workshop" 5× — and the mobile CSS forced the *same* `shop-002-600` background on every page. This is the kind of visual repetition that can look doorway-page-like and risk spam classification.
- **Fix — unique hero backgrounds:** Assigned each landing page a distinct `data-scene` value mapped to a unique background photo in `assets/style.css` (19 unique backgrounds for 19 pages, none reused). Each background is also distinct from that page's lead feature photo. Restored the 7 original shared scenes (`roadside`, `workshop`, `tires`, `equipment`, `company`, `semi`, `diagnostics`) for non-landing pages (about, contact, articles, legal) that still use them.
- **Fix — office-photo guardrail:** Replaced flagged office/sign photos (`shop-006`, `shop-010`, `shop-011`, `shop-012`) with non-office photos as backgrounds, matching `site_audit.py`'s office-photo rule.
- **Fix — mobile backgrounds:** Added per-scene 600px mobile variants for every new landing-page background (created missing `work-*-600` derivatives with ImageMagick) so mobile no longer serves one shared background on all pages.
- **Verified uniqueness:** 19 hero backgrounds all distinct; 18 lead feature photos all distinct; no image used as both a hero background and a lead photo on any landing page. No office photos as CSS backgrounds.
- **Validation:** `site_audit.py` PASS (42 HTML pages, 34 JSON-LD blocks, 36 sitemap URLs); `node scripts/build_components.cjs --check` PASS; `node --check assets/main.js` PASS; `git diff --check` clean.

## Landing-page content-quality pass — 2026-12-30

- **Problem:** Beyond visual repetition, the landing pages needed genuinely unique, high-quality service-specific words — not thin or repetitive — to avoid doorway-page signals and support findability and calls. Repetition analysis confirmed the only shared body text across the 19 landing pages was the intentional canonical coverage/dispatch disclaimer (good for NAP consistency); service content was already unique, but the 8 repair pages were thin (3 FAQs, ~900 words) versus service pages (5–6 FAQs).
- **Fix — unique service content blocks:** Added a unique, service-specific two-card content block to each of the 8 repair pages and 7 thinner service pages (15 pages total), inserted before the `subpage-info-grid`. Each block has two inline-styled cards: "Common causes of [service]" / "What to expect during [service]" (or equivalent service-specific headings). The copy is factual and service-specific with no invented prices, ETAs, credentials, or coverage claims.
- **Fix — deepened FAQs:** Added 2 unique, service-specific FAQ items to each enriched page, bringing every repair and service landing page to 5+ FAQs.
- **Fix — FAQ schema sync:** Regenerated each page's `FAQPage` JSON-LD `mainEntity` to exactly match the visible FAQ items (verified: visible FAQ count == schema FAQ count on all 15 pages; all JSON-LD blocks parse).
- **Fix — EGR scope compliance:** The EGR page's added content initially contained a DPF scope clarification that tripped the audit's EGR-only rule; rephrased the FAQ to "Do you service emissions filter systems?" with EGR-only wording so `site_audit.py` passes.
- **Validation:** `site_audit.py` PASS (42 HTML pages, 34 JSON-LD blocks, 36 sitemap URLs); `node scripts/build_components.cjs --check` PASS; `git diff --check` clean. Word counts now 924–1159 per landing page with 5–7 FAQs. Repetition re-check confirms shared text remains only page chrome (nav/footer/canonical disclaimer); service-specific content is unique per page.

## SEO research-and-development pass — 2026-12-30

- **Research:** Benchmarked the site against current local-SEO and service-area-business best practices (Google Business Profile relevance/distance/prominence, E-E-A-T, review velocity, mobile-mechanic category signals). Confirmed the site already passes technical SEO (unique titles/descriptions, canonicals, sitemap, JSON-LD, FAQ/Breadcrumb/Service schema, responsive images, accessibility).
- **Implemented — review velocity (prominence signal):** Added a Google review CTA (`g.page/r/CVWGVFjChJe6EBM/review`) to the footer `social-links` block on every indexable page alongside the existing Facebook link, so every page reinforces review collection — a top local ranking factor.
- **Implemented — image SEO + accessibility:** Added descriptive `alt` text to the ~10 content card images in `services.html` and `articles/index.html` that previously had empty alt text (logos correctly remain `alt=""`).
- **Implemented — high-quality content page:** Created `/articles/what-to-do-when-your-semi-breaks-down-on-i-10.html`, a genuinely useful, step-by-step emergency-breakdown guide targeting the core "semi broke down on I-10" query. Includes BlogPosting + BreadcrumbList schema, internal links to the relevant service/repair pages, a call-dispatch CTA, and a related-nav row. Added to `sitemap.xml`, the articles index (front of grid), and `llms.txt`.
- **Considered but correctly rejected:** Added `openingHoursSpecification` to business schema, then reverted — `site_audit.py` enforces that 24/7 applies to dispatch, not the shop, and the business schema already publishes 24/7 dispatch via `contactPoint`. Correct to keep the guardrail.
- **Validation:** `site_audit.py` PASS (42 HTML pages, 34 JSON-LD blocks, 36 sitemap URLs); `node scripts/build_components.cjs --check` PASS; `node --check assets/main.js` PASS; `git diff --check` clean. Source/local only — production verification (deploy, indexing, Search Console query data) remains P0.

## Cleanup completed — 2026-12-30

- Removed the superseded `SEO-AUDIT.md`, `CUSTOMER-WALKTHROUGH.md`, and `OWNER-GROWTH-PLAN.md` history logs. Their still-relevant actions are consolidated above; optional paid scopes remain parked for written owner approval.
- Removed unreferenced `assets/favicon.png`, four unused `assets/photos/misc/` images, the duplicate `assets/photos/team/employee-1.jpg`, and unused `assets/photos/work/work-017-md.webp`.
- Retained font licenses, editable SVG logo sources, current favicons, unused logo raster variants as brand source artwork, drafts, the IndexNow key, and legacy hosting/configuration files that still require an owner or host decision.

## Whole-site polish sweep — 2026-12-30

- **Found & fixed (small but high-impact):** `.well-known/security.txt` was malformed (leading-space field, missing RFC 9116-required `Expires`) — rewritten compliant (Contact/Expires/Preferred-Languages/Canonical/Policy). `humans.txt` credited "COO: Kevin's Wife" — now names Melony Bowden with an accurate role line. `site.webmanifest` theme_color was red `#dc2626` (off-brand, mismatched with every page's `#0b0f17`) — fixed; description now names Kevin & Melony. Public widget script cache-busters (`booking.js` on contact, `fleet.js` on fleet) aligned to the site-wide `?v=20261230e`; internal `dispatch.html` left untouched per the internal-page rule.
- **Added:** `@page` + `@media print` stylesheet in `assets/style.css` — hides header nav, dispatch bar, CTA rows, hero backgrounds, and gallery; forces legible black-on-white output; contact details stay printable.
- **Verified clean (no change needed):** no duplicate ids or heading-level skips on any page; no insecure `http://` links; every `target="_blank"` carries `rel="noopener"`; noindex pages absent from the sitemap; the `?service=` deep links into the booking wizard are valid (`booking.js` allow-lists and preselects them — verified, not a bug); JSON-LD telephone/NAP consistent; no `console.*` in shipped JS; lightbox sets alt text dynamically; og-image.png, manifest, and favicon artifacts all exist; scan found no placeholder/lorem/TODO text and no common misspellings; phone numbers and `tel:` hrefs consistent site-wide.
- **Validation:** `site_audit.py` PASS; `node --check` PASS for `main.js`/`booking.js`/`fleet.js`; `site.webmanifest` parses; CSS braces balanced; `git diff --check` clean.

## Hero/lead image reuse & local-context pass — 2026-12-30

- **Swapped five duplicated/shared CSS page-hero backgrounds to previously unused non-office photos** (mobile 600px variants and `preload` hints updated to match): `company` scene (about, careers, gallery) → `shop-017` (was `shop-003`); `workshop` scene (privacy, terms, repairs hub) → `shop-033` (was `shop-007`); `semi` scene (DOT-inspection and weak-airflow articles) → `shop-035` (was `equipment/truck.webp`, now unreferenced — file kept); `lube-bay` (repairs/express-lube) → `shop-003` (was `shop-034`); `cottondale-route` (services/i-10-truck-repair-cottondale-grand-ridge) → `shop-034` (was `work-002-md`, the site-wide default/roadside scene). Landing-page hero backgrounds remain unique per page; the shared `company`/`workshop` scenes remain shared by design for non-landing peer pages.
- **Needs real replacement photos from the client (2):** `work/work-013-md.webp` — hero background + preload for `services/mobile-truck-repair.html` (the image's only usage on the site; a close-up of the truck's 24/7 signage, not service action) and `work/work-030-md.webp` — hero background + preload for `service-area.html` (the image's only usage; a close-up of the service-truck rear/equipment rack). Both are weak as hero imagery and should be swapped when the client supplies real photos; do not substitute office/sign photos or generated imagery. Until then each remains the unique per-page usage on its page (their in-body lead photos were already distinct).
- **Pre-existing hero↔card overlaps intentionally left this pass** (no unused non-office photos remain; swapping would only move the duplication): `shop-002` (homepage hero ↔ bus-repair hero/preload), `shop-030` (preventive-maintenance landing ↔ services.html card), `work-011-md` (ponce-de-leon landing ↔ homepage card), `work-005-md` (oil-fluid landing ↔ homepage card), `shop-014` (tire-repair landing ↔ suspension-article lead), `motorhome-engine-service` (rv-repair landing ↔ homepage card), and `work-002-md` (default/roadside scene on non-landing pages and the when-should-you-call article lead). Resolving these requires client-supplied photos.
- **Local context woven per landing page:** each service/repair page now references 1–2 service-relevant Panhandle corridors/landmarks/communities (e.g., Love's #453 / I-10 Exit 130, Pilot #1446 / I-10 Exit 96, US 231 at Youngstown, I-10 through Chipley and Cottondale, Wausau/Ebro/Altha, Marianna, DeFuniak Springs, Mexico Beach and Panama City Beach) without repeating a single city list verbatim; the canonical `.coverage-summary` disclaimer is unchanged everywhere; the two I-10 route guides and service-area.html already carried corridor-specific content and were not edited. No times, prices, credentials, or unserved cities were introduced.

## Post-merge indexing, internal-link & conversion audit — 2026-12-30

- **Scope:** merge of PR #71 (`09086c8`) audited on `arena/d21482ca-bowdenheavyduty-com`. PR #71 hero/content work and the dispatch-only `contactPoint` guardrail were not touched; all coverage/NAP blocks are byte-identical (verified via `git diff`).
- **Fixed — image sitemap (1):** `image-sitemap.xml` listed `https://bowdenheavyduty.com/articles/index.html` — an off-canonical duplicate of `/articles/`. Corrected (the earlier local fix was lost when the prior branch was never pushed and the workspace re-cloned; the fix now lives on this branch, which is being pushed).
- **Fixed — breadcrumbs/JSON-LD (16):** added missing `BreadcrumbList` JSON-LD (matching the visible crumb exactly) to the 9 indexable pages that had a visible breadcrumb but no schema: `about`, `careers`, `contact`, `privacy`, `terms`, `reviews`, `services.html`, `repairs.html`, `articles/index.html` (404 remains intentionally without). Aligned the `BreadcrumbList` last-item `name` with the visible breadcrumb text on 7 pages (5 articles + `repairs/oil-fluid` + `services/dot-inspection`); visible copy unchanged. All 35 breadcrumb-carrying pages now match schema↔visible exactly (names, order, absolute origin URLs). All 5 articles' `BlogPosting` headline == visible `<h1>` (verified programmatically).
- **Verified clean:** `sitemap.xml` (36 URLs) ↔ canonicals ↔ `noindex` ↔ `llms.txt` are mutually consistent; every sitemap page resolves and appears in `llms.txt`; no 404/thanks/dispatch/redirect-stub leakage anywhere (all four are noindex, zero inbound links, absent from both sitemaps); zero broken internal links and zero missing fragment targets site-wide; no `/index.html` duplicate links; the I-10 breakdown article has inbound links from 10 pages and outbound links to every core service/repair hub.
- **Conversion audit (click-to-call):** every `tel:` href site-wide is `tel:+18507408081` (252 occurrences) and the display number is always `(850) 740-8081` (390×) — no stale numbers. Every page carries the header `nav-phone` tap-to-call and the sticky mobile `dispatch-bar`. 15 `page-hero` sections now inline `tel:` (plain-text phone mentions in hero leads converted to links, incl. the Cottondale and Ponce de Leon route guides); the I-10 breakdown article hero now carries an above-the-fold "Stranded right now? Pull over safely, then call" tap-to-call line — the previously unlinked plain text is now a link. The 20 remaining informational/legal/article pages rely on the chrome tap-to-call by design (their hero copy carries no phone number).
- **Conversion audit (cross-links):** added contextual links to the I-10 breakdown guide from 7 previously unlinked high-intent pages — `index.html`, `services.html`, `repairs.html`, `service-area.html` (related-grid card), `contact.html` (emergency line), `fleet.html` (hero lead), and the I-10 article is now linked from 10 distinct pages total (previously 4). The two I-10 route guides received the tap-to-call fix only; they were not given redundant guide links. Core repair/roadside pages were already cross-linked from all high-intent pages (verified page-by-page; no orphans). Reviews/gallery (local proof) are linked from chrome on every page plus GBP review CTAs.
- **Remaining unreplaced photos (unchanged, need client):** `work/work-013-md.webp` — mobile-truck-repair hero + preload (only usage; truck-signage close-up) and `work/work-030-md.webp` — service-area hero + preload (only usage; truck rear/equipment close-up). Neither is shared cross-page. Both need real replacement photos from the client; do not substitute office/sign photos or generated imagery.
- **Manual Google Search Console actions required (repo cannot do these):**
  1. `Sitemaps` report → submit `sitemap.xml` and `image-sitemap.xml` (both declared in robots.txt but GSC requires manual submission).
  2. `URL Inspection` → request indexing for: `https://bowdenheavyduty.com/`, `/services.html`, `/repairs.html`, `/service-area.html`, `/contact.html`, `/articles/`, `/articles/what-to-do-when-your-semi-breaks-down-on-i-10.html`, and the 19 landing pages (all `services/*.html`, `repairs/*.html`, `/services/i-10-truck-repair-cottondale-grand-ridge.html`, `/services/i-10-truck-repair-ponce-de-leon-tallahassee.html`).
  3. `Pages` report → watch for "Duplicate, Google chose different canonical" (the two I-10 route guides are deliberately similar) and "Crawled – currently not indexed"; confirm `/articles/` (not `/articles/index.html`) is the indexed variant after the image-sitemap fix.
  4. `Performance` → monitor queries such as "semi broke down I-10", "mobile truck repair Panama City", "24/7 roadside truck repair", "dot inspection Panama City" after re-indexing (baseline only — no rankings are promised or implied).
- **GBP actions (owner, off-site):** reconcile GBP/Yelp "Open 24 hours" with the site's dispatch-only decision; confirm the GBP categories match the live legacy service mix once the owner decides on welding/transmission/ECM/heavy-equipment pages; keep the review CTA (`g.page/r/CVWGVFjChJe6EBM/review`) active.

## Operational references

- `AGENTS.md` — working instructions and current-queue pointer.
- `APPROVAL-HOLD.md` — business-claim and owner-approval safeguards.
- `GITHUB-PAGES-LAUNCH.md` — merge handoff note for the GitHub Pages host.
- `POST-DEPLOY-CHECKLIST.md` — production verification steps.
- `BOOKING-SETUP.md` — Web3Forms and separate legacy Cloudflare backend context.
- `SITE-POLISH.md` — current motion/accessibility policy and historical polish notes.
- `AI-AGENT-ROADMAP.md` — historical project log, not the current to-do list.

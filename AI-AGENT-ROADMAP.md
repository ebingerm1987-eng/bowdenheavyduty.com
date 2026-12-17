# Bowden Heavy Duty — AI Agency Roadmap

**Purpose:** A persistent, prioritized work queue for coding agents acting as a small web agency for Bowden Heavy Duty. Use this file when the owner gives a broad prompt rather than naming a specific task. The goal is more qualified emergency calls and service requests, backed by a trustworthy, accessible, fast, and operationally reliable site—not change for change's sake.

**Last reviewed:** 2026-12-17 — on-page SEO and route structured-data update
**Source of current business direction:** The owner confirms that Bowden provides truck breakdown service from Pensacola to Tallahassee, including Cottondale, Grand Ridge, and Ponce de Leon. Dispatch still confirms call-specific availability and ETA. Do not turn the ZIP/radius estimate into a service-availability decision.

## How agents should use this roadmap

- Read [`AGENTS.md`](AGENTS.md) before making changes. For generic prompts, take the highest-priority **NEXT** item that is not blocked and make progress on it.
- A task is **DONE** only when source changes and the required checks are complete. Mark production/deployment verification separately; repository checks do not prove that GitHub Pages/GoDaddy is serving the latest files, form notifications, or dispatch process work.
- Update statuses and notes here after each roadmap task. Keep work on the current Arena branch; update an existing open PR for that branch instead of creating a duplicate.
- Explicit new owner instructions override this proposed order. Ask before making a factual or commercial commitment that the owner hasn't approved.

## Operating snapshot

- **Platform (verified 2026-12-14):** GitHub Pages is configured for legacy branch publishing from `main` at `/`, with custom domain `bowdenheavyduty.com` and HTTPS enforced; the Pages API and latest Actions runs report successful builds. The owner confirms GoDaddy is registrar/DNS only and points the domain to GitHub Pages; DNS records were not independently inspected. Current metadata, JSON-LD, robots.txt, and sitemap use the configured apex as the canonical origin. GitHub Pages serves static files only and does not run `functions/api/bookings.js`.
- **Core conversion paths:** emergency call (`tel:+18507408081`), homepage/contact service-request wizards, and fleet inquiry.
- **Current local focus:** 24/7 mobile heavy-duty truck and trailer breakdown service from Pensacola to Tallahassee, including Cottondale, Grand Ridge, and Ponce de Leon.
- **Main source files:** `index.html`, `services.html`, `repairs.html`, `contact.html`, `fleet.html`, `assets/main.js`, `assets/style.css`, and individual pages in `services/` and `repairs/`.
- **Current safeguards:** `scripts/site_audit.py`, `.github/workflows/site-integrity.yml`, `POST-DEPLOY-CHECKLIST.md`, `BOOKING-SETUP.md`, and `APPROVAL-HOLD.md`.
- **Guidance sync:** The owner-confirmed Pensacola-to-Tallahassee service area is now mirrored in `llms.txt`, `APPROVAL-HOLD.md`, and the coverage section of `POST-DEPLOY-CHECKLIST.md`. The rest of the older audit/checklist history should still be treated as historical until source-checked.

## Prioritized work queue

Status vocabulary: **NEXT** = recommended next coding task; **READY** = actionable after NEXT; **BLOCKED** = needs owner/production input; **DONE** = completed and validated; **PARKED** = intentionally deferred.

### A1 — Reconcile the new I-10 focus across project guidance and crawler copy

- **Priority:** P0
- **Status:** DONE — synchronized `llms.txt`, `APPROVAL-HOLD.md`, and the coverage section of `POST-DEPLOY-CHECKLIST.md`; checks passed.
- **Files:** `llms.txt`, `APPROVAL-HOLD.md`, `POST-DEPLOY-CHECKLIST.md`; possibly the summary in `SEO-AUDIT.md` if it still represents current copy.
- **Why:** Before this sync, the public pages prioritized I-10 between Pensacola and Tallahassee while older checklist/crawler guidance described those corridor claims as obsolete. The internal source of truth now distinguishes the owner-directed route focus from unverified radius, availability, and ETA claims.
- **Acceptance criteria:**
  - Update the AI-crawler summary to the owner-directed I-10 priority and named communities.
  - Retain the distinction between corridor priority and dispatch-confirmed availability/ETA.
  - State clearly that the Youngstown-centered ZIP/radius estimate is approximate and does not determine service availability.
  - Mark old “do not add corridor” guidance as superseded for this specific owner-approved route, while keeping all unrelated approval holds intact.
  - Keep deploy checklist language synchronized with current public copy; don't imply that a service area, radius, or dispatch promise was independently verified by code.
- **Validation:** `python3 scripts/site_audit.py`; check source/docs for contradictory I-10 statements and verify the current owner-approved wording is represented consistently.

### A2 — Production launch and emergency lead-path verification

- **Priority:** P0 — deployment/lead-path verification
- **Status:** DONE for the reported production issue per owner confirmation after PR #41 merged and the Pages build completed. This task adds regression guards; the production confirmation is owner-reported, not an independent browser audit.
- **Files:** `POST-DEPLOY-CHECKLIST.md`, `BOOKING-SETUP.md`, `CNAME`, GitHub Pages settings, GoDaddy DNS.
- **Hosting finding (2026-12-14):** GitHub Pages publishes legacy `main:/` at `bowdenheavyduty.com` with HTTPS enforced. The owner confirms GoDaddy is registrar/DNS only and points the domain to GitHub Pages. Earlier reports showed blank subpages and an intermittently missing home image; later screenshots showed `/services.html#rv-repair` working. PR #41 added `.nojekyll` and eager loading for the first two homepage service-card photos. The Pages API later reported `status=built` for merged commit `89336f3a42b1fe179b9b7b32b34ec3a8f225c9ae`, after which the owner confirmed the issue fixed. The referenced pages/assets existed in the published source commit, so source presence alone was not sufficient evidence of visual delivery.
- **Regression guards (this branch):** `scripts/site_audit.py` now fails if `.nojekyll` or a core page/content marker is missing, if the homepage loses its `.html` links to services/repairs/careers/fleet, if any of the five service-card image paths or responsive hero candidate is removed, if those critical WebPs lose their RIFF/WEBP signatures, or if the hero/first two service-card images revert from eager loading. The `site-integrity` workflow runs this audit for every PR to `main` and every push to `main`.
- **Repeat after future visual/deployment changes:** Open `/`, `/services.html`, `/repairs.html`, `/careers.html`, and `/fleet.html` in a real browser; confirm headings are visible, click primary navigation, inspect the console/network for failures, and verify the hero plus service-card images render with `image/webp`. Do not infer browser success from local file existence or a successful Pages build.
- **Separate backend follow-up:** the homepage/contact service-request wizard is configured to submit directly to Web3Forms; marked end-to-end inbox tests remain necessary. The fleet form and dispatch dashboard still depend on `/api/bookings`, which GitHub Pages does not run. These flows remain unverified. Do not change DNS or reintroduce Cloudflare assumptions.

### A5 — GitHub Pages route, canonical-host, metadata, and documentation audit

- **Priority:** P0 — completed source audit; production DNS/browser confirmation remains open
- **Status:** DONE for repository/Pages-configuration checks (2026-12-14). GitHub Pages API reports legacy publishing from `main:/`, apex custom domain `bowdenheavyduty.com`, HTTPS enforced, and successful build; the latest Pages and site-integrity Actions runs passed.
- **Findings/fixes:** Confirmed production navigation and sitemap use real `.html`/directory-index files, not Cloudflare clean-URL assumptions. Normalized current canonical, Open Graph, JSON-LD, `robots.txt`, and sitemap origins to the apex listed in `CNAME`/Pages API. Marked root `_redirects` and `netlify.toml` as alternate-host-only; GitHub Pages ignores them, so they cannot implement or break its routes. Updated the live checklist for the current blank Formspree endpoint and the still-unavailable `/api/bookings` fleet/dispatch flow.
- **Remaining external checks:** DNS answers at GoDaddy, apex/`www` redirect behavior, production page/resource HTTP responses, and browser rendering cannot be proven from repository checks or the Pages API alone. Verify in a browser and against authoritative DNS before changing records.
- **Validation:** `python3 scripts/site_audit.py`, `node --check assets/main.js`, `node --input-type=module --check < functions/api/bookings.js`, and `git diff --check`.

### A3 — Service-area / ZIP estimator consistency audit

- **Priority:** P1 — BLOCKED for operational boundaries; safe copy review is READY
- **Status:** BLOCKED (only the route-priority focus is owner-directed; exact coverage boundary and estimator policy still need confirmation)
- **Files:** `index.html`, `contact.html`, `assets/main.js`, `APPROVAL-HOLD.md`, `POST-DEPLOY-CHECKLIST.md`.
- **Objective:** Ensure the map, ZIP estimates, town list, I-10 corridor copy, structured data, and dispatch language do not contradict one another.
- **Owner input required before changing:** whether the displayed approximate radius remains useful; the actual counties/communities/road segments dispatch will service; how the listed ZIP coordinates should be sourced/maintained; any travel/callout limits.
- **Rules:** Do not treat an approximate ZIP centroid as a dispatch commitment, derive an ETA, expand service claims from a guessed radius, or tell an I-10 caller they are out of coverage based only on the radius tool. Until confirmed, direct I-10 callers to dispatch.

### A4 — Mobile-first emergency request friction review

- **Priority:** P1 — NEXT (after the P0 document sync)
- **Status:** IN PROGRESS — **headless-Chromium responsive QA completed 2026-12-13** (see [`CUSTOMER-WALKTHROUGH.md`](CUSTOMER-WALKTHROUGH.md)); 35 customer-facing defects found and fixed across two passes, including a booking wizard whose Submit button was reachable on step 1, an empty painted status box under "Service Type", a hero CTA row that wrapped at every desktop width, emoji and icon glyphs that painted as empty boxes, and a burnt-in camera watermark on the service-truck photo. Real-device QA (iOS Safari / Android Chrome) and production form delivery still outstanding.
- **QA method now available to agents:** `CUSTOMER-WALKTHROUGH.md` documents a reproducible headless walkthrough (10 pages × 320/360/390/414/600/640/768/900/1024/1440 px, console/network capture, tap-target measurement, keyboard tab order, no-JS pass, wizard step flow), plus a 16-page × 390/1440 px sweep and a canvas glyph probe over the site's real font. Re-run it after any layout or wizard change.
- **Company founding date — VERIFIED 2026-12-13:** Florida Division of Corporations shows `BOWDEN HEAVY DUTY INC` (P25000011420) filed **2025-02-19**, effective 2025-02-18, at 748 Greyhound Ln, agent Melony Bowden. The business was founded in **2025**; 2019 was the start of the five Terra Firma hauling years. The About/Home/Contact/Reviews copy and `llms.txt` were corrected (F35). Do not reintroduce a pre-2025 founding date.
- **Blocked on owner decisions:** the remaining items are listed in `CUSTOMER-WALKTHROUGH.md` §3 — the one that affects customer trust most now is the homepage advertising 5-star ratings that the reviews page does not carry.
- **Files:** `index.html`, `contact.html`, `assets/style.css`, `assets/main.js`.
- **Objective:** Make it effortless for a stopped trucker to call dispatch or submit a useful location and fault description on a phone.
- **Current source update:** Homepage and contact location prompts now ask I-10 callers for travel direction and the nearest exit or mile marker, and remind users to pull over safely before calling or submitting. Same-destination duplicate links in the mobile dispatch bar were consolidated to one full-width call target, and the sticky bar now uses a labelled `region` rather than duplicating the page's banner landmark; the hero photo's duplicate call button was removed; the reviews-page service CTA now describes its destination rather than saying “Share Your Experience.” A responsive, explicitly not-to-scale I-10 route schematic now replaces the Youngstown-radius map graphic on the homepage and contact page. Shared CTA buttons have a 44 px minimum height for easier tapping.
- **Article CTA destinations (2026-12-17):** Replaced generic `/contact.html` top-of-page links with direct `#service-form` links on the DOT, engine diagnostics, and HVAC articles; changed the suspension article's “Call” button to a direct dispatch `tel:` link. This aligns link behavior with the button text and reduces extra navigation before requesting help.
- **Review:** 320–390 px and desktop layouts; sticky/dispatch CTA visibility; text contrast; form labels, keyboard flow, error states, offline/network failure messaging, and tap target size. Confirm the long location hint wraps well on narrow screens and remains readable.
- **Guardrails:** Keep the phone call as the primary emergency action. Do not add GPS collection, automatic location sharing, arrival promises, a price calculator, or a triage diagnosis without owner approval and privacy/business requirements.
- **Acceptance:** A real browser or preview review with screenshots or a concise findings log; test both JS-enabled and documented no-JS phone fallback behavior. Static audits alone are not a responsive QA sign-off.

### A5 — Local SEO and search appearance measurement

- **Priority:** P1 — Analytics/Search Console access required for measurement; on-page audit READY
- **Status:** IN PROGRESS — on-page SEO and route coverage schema are implemented and statically validated. Agency-led Google Business Profile alignment remains actionable; Search Console/analytics measurement still needs an agency-provided export or access path.
- **Files:** `index.html`, `services.html`, `repairs.html`, `sitemap.xml`, relevant service/repair details, `SEO-AUDIT.md`.
- **Objective:** Improve organic discovery for heavy-duty roadside breakdowns, the I-10 route, and the explicitly named communities, while maintaining truthful and useful pages.
- **Plan:** Check titles/descriptions/canonicals/internal links/schema for contradictions; ensure the sitemap contains only canonical indexable pages; use Search Console data to prioritize pages and queries once access is available.
- **Audit completed:** All 32 indexable HTML pages currently have unique titles and meta descriptions, complete Open Graph fields, canonical-matched `og:url`, and unique canonicals. All JSON-LD parses; local-business phone values match dispatch, and no `Review`/`AggregateRating` schema is present. The static audit now enforces these safeguards.
- **On-page follow-up (2026-12-11):** Reworked the homepage title, description, and visible H1 toward mobile truck repair on I-10; linked its roadside card directly to the detailed roadside page; added route-specific, dispatch-qualified copy and a contextual internal link on the services hub; and expanded the roadside detail page with corridor-specific guidance and a visible/JSON-LD-matched FAQ. No new city doorway pages or availability promises were added.
- **Lockout findability and route-label correction (2026-12-17):** The homepage roadside card and services hub already mentioned lockouts; strengthened the dedicated roadside page title, metadata, service copy, heading, and visible/JSON-LD-matched FAQ so truck lockout queries find a clear answer and dispatch CTA. Replaced the homepage hero badge's ambiguous “Florida Panhandle · I-10” with “Florida Panhandle Service Area,” while retaining Pensacola and Tallahassee as the endpoints and dispatch-confirmation caveat. Added audit guards for visible lockout language/FAQ and the clarified route label. No boundary or ETA promise changed.
- **Structured local-service coverage (2026-12-17):** Added owner-confirmed Pensacola-to-Tallahassee endpoints and Cottondale, Grand Ridge, and Ponce de Leon to the roadside `Service.areaServed` schema, aligning it with the visible service copy. Updated sitemap `lastmod` values for the homepage, services hub, and roadside page edited on this date. Added a source-audit guard for all five route communities in the Service schema. This does not claim that the approximate ZIP estimator defines dispatch eligibility.
- **Homepage local search snippet (2026-12-17):** Updated the homepage title to pair “24/7 Mobile Truck Repair” with “Florida Panhandle,” and aligned its meta description, social snippets, and LocalBusiness description with the approved Pensacola-to-Tallahassee roadside coverage. The page’s current title/description length checks pass; no availability boundary or response promise was expanded.
- **Launch metadata sweep (2026-12-17):** Verified all 31 indexable canonical pages are present in the sitemap, with no noncanonical/noindex entries. Strengthened `site_audit.py` to require one complete Open Graph and Twitter card set on every indexable page and to detect any sitemap omissions; existing title/description length and uniqueness, canonical parity, JSON-LD, robots/sitemap, and internal-route checks remain enforced. Updated the post-deploy checklist with these checks and the unchanged production-only sign-off items.
- **Google Business Profile / agency handoff (2026-12-11):** The user says they are the website agency and manage the Business Profile. Treat profile hygiene as an agency-owned, actionable workstream rather than a blocker to owner authorization. In the profile, verify the primary/secondary categories, phone, hours, service-area settings, website destination, existing service list, photos, and review link against current approved business facts. Keep profile services aligned with the website's existing offerings; do not add services, broaden dispatch coverage, or promise availability/ETA. The site currently has business address/phone/hours in local-business JSON-LD, a Google Maps address-search URL in `hasMap`, Google-review excerpts, and a generic Google search CTA. No verified direct Profile/share/review URL is stored in the repo; do not guess a Maps CID or edit `sameAs`/a review CTA until the agency supplies the exact link. Confirm the `www`/apex redirect behavior before setting or tagging the Profile website URL; use campaign parameters only if analytics and privacy handling are already approved.
- **Agency measurement inputs:** Request a recent Search Console query/page export (clicks, impressions, CTR, average position), Business Profile performance (calls, website clicks, directions, and available search terms), and analytics landing-page/conversion data if already configured. Use these to prioritize existing pages and profile actions; do not include customer phone numbers, exact breakdown locations, or issue details in reports or tracking.
- **Agency scope/pricing draft:** `OWNER-GROWTH-PLAN.md` now includes optional, capped one-time and monthly scopes with suggested pricing ranges. Treat these as editable planning examples, not market research or guaranteed outcomes. Keep previously agreed build/launch pricing unchanged; get written approval before any additional work.
- **Guardrails:** Don't generate doorway pages by city or copy the same template into multiple locations. Add a location page only when it can provide distinct, verifiable local information and real customer utility. Never add fabricated review/rating schema or claim Google ranking results without data.
- **Measurement blocker:** Search Console/analytics access is not configured in-repo; the agency may have access and can provide exports. Do not add a third-party tracking vendor without owner choice, privacy review, and any required consent handling.

### A6 — Visual, accessibility, and performance QA

- **Priority:** P2 — READY
- **Status:** IN PROGRESS — added a route-led homepage hero treatment, tighter mobile CTA grouping, and an inset keyboard-focus ring for the full-height sticky-header navigation to avoid clipping at the viewport top. Existing page-wide visual/accessibility improvements remain in place. This pass is source-checked; responsive browser QA remains outstanding.
- **Font delivery pass (2026-12-11):** Replaced Google Fonts links on all 37 affected pages with self-hosted, versioned Inter variable and Archivo Black WOFF2 files; preloaded both fonts across all 38 HTML pages; set `font-display: swap`; and added one-year immutable cache rules to the historical Cloudflare/Netlify config. Included both SIL Open Font License 1.1 notices. GitHub Pages ignores `_headers` and `netlify.toml`, so those cache rules are not active on the current publisher; local font files/preloads still remove cross-origin font dependencies. The current source audit checks file references but does not validate response cache headers. Actual LCP/CLS/Core Web Vitals impact still needs browser measurement after deploy.
- **Files:** shared styles, all key templates, image assets, `SITE-POLISH.md`.
- **Checks:** Responsive layout and image crop; image requests and dimensions; contrast; keyboard navigation/focus; reduced-motion behavior; headings/landmarks/alt text; no-JS fallback; no horizontal overflow; browser console/network errors.
- **Current visual fix:** Removed JavaScript-gated scroll-reveal hiding and opacity-based subpage hero entrance animation so headings, cards, and copy render visible immediately across routes. Reduced-motion now disables animations/transitions and hover/active transforms. Replaced the About story placeholder with a responsive photo, retained all six homepage work photos on mobile, and made gallery captions persistently visible. All images now carry explicit alt, dimensions, loading, and async-decoding attributes; the below-fold equipment truck photo is lazy-loaded. The source audit additionally checks local canonical, CSS `url()`, social-image and gallery full-size paths, plus ARIA/label ID references and accessible names for native form controls. The ZIP guidance was also made visible before lookup (removing its remaining default `opacity: 0` state). Removed 77 obsolete `reveal`/`fade-in`/`stagger` class tokens and 24 redundant no-JavaScript reveal fallbacks across the HTML pages while preserving the booking wizard's no-JavaScript guard; the audit now prevents those legacy classes from returning. `dispatch.html` has two H1s in mutually exclusive PIN-guard/dashboard states; the dashboard is hidden until authentication and the guard is hidden on successful unlock. **Fleet conversion polish (2026-12-11):** When a visitor enters fleet size, the already-existing suggested tier highlight now also displays a compact “Suggested” badge on the selected program card, making the form-to-program relationship easier to scan; the existing live-region recommendation remains the accessible text cue. No rates, coverage, or availability claims changed. **Homepage visual refresh (2026-12-11):** Reworked the desktop homepage hero into a full-bleed, locally sourced service-truck photo with a left-to-right readability overlay, preserved the stacked photo layout for tablet/mobile, and enlarged the service photography by moving the desktop service grid to two columns with the final card centered. Existing copy, service links, image alt text, and I-10 priority language are unchanged. Check hero text contrast/cropping, card rhythm, and 320–390 px layout in a real browser before calling visual QA complete.
- **Sticky-header keyboard focus fix (2026-12-17):** The old walkthrough noted that the yellow focus ring could clip at the top edge because desktop nav links fill the sticky header height. Inset the focus ring on header nav links and removed the exterior halo for those targets; other controls keep the global halo. Added an audit guard. This resolves the source-level clipping cause; confirm visually with keyboard navigation in a real browser before closing A6.
- **Photo-label pass (2026-12-11):** Visually reviewed the shop, work, team, equipment, and miscellaneous image assets against page usage. Replaced service-keyword alt text that described work not actually shown with concise visual descriptions; corrected the homepage work-strip and equipment-truck descriptions; synchronized About gallery alt text, visible captions, lightbox captions, and control names; corrected the homepage work-strip captions to match their photos. Removed the unverified Kevin/Melony portrait attributions (one image was a logo) in favor of initials and made the technician-at-work photo descriptive. Existing `srcset`/`sizes` paths were preserved. The audit now checks gallery label/caption consistency; unreferenced source assets were left in place rather than deleted without owner confirmation.
- **Roadside card photo swap (owner-supplied):** The owner supplied a new photo of the BHD service truck (side view with the 24/7 Roadside Mechanic lettering and service list) to replace the office-building photo that was on the homepage's 24/7 Emergency Roadside Assistance card. Replaced `/assets/photos/work/work-011-md.webp` in place (kept the 700×467 path/dimensions the audit requires), cropping off the bottom ~83 px strip that carried a "Galaxy S25 Ultra" camera watermark (same defect class as F22), then re-encoded to WebP at the site's md quality. The source upload was 1000×750 (4:3); the 3:2 crop trims only sky and the watermarked gravel foreground, keeping the truck, flag banner, and lettering intact. Homepage card still eager-loads and remains before the About photo; the old card image is replaced, not archived in-repo.
- **Shop gallery completion (owner photo set):** The owner re-uploaded the 18 original shop photos (2200×1467 JPGs, Google Maps export naming). Pixel comparison (RMSE ~1.1–1.6%, i.e. recompression noise) confirmed every upload already matches an on-site asset (`shop-001`–`shop-017`, `shop-030`), so no new image files were needed. 17 of the 18 were already in the About page "Visit Our Shop" gallery; `shop-009` (technician with a diagnostic tablet beside the service truck) was only used in the story section/homepage/RV page. Added a `shop-009` gallery card (between `shop-008` and `shop-010`) so the gallery now shows all 18 photos together. No HTML paths, srcsets, or responsive variants changed; audit still passes.
- **Candidate improvement:** The real logo still has a dark square edge; a clean transparent/cropped source should come from the owner rather than being recreated inaccurately. Only work on this after original artwork is supplied or the owner approves a logo treatment.
- **Acceptance:** Record browser/device dimensions and the specific pages checked. Don't call this complete based only on CSS inspection.
- **Production check note (2026-12-14):** The owner confirms GoDaddy is registrar/DNS only and points the domain to GitHub Pages. During the incident, text retrieval returned expected content for `/repairs.html`, `/careers.html`, `/fleet.html`, and the homepage; the screenshots showed `/services.html#rv-repair` rendering but one service-card image blank. The owner later confirmed the issue fixed after PR #41 merged and GitHub Pages reported the merge commit built. That is owner-confirmed, not an independent browser/network audit. This branch adds CI checks for core page content, navigation, image paths/signatures, and critical image loading priorities.

### A7 — Verify public business claims and remove stale policy drift

- **Priority:** P2 — BLOCKED where owner confirmation is needed
- **Status:** BLOCKED
- **Files:** `APPROVAL-HOLD.md`, `POST-DEPLOY-CHECKLIST.md`, `terms.html`, `about.html`, `reviews.html`, service pages, JSON-LD.
- **Owner to verify:** 24/7 dispatch language, certifications/licensure and years of experience, prices/minimum/callout/travel-charge wording, testimonial source/permission and historical amount/timing context, coverage/map/radius, and any fleet terms.
- **Policy:** Preserve attributed customer testimonials as testimonials, not current quotes or response guarantees. No `Review`/`AggregateRating`, discount terms, exact prices, “no surprise fees,” guaranteed ETAs, or credentials in schema without reliable source data and permission.

### A8 — Conversion measurement plan

- **Priority:** P3 — BLOCKED on owner preference and privacy approval
- **Status:** BLOCKED
- **Goal:** Measure tap-to-call clicks, wizard starts/submits/errors, and fleet inquiries so improvements can be evaluated.
- **Approach:** First decide whether the owner wants analytics and which provider; document data retention, consent/privacy text, and who can access reports before implementation. Prefer minimal event data; never send phone numbers, precise roadside locations, issue descriptions, PINs, or other customer information into analytics.
- **Success criteria:** Owner-selected measurement approach is implemented with tested privacy controls and an actual baseline before optimization claims are made.

## Items explicitly on hold

Review [`APPROVAL-HOLD.md`](APPROVAL-HOLD.md) before touching these:

- ETA/arrival-window or interactive roadside triage promises.
- Assumed dispatch, travel, minimum, or total-price calculator; discounts/promotional eligibility.
- GPS/autofill/location sharing.
- Coverage radius, ZIP logic, and dispatch boundary beyond the owner's direct route-priority statement.
- Review/rating structured data, unverified credentials, claims about fees/towing, or testimonial edits.
- Analytics/cookie-tracking provider without owner approval and privacy review.

The latest owner instruction confirms 24/7 mobile breakdown service from Pensacola to Tallahassee, including Cottondale, Grand Ridge, and Ponce de Leon. It does **not** establish an exact dispatch boundary, response time, price, travel fee, or guarantee of availability; continue to direct callers to dispatch for confirmation.

## Definition of done for agency work

- User objective and acceptance criteria are clear; owner-only facts are either sourced or explicitly flagged.
- Change is implemented on the current branch and is narrow enough to review.
- Relevant checks pass: `python3 scripts/site_audit.py`, `node --check assets/main.js`, `git diff --check`; add Function syntax, JSON-LD parsing, and browser checks as applicable.
- Internal links/fragments and canonical/sitemap behavior remain valid; no unsupported business claims were added.
- A preview/manual production item is labeled as such rather than conflated with a static check.
- Roadmap status and follow-up notes are updated. If a PR is requested, update/create it from the current branch; merge only after an explicit user request.

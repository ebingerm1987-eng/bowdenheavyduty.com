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

## Cleanup completed — 2026-12-30

- Removed the superseded `SEO-AUDIT.md`, `CUSTOMER-WALKTHROUGH.md`, and `OWNER-GROWTH-PLAN.md` history logs. Their still-relevant actions are consolidated above; optional paid scopes remain parked for written owner approval.
- Removed unreferenced `assets/favicon.png`, four unused `assets/photos/misc/` images, the duplicate `assets/photos/team/employee-1.jpg`, and unused `assets/photos/work/work-017-md.webp`.
- Retained font licenses, editable SVG logo sources, current favicons, unused logo raster variants as brand source artwork, drafts, the IndexNow key, and legacy hosting/configuration files that still require an owner or host decision.

## Operational references

- `AGENTS.md` — working instructions and current-queue pointer.
- `APPROVAL-HOLD.md` — business-claim and owner-approval safeguards.
- `GITHUB-PAGES-LAUNCH.md` — merge handoff note for the GitHub Pages host.
- `POST-DEPLOY-CHECKLIST.md` — production verification steps.
- `BOOKING-SETUP.md` — Web3Forms and separate legacy Cloudflare backend context.
- `SITE-POLISH.md` — current motion/accessibility policy and historical polish notes.
- `AI-AGENT-ROADMAP.md` — historical project log, not the current to-do list.

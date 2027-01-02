# Bowden Heavy Duty — Agent Monitoring & Continuous Improvement Playbook

**Created:** 2027-01-01. **Owner:** site agents working daily on bowdenheavyduty.com.
**Purpose:** one standing document so every agent knows (1) the performance baselines with dates, (2) what to check and how often, (3) the improvement backlog in priority order, (4) the hard guardrails, and (5) how to log work so the next agent picks up cleanly.

**Entry point:** `AGENTS.md` (repo root) carries a condensed, self-contained version of this playbook in its "Continuous-improvement brief" section — agents read AGENTS.md automatically, so a bare "just work on things" prompt is enough to start. This playbook remains the detailed companion (full tables, methods, decision queue, session log). Keep the two in sync: when baselines, queue priorities, or methods change, update AGENTS.md's brief the same day.

**Source-of-truth hierarchy (highest first):** `AGENTS.md` (repo rules) → `docs/APPROVAL-HOLD.md` (owner-approved vs held claims) → `docs/FOLLOW-UP.md` (current queue + history) → this playbook (baselines, cadence, backlog) → Google Doc mirror (below). If anything conflicts, the higher document wins.

**Mirror:** Google Doc "Bowden Heavy Duty - Search Visibility Plan (Dec 31, 2026)" — ID `1iLHEHMgjVUREREe9FlhuHseyjbErcxgUkbaHXyL4HrM`. Append a numbered progress log after every meaningful pass. Never rewrite earlier logs.

---

## 1. Canonical facts — never change without the owner

- NAP (byte-identical everywhere): `(850) 740-8081` · `bowdenheavyduty@outlook.com` · `748 Greyhound Ln, Youngstown, FL 32466`
- Coverage: 24/7 mobile breakdown dispatch from Youngstown; ~100-mile straight-line radius; six-county core **Bay, Gulf, Washington, Holmes, Jackson, Walton**; Pensacola→Tallahassee; priority I-10 + US 231. Dispatch confirms availability/ETA on every call — never promise an ETA, price, or eligibility.
- Canonical URLs are extensionless (`/services/mobile-truck-repair`, not `.html`).
- GitHub Pages publishes from **`main` only**. A branch commit or open PR changes nothing live. **Never merge without explicit owner authorization in the conversation.**

## 2. Performance baselines (re-measure against these)

### Google Search Console — supplied 2027-01-01 (27 URLs ≈ 907 imp / 17 clicks, 1.87% CTR)

| Page | Clicks | Imp | Note |
|---|---|---|---|
| HVAC article (`whats-causing-weak-airflow…`) | 5 | 278 | snippet rewritten 2027-01-01 (PR #93, unmerged) |
| Homepage `/` | 4 | 234 | snippet already strong; left unchanged |
| `/contact` | 2 | 20 | healthy |
| `/company/about` (legacy) | 2 | 19 | noindex stub; GSC removal (owner) |
| `/repairs/performance-ecm-tuning` (legacy) | 1 | 38 | noindex stub; GSC removal (owner) |
| DPF-failure article (dead URL) | 1 | 32 | now noindex alias → `/repairs/egr-repair` (PR #93) |
| `/services/dot-inspection` | 1 | 9 | healthy |
| `/services/bus-repair` | 1 | 6 | healthy |
| `/services/mobile-truck-repair` | 0 | 46 | exact-match snippet live since PR #83; position/re-crawl lever |
| `/repairs/tire-repair` | 0 | 36 | snippet already local+phone; position lever |
| Engine-performance article | 0 | 35 | rewritten 2027-01-01 (PR #93) |
| `/services/welding-fabrication` (legacy) | 0 | 23 | stub; removal (owner) |
| `/service` (legacy) | 0 | 20 | stub; removal (owner) |
| Suspension article | 0 | 17 | rewritten 2027-01-01 (PR #93) |
| `/repairs/egr-dpf-repair` (legacy) | 0 | 13 | stub; removal (owner) |
| `/services/auto-repair` | 0 | 13 | phone added to snippet 2027-01-01 |
| `/repairs/axle-repair` | 0 | 11 | phone added 2027-01-01 |
| `/repairs/hydraulics-repair` | 0 | 11 | phone added 2027-01-01 |
| `/services/roadside-assistance` | 0 | 11 | rewritten Dec 31 (PR #83, live) |
| `/services/rv-repair` | 0 | 10 | snippet already local+phone |
| `/repairs/diagnostics-electrical-repair` | 0 | 7 | snippet already has phone |
| `/repairs/oil-fluid` | 0 | 7 | phone added 2027-01-01 |
| `/repairs/coolant-system-repair` | 0 | 5 | phone added 2027-01-01 |
| DOT-requirements article | 0 | 3 | watch |
| `/company/privacy-policy`, `/contact.html`, `/services/preventive-maintenance` | 0 | 1 ea | negligible |

### Rebuild recovery addendum — owner-supplied `www` property, 2027-01-01

**3 months ending 2026-12-30, Web (text): 90 clicks / 21.2K impressions / 0.4% CTR / average position 27.** This is a separate `www`-property baseline; do not compare it directly with the earlier apex snapshots without matching property, dates, and filters. The supplied Pages view includes legacy `/repairs/performance-ecm-tuning` (11 clicks/927 impressions) and `/repairs/egr-dpf-repair` (3/1,323), so recovery must address host redirects, GSC removals/validation, and canonical indexing rather than creating DPF or ECM-tuning service pages. The complete page/query tables, supplied validation-link status, safe source fix, and owner checklist are in [`GSC-RECOVERY-RUNBOOK-2027-01-01.md`](GSC-RECOVERY-RUNBOOK-2027-01-01.md).

### Bing Webmaster — supplied 2027-01-01 (≈88 imp / 2 clicks; positions mostly 1–10)

Top queries (imp/clicks/avg pos): `bowden heavy duty` 6/0/1.67 · `what issues will an engine with a performance problem potentially have` 5/0/5.60 · `bowden heavy duty, panama city` 4/0/1.50 · `mobile diesel refueling panama city, fl` 3/0/2.00 · `welding panama city fl` 3/0/5.67 · `rv roof repair in panama city florida` 3/0/7.00 · `mobile diagnostics and electrical repair panama city` **2/1/1.00** · `diesel equipment services and inspections` 2/0/2.50 · `diesel equipment services` 2/0/2.00 · `ford chassis rv drive train repair in the panama city beach area panama city` **2/1/3.00** · `bowden mechanical` 2/0/2.50 · `what causes deformation of a dpf` 2/0/10.00 · plus ~50 one-impression queries (tire near-me variants, `dot truck inspection in panama city fl on hwy 77` @3.0, `farm equipment repair florida panhandle` @5.0, `hydraulic repair near youngstown florida` @3.0, `bulk lube services in panama city florida` @2.0, `diesel mechanic near me` @4.0, several DPF queries to ignore).

**Reading:** Bing constraint is clicks, not rank. Branded queries sit at pos 1.5–2.5 with 0 clicks — snippet/brand work (and the owner-side GBP/Bing Places claim) matters more than new pages for those.

### Site inventory (2027-01-01, after latest-main integration): 88 HTML pages · 72 JSON-LD blocks · 65 sitemap URLs · 22 articles · 134 image-sitemap entries.

**Current PR status (2027-01-01):** PR #93 merged at `a89f575`; PR #94 merged at `eeecfa1`; `main` is `3cb686c` (Site integrity run 53101805342 + Pages run 53101804487 green). PR #95 is CONFLICTING/superseded (see §10 recovery entry). Use the PR and subsequent Pages build for final merge/deployment state. Earlier “unmerged” labels in this dated baseline and session log describe the snapshot when recorded.

## 3. Monitoring cadence

**Every session (daily agents)**
1. `git status` + read the top of `docs/FOLLOW-UP.md` and the owner-decision queue (§6). Note PR state (`gh pr view <n>`) — know what is merged vs pending.
2. If the owner supplied fresh GSC/BWT data, triage it the same day (method in §7).
3. After ANY edit: run all gates (§8). No exceptions.
4. Log the session in `docs/FOLLOW-UP.md` (top entry) and append a numbered log to the Google Doc after meaningful passes.

**Weekly**
- Snippet CTR sweep: any indexable page with ≥20 impressions and 0 clicks and a generic or phone-less snippet → rewrite candidate (§7).
- Weak-anchor sweep: `<a>` text in {click here, here, learn more, more, details, read more, this page} must stay at **0** (verified 0 on 2027-01-01).
- Inbound-link check: every indexable page ≥3 inbound internal links; new pages get footer + contextual links on day one.
- Schema spot-check: `#business` AutoRepair entity (sameAs, ContactPoint, OpeningHoursSpecification) verified complete 2027-01-01 — re-verify after any schema edit.

**Every 28 days after a merge**
- Re-measure GSC + Bing vs the matching §2 baseline. Keep apex measurements separate from the `www` recovery addendum; never mix properties when calculating a trend.
- Record: impressions, clicks, CTR, top movers, zero-click pages. Update §2 with a dated addendum (never overwrite the original baseline — add "Re-measure YYYY-MM-DD" lines).
- Decide next snippet/content pass from the data, not hunches.

## 4. Improvement backlog (dated, priority order)

**P0 — owner actions after PR #93 merged (`a89f575`)**
- Indexing: IndexNow auto-submitted the changed URLs on the PR #93 merge push (IndexNow workflow green 2027-01-01 — do not manually resubmit unchanged URLs). Still request manually (GSC apex + Bing apex): `/services/mobile-diesel-repair-gulf-county`, the 3 rewritten articles (HVAC, engine-performance, suspension), and the 6 phone-sweep pages (§2 flags). Owner-side, but agents must track and remind.
- GSC removals for legacy URLs + `www.` variants (list in FOLLOW-UP); confirm www→apex 301 at host (owner).
- PR #94 merged at `eeecfa1` (2027-01-01T03:09:05Z); post-merge Site integrity/Pages/IndexNow runs on `main` green. IndexNow dry-run at `3cb686c` shows no changed indexable pages — nothing to resubmit. No other PR is authorized by this entry.
- Use `docs/GSC-RECOVERY-RUNBOOK-2027-01-01.md` for the new `www` baseline and the repeatable production/GSC recovery procedure. Both supplied validation links required Google sign-in when fetched; their status is unknown, not passed.

**P1 — blocked on owner service confirmation (ask once, then track; do not build without it)**
- Welding page — Bing: `welding panama city fl` 3 imp @5.67 + `welding shops in panama city florida` 1 @10. Note: legacy `/services/welding-fabrication` stub exists; a real page needs approved welding copy first.
- RV roof repair / RV paint — Bing 3 imp @7.0 and 1 imp @5.0. RV page covers motorhome systems, not roofs/paint.
- Mobile diesel refueling — Bing 3 imp @2.0 (already ranking #2 with no dedicated copy — likely the truck-signage/Bing Places signal; a page needs approved copy).
- Farm equipment — Bing 1 imp @5.0. Heavy-equipment page covers skid steers/compact tracked diesels; "farm" is not in approved copy.
- ~~DEF service confirmation~~ — **done 2027-01-01: owner confirmed DEF service is offered; the site’s DEF mentions stay.** (Flagged since 2026-12-31.)

**P2 — doable now, data-driven**
- Repeat snippet sweeps on each fresh GSC/BWT export (§7). Standing rule: desc must carry local intent + `(850) 740-8081`; title 30–70 chars; desc 120–170; unique sitewide; og/twitter lockstep.
- Article FAQ mining: question-style Bing/Google queries that existing articles already answer in body copy may earn FAQ rich results — add FAQ items ONLY when the answer is already true in the page body (example checked 2027-01-01: engine-performance article already covers poor fuel economy ×2 — no edit needed).
- New pages ONLY from demonstrated query clusters + approved copy + genuinely unique content (county-template method §9). One-impression queries do not justify pages.
- Internal-link discipline: descriptive keyword anchors; cross-link sibling services/repairs/counties.

**P3 — owner-side (agents track, cannot fix in repo)**
- Claim/correct Google Business Profile + Bing Places; align Yelp (still "Established 2019", welding/fabrication specialty) and other citations (TruckSavers/MapQuest stale wording).
- MVAC credential confirmation (shared copy on many pages).
- Article `datePublished` values are page-creation dates (2026-12-29…31) — owner to confirm/correct.

## 5. Hard guardrails (from AGENTS.md — violations fail CI or owner trust)

- **Never invent:** prices, discounts, ETAs, radius boundaries, certifications, ratings/review counts, years, staffing, customer details. If it is not in `site-config.json`, approved repo copy, or APPROVAL-HOLD-approved material, it does not go on the site.
- **No DPF anything** (owner-confirmed not offered; audit regex bans it sitewide). EGR-only.
- **No doorway/template pages:** CI fails >60% 8-gram containment vs existing pages and <120 visible words on indexable pages. County pages pass because their copy is genuinely rewritten per county.
- **No AI/stock imagery.** Photos must be owner photos already in the repo; view every photo before writing its alt text; never caption a photo as taken somewhere it wasn't.
- **No Review/AggregateRating schema** without verified owner approval.
- **No placeholder/filler or banned AI phrases.**
- Keep: extensionless canonicals, `.nojekyll`, eager homepage hero + first 2 cards, og:url = canonical on every indexable page.
- **Never merge a PR without explicit owner authorization.** GitHub Pages serves `main` only.

## 6. Owner-decision queue (open as of 2027-01-01 — update dates here)

| # | Question | Why it matters | Asked |
|---|---|---|---|
| 1 | PR #94 merge handoff (integration, booking hardening, trust-sensitive copy, and photo optimization) | Owner authorized the merge on 2027-01-01; execute only after final gates and push | 2027-01-01 |
| 2 | Are welding, RV roof/paint, diesel refueling, farm equipment offered services? | Real Bing demand exists; pages need approved copy | 2027-01-01 |
| 3 | Is DEF service offered? (site copy mentions it) | Remove mentions or confirm | 2026-12-31 — **answered 2027-01-01: yes, offered; mentions stay** |
| 4 | MVAC-certified claim accurate + in scope? | Shared copy sitewide | 2026-12-31 |
| 5 | www→apex 301 at host complete? | Legacy impressions persist until then | ongoing |
| 6 | GBP + Bing Places claimed? Yelp/citations corrected? | Branded Bing queries rank #2 with 0 clicks | ongoing |

## 7. Snippet-pass method (proven: PR #83 Dec 31; GSC pass + phone sweep Jan 1)

1. Get the export (owner-supplied GSC Top pages / BWT queries). Record date + totals as the new baseline addendum.
2. Rank pages by impressions with low/zero clicks. Pull each candidate's title, description, H1, canonical, tel count.
3. Rewrite only where the snippet is generic, non-local, phone-less, or mismatched to the page's actual intent. **Do not churn** snippets that already carry exact-match local intent + phone (e.g., tire-repair, homepage — verified Jan 1; their lever is position/re-crawl).
4. New title 30–70 chars, desc 120–170, globally unique; desc ends with local intent + `(850) 740-8081`. Apply in lockstep: `<title>`, meta description, og:title/desc, twitter:title/desc. (County/service subpage JSON-LD Service descriptions usually differ by design — check parity per page type before editing schema.)
5. Add one local tap-to-call sentence to the hero lead where missing (tel links are a tracked CTR asset).
6. Sync hub cards (`/articles/`, `/services/`) excerpts if they mirror the snippet; bump sitemap `lastmod` for changed pages only.
7. Gates (§8) → preview smoke → FOLLOW-UP entry → Google Doc log → commit to the session branch → push (updates the open PR; **no merge**) → owner requests indexing → 28-day re-measure vs baseline.

## 8. Gate commands (run after every edit — all must pass)

```bash
python3 scripts/site_audit.py
python3 scripts/qa_check.py
node scripts/build_components.cjs --check   # after edits: node scripts/build_components.cjs first
node --check assets/main.js
for t in scripts/test_*.cjs; do node "$t"; done   # 39 tests
python3 scripts/test_indexnow.py            # 8 tests
git diff --check
```
Preview: extensionless URLs need the custom server (plain `python3 -m http.server` 404s). Smoke-check changed URLs, new assets, and tel counts before pushing.

## 9. Adding a page (method used for the Gulf County page, 2027-01-01)

1. Copy the closest template (county pages: `services/mobile-diesel-repair-holmes-county.html`).
2. Rewrite ALL county-specific copy by hand from verified facts (county seat, ZIPs, corridors). Verify geography via web sources; never list a town from the wrong county (e.g., Mexico Beach 32410 is Bay County, not Gulf).
3. Photos: pick existing **unused** owner photos; view them; write alt from what's actually in the frame. Hero = CSS `data-scene` rule (desktop + 600px + 800px tablet variants must exist — audit enforces). Feature photo = unique `subpage-photo` with responsive srcset + matching `<link rel="preload">`.
4. OG image: 1200×630 crop of the hero photo into `assets/photos/og/`.
5. Schema: Service (same areaServed list as sibling pages) + BreadcrumbList + FAQPage matching visible FAQs exactly.
6. Wiring checklist: footer partial link → `node scripts/build_components.cjs` · `services.html` + `service-area.html` county sentences · sibling related-grids · `sitemap.xml` · `image-sitemap.xml` · `llms.txt` · `_redirects` `.html` 301 · stylesheet cache-key bump sitewide · FOLLOW-UP + this playbook §4/§10.
7. Gates + preview smoke + commit/push (no merge).

## 10. Session log (append dated entries; newest last)

- **2026-12-31 — PR #83 (merged, live):** exact-match snippets for `/services/mobile-truck-repair`, `/services/roadside-assistance`, `/repairs`. Verified live this cycle.
- **2027-01-01 — GSC top-pages pass (PR #93, unmerged):** local lockstep snippets + hero tap-to-call sentences for HVAC / engine-performance / suspension articles; dead DPF-failure URL recovered as noindex alias → `/repairs/egr-repair`.
- **2027-01-01 — Bing pass + Gulf County page (PR #93, unmerged):** new `/services/mobile-diesel-repair-gulf-county` (completes six-county coverage; footer slot existed as plain text); Highway 77 sentences on DOT + Panama City pages; welding/RV-roof/refueling/farm pages deliberately not built (no approved copy) → §6 Q2.
- **2027-01-01 — Phone-in-snippet sweep (PR #93, unmerged):** `(850) 740-8081` appended to descriptions on auto-repair, axle-repair, hydraulics-repair, oil-fluid, coolant-system-repair, fleet (all 0-click pages lacking phone; titles unchanged; JSON-LD descriptions differ by design, untouched). Verified same pass: tire-repair/RV/diagnostics/PM/trailer/heavy-equipment snippets already carry phone (no churn); weak anchors = 0 sitewide; homepage `#business` schema complete (sameAs ×5, ContactPoint, OpeningHoursSpecification); engine-performance article already covers poor fuel economy.
- **2027-01-01 — Playbook created** (this document) + Google Doc 17th log. Baselines §2 frozen for 28-day re-measure.
- **2027-01-01 — Brief folded into `AGENTS.md`** (owner request): condensed mission, baselines, routine, priority queue, methods, and gate set now live in AGENTS.md's "Continuous-improvement brief" so any agent told to "just work on things" self-directs without specific instructions; this playbook remains the detailed companion (keep them in sync). Google Doc 18th log appended.
- **2027-01-01 — PR #93 merged:** current main is `a89f575`; the Gulf page, rewritten articles, legacy-URL alias, snippets, and agent brief are no longer pending a PR #93 merge. Owner indexing, GSC removals, and www→apex checks remain separate.
- **2027-01-01 — Trust-sensitive copy pass (PR #94 current branch):** qualified unsupported absolute claims about on-site scope, towing, timing, frequency, costs, tooling, and outcomes across 15 existing pages; synchronized visible FAQs with JSON-LD and updated only changed-page modification metadata/sitemap lastmod. Canonical URLs and protected coverage/dispatch/certification wording preserved. No new pages. Gates: audit/deep QA/components/syntax, Node 39/39, IndexNow 8/8, and focused canonical/FAQ parity checks passed. PR #94 is not merged or live.
- **2027-01-01 — Trust-sensitive follow-up (PR #94 current branch):** expanded the claim-safety review to the branch diff’s 40 changed HTML pages, qualifying unsupported frequency, cost, tooling, timing, on-site repair/towing, and outcome claims while preserving approved coverage/dispatch/certification wording and canonical URLs. Exact visible/JSON-LD FAQ parity passed on 43 pages; modification dates changed only on changed articles, with 40 canonical sitemap and 39 existing image-sitemap lastmod updates. Final audit/deep-QA/components/syntax, Node 39/39, IndexNow 8/8, canonical/protected-copy, FAQ, containment, and diff checks passed. PR #94 remains open and unmerged; no production, ranking, indexing, or delivery outcome is claimed. Google Doc twenty-first log appended.
- **2027-01-01 — Rebuild/`www` GSC recovery:** added the owner-supplied 3-month `www` baseline (90 clicks / 21.2K impressions / 0.4% CTR / position 27) and a repeatable recovery runbook. Added a neutral dispatch-phone fallback to all 21 registered noindex legacy aliases and an audit guard requiring it; no canonical, sitemap, redirect-target, booking, or service-scope changes. Live text fetches reached expected current content on tested apex/`www` and legacy routes but did not prove HTTP 301s; both validation links required sign-in. Site audit passed (88 pages/71 JSON-LD/64 sitemap URLs/47 responsive images). PR #94 remains open and unmerged; no deployment, indexing, ranking, validation, or call outcome is claimed.
- **2027-01-01 — HVAC FAQ discovery pass:** added three visible FAQs to the existing high-impression weak-airflow article using answers already supported by its body copy, with matching `FAQPage` JSON-LD and a relevant mobile-truck link. This addresses the supplied Bing weak-AC query without changing the canonical URL, title, meta/social descriptions, modification dates, sitemap `lastmod`, or approved service scope. Focused visible/schema parity and the full gate set passed (site audit 88/71/64/47; deep QA 5,846 targets/762 fragments; components 88/88; Node 39/39; IndexNow 8/8). PR #92 is merged at `e182bfb`, PR #93 at `a89f575`, and PR #94 remains open and unmerged; no production or search-outcome claim is made.
- **2027-01-01 — Tire, bus, and RV article question pass (PR #94 current branch):** added three body-supported visible FAQs and matching `FAQPage` JSON-LD to each existing canonical guide: semi-truck tires, buses, and RVs. Covered safety, dispatch intake, and shop/emergency limits without adding new URLs, metadata churn, or unsupported business claims. Exact visible/schema parity passed on 12 FAQ pairs across the four edited articles including HVAC; title/description/H1 uniqueness and substantive-paragraph checks were clean. Full gates passed (site audit 88/71/64/47; deep QA 5,846 targets/762 fragments; components 88/88; Node 39/39; IndexNow 8/8; diff check). PR #94 remains open and unmerged; no production or search-outcome claim is made.
- **2027-01-01 — Pre-merge FAQ parity hardening:** strengthened `scripts/site_audit.py` to require non-empty FAQ entries and exact visible/schema parity for both questions and answers, not just answers. Sitewide validation passed 47 FAQPage nodes/235 pairs; a schema-only question drift negative test failed as expected and the article was restored byte-for-byte. No public page content changed in this QA-only follow-up. Full gates passed (site audit 88/71/64/47; deep QA 5,846 targets/762 fragments; components 88/88; Node 39/39; IndexNow 8/8; anti-slop report; diff check), and the corrected accessibility scan found no issues across 277 images, 130 controls, and 5,025 links. Google Doc twenty-fourth log appended and verified. No commit, push, merge, deployment, or production/search outcome is claimed.
- **2027-01-01 — PR #94 optimization prepared:** integrated latest `main` (`e182bfb`) while preserving the branch’s recovery/FAQ/alias/booking/audit work; retained the existing brake landing page with safer on-site/certification wording; optimized 48 referenced images by **2,217,369 bytes (22.76%)** with unchanged URLs/dimensions. Full per-file results: `docs/PHOTO-OPTIMIZATION-2027-01-01.md`. Image visual QA, format/dimension checks, site audit/deep QA/components/JavaScript/Node 39/IndexNow 8/diff checks, and extensionless HTTP smoke passed. No browser renderer was available for page-level visual QA. PR #94 is the sole authorized merge target at this entry; production deployment, indexing, ranking, and call outcomes remain unverified.
- **2027-01-01 — www redirect rule applied:** added explicit HTTP/HTTPS www→apex 301 rules to `_redirects` for alternate host deployments. Live checks confirm both www `/about` variants return 301 to apex and 200 afterward. The live `www/*.html` request returned 301 to `apex/*.html` then 200, while GitHub Pages ignores `_redirects`; this change is uncommitted and not live through GitHub Pages. Full repository gates pass.
- **2027-01-01 — GitHub restored recovery run:** `gh`/`git fetch` operational again; `origin/main`=`3cb686c`. Full local gate set re-run clean on that tree (audit PASS 88/72/65/47; deep QA PASS 5,941 targets/770 fragments, 134 image-sitemap entries, 22 feed items, 65 llms paths; components 88/88; JS syntax clean; Node 39/39; IndexNow 8/8; diff check clean). Text/feed/config files validated directly: XML parse (sitemap/image-sitemap/feed), `site-config.json` JSON, `robots.txt` sitemap declarations, `security.txt` expiry 2027-12-31, IndexNow key filename match, `CNAME` = Pages custom domain (API status `built`). Brand generator scripts syntax-checked only (optional tooling; slogan unchanged). CI on `main` at `3cb686c`: Site integrity 53101805342 SUCCESS, Pages 53101804487 SUCCESS; live homepage fetch served current title/H1. PR #95 conflicts and is superseded by the merged PR #93/#94 records — close as superseded, do not merge. No site content changed; no GSC/Bing indexing, ranking, form-delivery, or call outcome claimed. Google Doc twenty-sixth log appended.
- **2027-01-01 — Owner-photo research + visible-fact image pass:** reviewed current listings, the Drive master plan, predecessor Webflow CDN thumbnails, and Wayback CDX queries without establishing a complete old site/archive, byte-level matches, ownership, or photo locations. No external CDN assets were imported or hotlinked. Corrected local photo alt/caption metadata for pickup, semi-tractor, school-bus, team, and heavy-duty wheel-end images; reused existing local semi/bus photos on relevant service pages and the services hub; synchronized `image-sitemap.xml` and changed sitemap dates. The bus body reuses the only local bus photo (also the hero). Owner supply remains needed for genuine RV/motorhome, trailer-specific, and verified public-roadside semi/trailer photos; external CDN import and `shop-006` reuse outside the gallery require explicit approval. Full local gates passed (site audit 88/72/65/47; deep QA 5,941 targets/770 fragments/134 image entries; components 88/88; JavaScript syntax; Node 39/39; IndexNow 8/8; XML/diff checks). No browser rendering, deployment, indexing, ranking, or form-delivery outcome is claimed. Google Doc twenty-seventh log appended and verified.
- **2027-01-01 — Final owner-photo and pre-merge consistency pass:** Reviewed the uploaded and existing local photos; generated 22 referenced derivatives and wired the supported roadside, trailer, tire, pickup, and workshop images into lead figures, listing cards, trailer hero/preload/CSS, social metadata, and a 52-card gallery. Added portrait lightbox dimensions and normalized unsupported photo metadata to visible subjects only. Kept the watermarked clutch-labeled upload excluded and `shop-006` gallery-only; no external CDN assets were imported. Corrected the remaining changed-page `lastmod` values while keeping noindex `thanks` excluded. `image-search/` remains untracked research material and is not part of the site/PR. Final gates passed: site audit (88 HTML/72 JSON-LD/65 sitemap URLs/50 responsive images), deep QA (5,955 targets/770 fragments/143 image entries), components 88/88, JavaScript syntax, Node 39/39, IndexNow 8/8, XML/diff checks, lightbox behavior test, and 92/92 local HTTP smoke requests. The earlier trailer-specific photo supply gap is superseded; a genuine RV/motorhome photo and any verified public-roadside semi/trailer photo remain owner-supply items. No production browser render, deployment, indexing, ranking, redirect, or form-delivery outcome is claimed. Google Doc twenty-eighth log appended and verified.
- **2027-01-01 — Master-brief audit (no site changes):** 19-section growth brief audited phase-by-phase against repo truth. Apex confirmed as sole canonical (CNAME, 0 non-apex canonicals, apex-only sitemaps/llms, 506 tel links). Fleet funnel verified complete (form → Web3Forms; delivery unverified — owner test lead still pending). Emergency call path verified (dispatch bar, no-JS fallbacks). Gate set all PASS on a clean tree. Deliberately NOT done: title/description churn (28-day window), GA4/GTM (owner decision: GSC/BWT/GBP-only), DPF/ECM-tuning content, homepage/county copy, manufacturer logos/make naming (pending owner answers), www→apex live redirect (owner/DNS). No production/indexing/ranking claim made. Google Doc 29th log appended.
- **2027-01-01 — Owner Action Pack prepared (docs-only, current branch):** `docs/OWNER-ACTION-PACK-2027-01-01.md` converts every owner-side plan lever into a ranked, pre-written execution checklist (test lead; GSC apex indexing/removals; www→apex host options; GBP execution incl. class-based services, dispatch-only 24/7, pre-seeded Q&A, review replies; citation sweep + Bing Places/Apple Business Connect; review cadence; 2027-01-03 interim + 2027-01-29 re-measure vs 907/17 and ~88/2). No site files changed; feed/llms verified in sync; nothing merged, deployed, pruned, or claimed live. The `services.html` coverage section remains uncommitted pending the owner’s keep/drop call. Google Doc 30th log appended.
- **2027-01-01 — Owner answers recorded + coverage section kept:** owner confirmed DEF service offered (mentions stay; §4/Q3 closed); formally accepted GitHub Pages as the only production host (inert `_redirects`/`_headers`/`netlify.toml`/`functions/` kept; no deletions without a separate explicit owner OK); coverage scope locked to class-based only (no makes/logos/“all vehicles”). The `/services` “What We Work On” section is kept, committed, and rides the open unmerged PR. No site claims otherwise changed; nothing merged or deployed. Google Doc 31st log appended.
- **2027-01-01 — Completion pass (PR #103):** everything doable this session was done; the rest is owner- or date-blocked and stays open. Local static smoke of the branch green: 65/65 sitemap URLs 200 via an extensionless-resolving static server (fixed a harness false-fail on `/services`+`/repairs`; not a site defect), `/thanks` 200, unknown route 404, `#what-we-work-on` served exactly once, tel counts intact, assets 200. Lead-form wiring statically verified (public Web3Forms key/endpoint in `assets/main.js`; booking wizard + fleet form; mailto/tel no-JS fallbacks); the agent's test-lead attempt was blocked by sandbox egress to `api.web3forms.com` — action pack §A remains an owner browser action. Action pack corrected: the sitewide Google review link (`https://g.page/r/CVWGVFjChJe6EBM/review`) is embedded in the §F template. PR #103: 7-file diff scope confirmed; `Static site audit` PASS (17s); a 0s `Cloudflare Pages` check also passed — flagged to the owner (possible legacy/preview integration). No merge, no deploy, no browser verification — the P1 browser checkbox remains intentionally unticked. Google Doc 32nd log appended.
- **2027-01-01 — Headless-browser verification pass (PR #103):** full visual/interaction verification of the branch build with puppeteer-core 23.11.1 + @sparticuz/chromium 131.0.1 (npm registry; bundled al2023 NSS libs extracted to /tmp after working around the Lambda-only extraction check). 7 pages × 3 viewports (1366/820/390): h1=1, 0 console errors, 0 broken images, 0 failed same-origin requests; mobile dispatch bar 53px with 80px footer compensation; /services coverage section verified (H2, 2-col→stacked, tap-to-call); /fleet tier names render; roadside hero scene paints correctly; wizard end-to-end with Web3Forms stubbed at the network layer (success + failure paths) and the real POST payload captured (access_key present, correct subject, TEST markers); /thanks noindex. Google Maps iframe off-origin blocked by sandbox egress (graceful). Earlier "missing 600w images" scare was our own path-construction error — files exist (valid RIFF/WEBP, 200); no site change made; lazy-load false positive resolved with stepped scrolling. No production verification (branch unmerged) — P1 browser checkbox intentionally unticked per the production-verification rule. Google Doc 33rd log appended.
- **2027-01-02 — Owner-requested handmade graphic pass (current branch, uncommitted):** added original route/wrench SVG and a 256px derivative of the owner’s real logo; replaced the old CSS slogan plate on 30 branded landing pages with an accessible enamel-sign component reading “We’re already on the way.”; added matching homepage slogan treatment, restrained section-label accents, and a desktop photo logo stamp. No AI/stock imagery or business-claim changes. Stylesheet cache key `20270102a`; 72 HTML files updated. Full local gate set passed (site audit, deep QA, components 92/92, JavaScript syntax, Node 39/39, IndexNow 8/8, diff check). Local Chromium sweep: 30 landing pages × 1366/1024/820/390/320px with no collisions, horizontal overflow, broken images, or browser errors. This is branch-only—not committed, pushed, merged, deployed, or production/search verified. No Google Doc mirror update was requested or made in this pass.
- **2027-01-02 — Mobile presentation polish (current branch):** refined phone layouts without adding visible copy or changing navigation links in the mobile-only pass; standardized contact hero CTAs and contained the homepage route-stamp badge on narrow screens. Final stylesheet cache key `20270102c` is present in 144 references across 72 HTML files. Full local gates passed (site audit, deep QA, components 92/92, JavaScript syntax, Node 39/39, IndexNow 8/8, CSS brace balance, diff check). Canonical sitemap Chromium sweep passed 69 URLs × 320/390/599/820/1366px (345 checks) with no overflow, broken assets, browser errors, or sign/headline collisions; `/services` and `/repairs` returned 200 through the corrected local preview resolver. Owner approved the current slogan/punctuation, artwork, and placement on 2027-01-02. No merge, deployment, production verification, or search-indexing claim. Google Doc 48th log appended.
- **Next scheduled:** the owner is considering an interim performance review around **2027-01-03**; the regular 28-day re-measure remains around 2027-01-29 (GSC vs 907/17; Bing vs ~88/2). Weekly snippet/anchor sweeps continue on any fresh owner-supplied data. Use the recovery runbook for the separate `www` baseline and owner validation checklist.

## 11. Data sources & access

- Google Search Console: use the **apex property** `bowdenheavyduty.com` for the ongoing canonical baseline. Treat `www`/legacy-property numbers as separate recovery evidence, not as a substitute for apex measurements. Owner supplies exports; agents cannot pull GSC/BWT directly.
- Bing Webmaster Tools: owner-supplied query/page exports.
- Repo truth: `site-config.json` (NAP/coverage), `docs/FOLLOW-UP.md` (queue/history), `docs/SEO-CTR-PLAN-2026-12-31.md` (prior CTR plan), `docs/BING-VISIBILITY-RESEARCH-2026-12-31.md` (Bing research + owner checklist).
- Google Doc mirror ID: `1iLHEHMgjVUREREe9FlhuHseyjbErcxgUkbaHXyL4HrM` (append numbered progress logs; twenty-eighth entry appended and verified 2027-01-01).

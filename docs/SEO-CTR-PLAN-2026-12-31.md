# SEO / CTR Improvement Plan — www.bowdenheavyduty.com (2026-12-31)

**Data source:** Google Search Console, property `https://www.bowdenheavyduty.com/`, last 28 days (2026-12-02 → 2026-12-29): **35 clicks · 4.2K impressions · 0.8% CTR · avg position 21.8**. Today: 2026-12-31.

> **Read this first — property caveat.** The GSC numbers come from the **www property, which still serves the pre-cleanup build** (legacy titles, e.g. older `/…html` snippets). The canonical, CTR-focused titles documented below and in the merged codebase ship with PR #80 (branch `arena/ec276820-bowdenheavyduty-com`). The apex property (`bowdenheavyduty.com`) is the real target. **Do not judge these fixes on the www baseline; re-measure on the apex property after re-crawl (2–6 weeks).** Queries below are pre-cleanup impressions — useful for direction, not as final volumes.

**Hard constraints (never relax):** no invented services, reviews, ratings, counts, hours, prices, discounts, or coverage; no `AggregateRating`/`Review` schema without verified data; no `OpeningHoursSpecification` beyond the 24/7 dispatch `ContactPoint`; no DPF-service claims without owner confirmation; county/corridor copy changes only via the owner's approved pages; NAP byte-identical: `(850) 740-8081` · `bowdenheavyduty@outlook.com` · `748 Greyhound Ln, Youngstown, FL 32466`.

---

## 1. Quick-win CTR fixes (high-impression, 0-click queries)

Current live `<title>`s are newer than the www snapshot, so the real gaps are: (a) exact-match query phrase missing, (b) 0-click pages with generic descriptions. Drafts below are **ready to paste** (item 4). Apply only with owner approval; keep audit uniqueness (title unique · description unique, ≥120 chars · canonical unchanged).

| Query (28d) | Impr | Clicks | Maps to | Current (post-cleanup build) | Recommended draft title (chars) | Why |
|---|---|---|---|---|---|---|
| mobile truck repair | 168 | 0 | `/services/mobile-truck-repair` | `Mobile Diesel Mechanic Near Me \| Panama City FL` | `Mobile Truck Repair \| 24/7 Diesel & Fleet \| Bowden` (51) | exact phrase absent; brand adds recall; keeps FL modifier |
| mobile semi truck repair near me | 77 | 0 | `/services/mobile-truck-repair` | same page | keep title; **description** add exact phrase (see §4) | page already strongest match; description drives CTR |
| dpf cleaning near me | 66 | 0 | — (content gap, §2) | nothing on site | **no page — see DPF guardrail** | must not invent a service |
| dpf service | 64 | 0 | — (content gap, §2) | nothing on site | **no page — see DPF guardrail** | see §2 |
| roadside truck repair near me | 54 | 0 | `/services/roadside-assistance` | `Emergency Roadside Truck Repair \| Panama City FL` | `Roadside Truck Repair Near Me \| 24/7 I-10 \| Bowden Heavy Duty` (55) | "near me" phrase absent; keeps Panama City in meta |
| dpf repair near me | 52 | 0 | — (content gap, §2) | nothing on site | **no page — see DPF guardrail** | see §2 |
| semi truck repair | 50 | 0 | `/` or `/repairs` | `/`: `Bowden Heavy Duty \| 24/7 Semi-Truck Repair Florida Panhandle` · `/repairs`: `Diesel Truck Repair Near Me, Panama City FL` | `/repairs` alt: `Semi Truck Repair Near Me \| Panama City, FL` (45) | "semi truck repair" phrasing on the highest-intent hub |
| mobile diesel mechanic near me | 47 | 0 | `/services/mobile-truck-repair` | `Mobile Diesel Mechanic Near Me \| Panama City FL` | **keep** (exact match already) | optimize description only |
| emergency roadside truck repair | 40 | 2 (5.0%) | `/services/roadside-assistance` | `Emergency Roadside Truck Repair \| Panama City FL` | **keep** (5% CTR is healthy for position ~20) | watch after re-crawl |
| bowden heavy duty | 12 | 1 (8.3%) | `/` | homepage | **keep** | brand query; GBP alignment feeds this |

Second-order CTR levers (no copy risk): ensure `og:title` == `<title>` and `og:description` == meta description on the pages above (audit-enforced already); keep `<meta name="robots">` clean on indexable pages; keep FAQ `Question`/`Answer` JSON-LD in visible Q&A order (already so).

**What NOT to touch:** `services.html` (title targets "Mobile Heavy-Duty Truck Repair" for hub intent — changing it to a county variant would cannibalize the route-guide pages); county pages (owner-approved); `index.html` (title already matches "semi truck repair" family and is audit-guarded).

---

## 2. Page-to-query mapping & content gaps

| Cluster | Queries (impr) | Best page | Fit | Gap/action |
|---|---|---|---|---|
| Mobile truck/semi repair | mobile truck repair (168) · mobile semi truck repair near me (77) · semi truck repair (50) | `/services/mobile-truck-repair` (exact intent) + `/` + `/repairs` | strong | exact phrase "mobile truck repair" missing from title (§1) |
| Mobile diesel mechanic | mobile diesel mechanic near me (47) | `/services/mobile-truck-repair` | excellent (title exact) | none |
| Roadside/emergency | emergency roadside truck repair (40, 2 clicks) · roadside truck repair near me (54) | `/services/roadside-assistance` | strong | "near me" phrasing (§1) |
| Brand | bowden heavy duty (12, 1 click) | `/` | n/a | GBP knowledge panel + Yelp/Bing Places consistency (owner, §3) |
| DPF cleaning/service/repair | dpf cleaning near me (66) · dpf service (64) · dpf repair near me (52) | none — **no DPF content by design** | none | see DPF guardrail below |
| Local landing (Jackson/Walton/Holmes counties) | not in top-10 this window | `/services/mobile-diesel-repair-jackson-county` · `-holmes-county` · `-walton-county` | new (merged via PRs #74–#76) | expect impressions to accrue post-re-crawl; keep pages exactly as approved |
| Corridor guides | i-10 guide families (not in top-10) | I-10 route guides ×4 | strong for corridor intent | leave copy alone |

**DPF guardrail (important).** The site has **zero DPF content**, deliberately: an earlier pass removed DPF-cleaning claims as unsupported (`docs/APPROVAL-HOLD.md`; `repairs/egr-dpf-repair.html` is a noindex stub → `/repairs/egr-repair`; `egr-repair.html` contains no DPF content either). The 182 DPF impressions largely reflect the **www pre-cleanup "EGR & DPF Repair" snippet**. Acting on them naively would fabricate a service. Legitimate paths, owner to pick:

- **Option A (recommended): expect decay, monitor only.** After merge + removals of stale snippets, DPF impressions on this property should fade; keep pages honest. Zero copy work.
- **Option B (owner-confirm):** if and only if Bowden performs *diagnostics adjacent to* DPF faults (EGR codes, backpressure/differential-pressure sensor readings, regen-failed warnings) — add a short, plainly-scoped FAQ block to `/repairs/egr-repair` (draft in §4, marked `[OWNER CONFIRM]`): diagnostics and roadside triage only; explicitly state what is *not* serviced in-shop (no DPF removal, deep-clean, or replacement; advise dealer/specialist for those). This captures "dpf repair near me" commercial-adjacent intent without claiming a non-offered service.
- **Option C:** an informational article (`What a DPF light on I-10 actually means`) only if the owner wants a long-term DPF-adjacent capture; keep it factual, no service claims, no CTR-bait.

**Do not** create DPF landing pages, doorway county pages, or FAQ schema with invented services. County/corridor pages stay as approved.

Other gap checks: no national-vs-local intent conflict (all target Florida Panhandle + I-10 corridor — correct); "mobile diesel mechanic near me" is 47 impr with a perfect title match and 0 clicks → CTR problem, not coverage problem; 12 brand impressions → verify GBP phone/site/category (owner) to lift brand clicks.

---

## 3. Position 21.8 → top-10 roadmap

**Reality check:** avg position 21.8 with 0.8% CTR on a young, single-location, 24/7 mobile business in a competitive corridor. Top-10 for the *commercial-local* terms (emergency roadside, county-modified, "near me" diesel) is plausible in 4–12 weeks post-merge; head terms ("mobile truck repair" national) need links/GBP velocity and history — treat as directional, not guaranteed. No rankings are promised anywhere in this plan.

**Phase 0 — Ship & verify (this week; owner merges PR #80):**
1. Merge PR #80 → Pages publishes apex; confirm live extensionless canonicals + no internal `.html` refs; confirm CI (Static site audit) green on `main`.
2. GSC (apex property) + Bing WMT: submit/verify sitemap; request indexing for `/`, `/services/mobile-truck-repair`, `/services/roadside-assistance`, `/repairs`, 3 county pages, `/articles/`. (Bing: the IndexNow workflow runs automatically on the merge push — it submits changed URLs once live bytes match; do not add a second `--all` run unless asked.)
3. GSC removals: stale `.html` URLs + extensionless pre-cleanup snippets (existing list); www → apex re-point (host/DNS, owner).

**Phase 1 — CTR quick wins (week 1–2):** paste §4 title/description drafts (≤4 pages: mobile-truck-repair, roadside-assistance, repairs, homepage as-is); verify `og:*` parity (already audit-enforced); no other copy churn.

**Phase 2 — Internal linking & anchor discipline (week 1–3, mostly in place):** homepage service cards → service pages (done); services hub jump-nav → 8 repairs (done); article → service loops (done). Remaining: keep anchors exact-match where natural ("mobile truck repair", "mobile semi truck repair") in future copy; avoid generic "learn more" anchors on these two targets; ensure the two I-10 route guides link to `/services/roadside-assistance` and `/services/mobile-truck-repair` (done) — do not add more inbound links that change page semantics.

**Phase 3 — Service schema & GBP alignment (week 2–4, owner):**
- Schema: pages already carry `Service`/`AutoRepair` + `FAQPage` + `BreadcrumbList` + consistent `areaServed` (15 entries, matching `site-config.json`). Keep; never add `AggregateRating`/review counts; never add `OpeningHoursSpecification` beyond 24/7 dispatch `ContactPoint`. If Option B is approved, append the FAQ block + its `FAQPage` nodes together (visible answer == schema answer).
- GBP (owner, cannot be done here): categories — closest real ones (e.g. "Truck repair shop" / "Diesel engine repair service" — pick in dashboard); service list == approved service list; service area == six counties + I-10 corridor cities; hours == "Open 24 hours" **only** for dispatch (not shop hours); description == approved 750-char business description; photos current; **Q&A seeded with real questions/answers** (roadside availability, service area, call-out fees framed as "ask dispatch", DOT inspection scope); posts 1×/week with real, dated jobs (no stock fluff); Yelp/Bing Places/Yellow Pages byte-identical NAP; respond to all reviews factually.

**Phase 4 — Redirect/host health (week 1–4, owner decision):** Production is **GitHub Pages** (CNAME apex, `.nojekyll`). It serves `/x` and `/x.html` both 200 — canonical consolidation is already in place (links/canonicals/sitemap), but there is **no 301 control**. For a hard 301 `.html` → extensionless, the host decision (Cloudflare Pages honors the rewritten `_redirects`; dispatch backend folds into the same decision — see `docs/FOLLOW-UP.md` P3). Until then: keep removals request flowing; do not rely on Pages for redirects.

**Phase 5 — Measure (week 4, 8, 12):** 28-day windows on the **apex** property only; bucket queries 21–50 → 11–20 → ≤10 vs CTR; adjust one lever at a time; update `docs/FOLLOW-UP.md` gates after each deploy; if a title swap underperforms for 2 windows, revert it (titles are hypotheses, not religion).

**Stop-loss rules:** no new pages until approved target list exists; no county copy edits; no review/rating schema; no DPF claims; no claiming rankings will move — only that the work above is measured honestly.

---

## 4. Exact copy / schema drafts (paste-ready)

### 4.1 Title & description drafts (verify `<60` / `>=120` chars before paste; keep uniqueness)

**`/services/mobile-truck-repair`** — replace title only:
`<title>Mobile Truck Repair | 24/7 Diesel &amp; Fleet | Bowden Heavy Duty</title>` (57 chars incl. pipe separators — trim "Heavy Duty" if audit limit fires: `Mobile Truck Repair | 24/7 Diesel & Fleet | Bowden` = 51)
Description (keeps every factual claim, adds near-me phrasing):
`<meta name="description" content="Mobile semi truck repair near me in Panama City, Youngstown & the Florida Panhandle: I-10 breakdown diagnostics, brakes, electrical and cooling repair for semis and fleets. Call (850) 740-8081 for 24/7 dispatch — availability confirmed on every call.">` (289 → trim to ≤155: `Mobile semi truck repair near me across Panama City, Youngstown & the Panhandle — I-10 breakdown diagnostics, brakes, electrical, cooling. 24/7 dispatch: (850) 740-8081.` = 164… trim to ≤155: `Mobile semi truck repair near me — Panama City, Youngstown & the Panhandle. I-10 diagnostics, brakes, electrical, cooling. 24/7: (850) 740-8081.` ≈ 148)

**`/services/roadside-assistance`** — title only:
`<title>Roadside Truck Repair Near Me | 24/7 I-10 | Bowden Heavy Duty</title>` (55)

**`/repairs`** — title only:
`<title>Semi Truck Repair Near Me | Panama City, FL</title>` (44)

**`/`** — no change (audit-guarded; matches "semi truck repair").

**`/services.html`** — no change (hub intent).

### 4.2 DPF clarification copy ([OWNER CONFIRM] — do not paste until owner approves Option B)

> **FAQ entry (visible, to sit with existing FAQs; then mirror into `FAQPage` JSON-LD identically):**
> **Q: Do you clean or replace DPF filters?**
> **A: No. Bowden Heavy Duty does not remove, deep-clean, or replace DPF (diesel particulate filter) units. We diagnose emissions-fault codes — EGR faults, backpressure/differential-pressure sensor readings, and regen-warning lights — and we can triage the truck roadside and tell you whether the DPF or the EGR/sensor is the likely culprit. If the DPF itself needs service, we'll point you to a dealer or specialist. Call (850) 740-8081 to describe the symptoms and fault codes.**

### 4.3 GBP description draft (paste in GBP dashboard, owner-approved facts only)

> **Bowden Heavy Duty is a family-owned, woman-owned mobile heavy-duty truck repair business based in Youngstown, Florida, taking 24/7 dispatch calls. We bring the shop to you — roadside on I-10, at a yard, jobsite, or breakdown stop — across Bay, Gulf, Washington, Holmes, Jackson and Walton counties (Pensacola to Tallahassee), including Cottondale, Grand Ridge, Ponce de Leon, Marianna, DeFuniak Springs and Chipley. Semi-truck and fleet repair, emergency roadside, DOT inspections, fleet preventive maintenance, and mobile diesel diagnostics. Dispatch confirms availability and ETA on every call — no published hourly shop rates.**

### 4.4 GBP post drafts (rotate real, dated work — no stock placeholders)

1. *"I-10 breakdown at Exit 130? We dispatch to Love's #453, Grand Ridge and Cottondale around the clock — engine no-start and air-brake faults triaged roadside. Call (850) 740-8081 first; tell us your exit/mile marker, truck, and symptoms."*
2. *"Fleet PM that comes to the yard — oil/fluid, brakes, DOT pre-trip, and diagnostics scheduled around your schedule. Dispatch confirms current availability and ETA on every call."*

### 4.5 Schema note (paste nothing)

`services/roadside-assistance.html`, `repairs.html`, `index.html`, county pages and hubs already carry complete, unique, audit-verified `Service`/`AutoRepair` + `FAQPage` + `BreadcrumbList` + `areaServed`. Only add schema together with visible content (§4.2), and never `AggregateRating`, `Review`, or additional hours. Keep `areaServed` byte-identical to `site-config.json`.

---

**Measurement loop:** 28-day apex windows; watch the §1 table queries specifically; revert title experiments that lose CTR for two consecutive windows; log results in `docs/FOLLOW-UP.md` with date.

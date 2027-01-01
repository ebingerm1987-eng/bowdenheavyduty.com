# Page Consolidation Candidates — measured, 2027-01-01 (decision brief, NOT executed)

Prepared 2027-01-01 because the "four candidate consolidations" queued for owner
decision were recorded only in chat, not in the repo — this brief replaces that
with measured data so the decision can be made from evidence. **Nothing in this
file has been executed or is authorized to be executed.** Consolidating or
removing URLs is an owner decision (it resets measurement, touches GSC, and
ripples through sitemap/llms/image-sitemap/feed/footer/links).

## Method

Visible text (nav/header/footer stripped) of every indexable page (65 pages;
noindex stubs excluded), tokenized to 8-grams, containment of the smaller page
inside the larger. 335 pairs exceeded 12%. Most of the high-containment pairs
are **not duplication** — they are template siblings sharing dispatch/CTA/FAQ
chrome (county guides, repair pages). Chasing those breaks distinct intent.

## The measured intent clusters

### 1) The lube / oil-change / preventive-maintenance triple — strongest candidate
- `repairs/express-lube` (31.8% ↔ oil-fluid) — "Mobile Truck Oil Change & Lube Service, Panama City FL"
- `repairs/oil-fluid` (25.7% ↔ preventive-maintenance) — "Mobile Oil Change Panama City FL | Bowden Heavy Duty"
- `services/preventive-maintenance` (26.5% ↔ express-lube) — "Mobile Truck Maintenance & Fleet PM Service" (explicitly contains "Preventive Maintenance & Express Lube Services" as its H2)

Three URLs compete for the same buyer intent (oil-change/lube), with
`preventive-maintenance` additionally carrying fleet-PM intent. Bing baseline
shows ~1 impression at position 2 for the only lube query anyone has searched
("bulk lube"); GSC shows no demonstrated clicks for these pages. Options:
- **A — Hold (recommended):** do nothing until the 2027-01-29 re-measure decides; these titles joined measurement only 2027-01-01.
- **B — Merge two:** consolidate `express-lube` + `oil-fluid` into one (keep `express-lube` — it carries the PM cross-link), 301 the other, update internal links/sitemap/llms.txt/image-sitemap/feed/footer + audit pins. Smallest useful change.
- **C — Full consolidation:** all three into `/services/preventive-maintenance` as the canonical fleet-PM+lube page; two 301s. Larger GSC/IA risk.

Recommendation: **B at earliest after 2027-01-29, and only if the re-measure still shows zero traction for both oil-change URLs.** Requires explicit owner approval; must preserve the fleet-PM intent of the survivor; wording stays MVAC-free and class-based.

### 2) Watch pair — do NOT consolidate on current evidence
- `services/mobile-truck-repair` ↔ `services/roadside-assistance` (25.7%)
Overlap is the shared "breakdown call" CTA chrome; intents differ (repair at your
location vs emergency dispatch). Consolidation would sacrifice a top-priority
indexing target. Needs GSC page-level data showing cannibalization before any move.

### 3) Design siblings — no action
- County/route guides: cottondale ↔ defuniak ↔ marianna ↔ ponce-de-leon
  (23–30%) — distinct markets by design, already de-templated (Gulf/Holmes
  pass took containment 37%→18%).
- Repair-page family (coolant/egr/hydraulics/axle/brake/tire, 21–29%) — shared
  service chrome, distinct services.
- `index` ↔ `service-area` (31.3%) — homepage vs coverage explainer, by design.
- Near-me article cluster (roadside-call / rv / bus, ~13%) — distinct vehicles
  targeting distinct near-me queries, by design.

### 4) What this repo cannot know
Page-level GSC exports (per-URL clicks/impressions) live in your Search Console
account — I have only the 907/17 aggregate from 2027-01-01. With a per-URL
export at the 2027-01-29 re-measure, the consolidation call becomes objective:
any of the three lube URLs with zero impressions × two windows are mergeable.

## If consolidation is approved (checklist for execution)
1. Owner picks survivor URL(s) and approves redirects.
2. Move unique copy blocks into the survivor (no new claims; wording stays class-based).
3. `_redirects`: 301 old → survivor; `sitemap.xml` lastmod bump; `llms.txt` + `feed.xml` path updates; `image-sitemap.xml` entry repointed; internal links sitewide re-pointed (footer partials + services hub + repair cards).
4. Re-run all gates + the IndexNow changed-URL review; resubmit changed URLs to GSC/Bing (owner).
5. Update FOLLOW-UP + master Doc; watch GSC for 2–4 weeks.

## Bottom line
- **Nothing to do today.** The one evidence-backed candidate (lube/PM triple) should wait for the 2027-01-29 re-measure, then merge the two oil-change URLs if both are still flat.
- The original "four candidates" are superseded by this cluster analysis; county/repair siblings stay.
- No URLs were removed, redirected, or consolidated in this change.

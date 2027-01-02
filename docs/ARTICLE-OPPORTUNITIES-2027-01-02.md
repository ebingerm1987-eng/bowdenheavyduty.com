# Article opportunities audit — 2027-01-02

## Scope and evidence

This is a source and content audit of the current branch at `281ddfc`. It uses the owner-supplied search snapshots already recorded in `docs/GSC-RECOVERY-RUNBOOK-2027-01-01.md`, `docs/SEO-QUERY-MAPPING-2027-01-01.md`, and `docs/AGENT-MONITORING-PLAYBOOK.md`. Those snapshots are historical planning inputs, not a fresh Google Search Console or Bing Webmaster Tools export. No current ranking, indexing, click, or lead outcome is claimed.

Current source inventory:

- 92 HTML files; 69 sitemap URLs; 26 indexable articles; 23 noindex HTML files.
- `site_audit.py` passes: 76 JSON-LD blocks and 50 responsive images checked.
- `qa_check.py` passes: 6,749 internal targets, 815 fragments, 157 image-sitemap entries, 26 feed items, and 69 `llms.txt` paths.
- Shared components match 92/92 pages; JavaScript syntax and `git diff --check` pass.
- The informational anti-slop report found no indexable page below 120 words. The worst reported 8-gram containment pair is 21%, below the 60% gate.
- A custom article inventory found all 26 indexable articles have at least one inbound HTML reference.

The 23 noindex files are intentional aliases or utility pages, not missing indexable articles. The legacy HVAC repair URL is a noindex alias; a separate indexable HVAC article does exist. The legacy transmission/clutch URL is also a noindex alias and is not a dedicated service page. Neither alias should be counted as covered dedicated service coverage without a separate owner decision.

## Already covered — do not duplicate

The supplied query data and current source show dedicated destinations for these clusters:

| Query cluster or topic | Existing destination(s) | Audit conclusion |
|---|---|---|
| `mobile truck repair` (884 impressions in the supplied recovery snapshot) | `/services/mobile-truck-repair`, mobile-diesel mechanic and I-10 guides | Improve the existing page and its supporting guides; no general duplicate article needed. |
| `mobile heavy equipment repair` (389) | `/services/heavy-equipment-repair`, skid-steer and farm-equipment guides | Covered. A broad new equipment article would risk overlap; cross-link the existing guides first. |
| `truck electrical repair` (366) | `/repairs/diagnostics-electrical-repair`, fault-code, no-start, and mobile-mechanic guides | Covered at a high level. A new electrical article is only worth considering with a distinct symptom-led angle and fresh query evidence. |
| `truck egr service near me` (212) | `/repairs/egr-repair` and `/articles/egr-valve-problems-on-diesel-engines` | Covered. DPF and ECM-tuning topics remain excluded. |
| Semi/tire near-me variants (199 + 119) | `/repairs/tire-repair` and `/articles/mobile-tire-repair-semi-trucks` | Covered. |
| `bus repair near me` (189) | `/services/bus-repair` and `/articles/mobile-bus-repair-near-me` | Covered. |
| `brake repair panama city` (138) | `/repairs/brake-repair` and `/articles/semi-truck-brake-problems-i-10` | Covered. |
| `mobile truck maintenance` (125) | `/services/preventive-maintenance` and the fleet-PM guide | Covered. |
| `oil change panama city` (109) | `/repairs/oil-fluid`, `/repairs/express-lube`, and preventive-maintenance pages | No new article now. The existing consolidation brief recommends waiting for the scheduled re-measure before changing these URLs. |
| RV repair and RV roof/paint | RV service, mobile-RV guide, and RV roof/paint guide | An RV roof/paint article exists; do not recreate it. Its scope and wording still need owner review before it is treated as approved coverage. |
| Mobile diesel refueling | `/articles/mobile-diesel-refueling-near-me` | An article exists; do not create a second refueling page. Its metadata/H1 says “24/7 Fuel Delivery,” while the body describes fuel-delivery coordination; verify the approved wording before promoting it. |
| Farm equipment | `/articles/farm-equipment-repair-near-me` and heavy-equipment service | An article exists; do not recreate it. Review its approved service scope before relying on it as final coverage. |
| Branded searches | Homepage and owner-side GBP/Bing Places work | An article is not the fix for branded-click or listing consistency issues. |

## Existing-article review before any expansion

The presence of an article is not, by itself, approval for its claims or for more pages in the same cluster. In particular, review the refueling metadata/H1 against the approved coordination wording, and review the newer RV roof/paint and farm-equipment service language before using those pages as factual sources. No existing article was edited or promoted by this audit.

## Recommended new supporting guides

These are proposals only. They are not published pages, final metadata, or approved service claims. Each would need a unique, genuinely useful draft, owner review, existing owner photos reviewed before alt text is written, and the normal sitemap/feed/llms/article-index/internal-link wiring. Keep each proposal to one focused, roughly 700–1,000-word guide with natural keyword variants in the title, H1, and a few useful headings—not a cluster of near-duplicate pages or repeated keywords.

### 1. Axle and drivetrain guide — highest priority

- **Working title:** “Truck Axle Repair Near Me: Symptoms & Next Steps”
- **Proposed URL:** `/articles/truck-axle-repair-near-me` (extensionless canonical when implemented)
- **Evidence:** the supplied recovery snapshot records 189 impressions for `truck axle repair`.
- **Existing coverage:** `/repairs/axle-repair` is a substantial service page, but the current 26-article inventory has no axle-specific guide. Suspension, brake, and trailer guides cover related but different intents.
- **Useful angle:** vibration, clunking, leaks, wheel-end bearing/seal symptoms, what mobile diagnosis can assess, when shop work may be needed, and what location/vehicle/symptom details to give dispatch.
- **Links:** axle service page plus related brake, tire, trailer, and suspension guides where relevant.
- **Guardrail:** reuse only truthful, approved operational copy; do not promise diagnosis, repair scope, availability, or an ETA.

### 2. Truck and trailer hydraulic repair guide — second priority

- **Working title:** “Mobile Hydraulic Repair Near Me: Hoses, Cylinders & Pumps”
- **Proposed URL:** `/articles/mobile-hydraulic-repair-near-me` (extensionless canonical when implemented)
- **Evidence:** the supplied query map records 118 impressions for `mobile hydraulic technician near me`; the Bing snapshot also records a low-volume local hydraulic query. Treat the Bing figure as supporting signal, not a volume forecast.
- **Existing coverage:** `/repairs/hydraulics-repair` is the service destination. The skid-steer and farm-equipment guides are equipment-specific and do not replace a general truck/trailer hydraulic guide.
- **Useful angle:** leaks, weak or slow hydraulic function, safe basic checks, what field diagnosis covers, when to call dispatch, and what information to have ready.
- **Links:** hydraulics service page, oil/fluid service where relevant, and equipment-specific guides only where they genuinely apply.
- **Guardrail:** keep the article focused on trucks, trailers, and fleet hydraulic systems so it does not become a near-duplicate of the skid-steer or farm-equipment guides.

### 3. Electrical symptoms guide — conditional, not a first-pass page

The supplied snapshots show 366 impressions for `truck electrical repair` and a Bing electrical-diagnostics query with a click. However, the electrical service page, fault-code guide, no-start guide, and mobile-mechanic guide already cover much of this intent. Before creating another page, use a fresh query export to identify a distinct informational cluster such as alternator/battery/starter symptoms and confirm that it will not cannibalize the existing service page or guides.

## Watchlist and owner decisions — not approved article topics yet

- **Heavy equipment and diesel-equipment inspections:** `mobile heavy equipment repair` has 389 supplied impressions, while the Bing snapshot has only 2 impressions each for `diesel equipment services and inspections` and `diesel equipment services`. Existing heavy-equipment, skid-steer, farm-equipment, DOT-inspection, and DOT-guide destinations already cover the main intents. Improve cross-links before considering a combined guide.
- **RV drivetrain:** the Bing snapshot records 2 impressions and 1 click for a Ford-chassis RV drivetrain query. Current coverage rules prohibit make/model naming, and the RV drivetrain service scope is not clearly approved by the existing RV copy. Confirm whether this service is offered before drafting a class-based RV drivetrain guide.
- **Transmission and clutch:** the repairs hub advertises this work, but the legacy dedicated URLs are noindex aliases and there is no current query cluster in the supplied snapshots justifying a new article. Review with fresh query data and owner-approved scope first.
- **Oil, lube, and preventive maintenance:** existing pages cover the intent; the consolidation decision remains scheduled for the re-measure. Do not add another competing article now.

## Do not pursue

- DPF service, ECM tuning, welding/fabrication, APU service, or crane inspection.
- Unsupported discounts, warranties, prices, arrival promises, certifications, reviews, or coverage claims.
- New city/county doorway pages or manufacturer make/model targeting.
- Stock or AI-generated imagery; any article photography must come from reviewed owner assets already in the repository.

## Recommended next step

Obtain owner review of the axle/drivetrain draft described below before any publication or discovery wiring. The truck/trailer hydraulic guide remains a separate proposal and was not drafted in this pass. If a fresh owner-supplied GSC/BWT export is available, triage it before finalizing titles or deciding whether the conditional electrical and heavy-equipment topics deserve pages.

## Draft status update — owner selected axle only

Following the audit, the owner selected the axle guide for drafting. A review-only draft now exists at `drafts/truck-axle-repair-near-me.html` (809 visible words). It is marked `noindex, nofollow`, has no canonical or OG URL while in drafts, and is absent from the sitemap, image sitemap, feed, article index, and `llms.txt`. The hydraulic guide remains a proposal only.

The draft uses two existing owner photos with reviewed visible-subject alt text, four FAQs with matching schema, and links to the existing axle, suspension, brake, and tire pages. Chromium preview checks at 320, 390, 820, and 1366 pixels found no horizontal overflow or browser errors; both photos loaded, including the lazy-loaded second photo after scrolling. Final repository gates passed with 93 HTML files and 77 JSON-LD blocks, while the sitemap remains at 69 URLs. At the time of this audit the draft had not been committed or pushed. It is now included in PR #106 on the current branch for owner review; it remains unpublished, undiscovery-wired, unmerged, and undeployed.

## Verification limits

Repository gates establish source integrity only. They do not verify live rendering, production indexing, Google or Bing rankings, search-performance changes, form delivery, or calls. No public page or public copy was created or changed by this audit; the later axle draft is review-only.

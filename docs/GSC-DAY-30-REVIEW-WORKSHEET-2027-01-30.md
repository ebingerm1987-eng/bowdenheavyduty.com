# Day-30 GSC Review Worksheet — 2027-01-29/30 (owner runs; 15 min)

Purpose: the first honest read of whether the 2026-12-30/31 title/H1 rewrite
and the 2027-01-01 deploy actually moved anything — vs the Oct–Dec baseline
in the Search Visibility Plan (21,400 impressions, 92 clicks, 0.4% CTR, avg
position 27.0). Also doubles as the 28-day re-measure gate for the
oil-change/PM consolidation decision (see
`docs/PAGE-CONSOLIDATION-CANDIDATES-2027-01-01.md`).

**Do not edit titles/H1s on the rewritten pages before this export.**

## A. Setup (2 min)
- GSC property: `https://bowdenheavyduty.com/` (URL-prefix) — confirm it is the apex, not `www` (the www→apex 301 should be in place; if not, do that FIRST — see plan §4 — because it invalidates the split indexing signals).
- Date range: last 28 days (roughly Dec 31, 2026 → Jan 28, 2027), compared against the prior 3-month export saved as your baseline.
- Also grab: Pages (Indexing) → “Crawled - currently not indexed” / “Duplicate without user-selected canonical” — check the 20 rewritten pages, 3 new articles, `/articles/`.

## B. Query table (copy into GSC Performance → Query → filter each)
Export/compare these 8 queries (plan §1; the doc calls them “the 8 target queries”):

| Query | Baseline note | Impr. | Clicks | CTR | Avg position | Verdict |
|---|---|---|---|---|---|---|
| diesel truck repair near me | primary | | | | | |
| mobile diesel mechanic near me | | | | | | |
| mobile semi mechanic near me | | | | | | |
| bus repair | | | | | | |
| mobile tire repair near me | | | | | | |
| emergency roadside truck repair | | | | | | |
| rv repair near me | | | | | | |
| mobile bus repair | (8th — plan’s list is 7 named) | | | | | |

Also export: All query × Page table for the 20 rewritten pages (spot-check
which title won on each — "which title/description won" is what Day-30 is
for, plan §7).

## C. Consolidation re-measure (PR #103, doc `PAGE-CONSOLIDATION-CANDIDATES-2027-01-01.md`)
Pull 28-day page-level rows for:
1. `/repairs/express-lube` 2. `/repairs/oil-fluid` 3. `/services/preventive-maintenance`

Gate (agreed 2027-01-01): **both pages flat/absent** (e.g., ≤2 clicks each AND
≤0.4% CTR AND no position gain) → Option B is on the table: merge oil-fluid
into express-lube with 301, owner sign-off, execution checklist in the
brief. If either page is earning impressions or position movement, **do not
merge** — refresh oil-fluid instead. Also re-run the 8-gram containment
sweep (the measurement script pattern is in the brief) — the ~26–32% read
should drift down as the rewritten copy de-duplicates.

## D. Decision rules (from the plan, §7–8)
- Any target query CTR > 1.0% → win; note which title/description won. Day-60: refresh & internally link the winner pages.
- Clicks ↑ but calls flat → GBP problem, not site problem; check GBP Insights vs GSC CTR weekly (plan §5).
- Position stuck at 25–35, CTR flat at ≤0.5% after 30 days → the rewrite did not bite; the plan’s next lever is prominence (Chamber/press/case studies), NOT more content pages (§8).
- Not-indexed cluster on the 3 new articles or rewritten set → STOP and tell me; I will do a specific de-duplication/internal-link pass on those URLs (not force-index).

## E. Housekeeping to do at the same sitting
- www→apex 301 verified (tryboth with a curl -I or a fresh browser profile; expect 301 to apex).
- Web3Forms test lead actually arrives (plan §1 / action pack P0).
- GBP: GBP Insights → Calls, Messages, Direction requests for the same 28 days; save next to the GSC export.
- The 3 “Website testimonial” reviews confirmation (curation honesty — open question on PR #103).

## F. Deliverable
Export both CSVs; drop them in the shared Drive folder with the plan doc;
paste headline numbers into entry 43 in the master Doc. If any verdict in
row B trips a decision rule, I will execute that branch (winner refresh /
Option B worksheet / nothing-changes baseline) on your word.

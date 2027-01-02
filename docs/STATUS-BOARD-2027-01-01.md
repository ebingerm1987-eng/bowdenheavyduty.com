# Bowden Heavy Duty — Master Status Board (2027-01-01)

One page. Every open item from the master plan, the Owner Action Pack, the
FOLLOW-UP checkbox list and the PR #103 audits — with owner, status and
evidence. This is the tracking layer; `docs/FOLLOW-UP.md` keeps the
chronological log, the master Doc keeps the narrative entries.

Legend: **[DONE]** verified · **[BLOCKED]** waiting on merge/owner ·
**[OWNER]** needs your hands/accounts · **[SCHEDULED]** date-locked ·
**[NO]** standing decision — do not.

## A. DONE & VERIFIED this cycle (branch arena/2b46a2f4, PR #103)

| inputmode/enterkeyhint on tel inputs + sitewide fact-consistency verification | committed f38fabd; gates green |
| Six over-155 descriptions fixed + trailer-repair title → dispatch framing (snippet hold owner-lifted) | committed 8f1f854 (PR #103 merged); CI green |
| New I-10 brake article (/articles/semi-truck-brake-problems-i-10) wired everywhere; PR #104 | CI green, MERGEABLE/CLEAN, unmerged |

| Item | Evidence |
|---|---|
| Whole site strict-HTML parse | 88/88 clean; dup ids/attrs none; ≤1 h1 |
| WCAG AA sweep incl. hover | `--red-glow` #ee655d→#dc2626 (3.16→4.83:1); gate added to site_audit; all pairs ≥4.5 or safe-large-text |
| theme-color/manifest/llms palette | now `#090e15` (was dead `#0b0f17`) |
| 24/7 shop-hours misreading | fixed on About milestones ("Dispatch answers 24/7") |
| Schema deep-audit | all JSON-LD required fields; 0 intra-page dups; ISO dates; BreadcrumbList positions; no self-serving review schema |
| Links/fragments/stubs | 604 internal fragments resolve; all local refs exist; 20 stubs' targets valid |
| sitemap/feed/image-sitemap/llms | 65/65 lastmod 2027-01-01; feed valid (22 items); image-sitemap 64 urls/153 images verified on disk; `/why-choose-us` correctly excluded (logo-only); robots.txt clean; sitemap well-formed; security.txt valid; og:image all 1200×630 |
| Assets | all local refs resolve; 24 unreferenced owner assets inventoried (NONE deleted) |
| Cache buster | style.css stamp → `v=20270101h` (68 files, 136 refs) |
| Consolidation brief | measured; hold to 2027-01-29; Option B = merge oil-fluid→express-lube only if flat |
| MVAC claim inventory | `docs/MVAC-CLAIM-INVENTORY-2027-01-01.md` — awaiting (a)/(b)/(c) |
| Day-30 GSC worksheet | `docs/GSC-DAY-30-REVIEW-WORKSHEET-2027-01-30.md` (Jan 29/30) |
| feed.xml / llms.txt sync box | ticked in FOLLOW-UP (this pass) |
| Analytics duplicate box | ticked in FOLLOW-UP (owner decision 2027-01-01: no analytics) |

Budget caution: nothing in §A touches titles/H1s (28-day snippet hold intact).

## B. OPEN — owner-side execution (your accounts; the pack is pre-written)

| # | Item | Doc ref | Status |
|---|---|---|---|
| B1 | Test lead via /contact wizard AND /fleet; confirm arrival at bowdenheavyduty@outlook.com | Action Pack §A | OPEN (agent blocked: api.web3forms.com egress-restricted; ~2 min in browser) |
| B2 | GSC apex: `/` canonical; indexing requests in order; removals; sitemap/image-sitemap/feed 0 errors | §B; FOLLOW-UP #15 | OPEN |
| B3 | www→apex pick A/B/C (A recommended; DNS action, cannot be done from repo) | §C; FOLLOW-UP #16 | OPEN — decision + execution |
| B4 | GBP execution (categories/desc/services/photos/Q&A/posts/11 review replies) | §D; GBP kit doc | OPEN — kit ready, never executed |
| B5 | Citations: Yelp 2019→2025; thetrucksavers EGR-only; NeoTires; MapQuest https; Bing Places; Apple BC | §E; FOLLOW-UP #19/#41 | OPEN |
| B6 | Review cadence 2–4/mo; reply within a week | §F | ONGOING |
| B7 | GSC interim glance 2027-01-03 (not a verdict) | §G | SCHEDULED 2027-01-03 |
| B8 | 28-day re-measure; vs 907/17 + ~88/2; re-measure gates the snippet edits | §G; FOLLOW-UP #20; worksheet | SCHEDULED 2027-01-29/30 (dispatched worksheet) |
| B9 | (GBP) posts 1–2/wk; 11 review replies (kit drafts ready) | §D | OPEN (part of B4) |

## C. OPEN — owner decisions (one-liners)

| # | Decision | Needed by |
|---|---|---|
| C1 | **Merge PR #103?** (19 commits, CI green, MERGEABLE/CLEAN) — or "merge it" and I'll do it + live verification | whenever ready |
| C2 | **MVAC**: (a) credential holds — keep all / (b) not held — scripted scrub / (c) partial — scope it | soon |
| C3 | **Web-dev/PC cross-promo**: off this site vs one footer credit; same or separate brand | soon |
| C4 | **3 "Website testimonial" reviews** on /reviews — genuine? | soon |
| C5 | Dispatch backend fate: (a) Web3Forms only + retire/keep dispatch.html / (b) stand up Cloudflare+D1 / (c) dormant | before SEO Day-60 |
| C6 | Call-tracking GBP-only number? | optional |
| C7 | Photo re-encode sign-off (owner photos; isolated commit + before/after) | when convenient |
| C8 | Yelp "Established 2019" → 2025 edit; BBB/Chamber eligibility | with B5 |
| C9 | Curate/lightly edit review excerpts (attribution kept; no Review schema) | whenever |
| C10 | Legal pages "Last updated" dates + legal page curation | minor |
| C11 | Consolidation Option B (merge oil-fluid→express-lube + 301) — only if triple is flat at re-measure | 2027-01-29 |
| C12 | Cache-buster already bumped — no action needed (done this pass) | — |

## D. BLOCKED by C1 / owner (merge-gated)

| Item | Blocked by |
|---|---|
| Live production verification (rendering, DNS, headers, apex/www) | C1 merge (FOLLOW-UP #169) |
| Real-device QA iOS Safari / Android Chrome | C1 (#172) |
| Lighthouse/CWV measurement post-merge | C1 (#194) |
| `/thanks`→"inline success" wording nit in FOLLOW-UP #26 | C1 live glance |
| dispatch backend option test (if C5→(a)) | C1 + C5 |
| production Web3Forms tests | C1 + B1 |

## E. SCHEDULED (fixed dates)

- **2027-01-03** — GSC apex glance (B7). 10 min. 
- **2027-01-29** — consolidation re-measure + 28-day GSC export (B8); worksheet prepared.
- **Day 30 ≈ 2027-01-30** — compare vs Oct–Dec baseline; winner-page backlink push (plan §7).
- **Day 60 ≈ 2027-03-01** — double down on winners; second GSC export; map-pack check via trusted testers.
- **Day 90 ≈ 2027-03-31** — full report; next content batch ONLY from query data.

## F. Standing DO-NOT list (confirmed by owner 2027-01-01)

No 24/7 shop-hours framing · no DPF / ECM-tuning claims anywhere (audit-enforced) · no GA4/GTM/analytics vendor (GSC/BWT/GBP-only) · no Review/AggregateRating schema · no doorway/county expansion without query demand · no manufacturer logos/makes (class-based only) · no title/H1/snippet churn before 2027-01-29 · no merges/deploys without your explicit go-ahead · no infrastructure registration without written approval · no deletion of inert hosting files or unreferenced owner assets without separate OK.

## Gate hygiene

All repo gates green as of this board: `site_audit` PASS · `qa_check` PASS · `build_components` 88/88 · diff-check clean · CI pass (latest run GBP Pages + Static site audit, MERGEABLE/CLEAN). Titles/H1s: untouched this cycle.

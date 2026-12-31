# Bing visibility research — 2026-12-31

**Question from the owner:** "We're not getting any impressions or leads from Bing and we are indexed I think."
**Scope:** repo + live production + public web. Bing Webmaster Tools (BWT) has no dashboard access from this environment, so everything inside BWT is owner-verification, not agent verification. Dates below are 2026-12-31; the business site rebuilt on ~2026-12-10 (three weeks old at time of writing).

---

## 1. What is actually verifiable right now

| Item | State | Evidence |
|---|---|---|
| Site reachable & current (apex) | ✅ live, merged build (PR #80 → `871d1da`, PR #82 → `d59bb02`) | fetch of `/` and `/services` 2026-12-31 |
| Canonical set | ✅ apex + extensionless; trailing slash only `/articles/` | repo-wide sweep, `d59bb02`; live `sitemap.xml` shows 62 extensionless locs |
| `robots.txt` | ✅ `User-agent: Bingbot` → `Allow: /`; both sitemap lines present (Bing reads robots' Sitemap directive) | repo `robots.txt` |
| XML sitemap | ✅ 62 URLs; **all `lastmod` = 2026-12-31 (real change dates for this week's deploy — Bing uses lastmod to prioritize re-crawl [3][4])** | parsed this pass |
| `image-sitemap.xml` | ✅ 132 image entries; advertised in robots.txt | prior passes |
| RSS 2.0 + autodiscovery | ✅ 22 items; `<link rel="alternate" … feed.xml>` on all indexable pages (Bing accepts RSS sitemaps too) | prior passes |
| IndexNow | ✅ key file live at root; workflow on `main` submits every merge push (merge day run 52993727457, green, 122 changed URLs — 61 canonical + 61 retired `.html` entries to tell engines to drop them) | last session; GitHub run log |
| Verification meta | ✅ `msvalidate.01` (`48D629E89972E17B5299683C3F3500DC`) on apex homepage (`index.html`) — Bing accepts homepage-meta verification; **no `BingSiteAuth.xml` exists and none should be fabricated** | repo grep 2026-12-31 |
| Structured data | ✅ 69/69 JSON-LD parse; `AutoRepair`/`Service`/`FAQPage`/`BreadcrumbList`; `areaServed` identical to `site-config.json`; no `AggregateRating`/`Review`; hours only as dispatch `ContactPoint` | audits |
| BWT verified + both sitemaps submitted | **Owner-reported (2026-12-31), not re-verified here** | `docs/FOLLOW-UP.md` |
| Bing impressions/clicks | **≈0, owner-reported** | this task |

**Bing-side page status cannot be confirmed from this sandbox.** The `site:` and brand queries routed through the web-fetch tool return off-topic boilerplate, and `html.duckduckgo.com/html/?q=site:bowdenheavyduty.com` errors (HTTP 500). Treat "indexed or not?" as an open question until BWT URL Inspection says otherwise — the steps in §4 resolve it in 24–72h.

## 2. What Bing's own rules say (and why zero impressions at week 3 is normal)

- **New, low-authority domains typically need 4–8 weeks for initial indexation even with a submitted sitemap.** [2](https://elitedigitalagency.io/guides/bing-webmaster-tools-guide/) At 2026-12-31 the rebuilt site is ~3 weeks old — mid-window, not an anomaly.
- **BWT Search Performance reports start filling only after Bing has seen the site (~48h after adding it), and "URLs discovered" ≠ "URLs indexed."** [3](https://www.indexernow.com/blog/submit-sitemap-to-bing) [4](https://ecorpit.com/how-to-rank-website-on-bing/) A green sitemap only means Bing parsed the file.
- **IndexNow is the fast path** — Bing typically crawls a valid ping within 24h (often sooner); sitemap read alone is days-to-weeks for new domains; direct **URL Submission** (BWT, quota 10,000 URLs/day/domain) is processed in 24–72h. [1](https://jetfuel.agency/how-to-set-up-bing-webmaster-tools-for-your-site-step-by-step-guide/) [2](https://elitedigitalagency.io/guides/bing-webmaster-tools-guide/) [4](https://ecorpit.com/how-to-rank-website-on-bing/)
- **A 200 on IndexNow is receipt, not ranking** — 403 = key/file mismatch, 422 = URLs not matching the host, 429 = too frequent; each engine still decides what to index. [5](https://maccus.fr/en/bing-webmaster-tools-guide/)
- **Bing ≠ Google.** IndexNow never reaches Google; Google remains sitemap+GSC. Bing also feeds DuckDuckGo/Ecosia/Brave/Yahoo — Bing gains are multiplied but Bing-first.
- **impressions ≠ indexed ≠ ranked.** Bing's local results for "truck repair Panama City"-class terms are dominated by the local pack (Bing Places listings) plus established competitors; organic pages enter after the domain clears the 4–8 week trust window.

**Conclusion:** "Indexed I think" + "no impressions" + "no leads" is the expected state of a 3-week-old domain — **provided** the BWT steps below actually pass. The bottleneck is (a) indexation verification, (b) Bing Places, (c) citation consistency — not on-page SEO. The repo side is already at parity with what Bing can measure; there is no legitimate on-page Bing-only markup left to add (keywords meta / fake `BingSiteAuth.xml` / geo-tags would be cargo cult).

## 3. Live public listings that ARE in the web index (found 2026-12-31)

These are indexed pages/citations that reference the business — they shape Bing's local entity graph and Copilot answers:

1. **Yelp** — 5.0 (1 review, John O., 2025-09-08); categories: Mobile Mechanic · Commercial Truck Repair · Diesel Mechanic · Tire Repair; hours "Open 24 hours" daily; website `bowdenheavyduty.com`. Listing copy still contains removed claims (**"welding, fabrication … we handle it all"**); History says **"Established in 2019"** vs Florida incorporation 2025-02-19 (P25000011420, verified via FL Division of Corporations + repo PR #38). Owner previously deferred these Yelp edits; they are still live and still wrong. [Yelp listing](https://www.yelp.com/biz/bowden-heavy-duty-youngstown)
2. **MapQuest / Yahoo Local** — NAP matches ((850) 740-8081, Youngstown FL 32466) but **website listed as `http://bowdenheavyduty.com` (plain http)** [MapQuest](https://www.mapquest.com/us/florida/bowden-heavy-duty-790549402) · [Yahoo Local](https://local.yahoo.com/info-239874798-bowden-heavy-duty-youngstown/)
3. **TheTruckSavers directory (TTS/news.thetrucksavers.com)** — 5-star style directory entry; description claims **"transmission and clutch work, EGR/DPF systems"** — DPF scope was removed from the site as unsupported; listing is unclaimed and stale. [TTS listing](https://news.thetrucksavers.com/en/directory/repair-shops/bowden-heavy-duty-youngstown)
4. **Roadside / directory mentions** — GitHub PRs are public (incorporation details, fine; no credentials).

None of these is editable from the repo; all are owner-claim-and-correct items. **Citation cleanup is the single highest-leverage Bing-local action available** because Bing local ranks on proximity + entity consistency + reviews.

## 4. Owner checklist — Bing (ordered; resolves (a) within 24–72h)

1. **BWT → URL Inspection** — inspect these 20 URLs; anything not "Indexed" → **Request indexing** (allow 24–72h, quota 10k/day; Bing honors IndexNow but treat URL Inspection as the verification half, not a resubmission tool) [2](https://elitedigitalagency.io/guides/bing-webmaster-tools-guide/):
   `/` · `/services` · `/services/mobile-diesel-repair-jackson-county` · `-holmes-county` · `-walton-county` · `-chipley` · `-panama-city` · `/services/i-10-truck-repair-marianna` · `-cottondale-grand-ridge` · `-defuniak-springs` · `-ponce-de-leon-tallahassee` · `/services/mobile-truck-repair` · `/services/roadside-assistance` · `/repairs` · `/service-area` · `/contact` · `/articles/` · `/articles/what-to-do-when-your-semi-breaks-down-on-i-10` · `/services/dot-inspection` · `/services/preventive-maintenance`
2. **BWT → IndexNow** — confirm the merge-day submissions appear (122 URLs, source = workflow) and key `25741deee771428bb930aa06861824f0` shows active; check the "Important URLs Missed" section monthly [5](https://maccus.fr/en/bing-webmaster-tools-guide/).
3. **BWT → Sitemaps** — both sitemaps under "Configure My Site"; status **Success**, "Last read" ≥ 2026-12-31, **62 discovered** (sitemap.xml); re-submit once if stale [3](https://www.indexernow.com/blog/submit-sitemap-to-bing).
4. **BWT → Indexing → Pages** — expect the 23 noindex stubs to show "noindex"/"excluded"; none should be indexed; county pages should crawl within 1–4 weeks of merge.
5. **BWT → Search Performance** — set range 2026-12-10→today; impressions will be ≈0; re-check weekly; note that reports start ~48h after site verification and back-fill slowly [4](https://ecorpit.com/how-to-rank-website-on-bing/).
6. **Bing Places for Business (highest leverage for leads)** — claim/verify the listing; NAP byte-identical to the site; **service list strictly the approved list** (delete any welding/DPF/transmission-clutch residue); hours: "24/7 dispatch" only if you intend that claim publicly; add photos + service area (six counties); ask every happy customer for a Bing review (Yelp item 1 above is your one existing review — replicate the ask in person).
7. **Citations** — TheTruckSavers: claim & remove DPF/transmission-clutch wording; Yelp: fix Specialties (drop welding/fabrication) and the "Established in 2019" field; MapQuest/Yahoo Local: change website to `https://bowdenheavyduty.com`; NeoTires hours contradiction; Facebook/Apple Business Connect consistency. (All logged in `docs/FOLLOW-UP.md`; none repo-doable.)
8. **www→apex** — at the DNS/host layer (owner): point www to 301 → apex; Bing currently can see www as a separate pre-cleanup snapshot; until then both hosts compete for the same queries.
9. **Do not** hand-submit unchanged URLs through URL Submission "to be safe" — it burns crawl budget and the quota is per-day [5](https://maccus.fr/en/bing-webmaster-tools-guide/).

## 5. What "working" looks like, and when to re-measure

- **Week 1 (now):** BWT shows submissions received; sitemaps green; Pages report starts listing indexed URLs.
- **Weeks 1–4:** County/corridor discovery pages appear in "Pages indexed"; impressions begin to register (near zero is normal).
- **Weeks 4–8:** Impressions > 0 for exact county/corridor/emergency queries; first clicks. Compare only apex-property 28-day windows; re-run query→page mapping against `docs/SEO-CTR-PLAN-2026-12-31.md`.
- **Leads lag impressions** — they arrive via Bing Places (calls from the local pack) before organic sessions matter; claim step 6 this week.
- Re-check BWT and the county URLs in **1–3 weeks** (2026-01-07 → 2026-01-21). If county pages still show unindexed in URL Inspection after IndexNow delivery + sitemap green, that is a quality/crawl signal worth an owner review, not a code change.

## 6. What was deliberately NOT changed

No production HTML/CSS/JS, NAP, county pages, business facts, or approval-hold content were touched. No `BingSiteAuth.xml` was created (the owner reported DNS/GSC-based verification; fabricating one would break re-verification). No Bing-targeted keyword stuffing, no DPF/welding claims, no invented hours/reviews. Docs-only commit on branch `arena/95c79d3d-bowdenheavyduty-com`.

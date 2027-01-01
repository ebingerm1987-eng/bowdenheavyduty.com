# Bowden Heavy Duty — Owner Action Pack (2027-01-01)

Everything from the plan that needs **you** (not the repo), ranked by expected call impact,
pre-written so it can be done in one or two sittings. Nothing here changes the website.
Every fact below comes from `site-config.json`, approved repo copy, or `docs/FOLLOW-UP.md` /
`docs/SEO-CTR-PLAN-2026-12-31.md` — no invented claims, no new offers, no DPF wording.

**NAP (byte-identical everywhere):** `(850) 740-8081` · `bowdenheavyduty@outlook.com` · `748 Greyhound Ln, Youngstown, FL 32466`

**Update 2027-01-01 (same day):** the owner answered — coverage section **kept** (committed; carried in the open PR, unmerged); coverage scope locked to **class-based only** (no makes/logos); DEF service **confirmed offered**; GitHub Pages formally accepted as the **only production host** (inert files kept — no deletions without a separate explicit owner OK).

Prepared 2027-01-01. Repo state for this pack: branch `arena/2b46a2f4-bowdenheavyduty-com`.

---

## A. Send one marked test lead (≈2 minutes — do this first)

1. On the live site, open the contact-page request wizard **and** the fleet form (`/fleet`).
2. Submit **one** request each with the word **TEST LEAD** first line of the message, e.g.
   `TEST LEAD — please disregard; checking form delivery.`
   (Agent note, 2027-01-01: attempted from the build workspace — `api.web3forms.com` is unreachable
   from there (egress-restricted), so this remains a 2-minute in-browser action for you.)
3. Confirm both arrive at `bowdenheavyduty@outlook.com`. (Delivery path is Web3Forms —
   unverified since build; the on-page phone/mailto fallbacks work regardless.)
4. If nothing arrives: check the Web3Forms dashboard for the form key/forwarding status, or tell
   the agent — do not paste keys into the site, and do not add a tracking vendor (owner decision:
   GSC/BWT/GBP only).
5. Delete the test submissions from the inbox afterward if you like.

## B. GSC apex property (≈15 minutes)

Property: `bowdenheavyduty.com` (apex — keep the `www` recovery work separate, see
`docs/GSC-RECOVERY-RUNBOOK-2027-01-01.md`).

1. Confirm `/` is indexed as the apex canonical (not www, not extensionless dupes).
2. **Request indexing**, in priority order:
   `/services/mobile-truck-repair` → `/services/roadside-assistance` → `/repairs/tire-repair` →
   `/services/rv-repair` → `/services/bus-repair` → `/services` → `/repairs` → `/fleet` →
   `/contact` → `/about` → rest of the rewritten set → the three rewritten articles
   (weak-airflow HVAC, engine-performance, suspension) → `/articles/`.
3. **Removals tool** — file for: `www.` variants of indexed URLs; extensionless legacy
   (`/services/auto-repair`, `/services/mobile-truck-repair`, `/contact`); `/company/*`
   (incl. `company/about`, `company/privacy-policy`); pre-cleanup DPF/tuning URLs
   (`/repairs/performance-ecm-tuning`, `/repairs/egr-dpf-repair`); `/service`;
   `/services/welding-fabrication`.
4. Confirm `sitemap.xml` (65 URLs), `image-sitemap.xml`, and `feed.xml` are read with **0 errors**.
5. `www` property: both supplied validation links require Google sign-in; status unknown —
   follow the runbook; do not mix www numbers into the apex baseline.

## C. www → apex (permanent fix — needs your DNS/host decision)

GitHub Pages **cannot 301** www→apex by itself. `_redirects` in this repo is ignored on Pages.
Pick one:

- **Option A (recommended):** 301 redirect at the layer in front of the site — GoDaddy domain
  forwarding (301) or Cloudflare Single Redirect (www/* → apex/*, preserving path). One-time.
- **Option B:** No host change; rely on GSC removals only. Works partially; legacy `www` URLs
  keep appearing until re-crawled; not a real fix.
- **Option C (cosmetic, optional, your OK required):** formally accept “GitHub Pages is the only
  production host” and prune the inert files (`_redirects`, `_headers`, `netlify.toml`,
  `functions/api/bookings.js`) so the repo stops implying two hosts. Stops confusion, fixes
  nothing live. **No files will be pruned without your explicit go-ahead.**

Do **not** touch the `CNAME` (it is correct: apex). Changing nameservers or DNS records is
your call — the agent cannot and must not do it.

## D. Google Business Profile execution (≈60–90 minutes, from the Dec 31 plan)

1. **Primary category:** Truck repair shop. **Never** Towing. Other categories only from the real
   options in the dashboard — nothing aspirational.
2. **Description:** the approved 750-character business description from the Dec 31 plan
   (Google Doc “Bowden Heavy Duty — Search Visibility Plan (Dec 31, 2026)”). It is deliberately
   **not stored in this repo** — do not improvise a new one. If it cannot be found, say so and one
   will be drafted for your approval first.
3. **Services list** (class-based only, matches the site): semi & fleet repair, trailer repair,
   roadside assistance, tire repair, bus repair, RV/motorhome repair, DOT inspection,
   preventive maintenance & lube, heavy equipment incl. skid steers, truck/trailer lockouts,
   light-duty auto repair (gas & diesel). **No DPF services. No towing. No ECM tuning.**
4. **Hours:** “Open 24 hours” only if Google lets it attach to the dispatch line — never as shop
   hours. Dispatch is 24/7; the shop is not.
5. **Service area:** six counties — Bay, Gulf, Washington, Holmes, Jackson, Walton — plus the
   I-10 corridor (Pensacola → Tallahassee). No wider claims.
6. **Photos:** 10–15 real photos. You may upload the owner photos already in this repo
   (`assets/photos/` — shop, rig #0538, team, parade truck, jobsite/equipment) as-is.
7. **Q&A (pre-seed)** — answers match approved site copy; adapt freely within it:
   - *Do you come to me?* — Yes, mobile breakdown dispatch from Youngstown. Call (850) 740-8081; dispatch confirms scope, availability, and ETA.
   - *What areas do you cover?* — Bay, Gulf, Washington, Holmes, Jackson and Walton counties, plus the I-10 corridor Pensacola → Tallahassee. Dispatch confirms every call.
   - *Do you work on light-duty vehicles?* — Yes: pickups, light commercial, passenger cars — gas and diesel.
   - *Do you offer DPF cleaning?* — No. We do not offer DPF cleaning, regeneration, repair or replacement. Dispatch can advise on EGR diagnostics.
   - *What are your hours?* — The dispatch line is staffed 24/7 for breakdowns. Shop hours vary; call to confirm.
   Do **not** add prices, ETAs, “all vehicles”, or DPF-service claims.
8. **Posts:** 1–2 per week, real dated jobs only (“Class 8 no-start on I-10, Mile 96”, …).
   No stock fluff, no offers.
9. **Reviews:** reply to **all 11 existing GBP reviews** — factual, one short paragraph, no
   fault-admission debates; offer offline resolution via phone/email. Include the critical ones;
   never delete, reply once, move on. (The two critical reviews are also kept on the site’s
   reviews page — that is deliberate.)

## E. Citations & Yelp (≈30 minutes + quarterly 10-minute recheck)

Known fixes:
1. **Yelp** — “Established 2019” → founded **2025**; drop the welding/fabrication specialty emphasis.
2. **thetrucksavers.com** — stale “EGR/DPF systems” wording → claim and correct to **EGR-only**.
3. **NeoTires** — hours are stale; correct.
4. **MapQuest** — `http://` → `https://`.
5. Everywhere: NAP byte-identical — `(850) 740-8081` · `bowdenheavyduty@outlook.com` · `748 Greyhound Ln, Youngstown, FL 32466`.

Then: **Bing Places** and **Apple Business Connect** claims (unclaimed = competitors and
stale aggregators own the listing). Optional: BBB / Chamber of Commerce eligibility
(Washington or Bay County) for local prominence — not required for ranking.

## F. Review cadence (ongoing, 2–4 asks per month)

At the end of each job, ask the happy ones. Your Google review link — already used sitewide
(homepage CTA, `/reviews`, footers): `https://g.page/r/CVWGVFjChJe6EBM/review`

Template (link included — ready to send):

> “Thanks for letting Bowden Heavy Duty take care of it. If we earned a review, it helps other
> drivers find us: https://g.page/r/CVWGVFjChJe6EBM/review — dispatch (850) 740-8081.”

Reply to every new review within a week, even if it’s one line. Two to four a month beats a
one-time push.

## G. Measurement calendar

- **2027-01-03 (interim, 10 minutes):** GSC apex → Pages/Indexing — confirm the 15 re-trimmed
  titles and the phone-swept descriptions are still indexed; note any Coverage errors. This is a
  glance, **not** a verdict — two days of data is noise.
- **2027-01-29 (28-day re-measure):** apex GSC vs **907 impressions / 17 clicks** (2027-01-01
  baseline) and Bing vs **~88 imp / 2 clicks**. Record impressions, clicks, CTR, position, and the
  zero-click pages; keep apex separate from the `www` recovery baseline. **No title/description
  churn before this date.** Bring the numbers back — the re-measure decides the next pass.

## H. Explicitly **not** in this pack (standing decisions, 2027-01-01)

No title/description churn before 2027-01-29 · no GA4/GTM or any analytics vendor
(GSC/BWT/GBP-only) · no DPF or ECM-tuning pages/claims · no manufacturer logos or make naming
until you answer the coverage questions · no “all vehicles” superlatives · no 24/7 shop-hours
framing · no `Review`/`AggregateRating` schema · no doorway/county expansion without demonstrated
query demand · no merges/deploys without your explicit request · repo gates are not production
proof — the live checks above are.

## I. Owner decisions — answered 2027-01-01 (previously open)

- ~~Keep/drop the `/services` “What We Work On” section~~ — **kept**; committed; unmerged PR open.
- ~~Name makes or stay class-based~~ — **class-based only** (no logos, no makes, no “all vehicles”).
- ~~EV/hybrid scope · motorcycles/boats scope~~ — not pursued; class-based copy only.
- ~~DEF-service mention (~8 pages)~~ — **DEF service confirmed offered** (2027-01-01); mentions stay; no DPF wording added.
- ~~Two-host prune option~~ — **GitHub Pages accepted as the only production host** (2027-01-01); inert files kept; prune/archive deferred — no deletions without a separate explicit owner OK.

## J. Still open (unchanged)

Makes/logos only if you revisit scope with an approved list · MVAC-certified claim (1 instance,
owner confirmed keep 2027-01-01) · welding / RV-roof / diesel-refueling / farm-equipment pages
(need your approved copy) · article `datePublished` values · Yelp “Established 2019” (§E1) ·
www→apex 301 execution (§C) · GSC removals sign-off (§B) · the test lead (§A) · DPF “we take the
call, we don’t do the work” guard loosening (only with your exact approved scope sentence).

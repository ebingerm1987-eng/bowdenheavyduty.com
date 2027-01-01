# Search-query mapping and landing-page actions — 2027-01-01

**Source:** query metrics supplied in the current request. They have not been independently fetched or verified against Search Console. Impressions and clicks below are therefore planning inputs, not production performance claims.

**Recovery addendum (2027-01-01):** a later owner-supplied screenshot set uses the separate `www` property and a 3-month window ending 2026-12-30 (90 clicks / 21.2K impressions / 0.4% CTR / position 27). Its evidence and recovery procedure are in [`GSC-RECOVERY-RUNBOOK-2027-01-01.md`](GSC-RECOVERY-RUNBOOK-2027-01-01.md). Compare it with this mapping before repeating page edits; the alias recovery pass did not change canonical page copy.

## Priority query-to-URL map

| Query or cluster | Supplied metrics | Destination | Action in this pass |
|---|---:|---|---|
| mobile truck repair | 884 impressions | `/services/mobile-truck-repair` | Exact-match title/description, query-led H1 and short answer, Service JSON-LD, and first-screen call/request actions. |
| mobile heavy equipment repair | 389 impressions | `/services/heavy-equipment-repair` | Exact-match metadata and hero with equipment-specific intake; existing assurance copy left unchanged pending owner verification. |
| truck electrical repair | 366 impressions | `/repairs/diagnostics-electrical-repair` | Electrical-repair metadata/H1, no-start and charging-fault short answer, and direct diagnosis request; existing assurance copy left unchanged. |
| truck egr service near me | 212 impressions | `/repairs/egr-repair` | EGR-specific metadata, H1, short answer, and schema; existing assurance copy left unchanged and no DPF claim added. |
| semi truck tire repair near me; truck tire service near me | 199 + 119 impressions | `/repairs/tire-repair` | Semi-truck tire intent in metadata/H1, tire-specific short answer, and request action; existing assurance copy left unchanged. |
| bus repair near me | 189 impressions | `/services/bus-repair` | Local bus-repair metadata/H1, short answer, and request action; existing assurance copy left unchanged. |
| truck axle repair | 189 impressions | `/repairs/axle-repair` | Axle-specific metadata/H1, symptom-intake short answer, and request action; existing assurance copy left unchanged. |
| heavy duty truck repair; mobile semi truck repair; mobile truck mechanic near me | 145 + 141 + 131 impressions | `/services/mobile-truck-repair`, supported by `/repairs` | Dedicated page optimized; hub metadata, short answers, CTAs, and descriptive internal links reinforce the same destination. |
| brake repair panama city | 138 impressions | `/repairs#drivetrain-chassis` | Kept the existing moved-page redirect; added a brake-specific link to `/services/mobile-truck-repair` and direct hub CTAs. No duplicate brake landing page. |
| mobile truck maintenance | 125 impressions | `/services/preventive-maintenance` | Maintenance-specific metadata/H1/short answer and a new shared scheduling-flow partial for PM, oil, and lube pages. |
| mobile hydraulic technician near me | 118 impressions | `/repairs/hydraulics-repair` | Technician-specific metadata/H1/short answer, schema, and preselected request link; existing assurance copy left unchanged. |
| oil change panama city | 109 impressions | `/repairs/oil-fluid` | Local oil-change metadata/H1/short answer and scheduled-visit intake; existing assurance copy left unchanged. |
| rv repair near me | 32 impressions / 1 click | `/services/rv-repair` | Exact-match metadata/H1, RV-specific short answer, and direct request action; existing custom assurance retained. |
| mobile diesel mechanic near me | 96 impressions / 1 click | `/services/mobile-diesel-repair-panama-city`, with `/services/mobile-truck-repair` as the related broad page | Local mechanic intent, short answer, schema, and call/request actions on both relevant existing pages. |
| emergency roadside truck repair | 53 impressions / 2 clicks | `/services/roadside-assistance` | Emergency/corridor metadata, short answer, and direct roadside request action; existing assurance copy left unchanged. |
| mobile tire repair near me | 48 impressions / 3 clicks | `/repairs/tire-repair` | Preserved the existing click-producing destination while improving its metadata and conversion path. |
| bowden heavy duty | 87 impressions / 4 clicks | `/` | Homepage left intact; brand listing/GBP consistency remains an owner-side action rather than a new page. |

## Article conversion pass — 2027-01-01

| Existing article | Query supported | Action |
|---|---|---|
| `/articles/mobile-tire-repair-semi-trucks` | mobile tire repair near me; semi truck tire repair near me | Added brand/query/phone metadata, moved the tire-service request button into the hero, and added matching tire preselection. |
| `/articles/mobile-bus-repair-near-me` | bus repair near me | Added local/phone metadata, moved the bus-repair request button into the hero, and added matching bus preselection. |
| `/articles/mobile-rv-repair-near-me` | rv repair near me | Added motorhome/towable and phone metadata and moved the existing RV request button into the hero. |
| `/articles/mobile-diesel-mechanic-roadside-call` | mobile diesel mechanic near me | Added exact-match title/metadata and a Panama City service link; moved the existing diesel request button into the hero. |
| `/articles/egr-valve-problems-on-diesel-engines` | truck EGR service near me | Added EGR/local/phone metadata and moved the existing repair request button into the hero. |
| `/articles/what-to-do-when-your-semi-breaks-down-on-i-10` | emergency roadside truck repair | Added emergency/mobile-repair/phone metadata and moved the existing breakdown request button into the hero. |

The article `datePublished` values were not changed. Only `dateModified`, `article:modified_time`, and the visible “Updated” labels were advanced to 2027-01-01 to reflect these edits. Existing secondary dispatch cards were retained where present; the I-10 guide moved its former closing CTA into the hero. The contact form now has explicit tire and bus options, and the matching article and landing-page request links preselect the correct service. The contact page’s sitemap lastmod was also advanced to 2027-01-01.

## Priority request-routing pass — 2027-01-01

| Existing destination | New request value | Action |
|---|---|---|
| `/repairs/diagnostics-electrical-repair` | `electrical-repair` | Preselected truck electrical diagnostics and repair instead of general diesel repair. |
| `/repairs/egr-repair` | `egr-repair` | Preselected EGR diagnostics and repair instead of general diesel repair. |
| `/repairs/axle-repair` | `axle-repair` | Preselected axle and drivetrain repair instead of general diesel repair. |
| `/repairs/hydraulics-repair` | `hydraulics-repair` | Preselected mobile hydraulic repair instead of general diesel repair. |
| `/repairs/oil-fluid`, `/repairs/express-lube` | `oil-change` | Added one shared oil, lube, and fluid request category instead of routing both to general fleet maintenance. |
| `/repairs/brake-repair` | `brake-repair` | Added a brake-request action beside the brake-details link; retained the general truck-repair request. The brake landing page already present on latest `main` is retained. |

The contact form and booking service map now include these options alongside the existing tire and bus categories. No additional landing page or unsupported service was added by this branch; each option corresponds to copy already on the site. During PR #94 integration, the brake landing page already present on latest `main` was retained with qualified operational wording.

## Search-snippet refinement — 2027-01-01

| Existing destination | Action |
|---|---|
| `/articles/mobile-tire-repair-semi-trucks` | Shortened the title to lead with “Semi Truck Tire Repair Near Me.” |
| `/repairs/oil-fluid` | Shortened the title to “Mobile Oil Change Panama City” while retaining the local service description. |
| `/services/mobile-truck-repair` | Reduced the description to 146 characters without losing the exact query, location, services, or phone number. |
| `/services/roadside-assistance` | Shortened the title to lead with “Roadside Truck Repair Near Me.” |
| `/articles/mobile-rv-repair-near-me` | Added a concise query-led title and tightened the description’s dispatch instruction. |
| Fleet PM, semi-overheating, weak-airflow, and suspension articles | Shortened their titles; clarified the fleet-PM and overheating descriptions. |
| `/why-choose-us` | Shortened the description and added the dispatch phone number. |
| `/about`, `/service-area` | Shortened the titles while preserving the brand and local intent. |
| Mobile-diesel article, express-lube, bus-repair, and DOT-inspection pages | Refined descriptions to 144–153 characters and added a phone action to the DOT description. |

Ten titles and nine descriptions were refined across sixteen existing pages, with matching Open Graph and Twitter metadata. Affected article modification dates and visible Updated labels use 2027-01-01; published dates were not changed. Sitemap lastmod values were synchronized where needed. All 63 indexable pages have unique titles and descriptions, and every description is 120–155 characters. The only titles over 60 characters are on the six owner-approved county/corridor pages, which remain unchanged. Existing certification-related text was not changed.

## High-impression phrase alignment — 2027-01-01
### Mobile-truck supporting query variants

On `/services/mobile-truck-repair`, the first-screen answer now explicitly covers “mobile semi truck repair,” “heavy duty truck repair,” and “mobile truck mechanic near me” alongside the existing “mobile truck repair near me” and I-10 diagnostics intent. The Service description was kept accurate with the same existing services; no new coverage or business claim was added.


| Existing destination | Action |
|---|---|
| `/repairs/egr-repair` | Made “Truck EGR Service Near Me” explicit in the title, H1, short answer, social metadata, and Service schema name. |
| `/repairs/tire-repair` | Made “Semi Truck Tire Repair Near Me” the title/H1 lead and added “Truck Tire Service Near Me” to the description and short answer; updated matching social metadata and Service schema. |

Both pages retain their existing canonical URLs and service scope. The tire service title remains distinct from the semi-tire article title. Sitemap lastmod values were synchronized; county/corridor pages, the homepage, certification language, and approval holds were not changed.

## Trust-sensitive claim cleanup — 2027-01-01

Removed the unsupported “number-one free fix” wording from `/articles/whats-causing-weak-airflow-in-your-semi-trucks-hvac-system`. On `/repairs/oil-fluid` and `/repairs/express-lube`, replaced frequency claims with a neutral list of covered fluid services, replaced an absolute “far cheaper than a breakdown” claim with a qualified maintenance benefit, and made the dispatch wording explicitly conditional on confirming availability, timing, and pricing. No service scope or owner-approved certification, fleet, county/corridor, or approval-hold copy was changed.

## Contextual internal-link pass — 2027-01-01

Added nine contextual links within existing service-page content: RV guides from RV repair and roadside assistance; skid-steer guides from heavy-equipment repair and hydraulics; a bus-down guide from bus repair; an EGR guide from electrical diagnostics; tire-repair service and semi-blowout guide links from mobile truck repair; and two dispatch-process links to `/why-choose-us` from mobile truck and roadside assistance. These changes improve discovery of existing destinations without introducing new URLs or changing service, county/corridor, homepage, certification, fleet, or approval-hold copy. Affected sitemap lastmod values were synchronized.

## Supporting-guide links and claim qualification — 2027-01-01

Added one contextual guide link from each of `/services/truck-lockout-assistance`, `/services/preventive-maintenance`, and `/services/trailer-repair` to its existing lockout, spring-preparation, or trailer-breakdown guide. On those pages, replaced unsupported frequency, comparative, safety, and one-visit wording with neutral or qualified language. Service scope and protected county/corridor, homepage, certification, fleet, DPF, and approval-hold copy were not changed. Affected sitemap lastmod values were synchronized.

## Distributed guide cross-linking — 2027-01-01

Added three additional contextual links from different relevant source pages: the services hub to the lockout checklist, the fleet-PM article to spring preparation, and the I-10 breakdown guide to the trailer-down guide. These complement the earlier service-page links and give each supporting guide a distinct additional source. No canonical URLs or protected copy changed; affected sitemap lastmod values were synchronized.

## Scope decisions

- Improved existing canonical URLs instead of creating look-alike city or service doorway pages.
- The brake landing page from latest `main` (`/repairs/brake-repair`) is retained; the repairs hub also provides the brake-details and request routes. Earlier moved-stub notes above are historical snapshots from before this integration.
- No DPF service claims or DPF landing pages were added. The owner hold in `docs/APPROVAL-HOLD.md` remains controlling.
- Did not invent prices, arrival guarantees, reviews, ratings, certifications, or coverage. Existing certification-related assurance claims were left unchanged pending owner verification. Dispatch availability, ETA, scope, and pricing remain confirmed for the actual call.
- The maintenance scheduling component lives in `partials/dispatch-steps-maintenance.partial` and is selected by `scripts/build_components.cjs`; generated pages were rebuilt through the normal component process.

## Verification and next measurement

The changed pages' `lastmod` values in `sitemap.xml` and `image-sitemap.xml` are set to 2027-01-01. Repository validation checks structure, metadata, links, schema, and tests; it does not prove production indexing, rankings, form delivery, or calls.

After the normal authorized deployment, verify the live pages and form delivery, then monitor the apex Search Console property in 28-day windows. Submit changed URLs through the appropriate discovery workflow only when live bytes match the deployed commit. Reassess impressions, clicks, CTR, and calls without promising a ranking change.

## Snippet hold lifted — targeted CTR fixes — 2027-01-01 (owner instruction)

The owner (2027-01-01) stated: "If you understand what you're working with, the company, and we're not offering deals — work on the stuff that needs work… I don't know about a snippet hold." The 2027-01-29 re-measure still stands as the judgment point for any broad rewrite, but the hold no longer blocks targeted fixes. Applied this pass (seven files, og/twitter parity kept, no claims added):

- Six descriptions were over the documented 120–155-char ceiling (mobile SERP truncation was eating the phone number): `/articles/signs-your-automobile-has-an-engine-performance-issue` (159→143), `/articles/when-should-you-call-roadside-services-for-suspension-problems` (159→138), `/repairs/brake-repair` (160→142), `/repairs/hydraulics-repair` (170→139), `/repairs/oil-fluid` (164→146), `/services/auto-repair` (166→142). Each keeps its query phrase, facts and dispatch phone.
- `/services/trailer-repair` title changed `24 Hour Mobile Trailer Repair Service | Panama City FL` → `24/7 Dispatch Mobile Trailer Repair | Panama City FL` (52c): "24 Hour … Service" read as 24/7 *shop* availability, which contradicts the dispatch-only 24/7 rule; dispatch framing matches the rest of the site.
- Full sweep confirmed: no other description exceeds 155; all titles ≤60; no #1/cheapest/guaranteed/free-estimate wording anywhere; no DPF content; six county/corridor titles untouched. Gates green; 2027-01-29 re-measure (21,400/92/0.4%/pos-27 baseline) is the judge of whether further snippet work is warranted.

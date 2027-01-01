# Search-query mapping and landing-page actions — 2027-01-01

**Source:** query metrics supplied in the current request. They have not been independently fetched or verified against Search Console. Impressions and clicks below are therefore planning inputs, not production performance claims.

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

## Scope decisions

- Improved existing canonical URLs instead of creating look-alike city or service doorway pages.
- `repairs/brake-repair.html` remains a noindex moved-page stub redirecting to `/repairs#drivetrain-chassis`; the hub now provides the useful brake route.
- No DPF service claims or DPF landing pages were added. The owner hold in `docs/APPROVAL-HOLD.md` remains controlling.
- Did not invent prices, arrival guarantees, reviews, ratings, certifications, or coverage. Existing certification-related assurance claims were left unchanged pending owner verification. Dispatch availability, ETA, scope, and pricing remain confirmed for the actual call.
- The maintenance scheduling component lives in `partials/dispatch-steps-maintenance.partial` and is selected by `scripts/build_components.cjs`; generated pages were rebuilt through the normal component process.

## Verification and next measurement

The changed pages' `lastmod` values in `sitemap.xml` and `image-sitemap.xml` are set to 2027-01-01. Repository validation checks structure, metadata, links, schema, and tests; it does not prove production indexing, rankings, form delivery, or calls.

After the normal authorized deployment, verify the live pages and form delivery, then monitor the apex Search Console property in 28-day windows. Submit changed URLs through the appropriate discovery workflow only when live bytes match the deployed commit. Reassess impressions, clicks, CTR, and calls without promising a ranking change.

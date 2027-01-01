# Google Search Console rebuild and legacy-URL recovery runbook

**Date:** 2027-01-01
**Status:** source-only recovery work on the current Arena branch. No merge, deployment, DNS change, form submission, or Search Console validation is claimed.

## 1. Owner-supplied evidence

The screenshots supplied with the recovery request show the **`www` URL-prefix property** at `https://www.bowdenheavyduty.com/`, **3 months**, **Web (text)**, with the axis ending **2026-12-30**:

- **90 clicks**
- **21.2K impressions**
- **0.4% CTR**
- **27 average position**

These are owner-provided figures, not independently fetched production measurements. They are a separate `www`-property baseline and must not be compared as though they were the earlier apex-property snapshots (including the 907-impression/17-click snapshot or the older 35-click/4.2K-impression snapshot). Property, date range, and filters must match before calculating a trend.

### Pages visible in the supplied screenshot

Clicks / impressions:

| Page path on the `www` property | Clicks / impressions |
|---|---:|
| `/` | 19 / 1,887 |
| HVAC article (`whats-causing-weak-airflow-in-your-semi-trucks-hvac-system`) | 12 / 1,030 |
| `/repairs/performance-ecm-tuning` | 11 / 927 |
| `/services/auto-repair` | 9 / 854 |
| `/repairs/tire-repair` | 7 / 1,684 |
| `/services/rv-repair` | 5 / 1,265 |
| `/contact` | 5 / 237 |
| `/repairs/diagnostics-electrical-repair` | 4 / 814 |
| `/repairs/egr-dpf-repair` | 3 / 1,323 |
| `/services/roadside-assistance` | 0 / 370 |

### Queries visible in the supplied screenshot

Clicks / impressions:

| Query | Clicks / impressions |
|---|---:|
| `bowden heavy duty` | 4 / 87 |
| `mobile tire repair near me` | 3 / 48 |
| `emergency roadside truck repair` | 2 / 53 |
| `bus repair` | 1 / 187 |
| `mobile diesel mechanic near me` | 1 / 96 |
| `dpf cleaning near me` | 1 / 82 |
| `rv repair near me` | 1 / 32 |
| `diesel truck repair near me` | 1 / 10 |
| `mobile semi mechanic near me` | 1 / 7 |
| `diesel performance shops near me` | 1 / 2 |

The pasted export also supplied high-impression, zero-click clusters: `mobile truck repair` (884 impressions), `mobile heavy equipment repair` (389), `truck electrical repair` (366), `truck egr service near me` (212), `semi truck tire repair near me` (199), `bus repair near me` (189), and `truck axle repair` (189). These are planning signals for existing canonical pages, not proof of a ranking or a reason to create doorway pages. The earlier mapping and its existing page actions are in [`SEO-QUERY-MAPPING-2027-01-01.md`](SEO-QUERY-MAPPING-2027-01-01.md); do not repeat that pass without a fresh reason.

**Scope hold:** DPF services are not offered. Do not create DPF diagnostics, repair, cleaning, regeneration, replacement, or filter service copy or landing pages. DPF-related calls may be received without implying those services are performed. ECM tuning is not an approved service either. Preserve the approved coverage, dispatch, certification, canonical-URL, and not-offered scope wording in [`APPROVAL-HOLD.md`](APPROVAL-HOLD.md).

## 2. Diagnose before editing

1. **Confirm the branch and authorization.** Run `git status --short --branch`, inspect the open PR, and read [`FOLLOW-UP.md`](FOLLOW-UP.md). Work only on the current Arena branch. A branch commit or open PR is not live; merging or deploying requires explicit owner authorization.
2. **Record the measurement context.** Save the property (apex or `www`), date range, search type, country/device filters, and whether the export is queries or pages. Do not mix the `www` and apex baselines.
3. **Check source canonicals and aliases.** `sitemap.xml` and `image-sitemap.xml` should use apex, extensionless canonical URLs (apart from the `/articles/` directory route), and exclude noindex aliases. The registered alias map is `static_redirects` in `scripts/site_audit.py`.
4. **Understand the host limitation.** GitHub Pages publishes static files from `main:/`. It does not apply `_redirects`, `netlify.toml`, `_headers`, or the Cloudflare Functions. A noindex HTML/meta-refresh alias is **not** an HTTP 301. Do not describe it as one.
5. **Run the source gates.** Use the commands in [`AGENT-MONITORING-PLAYBOOK.md`](AGENT-MONITORING-PLAYBOOK.md#8-gate-commands-run-after-every-edit--all-must-pass). Repository checks establish source integrity only.
6. **Test production separately.** From a network that can reach the site, inspect the original response and redirect chain, not just the final rendered text. A text-fetch tool may follow redirects and hide the original status. The sandbox's direct TLS requests failed; its text fetcher reached current content on the tested apex/`www` and legacy routes, but did not prove HTTP statuses or a 301.

## 3. Safe source repairs

- Preserve canonical apex URLs and all approved business/coverage/dispatch/certification wording.
- Keep legacy URLs as noindex recovery aliases; do not turn them into public DPF, ECM-tuning, welding, or other unapproved service pages.
- Every registered alias must retain its destination fallback and a visible dispatch link to `tel:+18507408081` with `(850) 740-8081`. The source audit now enforces both the destination and phone fallback.
- Improve existing canonical pages only when the supplied query/page evidence supports a specific, truthful change. Avoid broad snippet churn, keyword stuffing, new location doorway pages, and unsupported business claims.
- Do not change DNS, the custom domain, hosting, booking, or the dormant Cloudflare API as part of an SEO edit.

## 4. Owner-only production and Search Console checklist

- [ ] **Authorize the exact change set for merge/deployment.** PR #94 is the current open implementation PR; PR #95 is a separate docs-only PR. Confirm the committed head and PR checks before authorizing anything.
- [ ] **Confirm the Pages build for that exact commit.** A green build alone does not prove rendering, DNS, redirects, indexing, or form delivery.
- [ ] **Inspect live HTTP behavior** for `https://bowdenheavyduty.com/`, `https://www.bowdenheavyduty.com/`, `/contact`, `/contact.html`, and the legacy routes above, including `/repairs/performance-ecm-tuning`, `/repairs/egr-dpf-repair`, `/service`, `/company/about`, and the DPF-failure article alias. Record original status, every redirect hop, final URL, and whether the expected canonical content is served. Use `curl -sSIL` or a real browser DevTools network panel where available.
- [ ] **Verify `www` → apex handling at the actual host/DNS provider.** Do not change GoDaddy DNS or assume GitHub Pages will provide the desired redirect. If a permanent redirect is required, the owner/host must implement and verify it.
- [ ] **Check `/contact.html` deliberately.** GitHub Pages can serve both `.html` and extensionless static routes. Determine the original status and canonical behavior; do not assume `/contact.html` is a stub or that a redirect exists.
- [ ] **Review Search Console → Pages and URL Inspection.** Look for 404s, `Crawled – currently not indexed`, duplicate canonical selection, and noindex aliases. Use **Test live URL** before requesting indexing; request indexing only for materially changed canonical pages after the live test passes.
- [ ] **Confirm sitemap discovery.** Submit or verify `sitemap.xml` and `image-sitemap.xml` on the correct property. Discovered is not indexed.
- [ ] **Open the two owner-supplied validation links.** Both were fetched during this recovery investigation and redirected to a Google sign-in page, so their validation state remains unknown. The owner must open them in an authenticated Search Console session and record the result; do not claim either validation passed.
- [ ] **Check Bing/IndexNow only after an authorized `main` push.** The workflow submits changed sitemap pages; do not manually resubmit unchanged URLs. IndexNow is not Google indexing.
- [ ] **Verify forms separately if authorized.** Booking remains direct-browser Web3Forms. The Cloudflare booking API remains dormant except for the dispatch-dashboard route. No live form submission has occurred in this work.
- [ ] **Re-measure after actual deployment and re-crawl.** Use a complete 28-day window with the same property and filters. Record clicks, impressions, CTR, average position, zero-click pages, and call outcomes separately. Never promise indexing, ranking, CTR, deployment, or call improvement from source checks.

## 5. Current recovery record

- Added the neutral dispatch-phone fallback to all **21 registered noindex meta-refresh aliases** and added a source-audit assertion requiring that fallback.
- The alias scan now finds **21/21** with the exact `tel:+18507408081` link and visible `(850) 740-8081` number. No canonical URL, sitemap URL, redirect target, or service-scope file was changed by this recovery pass.
- `scripts/site_audit.py` passed after the change: **88 HTML pages, 71 JSON-LD blocks, 64 sitemap URLs, 47 responsive images**.
- The Pages API reported `built` from `main:/`, custom domain `bowdenheavyduty.com`, HTTPS enforced, and approved HTTPS certificates for apex and `www` when checked on 2027-01-01. This is configuration metadata, not redirect or indexing proof.
- The latest fetched `main` build was for `a89f575d74942d156da23544bfff8b411dbf0d63`; PR #94 remains open and unmerged. No production recovery outcome is claimed.

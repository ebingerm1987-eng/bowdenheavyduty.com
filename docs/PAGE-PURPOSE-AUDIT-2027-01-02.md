# Page purpose and customer-path audit — 2027-01-02

## Scope and method

Reviewed the current branch source, all 93 HTML files (including the review-only draft), the 69 URL sitemap, internal links, titles/H1s, main-content depth, call/request paths, and the existing anti-duplication report. This is a repository and local-preview audit, not a fresh Google Search Console or Bing Webmaster Tools performance review.

## Inventory result

- 69 indexable sitemap pages were measured.
- Every indexable page had at least three inbound internal links.
- Every indexable page had a telephone or service-request path.
- No duplicate indexable titles or H1s were found.
- No weak anchor text such as “click here,” “learn more,” or “read more” was found.
- The anti-slop report found no indexable page below its 120-word floor; its thinnest page was `terms.html` at 325 words.
- The worst displayed 8-gram containment pair was 21%, below the 60% near-duplicate failure threshold.
- Final deep QA after the contact-page improvement checked 6,783 internal targets and 817 fragments.

A page does not need to be a sales page to have a purpose. Service and repair pages should lead to assessment or dispatch; articles should answer a specific question and route to the relevant service; company pages should explain trust and the customer journey; legal and utility pages serve their own purpose; intentional noindex aliases and the review draft are not indexable discovery pages.

## Safe improvement implemented

Added a contextual link from the contact page’s **Service Call & Pricing Details** section to `why-choose-us.html`. Customers can now move from the pricing/callout question to the existing explanation of dispatch, diagnosis, and estimates before submitting a request. The link uses the existing page and adds no new business claim.

The contact page’s `lastmod` was synchronized in `image-sitemap.xml`; its sitemap `lastmod` was already current.

## Pages and topics that need owner review before further promotion

These are not new findings that authorize a new service claim. They are existing pages whose wording or scope should be confirmed before using them as final customer-facing coverage or adding more promotional links:

- `articles/mobile-diesel-refueling-near-me.html`: the title, H1, and metadata say “24/7 Fuel Delivery,” while the body and FAQs describe fuel-delivery coordination. Confirm the approved scope and align the wording deliberately.
- `articles/farm-equipment-repair-near-me.html`: service scope needs owner review; it has three inbound links.
- `articles/rv-roof-paint-repair-near-me.html`: roof/paint service scope needs owner review; it has three inbound links.

Do not create welding, DPF, ECM-tuning, bulk-lube, manufacturer-specific, or unsupported location pages. The review-only axle draft remains `noindex, nofollow` and is not wired into discovery.

## Consolidation and measurement limits

No URLs were removed, redirected, or consolidated. The oil/lube/preventive-maintenance consolidation candidates remain subject to the existing owner decision and the scheduled re-measure in `docs/PAGE-CONSOLIDATION-CANDIDATES-2027-01-01.md`.

Repository gates and local browser checks do not verify production rendering, field Core Web Vitals, form delivery, Google/Bing indexing, rankings, clicks, or calls. After an authorized merge, use fresh owner-supplied GSC/Bing exports and the existing post-deploy checklist to verify the live result.

## Validation

The final source checks passed: site audit, anti-slop report, deep QA, shared-component check (93/93), JavaScript syntax, all 39 Node tests, all 8 IndexNow tests, and `git diff --check`. The contact page and the previously changed axle, mobile-truck, and tire pages were also checked in Chromium at mobile and desktop widths.

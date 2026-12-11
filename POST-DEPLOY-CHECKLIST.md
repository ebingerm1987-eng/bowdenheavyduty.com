# Review & post-deploy checklist

**Reviewed:** 2026-12-11

**Scope:** coverage/ZIP lookup, structured data, testimonial copy, Cloudflare Pages, and browser sign-off.

**Approval source:** [`APPROVAL-HOLD.md`](APPROVAL-HOLD.md)

## Findings and safe edits

### Coverage and ZIP lookup

- Public copy names an **approximate 100-mile radius** centered on Youngstown, plus Bay, Gulf, Washington, Holmes, Jackson, and Walton Counties and the I-10 / Highway 231 corridors. The map already describes itself as illustrative. The radius itself remains an owner-verification item in `APPROVAL-HOLD.md`; this review does not independently establish a dispatch boundary.
- The ZIP checker calculates straight-line miles from a hard-coded ZIP-level point, not road distance or a customer's exact address. The 100-mile comparison now uses the unrounded result; rounding is for display only, so a value just over 100 miles cannot round inward and be classified as inside. Its result is not a service, availability, price, or arrival-time confirmation. The page copy and result wording now say so explicitly; an unknown ZIP is sent to dispatch rather than called outside coverage.
- The original lookup also contained points for Niceville/Crestview, Pensacola, Tallahassee/Sopchoppy, and Dothan. The hard-coded ZIP-level coordinates are approximate; some points could fall inside the numeric radius even though those places are outside the six counties named as covered. Those points could therefore imply service outside the stated area without establishing that dispatch covers those locations. They have been removed from the automatic lookup, and Niceville was removed from the nearby-community tags. Those ZIPs now receive the conservative “unknown area—call dispatch” response.
- The `llms.txt` crawler summary was aligned with the visible service-area copy; obsolete Niceville/Pensacola/Tallahassee/Dothan corridor claims, the removed ETA estimator, and an unverified “no towing fees” claim are no longer repeated there. It now labels the radius/coverage as pending owner verification.
- Do not add ZIPs, corridors, or counties back until the owner confirms the actual dispatch area. The visual circle is not a road-distance or county-boundary map.

### Structured data and testimonials

- The five `AutoRepair`/`EmergencyService` business nodes use the same `Mo-Su 00:00-23:59` hours, Youngstown address/coordinates, phone, and email; visible contact copy says dispatch is open 24/7. This is an internal consistency check, not independent verification of the business facts.
- `areaServed` varies: the homepage business node and fleet-page `Service` node list the six named counties; several other business/service nodes use Panama City, Youngstown, and the broader Florida Panhandle. Keep the scope pending owner confirmation rather than copying a wider or more specific area across every page.
- Across the parsed JSON-LD, no `price`, `priceRange`, `Review`, `AggregateRating`, or certification fields were found. The homepage `OfferCatalog` lists services, not prices. Visible claims—MVAC certifications, a Florida mechanic license, and 25+ years of experience—still need owner verification; none are encoded as schema credentials.
- Review quotes remain attributed customer excerpts and were not rewritten. They include historical price and timing experiences, including one report of **$448.00**, a roughly 15-minute visit, and a two-hour minimum, plus comments about “great price,” next-day service, and prompt/quick response. Those are customer reports, not current rates or response promises. The reviews-page introduction now makes that distinction and no longer says there are reviewer-profile links (none are present). The homepage no longer calls the undated excerpts “recent.” Confirm with the owner that the source text and permission to publish remain current before final sign-off.
- Existing company-authored pricing copy still includes a two-hour minimum and current-rate/travel-charge language in the service-request areas, “upfront pricing estimates” in Terms, and “what we quote is what you pay” / no-surprise-fee wording in About. It was not changed here; verify the policy wording with the owner, especially alongside the review excerpt about a short visit and the two-hour minimum. Do not use a testimonial amount as a current price.
- The stale “review your estimate” step-3 copy was removed. The emergency wizard no longer says dispatch is immediate; the roadside FAQ no longer promises a “realistic arrival window,” and blanket “fast response across all service area counties” copy was removed. Those spots now direct customers to dispatch for current availability and clarify that response depends on location and dispatch volume. Other “dispatch time” wording in the roadside steps/Terms still needs owner confirmation. The approved-hold removals (ETA/triage estimator, assumed price calculator, GPS autofill controls, and discount strips) remain removed. No animation or motion styles were changed.

### Build and deployment

- Cloudflare Pages checks passed on PRs #16–#18; PR #18 is merged. Its check reported the preview `https://fb6defb8.bowdenheavyduty-com.pages.dev`. That confirms the earlier merged commit deployed to a Pages preview, not that this branch's later review edits or the production custom domain/bindings have been tested.
- PR #16 also reported two `Workers Builds` failures for `bowdenheavyduty-com` and `bowdenheavyduty-proxy`: “This Worker does not exist on your account.” The repository has no Worker source, Wrangler config, or GitHub workflow for those builds. This points to a stale or mis-associated Workers build hook unless those Worker projects are intentionally still required; it did not indicate a Pages build failure. In Cloudflare, confirm ownership of the two Worker projects; disable/remove the checks if obsolete, or restore the correct Worker/account connection if still intended. Do not add placeholder Worker code to silence the check.
- The site is static at the repository root and has no build step. `functions/api/bookings.js` is the Pages Function for `/api/bookings`; the Pages project still needs the expected root output and production bindings.
- Configure/verify the Pages bindings in the production environment: `DB` (D1) and `DISPATCH_PIN`; `WEB3FORMS_ACCESS_KEY` is the documented fallback when D1 is unavailable. Keep the PIN private. See [`BOOKING-SETUP.md`](BOOKING-SETUP.md).
- `netlify.toml` is a leftover Netlify config. Cloudflare Pages does not apply its redirects or security headers. Canonical `.html` pages are the current destinations; if old extensionless URLs or those headers still need to work on Pages, port the required rules into Cloudflare-supported `_redirects` / `_headers` configuration and verify them there.

### Post-deploy checks

1. **Deployment:** verify the production Pages deployment serves `/`, `/services.html`, `/contact.html`, `/thanks.html`, `/robots.txt`, and `/sitemap.xml` over HTTPS. Confirm the canonical `www` host and any apex-to-`www` redirect. Verify `/api/bookings` is handled by the Function rather than falling through to a static page; an unauthenticated `GET` should be rejected, and the public `POST` is exercised with marked test data below.
2. **Sitemap/indexing:** fetch `/robots.txt` and `/sitemap.xml`; confirm the sitemap is valid, contains the current canonical URLs, and excludes `thanks.html` (noindex). Resubmit the sitemap in Search Console and inspect the homepage plus one service detail page after deploy. Do not request indexing for noindex/admin pages.
3. **Forms:** test both the homepage and contact wizard. They submit asynchronously to `/api/bookings` and show an inline success state; they do **not** normally navigate to `thanks.html`. Opening `thanks.html` directly is a separate 200/noindex check. The Pages Function's server-to-server Web3Forms fallback includes a redirect URL in its request, but the browser receives a JSON response from the Function; that redirect parameter does not navigate the customer's browser. Test with clearly marked data, verify the booking/notification in the configured backend, and remove the test record. If a post-submit redirect is required, confirm it with the owner before changing the flow. Test the fleet application separately if it is in use.
4. **Dispatch:** verify an unauthenticated request is rejected; sign into `/dispatch.html` with the configured PIN, confirm the test entry appears, update its status, and remove the test data. Never include a real customer or PIN in test logs.
5. **Fallbacks:** if using Web3Forms, verify the access-key binding and notification delivery. Check that a failed network/API submission displays the existing call-dispatch fallback instead of a false success.
6. **Schema:** validate the homepage and one service page with a schema validator after production deploy. Do not add review/rating or certification schema without verified source data and owner approval.

## Real-browser and mobile sign-off

A browser rendering/screenshot check was not available in this review environment; the following are manual sign-off items, not confirmed defects:

- Check 320–390 px, tablet, and desktop widths. Inspect the bottom dispatch bar against the last form controls, the contact wizard, service cards, and the reviews carousel (including swipe, arrows, focus, and dots).
- Inspect crops in the homepage service cards and work-photo strip; confirm each crop still shows the intended truck, technician, or shop detail. Check the coverage SVG labels at phone width.
- The optimized logo file is still a square mark with a visible dark edge, not a transparent/cropped wordmark. Check it against both header and footer backgrounds; a properly trimmed transparent source needs owner-supplied artwork.
- Test existing scroll reveals with JavaScript disabled and with `prefers-reduced-motion` enabled. This pass did not change animation behavior.
- There is no service worker/offline cache. Static pages may render from browser cache, but forms and the ZIP checker require JavaScript and service requests require network access. Check that the visible phone fallback is easy to find; the ZIP checker already has a `<noscript>` call-dispatch note.

## Static verification performed

- `node --check assets/main.js` passed.
- A local Python `HTMLParser` pass covered 37 HTML pages: basic tag structure, duplicate IDs, local `href`/`src`/`action` targets (including images), and internal fragments; no issues were found. This is a lightweight consistency check, not a full standards validator or browser render.
- All 28 `application/ld+json` blocks parsed. The scan found no `price`, `priceRange`, `Review`, `AggregateRating`, or certification fields.
- `sitemap.xml` parsed as XML and lists 32 URLs; every URL maps to a local file, and `thanks.html` is absent. `robots.txt` points to the canonical `www` sitemap.
- The Pages checks reflect deploy/preview success only. Production bindings, live form and notification delivery, Search Console indexing, and browser layout remain owner/deploy checks; they cannot be proven by this static review.

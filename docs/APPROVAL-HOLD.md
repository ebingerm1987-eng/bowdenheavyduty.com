# Approval hold / revisit backlog

Items removed from public-facing pages pending explicit approval or verification:

- Interactive triage and arrival-window estimator (including corridor-specific ETA promises) was removed from the home and services pages. Keep direct dispatch contact paths. The owner confirms truck breakdown service from Pensacola to Tallahassee, including Cottondale, Grand Ridge, and Ponce de Leon. This confirmed service area is not permission to promise a response window or guaranteed availability.
- Booking wizard's assumed dispatch/travel/total price calculator was removed; the request flow now says dispatch confirms service details, availability, and pricing.
- GPS-coordinate autofill controls were removed from the booking form. Manual location entry remains available.
- DPF services are not offered (owner confirmed 2026-12-30). Remove DPF diagnostics, repair, cleaning, regeneration, replacement, and filter wording from public pages; retain EGR-only diagnostics and repair.
- Discount/promotional eligibility claims for military members, first responders, and owner-operators were removed from homepage, services, about, and reviews page promotional strips.

Review before deploying:
- Confirm whether discounts, GPS autofill, and service/arrival estimator should return, and provide approved offer terms, pricing assumptions, and ETA disclaimers. The confirmed Pensacola-to-Tallahassee service area, including Cottondale, Grand Ridge, and Ponce de Leon, and the approximate radius are based on the owner's direct instruction; they do not establish exact operational boundaries or guarantee availability for a specific call.
- The canonical coverage values are now maintained in `site-config.json` from the owner's 2026-12-18 request: an approximate 100-mile straight-line radius, Bay/Gulf/Washington/Holmes/Jackson/Walton counties, the Pensacola-to-Tallahassee corridor, and priority I-10 and US 231 / Highway 231 zones. Verify the approximate ZIP-coordinate points (including the three named towns) and any operational limits before expanding them. The radius/ZIP tool must remain clearly separate from service-area dispatch decisions; dispatch confirms each caller's availability and ETA. Also verify any JSON-LD assertions (including certification, hours, service area, and pricing-related claims) against current business facts.
- Existing customer review text may mention past ticket amounts or turnaround experiences; retained as attributed customer testimonials, not current pricing or service promises. Confirm they should remain published.

# Approval hold / revisit backlog

Items removed from public-facing pages pending explicit approval or verification:

- Interactive triage and arrival-window estimator (including corridor-specific ETA promises) was removed from the home and services pages. Keep direct dispatch contact paths. The owner confirms truck breakdown service from Pensacola to Tallahassee, including Cottondale, Grand Ridge, and Ponce de Leon. This confirmed service area is not permission to promise a response window or guaranteed availability.
- Booking wizard's assumed dispatch/travel/total price calculator was removed; the request flow now says dispatch confirms service details, availability, and pricing.
- GPS-coordinate autofill controls were removed from the booking form. Manual location entry remains available.
- Discount/promotional eligibility claims for military members, first responders, and owner-operators were removed from homepage, services, about, and reviews page promotional strips.

Review before deploying:
- Confirm whether discounts, GPS autofill, and service/arrival estimator should return, and provide approved offer terms, pricing assumptions, and ETA disclaimers. The confirmed Pensacola-to-Tallahassee service area, including Cottondale, Grand Ridge, and Ponce de Leon, is based on the owner's direct instruction; it does not verify the separate base radius or guarantee availability for a specific call.
- Verify the remaining coverage-radius checker and approximate ZIP-coordinate points (including the three named towns), the route schematic's listed stops, and any JSON-LD structured-data assertions (including certification, hours, service area, and pricing-related claims) against current business facts. The radius/ZIP tool must remain clearly separate from service-area dispatch decisions; dispatch confirms each caller's availability and ETA.
- Existing customer review text may mention past ticket amounts or turnaround experiences; retained as attributed customer testimonials, not current pricing or service promises. Confirm they should remain published.

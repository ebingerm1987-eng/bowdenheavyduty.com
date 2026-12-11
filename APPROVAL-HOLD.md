# Approval hold / revisit backlog

Items removed from public-facing pages pending explicit approval or verification:

- Interactive triage and arrival-window estimator (including corridor-specific ETA promises) was removed from the home and services pages. Keep direct dispatch contact paths.
- Booking wizard's assumed dispatch/travel/total price calculator was removed; the request flow now says dispatch confirms service details, availability, and pricing.
- GPS-coordinate autofill controls were removed from the booking form. Manual location entry remains available.
- Discount/promotional eligibility claims for military members, first responders, and owner-operators were removed from homepage, services, about, and reviews page promotional strips.

Review before deploying:
- Confirm whether discounts, GPS autofill, and service/arrival estimator should return, and provide approved offer terms, coverage/availability data, pricing assumptions, and ETA disclaimers.
- Verify the remaining coverage-radius checker/map and any JSON-LD structured-data assertions (including certification, hours, service area, and pricing-related claims) against current business facts. They were not changed here; confirm whether to retain.
- Existing customer review text may mention past ticket amounts or turnaround experiences; retained as attributed customer testimonials, not current pricing or service promises. Confirm they should remain published.

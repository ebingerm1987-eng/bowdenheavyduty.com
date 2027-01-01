# MVAC Claim Inventory — 2027-01-01 (owner decision required)

The site asserts **“MVAC-certified”** in roughly 60 places across ~50 files.
No verification of the certification is on file; earlier passes deliberately
left the claim in place pending owner confirmation. This inventory exists so
the credential decision takes one sitting. **Nothing has been removed or
neutralized yet — the claim is live in every location below.**

## Where the claim lives

**A. Shared assurance strip (≈30 occurrences, one snippet, hand-copied per page):**
`<span><strong>MVAC-certified techs</strong><small>Qualified mobile diagnostics and HVAC repair</small></span>`
Appears on: about, articles index, contact, gallery, repairs.html, all
`articles/dot-inspection-…`, `articles/signs-your-automobile…`,
`articles/what-to-do-…i-10`, `articles/whats-causing-weak-airflow…`,
`articles/when-should-you-call-…suspension`, `repairs/{axle,coolant-system,
egr,express-lube,hydraulics,oil-fluid}-repair(.html)`,
`services/{bus-repair,dot-inspection,mobile-diesel-repair-*,preventive-
maintenance,roadside-assistance,truck-lockout-assistance}.html`,
`why-choose-us.html`, plus the `/services` mobile-unit card context.

**B. Article author bios (≈20, JSON-LD + visible):**
`"description": "Licensed mechanic, former truck driver, 25+ years of industry experience. MVAC-certified."`
— in the BlogPosting author schema and/or the visible byline of nearly every
article in `articles/` (diesel-fault-codes, diesel-truck-wont-start,
dot-inspection-requirements, heavy-diesel-fuel-quality, egr-valve-problems,
fleet-preventive-maintenance, how-to-winterize, locked-out-…, mobile-bus-
repair, mobile-diesel-mechanic-roadside-call, …-cost-factors, …-vs-tow-shop,
mobile-tire-repair, semi-truck-overheating, signs-your-automobile,
skid-steer-down, spring-truck-prep, trailer-down, what-to-do-…, whats-causing-
weak-airflow, when-should-you-call-suspension, fleet-preventive-…), each mirrored in
that article’s `Person.description`.

**C. Page-specific:**
- `index.html` — trust strip: “MVAC Certified / Technicians”; body: “Our MVAC-certified technicians diagnose and repair the issue on site …”
- `about.html` — two team cards (“MVAC-certified”; “MVAC-certified mechanic on the … team”), “Additional MVAC-certified technicians …” note, milestones “MVAC-certified techs answering every call personally.”
- `careers.html` — FAQ: “we are MVAC-certified and run A/C calls all summer”; list: “the certifications you hold (for example, MVAC)”
- `why-choose-us.html` — “Our technicians — MVAC-certified technicians …”; “MVAC air conditioning, which we run as a call every summer”; plus the assurance strip (A)
- `articles/mobile-bus-repair-near-me.html` — “MVAC-certified HVAC — … we carry MVAC certification for it.”
- `articles/whats-causing-weak-airflow-in-your-semi-trucks-hvac-system.html` — HVAC article: “HVAC & MVAC Service” schema `about.name` + assurance strip (A)
- `services/bus-repair.html` — “Electrical diagnostics and MVAC-certified HVAC / A/C” (service bullet)
- `terms.html`, `reviews.html`, `repairs.html` — incidental/coverage-strip mentions

## What is NOT affected
- The 24/7 wording was swept separately (see FOLLOW-UP 2027-01-01): all remaining 24/7 mentions are dispatch-framed; the one shop-open misreading (“Open 24 hours a day” on the About milestones) was corrected to “Dispatch answers 24 hours a day” in the same pass.
- No JSON-LD, audit gate, or GBP plan text pins the MVAC string — scrubbing would not break any gate (verified: `MVAC` absent from `scripts/site_audit.py`, `scripts/qa_check.py`, `scripts/build_components.cjs`).

## Owner decision (pick one)
1. **Credential holds** (Kevin/techs hold current EPA MVAC certificates): keep everything as-is; ideally note card type/number privately. No site change.
2. **Unsure / not held:** say the word — I will remove every MVAC assertion in one scripted pass (classes A–C), keeping the neutral wording already used elsewhere (“Qualified mobile diagnostics and HVAC repair”, “diagnostics and HVAC repair”), re-run all gates, and log it.
3. **Partial truth** (Kevin holds it; “additional MVAC-certified technicians …” is aspirational): say which wording survives and I will scope the pass accordingly.

Until you answer, the claim stays visible everywhere it is today.

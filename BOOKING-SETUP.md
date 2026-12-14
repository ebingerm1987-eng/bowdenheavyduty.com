# Booking & Dispatch System — Legacy Cloudflare Pages Setup

> **Current-hosting warning (checked 2026-12-14):** GitHub Pages is configured to publish `main:/` and serves static files only; it does not run this Cloudflare Pages Function. The owner confirms GoDaddy is registrar/DNS only and points the domain to GitHub Pages. The form/API backend has not been confirmed. The steps below apply only to a separate Cloudflare Pages deployment and do not prove that `/api/bookings` works on the live site.

The site includes a multi-step booking wizard (on `index.html` and
`contact.html`), a fleet account application (`fleet.html`), a Cloudflare
Pages Function backend at `/functions/api/bookings.js`, and a PIN-protected
dispatch dashboard with printable work orders at `/dispatch.html`.

## Required Cloudflare bindings

Two bindings must be configured in the Cloudflare Pages project
(**Project settings → Functions → Bindings**) before the booking system
works end to end.

### 1. `DB` — Cloudflare D1 database

The bookings API stores every submitted service request in a D1 database.

**Setup steps:**

1. In the Cloudflare dashboard, open **D1** and create a database for this
   project (e.g. `bowdenheavyduty-bookings`).
2. Back in **Pages → Project settings → Functions → Bindings**, add a
   **D1 database** binding named `DB` pointing at that database.
3. The `/functions/api/bookings.js` function creates the `bookings` table
   automatically on first use — no manual migration step is required.

The table stores: booking id, timestamps, status, urgency, service type,
vehicle details, preferred date/time, location, contact info, and the
issue description.

### 2. `DISPATCH_PIN` — environment variable

Protects `/dispatch.html` and the booking list/update endpoints so only
Kevin and Melony can view or change booking statuses.

**Setup steps:**

1. In **Pages → Project settings → Functions → Bindings**, add an
   **Environment variable** binding named `DISPATCH_PIN`.
2. Set the value to a secret PIN of your choice (e.g. a random 6–8 digit
   number). Share it privately with the people who need dispatch access.

## Current service-request form: Formspree

The homepage and contact-page service-request wizard posts directly to
Formspree. When the account and form are ready, set the `FORMSPREE_ENDPOINT`
constant near the top of `assets/main.js` to the form's endpoint URL (for
example, `https://formspree.io/f/yourFormId`). Until configured, the form
shows an error state and tells customers to call dispatch at
(850) 740-8081. Test a submission and confirm the Formspree inbox receives
it before publishing the endpoint.

The legacy Cloudflare `/api/bookings` backend described below remains a
separate deployment option; the current static-site service-request form
does not submit to it.

## How it works

| Request | Description |
| --- | --- |
| `POST /api/bookings` | Public — creates a booking. Returns `{ ok, id, status }` on success. |
| `POST /api/bookings` with `{ "action": "auth", "dispatch_pin": "..." }` | Verifies the dispatch PIN (used by the dashboard login). |
| `GET /api/bookings` with the `X-Dispatch-PIN` header | Lists bookings, newest first (PIN required; the legacy `?pin=` query is also accepted). |
| `PATCH /api/bookings` with the `X-Dispatch-PIN` header and `{ id, status }` | Updates a booking status — `new`, `dispatched`, or `completed` (PIN required). |

The front-end wizard on the homepage and contact page, plus the Fleet
Account Application, submit to `/api/bookings`. The dispatch dashboard keeps
the entered PIN in page memory while it lists and updates bookings. The
work-order editor calculates a customer receipt in the browser and opens the
browser print dialog; receipt line items are not stored in D1.

## Legacy verification (only for a separate Cloudflare deployment)

Do not follow these steps for the current GitHub Pages/GoDaddy site unless the owner explicitly chooses to host a separate Cloudflare Pages backend.

1. Deploy the site to Cloudflare Pages.
2. Open the homepage and submit a test booking through the wizard.
3. Visit `/dispatch.html`, enter the `DISPATCH_PIN`, and confirm the test
   booking appears.
4. Update its status and confirm the change persists.

If bookings do not appear in the dashboard, check that the `DB` binding is
attached to the Pages project and that the `DISPATCH_PIN` value matches.

# Booking & Dispatch System — Legacy Cloudflare Pages Setup

> **Current-hosting warning (checked 2026-12-14):** GitHub Pages is configured to publish `main:/` and serves static files only; it does not run this Cloudflare Pages Function. The owner confirms GoDaddy is registrar/DNS only and points the domain to GitHub Pages. The form/API backend has not been confirmed. The steps below apply only to a separate Cloudflare Pages deployment and do not prove that `/api/bookings` works on the live site.

The site includes a multi-step booking wizard (on `contact.html`), a fleet
account application (`fleet.html`), a Cloudflare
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

## Current service-request form: Web3Forms

The contact-page service-request wizard and the fleet account inquiry form on
`fleet.html` submit directly from the
browser to Web3Forms using the supplied public access key in `assets/main.js`.
All wizard fields are included. An error directs customers to call dispatch at
(850) 740-8081. JavaScript is required; the phone fallback remains available.
After deployment, send a marked test from each form and confirm that it reaches
the intended Web3Forms inbox. Source configuration alone does not verify delivery.
A preview submission was rejected by Web3Forms because the preview domain's
top-level domain is blocked. This does not establish whether the production
`.com` domain is accepted; verify delivery on that domain after deployment.

These submissions do not go to the legacy Cloudflare `/api/bookings` backend
or appear in the dispatch dashboard. The dispatch dashboard still requires a
separately deployed compatible backend.

## How it works

| Request | Description |
| --- | --- |
| `POST /api/bookings` | Public — creates a booking. Returns `{ ok, id, status }` on success. |
| `POST /api/bookings` with `{ "action": "auth", "dispatch_pin": "..." }` | Verifies the dispatch PIN (used by the dashboard login). |
| `GET /api/bookings` with the `X-Dispatch-PIN` header | Lists bookings, newest first (PIN required; the legacy `?pin=` query is also accepted). |
| `PATCH /api/bookings` with the `X-Dispatch-PIN` header and `{ id, status }` | Updates a booking status — `new`, `dispatched`, or `completed` (PIN required). |

The Fleet Account Application and dispatch dashboard call `/api/bookings`;
the service-request wizard submits directly to Web3Forms instead. The dispatch dashboard keeps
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

# Booking & Dispatch System — Cloudflare Pages Setup

The site now includes a multi-step booking wizard (on `index.html` and
`contact.html`), a Cloudflare Pages Function backend at
`/functions/api/bookings.js`, and a PIN-protected dispatch dashboard at
`/dispatch.html`.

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

## Optional: Web3Forms access key

If the `DB` binding is **not** configured, the bookings API gracefully
falls back to Web3Forms (the same service used for the legacy forms) so
bookings are never lost. To enable the fallback:

1. Create a form at [web3forms.com](https://web3forms.com) and copy your
   access key.
2. Add an environment variable binding named `WEB3FORMS_ACCESS_KEY` with
   that value.

Without this key, the API will still respond, but the fallback submission
will fail and the site will show an error message instructing the customer
to call dispatch at (850) 740-8081.

## How it works

| Request | Description |
| --- | --- |
| `POST /api/bookings` | Public — creates a booking. Returns `{ ok, id, status }` on success. |
| `POST /api/bookings` with `{ "action": "auth", "dispatch_pin": "..." }` | Verifies the dispatch PIN (used by the dashboard login). |
| `GET /api/bookings?pin=<pin>` | Lists bookings, newest first (PIN required). |
| `PATCH /api/bookings` with `{ id, status }` | Updates a booking status — `new`, `dispatched`, or `completed` (PIN required). |

The front-end wizard on the homepage and contact page submits to
`/api/bookings`. The dispatch dashboard calls the same endpoint to list
and update bookings.

## Verifying the setup

1. Deploy the site to Cloudflare Pages.
2. Open the homepage and submit a test booking through the wizard.
3. Visit `/dispatch.html`, enter the `DISPATCH_PIN`, and confirm the test
   booking appears.
4. Update its status and confirm the change persists.

If bookings do not appear in the dashboard, check that the `DB` binding is
attached to the Pages project and that the `DISPATCH_PIN` value matches.

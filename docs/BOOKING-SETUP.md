# Booking & Dispatch System — Legacy Cloudflare Pages Setup

> **Current-hosting warning (checked 2026-12-14):** GitHub Pages is configured to publish `main:/` and serves static files only; it does not run this Cloudflare Pages Function. The owner confirms GoDaddy is registrar/DNS only and points the domain to GitHub Pages. The form/API backend has not been confirmed. The steps below apply only to a separate Cloudflare Pages deployment and do not prove that `/api/bookings` works on the live site.

The site includes a multi-step booking wizard (on `contact.html`), a fleet
account application (`fleet.html`), a Cloudflare
Pages Function backend at `/functions/api/bookings.js`, and a PIN-protected
dispatch dashboard with printable work orders at `/dispatch.html`.

## Required Cloudflare bindings

For the D1-backed dispatch path, configure these two bindings in the
Cloudflare Pages project (**Project settings → Functions → Bindings**).
A separately approved `WEB3FORMS_ACCESS_KEY` binding is optional for the
server-side fallback; it is not required by the current browser-to-Web3Forms
contact and fleet forms.

### 1. `DB` — Cloudflare D1 database

For API-created bookings, the bookings API stores each request in a D1 database.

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
All wizard fields are included, including the optional Step 2 heavy-duty
fields: `dot_unit_number`, `load_status`, `roll_status`, and
`air_pressure_status`. The contact page also keeps direct `tel:`, prefilled
`sms:`, and prefilled `mailto:` actions visible when JavaScript, the network,
or Web3Forms is unavailable. An error directs customers to call dispatch at
(850) 740-8081 or use those prefilled options. JavaScript is required for the
3-step wizard; the direct fallbacks do not require it.
After deployment, send a marked test from each form and confirm that it reaches
the intended Web3Forms inbox. Source configuration alone does not verify delivery.
A preview submission was rejected by Web3Forms because the preview domain's
top-level domain is blocked. This does not establish whether the production
`.com` domain is accepted; verify delivery on that domain after deployment.

These submissions do not go to the legacy Cloudflare `/api/bookings` backend
or appear in the dispatch dashboard. The dispatch dashboard still requires a
separately deployed compatible backend.

The dormant API also contains a server-side Web3Forms fallback for use if the
owner later approves that separate Cloudflare backend. Web3Forms' official
[troubleshooting guidance](https://docs.web3forms.com/getting-started/troubleshooting)
states that server-side calls require a paid plan and server-IP allowlisting;
a browser access key alone does not authorize this fallback. Before enabling
it, configure `WEB3FORMS_ACCESS_KEY`, obtain the required provider approval,
and send a marked test from the deployed Cloudflare environment. The fallback
now sends JSON, removes the no-JavaScript redirect, and confirms success only
when both HTTP and Web3Forms report success. No live fallback submission has
been made. The production browser forms continue to call Web3Forms directly.

## How it works

| Request | Description |
| --- | --- |
| `POST /api/bookings` | Public — creates an API booking. D1 success returns `{ ok, id, status }`; an approved Web3Forms fallback returns `{ ok, fallback, message }`. |
| `POST /api/bookings` with `{ "action": "auth", "dispatch_pin": "..." }` | Verifies the dispatch PIN (used by the dashboard login). |
| `GET /api/bookings` with the `X-Dispatch-PIN` header | Lists bookings, newest first (PIN required; header-only — the legacy `?pin=` query is no longer accepted). Cross-origin access is permitted only for the canonical apex origin; same-origin calls are unaffected. |
| `PATCH /api/bookings` with the `X-Dispatch-PIN` header and `{ id, status }` | Updates a booking status — `new`, `dispatched`, or `completed` (PIN required). |

The fleet account application and service-request wizard submit directly to
Web3Forms. Only the dispatch dashboard calls `/api/bookings`. The dispatch dashboard keeps
the entered PIN in page memory while it lists and updates bookings. The
work-order editor calculates a customer receipt in the browser and opens the
browser print dialog; receipt line items are not stored in D1.

## Legacy verification (only for a separate Cloudflare deployment)

Do not follow these steps for the current GitHub Pages/GoDaddy site unless the owner explicitly chooses to host a separate Cloudflare Pages backend.

1. Configure and test rate limiting for public booking creation and dispatch
   PIN verification before exposing a separate backend.
2. Deploy the site to Cloudflare Pages.
3. Send a marked test directly to the deployed `/api/bookings` endpoint. Do
   not use the current browser wizard for this check: it submits directly to
   Web3Forms and therefore will not create a D1 booking.
4. Visit `/dispatch.html`, enter the `DISPATCH_PIN`, and confirm the test
   booking appears.
5. Update its status and confirm the change persists.

If bookings do not appear in the dashboard, check that the `DB` binding is
attached to the Pages project and that the `DISPATCH_PIN` value matches.

## Outlook mailbox and DNS checks

The direct email fallback uses `bowdenheavyduty@outlook.com`. This is an
Outlook.com mailbox, not a `bowdenheavyduty.com` mailbox. Authentication for an
`@outlook.com` address is governed by the mailbox provider's Outlook.com
domain configuration; adding SPF or DMARC records to `bowdenheavyduty.com`
would not authenticate that mailbox.

Before treating email as an operational fallback:

1. Send a marked test from the production contact form and from the prefilled
   `mailto:` link. Confirm delivery to the intended Outlook inbox, spam folder
   handling, and reply path.
2. Confirm with the mailbox provider whether forwarding, aliases, SMTP AUTH, or
   custom-domain forwarding are used. If forwarding is used, test SPF/DMARC
   alignment and SRS behavior; forwarding can break SPF even when the original
   message was sent correctly.
3. If the owner later intends to use a `bowdenheavyduty.com` email address,
   audit that domain's MX, SPF, DKIM, and DMARC records against the actual mail
   provider. Do not change GoDaddy DNS based on guesses; the current web DNS
   pointing to GitHub Pages is not an email configuration.
4. Keep the phone and prefilled SMS fallbacks available until marked delivery
   tests pass. Source links alone do not prove mailbox delivery.

### DNS probe results (2026-12-18)

These are read-only DNS queries from the review environment; no DNS records were
changed and no email was sent.

- `bowdenheavyduty.com` resolves to the GitHub Pages addresses
  `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and
  `185.199.111.153`. `www.bowdenheavyduty.com` is a CNAME to
  `ebingerm1987-eng.github.io` and resolves to the same Pages addresses.
- The website apex returned no MX record. Its TXT response did not include an
  SPF record. `_dmarc.bowdenheavyduty.com` does publish a DMARC policy with
  `p=quarantine` and an aggregate recipient at `onsecureserver.net`; confirm
  that recipient is intentional before changing it. DKIM was not tested.
  This does **not** break the separate `bowdenheavyduty@outlook.com` mailbox,
  but it means the website domain is not currently configured here for custom-
  domain email delivery.
- `outlook.com` returns the Microsoft MX exchange
  `outlook-com.olc.protection.outlook.com` (priority 5), an SPF record of
  `v=spf1 include:spf2.outlook.com -all`, and a provider-managed DMARC record at
  `_dmarc.outlook.com` with `p=none`, `sp=quarantine`, and Microsoft reporting
  addresses. These records belong to Outlook.com; do not copy them onto the
  website domain to authenticate this Outlook mailbox.
- Forwarding, aliases, SMTP AUTH, and actual inbox delivery cannot be determined
  from DNS. Check the Outlook mailbox settings and send marked tests from the
  production form and the prefilled email link. If forwarding is enabled, test
  SPF/DMARC alignment and SRS behavior rather than assuming delivery works.

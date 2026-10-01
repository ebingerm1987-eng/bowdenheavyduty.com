# JMI Hub: websites for local service pros

A plain HTML/CSS/JS site (no build step) that sells **done-for-you websites to contractors and other local service businesses**, plus the tools to find and win those customers.

Intended home: <https://app.jmihub.org>

## What's here

| Path | What it is |
|---|---|
| `/` | The storefront: hero, pricing, ROI calculator, FAQ, contact form |
| `/preview/` | The free-preview page. `?n=Bayside+Plumbing&t=plumbing&c=Panama+City&p=8505550142` builds a mock-up site for that business |
| `/builder/` | **Your private outreach tool** (noindex, not linked anywhere): makes preview links and copy-paste messages |
| `/privacy/`, `/terms/` | Plain-English drafts (see the checklist below) |
| `assets/js/config.js` | **The one file you edit**: email, phone, form endpoint, Stripe links |
| `assets/js/trades.js` | The wording for each trade (plumbing, HVAC, roofing, ...) |
| `scripts/preflight.mjs` | Pre-launch checker |

Preview parameters: `n` name, `t` trade (`plumbing hvac roofing pest tree electrical landscaping cleaning solar painting other`), `c` city, `st` state, `p` phone digits, `a` accent hex (e.g. `a=16a34a`).

## Run it on your computer

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Links start with `/`, so serve the repo root; don't just double-click `index.html`.

## Before you launch

1. **Fill in `assets/js/config.js`**
   - `email`, `phone` and `legalName` (your LLC or DBA, once you have one).
   - `formEndpoint`: create a free form on Formspree, Basin, Formsubmit or similar (anything that accepts a JSON POST and emails you) and paste the URL. Without it the form opens the visitor's email app, which works but loses some leads.
   - `payLinks`: in Stripe, create a Payment Link per plan with a **recurring monthly price plus a one-time setup fee** (Starter $399 + $39/mo, Pro $799 + $79/mo, Full $1,499 + $149/mo). Paste each link. Leave one blank and that button jumps to the contact form instead, which is a good way to start: you talk to the customer first, then send the link by hand.
2. **Run `node scripts/preflight.mjs`.** It lists what's still blank and checks every link, image and icon. Add `--strict` to fail on warnings (useful as a deploy gate).
3. **Have the legal pages reviewed.** They're plain-English drafts that match what the site actually does, but they are not legal advice and they assume Florida law.
4. **Check the prices and policies you're promising** in `index.html` and `/terms/`: "live in about a week", "you can take your site files with you", month-to-month, the refund terms. Change them to what you'll really do.
5. **Deploy.** It's a static site, so any static host works. **Merging to `main` replaces whatever is currently live at app.jmihub.org**, so fill in the config first.

The old site is still in git history (commit `ab219ea`) if you ever want pieces of it back: `git show ab219ea:<path>`.

## How to sell

1. Make a list of 30 local pros in one trade, for example from Google Maps: no website, a Facebook-only page, or a dated site with few reviews.
2. Open `/builder/`, enter the business, trade and city, and copy the preview link and message.
3. Reach out the compliant way: walk in, call the business line, send a one-to-one email (with your address and an opt-out), or send a DM. **Don't mass-text cell phones** (TCPA).
4. When someone says yes, send the "They said yes" message and your Stripe link, and collect their photos and services.
5. Build their real site (the preview layout is a good starting point), connect their domain and tune their Google Business Profile.
6. At launch, ask for a Google review. With permission, use real reviews as your testimonials.

Keep the claims honest. No invented testimonials, no "#1 on Google" promises, no income guarantees. The preview labels its sample reviews, and the site copy makes no ranking promises.

## Things to know

- **Anyone can make a preview for any business name**, because the details live in the URL. The page is `noindex`, always shows "Free website preview made for ...", labels its sample reviews, and refuses to hide the JMI banner when framed by other sites. If it's ever abused, add a rate limit at your host (for example a Cloudflare rule) or move to signed links.
- Preview details end up in URLs and server logs. The Privacy Policy says so.
- **The repo root is the public web root.** Everything committed here, including this README, is downloadable once deployed. Never commit secrets or customer data.
- Prices on the pricing cards (`data-setup`, `data-monthly`) feed the ROI calculator, so change them in one place.
- Brand colors live in `:root` at the top of `assets/css/site.css`; each trade's accent color is in `trades.js`.
- Nothing is tracked: no analytics, no cookies. If you add analytics, update the Privacy Policy.

## What to build next

Services come first. Once clients keep asking for the same thing (missed-call text-back, review requests, a booking widget), turn it into a paid tool. That will need a small backend (accounts, payments, a database), so pick the host first and build to its serverless features.

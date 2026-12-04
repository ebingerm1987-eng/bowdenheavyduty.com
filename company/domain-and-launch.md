# Ebinger Works — Domain and Launch Plan

## Recommended stack

| Need | Recommendation | Why |
|---|---|---|
| Domain | `ebingerworks.com` via Porkbun or Namecheap | Clear, credible, founder-matched |
| DNS + email routing | Cloudflare Free | Reliable DNS and free forwarding to Gmail |
| Hosting | Netlify Free | Simple static hosting, HTTPS, forms, Git deploys |
| Forms | Netlify Forms | No backend to maintain |
| Booking | Cal.com or Calendly | Easy 15-minute fit calls |
| Invoicing | Stripe Payment Links or Square | Low overhead, professional |
| Bookkeeping | Wave or QuickBooks | Separate business records |
| Passwords | 1Password, Bitwarden, or similar | Secure account management |
| Analytics | None at launch; add privacy-friendly analytics later | Avoid clutter until there is traffic to learn from |

## Domain purchase

1. Open https://porkbun.com/checkout/search?q=ebingerworks.com
2. Confirm availability and price.
3. Purchase with auto-renew and WHOIS privacy.
4. Create a Cloudflare account and add the domain.
5. Replace the registrar nameservers with the two Cloudflare nameservers.
6. Wait for Cloudflare to show the domain as active.

## Email routing

1. In Cloudflare, open the domain’s **Email** section.
2. Enable Email Routing.
3. Add the destination Gmail address and verify it.
4. Create rules:
   - `hello@ebingerworks.com` → destination Gmail
   - `michael@ebingerworks.com` → destination Gmail
5. Send a test message to each address.
6. In Gmail, use **Settings → Accounts and Import → Send mail as** to add the new address if desired.

## Netlify deployment

1. Create a Netlify account.
2. Choose **Add new site → Import an existing project**.
3. Connect GitHub and select this repository.
4. Build command: leave blank.
5. Publish directory: `.`
6. Deploy.
7. Open **Domain settings → Add a custom domain**.
8. Enter `ebingerworks.com`.
9. Follow Netlify’s DNS instructions in Cloudflare.
10. Confirm HTTPS and the `www` redirect.
11. Open **Forms** and enable email notifications.
12. Submit a test inquiry.

## Search setup

- Google Search Console: https://search.google.com/search-console
- Bing Webmaster Tools: https://www.bing.com/webmasters
- Sitemap URL: `https://ebingerworks.com/sitemap.xml`

## Launch-day test

- [ ] Home page loads over HTTPS.
- [ ] Mobile menu opens and closes.
- [ ] Every public page loads.
- [ ] Contact form submits and arrives in the inbox.
- [ ] Thank-you page loads.
- [ ] Phone and email links work.
- [ ] Social preview image appears correct.
- [ ] `hello@ebingerworks.com` receives email.
- [ ] Sitemap is submitted.
- [ ] No old JM Interactive content remains in the browser or search preview.

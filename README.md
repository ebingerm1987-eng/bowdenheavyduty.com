# Ebinger Works

A complete launch-ready company website and operating kit for **Michael Ebinger d/b/a Ebinger Works**, an independent digital workshop in Panama City, Florida.

**Positioning:** Useful websites, workflow tools, and tech care — with clear scope and human accountability.

## What is included

- A fast, responsive, dependency-free website
- Home, services, lab, about, field notes, contact, privacy, terms, thank-you, and 404 pages
- Three original field-note articles plus an RSS feed
- A custom workshop-manual visual identity
- Three free diagnostic tools: The Useful Test, Workflow Audit, and Website Preflight
- A work-order generator that prefills the contact form with a diagnostic brief
- Client-side search across pages, tools, notes, and resources
- Downloadable project brief, workflow worksheet, preflight checklist, and handoff checklist
- Social sharing image and favicon
- Netlify deployment and security configuration
- An interactive Launch HQ checklist at `launch.html`
- A shared source checklist at `CHECKLIST.md`
- An editable Google Doc checklist in Drive: https://docs.google.com/document/d/1fcRydB60utYoawmltC7ADr6lHsj3re4K-S7V_4FiV-M/edit?usp=drivesdk
- Company brief, brand guide, offer catalog, launch budget, legal templates, proposal/invoice templates, outreach kit, content calendar, and scorecard under `company/`

## Local preview

From the repository root:

```bash
npm run dev
```

Then open `http://localhost:4173`.

No package installation is required. The site is plain HTML, CSS, and JavaScript. The `dev` script uses Python’s built-in static server.

## Check the site

```bash
npm run check
npm test
npm run audit
```

- `check` validates local links, required files, old-brand references, and the search index.
- `test` exercises the diagnostic scoring and report logic.
- `audit` checks HTML titles, metadata, landmarks, skip links, duplicate IDs, balanced tags, and JSON-LD.

The same checks run in GitHub Actions on every push and pull request. The CI workflow also syntax-checks every browser script and the social-image generator.

## Deploy to Netlify

1. Push this branch to GitHub.
2. Create a Netlify account.
3. Choose **Add new site → Import an existing project**.
4. Select the repository.
5. Build command: leave blank.
6. Publish directory: `.`
7. Deploy.
8. In Netlify **Domain settings**, add `ebingerworks.com`.
9. Follow the DNS instructions in Cloudflare.
10. Confirm HTTPS and the `www` redirect.
11. In Netlify **Forms**, enable email notifications for `project-request`.
12. Submit a real test inquiry.

The contact form is already marked up for Netlify Forms. In local/preview environments, it opens an email draft instead so nothing is lost.

## Domain and email

Recommended domain: **ebingerworks.com**

- Porkbun: https://porkbun.com/checkout/search?q=ebingerworks.com
- Namecheap: https://www.namecheap.com/domains/registration/results/?domain=ebingerworks.com

Availability is not guaranteed until checkout. Use Cloudflare for DNS and free email forwarding:

- `hello@ebingerworks.com` → existing Gmail
- `michael@ebingerworks.com` → existing Gmail

Full instructions: `company/domain-and-launch.md`.

## Editing map

| What to change | Where |
|---|---|
| Home page copy | `index.html` |
| Services and pricing | `services.html` and `company/offers.md` |
| Lab concepts | `work.html` |
| Founder story | `about.html` |
| Articles | `notes/*.html` |
| Free tools | `tools/*.html`, `assets/diagnostics.js`, `assets/tools.js` |
| Search | `search.html`, `search-index.json`, `assets/search.js` |
| Downloadable resources | `resources/*.md` |
| Contact details | Every page footer and `contact.html` |
| Brand colors and type | `assets/style.css` |
| Domain URLs | Every public HTML page, `sitemap.xml`, `robots.txt`, `llms.txt` |
| Checklist | `launch.html` and `CHECKLIST.md` |
| Legal templates | `company/legal/` |

## Content policy

This site intentionally avoids fabricated proof:

- Lab projects are labeled as concepts.
- There are no invented testimonials or client results.
- The founder portrait is not faked; the current design works without one.
- Real case studies should replace concepts only when there is permission and truthful evidence.

## Social image

`assets/og-image.png` is a 1200×630 branded social card. To regenerate it on a system with ImageMagick and DejaVu fonts:

```bash
scripts/make-og-image.sh
```

## Legal note

The privacy policy, terms, service agreement, and SOW are practical starting templates, not legal advice. Have them reviewed before doing business through the site.

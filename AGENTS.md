# Agent instructions for Bowden Heavy Duty

## How to choose work

1. Follow the user's latest explicit request first.
2. For a broad prompt such as “work on the site,” “improve the website,” or “what should we work on?”, read [`FOLLOW-UP.md`](docs/FOLLOW-UP.md) for the current queue and execute the highest-priority unblocked item. Use [`AI-AGENT-ROADMAP.md`](docs/AI-AGENT-ROADMAP.md) only for historical context. Don't spend the turn only brainstorming when a safe, actionable item exists.
3. If a task needs a business fact, price, service promise, credential, or owner decision that is not in the current approved copy, treat it as **BLOCKED** and ask only the specific question needed. Never invent an answer to clear a blocker.
4. After meaningful work, update `docs/FOLLOW-UP.md` status and notes so the next agent can continue without repeating the audit.

## Site context

- This is a mostly static, root-served HTML/CSS/JavaScript site. GitHub's Pages API reports legacy publishing from `main:/`, custom domain `bowdenheavyduty.com`, and HTTPS enforced (checked 2026-12-14). The owner confirms GoDaddy is the registrar/DNS provider only and the domain points to GitHub Pages; GoDaddy is not the web host. Read-only DNS queries on 2026-12-18 confirmed the GitHub Pages web records; mailbox forwarding and delivery remain unverified (see `BOOKING-SETUP.md`). There is no frontend build step.
- GitHub Pages serves static files only. It does not execute `functions/api/bookings.js` or apply Cloudflare/Netlify `_redirects` and `_headers` rules. Do not describe those as active production behavior unless the owner confirms a separate host using them. The form/API backend is not verified; GoDaddy is registrar/DNS only, not the backend.
- Start with `index.html`, `services.html`, `repairs.html`, `contact.html`, and the relevant individual pages under `services/` and `repairs/`. Shared browser code is in `assets/main.js`; site styles are in `assets/style.css`.
- Read [`POST-DEPLOY-CHECKLIST.md`](docs/POST-DEPLOY-CHECKLIST.md), [`BOOKING-SETUP.md`](docs/BOOKING-SETUP.md), and [`APPROVAL-HOLD.md`](docs/APPROVAL-HOLD.md) when touching deployment, form/dispatch, coverage, pricing, testimonials, or business claims. Some older audit documents describe historical states; verify their claims against current source before acting.
- For a merge or deployment handoff, read [`GITHUB-PAGES-LAUNCH.md`](docs/GITHUB-PAGES-LAUNCH.md): production is GitHub Pages, and GoDaddy is DNS-only.
- The canonical coverage source is `site-config.json`: 24/7 mobile roadside breakdown dispatch from Youngstown, an approximate 100-mile straight-line radius, the six-county core (Bay, Gulf, Washington, Holmes, Jackson, and Walton), the Pensacola-to-Tallahassee corridor including Cottondale, Grand Ridge, and Ponce de Leon, and priority I-10 and US 231 / Highway 231 zones. These are not exact dispatch boundaries or arrival promises; dispatch confirms current availability and ETA for each call, and the ZIP/radius estimator is not a service-availability decision.
- Shared static components live in `partials/*.partial` and are generated into the normal HTML files by `node scripts/build_components.cjs`. Edit the config/partials, then run that command; CI runs `node scripts/build_components.cjs --check`. Do not replace the build-time partials with runtime HTML fetches, which would add a failure point on weak mobile connections.

## Merge and GitHub Pages deployment contract

- A feature-branch commit or local preview does **not** go live. This site publishes from legacy `main:/`, so production changes go live only after an authorized merge to `main` triggers the GitHub Pages build.
- Before merging, commit and push every intended change to the current branch, update the existing PR description, review `git diff main...HEAD`, and require all PR checks to pass. A clean local working tree is not proof that the PR contains the fixes.
- After an authorized merge, follow [`docs/GITHUB-PAGES-LAUNCH.md`](docs/GITHUB-PAGES-LAUNCH.md) and `docs/POST-DEPLOY-CHECKLIST.md`: confirm the Pages build, then verify the live site, old-URL behavior, assets, forms, and indexing. The IndexNow workflow runs on `main` pushes; do not manually resubmit unchanged URLs.
- Existing `drafts/*.html`, `dispatch.html`, and legacy hosting files remain static repository content when merged. Do not add new internal pages or change/delete legacy hosting files without an explicit owner/host decision. `noindex` is not access control, and GitHub Pages will not execute the legacy Functions or apply `_redirects`/`_headers`.

## No AI-slop / no fabricated pages (non-negotiable)

This is a **real business whose site goes live the moment a PR merges to `main`** (GitHub Pages publishes `main:/` to bowdenheavyduty.com). Nothing in a PR is a sandbox draft — anything unreviewed that merges is publicly served. Every agent that touches content works under these rules:

- **Never invent business facts.** No invented prices, discounts, response times, ETAs, radius boundaries, service availability or coverage claims, certifications, licenses, years in business, awards, review counts or ratings, staff names, or customer details. Every factual claim must trace to one of: `site-config.json`, owner-approved copy already in the repo, `docs/APPROVAL-HOLD.md`-approved material, or a public verifiable source that is cited on the page (e.g., the FDOT exit list or truck-stop listings linked from the corridor guides). If you cannot source a claim, do not print it — ask, or omit it.
- **No templated doorway pages.** A new indexable page must carry genuinely useful content that does not already exist on the site. If the only differences from an existing page are place names and a swapped title, it fails review **and CI** — `scripts/site_audit.py` computes 8-gram containment across all indexable pages and fails the build above 60%. (The gate compares hand-written copy: build-generated shared partial regions marked `bhd:*`, page chrome, and metadata are excluded — edit the partial, don't fork it into pages.) Default to improving existing pages. A new local/landing page requires owner-approved, genuinely useful local content plus the standard "dispatch confirms availability and ETA" caveat, and the one-at-a-time process used for the corridor guides.
- **No AI imagery, stock hotlinks, or generic visuals.** Owner job photos only, local files, descriptive alt text. `site_audit.py` rejects externally hosted `<img>` and generic alts ("image", "photo", ...).
- **No placeholder or filler text.** Lorem ipsum, TODO/TBD, "coming soon", bracketed inserts, unsubstituted `{{tokens}}`, "sample/dummy content" — all hard-fail the audit.
- **No generic AI-filler phrasing.** Write concrete, operational, local copy — what a driver or dispatcher actually needs. Banned-by-audit examples: "in today's fast-paced", "delve", "ever-evolving", "game-changing", "state-of-the-art", "world-class", "seamless", "elevate your", "unleash", "revolutionize", "when it comes to", "peace of mind", "industry-leading", "second to none", "synergy", "as an AI". If a sentence would fit any company in any industry, rewrite it with this business's actual details.
- **No thin indexable pages.** An indexable page with fewer than 120 visible words fails the audit (noindex aliases such as redirect stubs are exempt). A real local page must carry genuinely useful content or stay unpublished.
- **Reviews and ratings** appear only as owner-supplied excerpts; no `Review`/`AggregateRating` schema, ever, without explicit verified owner approval.
- **Honesty in reporting.** End every content task by stating what was verified (checks, gates, sources) and what was not (live rendering, field CWV, form delivery, GSC/Bing treatment). Never report repository checks as production proof.
- **Open-ended prompts** ("make it better", "add pages") do not authorize fabrication. If the missing ingredient is an owner fact (price, credential, local coverage, scope decision), ask for that specific fact; do not fill the gap with plausible invention to satisfy the request.

`scripts/site_audit.py` enforces the mechanical subset of these rules in CI (see its "Anti-AI-slop guards" section); the rest are enforced by review of the PR diff. Run `python3 scripts/site_audit.py --report` for an informational anti-slop report (worst 8-gram containment pairs and thinnest indexable pages) whenever near-clone risk is suspected. When in doubt, leave the page smaller, truer, and more specific.

## Required working practices

- Work only on the current Arena branch. Do not switch or rename branches. Keep changes scoped to the user's request or one coherent roadmap item.
- Preserve correct local phone CTAs, responsive layouts, accessibility, canonical URLs, and structured data validity. Treat `404.html`, `_redirects`, `_headers`, and `functions/` according to the confirmed active host; GitHub Pages does not use the Cloudflare/Netlify-specific rules or Functions.
- **GitHub Pages regression contract:** keep the root `.nojekyll` marker; keep internal navigation on the canonical extensionless URLs (`/services`, `/careers`; directory-index pages in trailing-slash form such as `/articles/`) — GitHub Pages serves `.html` files at `/x` and `/x.html` with HTTP 200 and no redirect, so only one format may be linked and advertised; preserve the homepage hero and first two service-card images as eager-loaded; and do not remove the core route, content, or asset assertions from `scripts/site_audit.py` without replacing them with equivalent coverage. Run the audit after any route, image, or publishing change.
- Never create unsupported prices, discounts, arrival-time guarantees, coverage boundaries, testimonials, ratings, credentials, or claims about towing fees. Do not restore features listed in `APPROVAL-HOLD.md` without the required owner approval/data.
- Don't add thin location doorway pages. A new location landing page must have accurate, genuinely useful local content and a clear service/availability caveat.
- Don't add an analytics or tracking vendor without privacy/consent review. Don't expose dispatch credentials, customer data, or private configuration in code, docs, URLs, or test output.
- Run at least `python3 scripts/site_audit.py`, `node --check assets/main.js`, `node scripts/build_components.cjs --check`, the Node unit tests (`node --test scripts/test_booking_wizard.cjs scripts/test_anchor_navigation.cjs scripts/test_coverage_estimator.cjs scripts/test_fleet_form.cjs scripts/test_review_search.cjs`), and `git diff --check` after relevant edits — CI (`.github/workflows/site-integrity.yml`) runs the same set. Run `node scripts/build_components.cjs` after editing `site-config.json` or any `partials/*.partial` file. If editing `functions/api/bookings.js`, also run `node --input-type=module --check < functions/api/bookings.js`, but do not infer it is deployed on GitHub Pages. Validate edited JSON-LD as JSON. Perform a browser/preview check when practical and distinguish static checks from production verification.
- When asked to open a PR, update an existing PR for this branch if one is already open; otherwise create one from the current branch. Do not merge unless the user explicitly asks.

## Generic-prompt completion loop

1. Check `git status --short --branch` and recent commits/PR context.
2. Read `docs/FOLLOW-UP.md` and the current source for the selected task.
3. Implement the smallest complete, testable change; ask only for blocked owner facts.
4. Run checks, inspect `git diff`, and report what was validated versus what still requires owner or production action.
5. Update `docs/FOLLOW-UP.md`. If the user asked for a PR, push only the current branch and update/create that branch's PR; never merge without an explicit merge request.

# GitHub Pages launch note

**For AI before and after a merge to `main`:** Bowden Heavy Duty is hosted on **GitHub Pages** at `https://bowdenheavyduty.com`. GoDaddy is the registrar/DNS provider only. Confirm the current Pages source/settings rather than relying on older API notes.

A feature-branch commit or local preview does **not** go live. Production changes go live only after an authorized merge to `main` triggers the GitHub Pages build.

**Host decision (owner, 2027-01-01):** GitHub Pages is the only production host. GoDaddy remains registrar/DNS only. `_redirects`, `_headers`, `netlify.toml`, and `functions/` are inert static content and stay in the repo as-is — **do not delete or describe them as active** until the owner gives a separate explicit OK to prune. GitHub Pages cannot 301 `www`→apex; that redirect remains an owner-side DNS/host action.

## Before merge

- [ ] Commit and push every intended change to the current branch. Include new/renamed HTML, the public IndexNow key, referenced partials/assets, and intended documentation. Exclude `.arena/`, scratch files, and unapproved drafts.
- [ ] Update the existing PR description so it describes the actual committed scope, not an earlier eight-file review.
- [ ] Review `git diff main...HEAD` and `git status`. Check for unintended deletions, missing untracked assets, and scratch artifacts.
- [ ] Run the local static/component/JavaScript/unit checks and require all PR checks to pass. A clean local working tree does not prove that the PR contains the fixes.
- [ ] Existing `drafts/*.html`, `dispatch.html`, `_redirects`, `_headers`, `netlify.toml`, and `functions/` remain static repository content when merged; do not add new internal pages or change/delete legacy hosting files without an explicit owner/host decision. GitHub Pages ignores the legacy redirect/header configuration and cannot execute the Functions. `noindex` is not access control.

## After an authorized merge to `main`

- [ ] Confirm the GitHub Pages build for the merge commit. A successful build alone does not prove rendering, DNS, redirects, cache headers, indexing, or form delivery.
- [ ] Follow `POST-DEPLOY-CHECKLIST.md` for live rendering, assets, DNS, apex/`www` behavior, statuses, cache headers, and the old EGR/DPF URL alias. The alias is a noindex HTML/meta-refresh fallback, not a server-side 301.
- [ ] Send marked production tests through the contact and fleet forms and confirm inbox delivery. The dispatch dashboard still needs a confirmed backend; GitHub Pages cannot run `/api/bookings`.
- [ ] Check `robots.txt`, the current sitemap, Search Console, and the old URL after deployment. Do not claim indexing, rankings, or performance improvement without live evidence.
- [ ] Let the existing IndexNow workflow run on the `main` push after real content changes and inspect its result. Do not manually resubmit unchanged URLs or publish credentials.

## Standing content guardrails

Preserve the phone `(850) 740-8081`, `tel:+18507408081`, dispatch availability/ETA confirmation, approved coverage, service commitments, and approval holds. GitHub Pages is the web host; GoDaddy is registrar/DNS only. Do not change DNS or assume Cloudflare/Netlify behavior.

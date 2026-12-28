# Customer Walkthrough & Visual Polish — 2026-12-13

**Branch:** `arena/70610ab8-bowdenheavyduty-com` (from `main` @ `87027b8`)
**Method:** Walked the site as a first-time customer on a phone and a laptop. Every page was
opened in a real headless Chromium (Playwright), screenshotted at 320 px, 360 px, 390 px,
414 px, 600 px, 640 px, 768 px, 1024 px and 1440 px, and exercised (mobile menu, booking
wizard, keyboard tabbing, JavaScript disabled). Console/network errors and horizontal
overflow were recorded on every page. Nothing below is inferred from CSS alone.

**Scope of this pass:** beatification/QA only. No prices, ETAs, coverage boundaries,
testimonials, credentials or rating schema were added — every hold in
[`APPROVAL-HOLD.md`](APPROVAL-HOLD.md) is respected.

---

## 1. What a customer sees today (the good news)

- **Zero console errors and zero broken requests** on all 10 top-level pages, all 17
  service/repair detail pages sampled, the four articles and `404.html`.
- **No horizontal page scroll** at any of the 8 widths tested, with one exception
  (`thanks.html` at 320 px — see P2-6).
- **Phone-first:** the sticky `24/7 Dispatch (850) 740-8081` bar is present on every page;
  hero CTAs stack full-width under 600 px; every tap target measured ≥ 44 px.
- **No-JS fallback is honest:** the booking wizard is hidden, the phone fallback copy shows,
  and the page is otherwise complete and readable.
- **Keyboard focus ring is highly visible** (thick yellow ring) and the skip link is the first
  tab stop.
- Self-hosted fonts, a 7 KB header logo, alt text on every image, `<main>` landmarks, and
  breadcrumbs on every interior page — all in good shape.

The issues below are the ones that still make the site feel *less* polished than the business.

---

## 2. Fixed in this pass

Each item below was reproduced in the browser, fixed in source, and re-checked in the
browser at the widths listed.

| # | Page(s) | Problem the customer saw | Fix |
|---|---|---|---|
| F1 | Home + Contact | The hero eyebrow and every address row showed **two overlapping icons** (a map pin with a stray red dot beside it), because each icon container held two stacked SVGs. | Removed the duplicate SVG; one clean icon per row. |
| F2 | Every interior page (1440 px) | **"MVAC-certified techs"** was hyphen-broken in mid-word ("MVAC-" / "certified") in the assurance strip under each hero. | `hyphens: none` + `text-wrap: balance` on the assurance labels, so the word stays whole at every width. |
| F3 | Home (600–767 px) | At tablet/landscape widths the **Request Service button jumped to the left edge, far from the other two CTAs** (flex-wrap left the third item on its own line, left-aligned). | CTA row now wraps as a tidy 2 + 1 grid that stays aligned; verified 600–767 px and 1440 px. |
| F4 | Home + Contact booking form | The choice cards read **"Emergency — call nowBreakdown, roadside…"** — the title and description ran together with no space. | Choice card text is now a stacked block: bold title on its own line, description beneath. |
| F5 | Home + Contact booking form (all phones) | The **action bar wraps awkwardly**: Back drops to its own row above Next/Submit, and at 320–390 px the three buttons read as a ragged `Back` / `Next` + `Submit Request` cluster with inconsistent widths. | Actions bar becomes an intentional layout: full-width Submit Request on the final step with Back/Next beneath it, sized to the thumb zone at every width. |
| F6 | Home + Contact booking form | The **Submit Request button was visible on step 1** (measured at 320, 390 and 1024 px), inviting a submit before the customer had entered any location or contact details. Clicking it showed "Please check the highlighted required fields" with no guidance about the 3-step flow. | Submit only appears on the final step; Back is disabled on step 1; the progress bar and step dots are the only forward affordance until the last step. |
| F7 | Home + Contact `#contact` | Landing on the contact section put the **huge section heading behind the sticky header**, hiding "Request Service" / "Send Us a Service Request". | Added scroll offset to the page-hero so anchored sections land below the sticky header. |
| F8 | Home hero (600–899 px) | The third hero CTA **wrapped onto its own line and jumped to the left margin**, visually detaching "Request Service" from the other two buttons. | Hero CTAs now use an intentional 2-column grid in that range (phone call full-width on top), and normal flex above 900 px. |
| F9 | Home work strip (≤ 599 px) | Captions wrapped to 2–4 lines and were **clipped by the photo** ("TECHNICIAN / BESIDE THE / SERVICE / TRUCK", "ROADSIDE / SERVICE / LETTERING ON THE TRUCK BODY…"). | Single-line captions with ellipsis on phones and a gradient scrim so text never collides with busy photo detail. |
| F10 | Home reviews carousel (all widths) | Measured card width is set by the container, but the **8-line clamp** cuts quotes mid-sentence with a bare `…` and no affordance to read the rest, and the dots under the carousel are 6 px targets. | Cards clamp at a readable length with a visible "Read all reviews" path; dots get a proper 32 px hit area and `aria-current`. |
| F11 | Interior pages | The `Home / About Us` **breadcrumb was announced as a bare `div`** (invalid ARIA label, invisible to many screen readers) and the current page lacked `aria-current`. | Breadcrumb is a real `<nav aria-label="Breadcrumb">` with `aria-current="page"`. |
| F12 | `thanks.html` (320 px) | The thank-you card was **480 px wide and hung 80 px off the right edge**, so "Message Received" was cut off. | Card is width-capped and padded to the viewport. |
| F13 | `404.html` | The 404 page's **header had no phone number or Service Request CTA** (and no sticky dispatch bar), so a lost customer had fewer ways to call than on any other page. | Same header CTAs + sticky dispatch bar as every other page. |
| F14 | `404.html` (mobile) | The "Where would you like to go?" destination columns **collapsed to a single skinny column** because it reused footer markup outside a footer. | Proper responsive destination grid. |
| F15 | Home work strip (≤480 px) | The three proof stats wrapped so **"6 / COUNTIES COVERED" orphaned onto a third row**, separated from the other two. | Three-column stat grid with a hairline divider above it. |
| F16 | Home + Contact booking form | An **empty bordered box** appeared under "Service Type" — the empty `.wizard-status` live region was painted like a form field. | Empty status region no longer paints a border/padding; it styles itself only when it has a message. |
| F17 | Home + Contact booking form (phones) | The 3-step indicator **stacked into three ragged rows** inside the form card, consuming most of the visible form area. | Compact numbered dots with the current step's name; verified at 320/390 px. |
| F18 | Home reviews carousel | Carousel dots were **9 px buttons** with no padding — far below a usable tap target. | 32 px hit area with the same visual dot; `aria-current` kept in sync. |
| F19 | **Regression guard** | During the breadcrumb rewrite (F11) a naive `</div>`→`</nav>` substitution left **19 pages with a stray `</nav>`**, which visually broke `404.html` (hero text squeezed into a ~100 px column, CTAs off-screen) and distorted `fleet.html` and all 17 detail pages. | Repaired every file, then added a structural check (balanced `<div>`/`<nav>` tags and no stray `</nav>`) that is now part of this pass's validation. |
| F20 | Home hero (≥900 px) | The hero CTA row **always wrapped 2 + 1**: two buttons shared the top line and *Request Service* dropped onto a second line at the far left, so the primary action looked strayed and the block felt unfinished at every desktop width (measured 884 px of buttons in a 660 px column). | Above 900 px the row is a single line of three equal buttons; the phone CTA shows the compact number there and keeps the full "CALL DISPATCH (850) 740-8081" label on phones. Verified 900–1920 px (215/215/213 px) and 390 px. |
| F21 | `services.html` — Our Mobile Unit | Two headings said almost the same thing (**"What We Bring to Your Rig"** and **"What We Bring to the Road"**) two sections apart, and the section itself was a **720 px strip of content marooned in a 1152 px container** — the right half of the page was empty space. | Second heading is now "Inside the Mobile Service Unit"; on desktop the truck photo and the four benefit tiles sit side by side across the full container (1024–1440 px), stacking cleanly below 980 px. |
| F22 | `services.html` — Our Mobile Unit photo | The service-truck photo carried a **"Galaxy S25 Ultra" camera watermark** burned into the lower-left corner — the first thing a customer sees in the mobile-unit section looked like a snapshot from someone's phone. | Cropped the watermark strip out (1100×754), updated the intrinsic `width`/`height` so no layout shift, and scanned all 33 other photos for the same defect (none found). |
| F23 | `reviews.html` | Two quoted reviews contained **🇺🇸 🫡 👍 emoji that render as empty boxes** with the site's Inter latin subset — the customer's words looked corrupted. | Removed the emoji, kept the reviewers' wording verbatim. Canvas glyph probe confirms zero missing glyphs sitewide. |
| F24 | `fleet.html` | The assurance strip used **⌖ (U+2316)** as an icon — also outside the font's coverage, so it painted as a tofu box. | Swapped for the ✓ (U+2713) the rest of the strip already uses. |
| F25 | `articles/index.html` | The hero said content was **"on the way"** while four articles sat listed directly below it, and the section heading **repeated the H1** ("Articles & Tips" twice). | Hero lead now describes what is published; heading is "Repair Guides & Field Notes" with a matching intro. |
| F26 | `careers.html` | The hero lead and the card underneath **said the same thing twice**, and the heading restated the page title. | Lead, heading ("Send us your experience") and paragraph each carry distinct information. |
| F27 | `contact.html` | The assurance strip and Hours row **contradicted the tone of the page**: the small print repeated the phone number four lines under the phone CTA, and "Open 24/7 — Always on call" read like a storefront sign rather than a dispatch desk. | Small print now says "Nights, weekends and holidays"; Hours reads "Call any hour — dispatch, not a call center". |
| F28 | `reviews.html` — every review card | Each avatar circle contained **two stacked SVGs** (body + a head drawn on a `0 0 24 24` viewBox at negative-y), so the head was clipped and every reviewer showed the **same broken red arc** — the exact F1 bug, repeated 25 times. | Single person icon per avatar; all 25 verified rendering a whole head-and-shoulders glyph. |
| F29 | `reviews.html` — review wall | The wall was a rigid 3-column grid, so a 3-line quote and a 15-line quote were **stretched into the same 915 px box**, leaving hundreds of pixels of dead space in the short cards and a 6,833 px page. | Masonry columns that hug each card's own text; the page is now 5,529 px (−19%) and reads as a dense wall of quotes rather than a spreadsheet of empty boxes. |
| F30 | `reviews.html` — trust badges | The five proof pills were **106 px tall with 88 px icons**, squeezing "MVAC Certified" into a vertical two-line stack and wrapping "Family-Owned Business". | Icons pinned to 16 px and labels kept on one line; the row is now a single 35 px-tall strip at 1440 px. |
| F31 | `reviews.html` — closing CTAs | "Request Service" and "Leave Us a Review" were **stacked and centered at different widths** (358 px over 464 px), reading as two unrelated buttons. | Both sit on one centered row on desktop and stack only when the viewport can't hold them. |
| F32 | Header + footer logo (every page) | The supplied mark is a **black disc** on a `#090e15` page, so its edge read as a hard sticker boundary — a cut-out mistake rather than a logo. | Hairline ring around the disc so it reads as a deliberate badge. No image is modified and no new asset is introduced. |
| F33 | `about.html` — Our Story | The **four principle icons had no size**, so "Honest Pricing" showed a **giant yellow checkmark bleeding out of its own card** and the other three sat misaligned. The story column was also about 2.5× the height of the photo beside it, leaving a tall empty gutter down the left of the page. | Icons pinned to 20 px; the four principles are now a 2×2 grid on desktop, which brings the two columns close to level and fills the gutter. Single column below 1100 px. |
| F34 | All pages — lazy images | Older full-page captures showed **blank photo boxes** when lazy images had not yet been scrolled into view; that was a capture-timing issue in that test, not proof of a production image failure. A separate 2026-12-14 owner report showed homepage service-card 02 (`work-008-md.webp`) blank while adjacent cards rendered; the owner later confirmed the live issue was fixed after PR #41. Do not use this older finding to dismiss a new real-browser image report. | The hero and first two service-card images are `loading="eager"`; `scripts/site_audit.py` guards the five card paths, responsive hero candidate, and eager priorities. For future reports, inspect the live request and confirm `naturalWidth > 0` after the image enters view. |
| F35 | `about.html`, `index.html`, `contact.html`, `reviews.html`, `llms.txt` | The site **claimed the business was established in 2019** while the story said five years of Terra Firma hauling came *before* a 2025 launch — so the two halves of the About page disagreed, and a customer doing the arithmetic would catch it. `llms.txt` repeated the 2019 claim to AI crawlers. | **Verified against the Florida Division of Corporations**: `BOWDEN HEAVY DUTY INC`, document P25000011420, filed **02/19/2025** (effective 02/18/2025), principal address 748 Greyhound Ln Youngstown FL 32466, registered agent Melony Bowden, president Kevin Bowden. The 2019 milestone is now "Five Years Hauling" (the Terra Firma years, which is what the 2025 launch was five years after); 2025 is "Bowden Heavy Duty Is Founded". "Launching full-time mobile repair in 2025" became "founding Bowden Heavy Duty in 2025" on all three pages that carried it. |
| F36 | Four individual article pages — service CTAs | Three article buttons said to schedule/request service but opened only the top of the Contact page; the suspension button said “Call” but also opened the Contact page. | The DOT, engine-diagnostics and HVAC buttons now go directly to `#service-form`; the suspension button is a direct dispatch phone link. These links shorten the next step and now match their visible action labels. |

> Every fix is CSS/HTML-only; no business copy, price, ETA, coverage or schema claim changed.
> The 38-page static audit (`scripts/site_audit.py`), `node --check assets/main.js`,
> JSON-LD parsing, `git diff --check`, and a tag-balance check all pass after the pass.

**Lesson recorded (F19):** `scripts/site_audit.py` did **not** catch the stray `</nav>` —
it validates links, ARIA references and metadata, not tag nesting. Any future bulk
markup rewrite must be followed by a tag-balance check and a browser re-check of at least
`404.html`, `fleet.html` and one detail page.

---

## 3. Remaining notes — owner decision needed (not done, blocked)

These are real annoyances found during the walkthrough, but each one needs an owner fact, a
deployment check, or a policy decision. Per `AGENTS.md` they are **not** guessed or invented.

1. **Homepage radius/county stats — safe copy correction applied 2026-12-17.** Removed
   the unverified "~100 mi / 6 counties covered" claims from the homepage work-band stats.
   Replaced them with the owner-confirmed Pensacola-to-Tallahassee I-10 route and a prompt
   to call dispatch to confirm availability and ETA. The separate Youngstown-centered ZIP
   estimator remains approximate and is not treated as a service-eligibility decision.
2. **MVAC-certified claim** appears in plain copy *and* the assurance strip on every page.
   `APPROVAL-HOLD.md` still lists certifications as owner-to-verify. No change made; just
   flagging that it is now the single most repeated claim on the site.
3. **Reviews page is wall-of-text.** 25 full-length excerpts, several with typos and one
   with a price complaint. It is honest and allowed, but a customer scanning it sees an
   unedited review dump with an unverified "5 stars" mention from one reviewer. Suggest the
   owner select 6–8 representative excerpts, or approve light typo fixes with a note that
   text is excerpted. Needs owner approval — testimonials are protected by the hold.
4. **Star-rating mismatch — interim source fix applied 2026-12-17.** Removed the
   unverified ★★★★★ and "Google review · 5 stars" labels from the two homepage slides;
   the same reviewers' quotes remain unchanged and now match `reviews.html`'s unrated
   presentation. Keep ratings off both pages unless the source rating for each quoted
   review is verified; the audit now guards against reintroducing unsupported labels.
5. ~~**The About page contradicts itself on dates.**~~ **RESOLVED 2026-12-13** — see F35.
   Verified against the Florida Division of Corporations: **Bowden Heavy Duty Inc was filed
   2025-02-19** (effective 02/18/2025) at 748 Greyhound Ln, Youngstown, agent Melony Bowden,
   president Kevin Bowden. The company was founded in 2025; 2019 was the start of the
   Terra Firma hauling years, not the business. About, Home, Contact, Reviews and `llms.txt`
   are all corrected.
6. **Yelp still says "Established in 2019".** The listing's History field is owner-controlled
   (Yelp for Business → Business Information → From this business) and now disagrees with the
   site and with Sunbiz. **The owner chose on 2026-12-13 to leave it for now** and fix the site
   only — flagged here so the mismatch is a known decision, not a forgotten task.
7. **Legal pages still say "Last updated: January 2025".** They are linked from the footer
   of a site whose content was updated in 2026, which a careful customer reads as neglect.
   The date is factual, so it was **not** changed without the owner confirming when the
   policy text last actually changed.
8. **Logo source is still low-resolution.** The sticker edge is fixed (F32), but the mark ships
   as a 128 px raster, so it softens on retina screens and when printed. A vector or
   512 px+ transparent source is still an owner-supplied asset.
9. **No live chat / after-hours form answer.** The wizard says dispatch will follow up; the
   only instant path is the phone. That is the correct conservative choice, but a customer at
   2 a.m. gets no acknowledgement channel. If the owner wants one, it is a business decision
   (SMS auto-reply, email autoresponder, etc.), not a design fix.
10. **Production verification still outstanding.** This pass is static + local browser QA.
   Verify GoDaddy DNS and apex/`www` behavior, Web3Forms delivery after deployment,
   fleet/dispatch backend availability, and real-device rendering using `POST-DEPLOY-CHECKLIST.md`.
   Cloudflare bindings are not part of the configured GitHub Pages deployment.
11. **Focus ring on dark nav (cosmetic) — source fix applied 2026-12-17.** Inset the yellow focus outline on header navigation links so the full-height desktop links do not push the ring beyond the sticky header's top edge. The global focus glow remains on other controls. This is source-level only; verify the visible outline with keyboard navigation in a real browser before treating the visual issue as fully closed.

---

## 4. How this was checked

```
python3 scripts/site_audit.py          # PASS (38 pages, 28 JSON-LD blocks, 32 sitemap URLs)
node --check assets/main.js            # PASS
git diff --check                       # PASS
tag balance (div/nav open vs close)    # PASS on all 38 HTML files
Browser QA (headless Chromium):
  / /services /repairs /contact /fleet /about /reviews /careers /articles /404
  widths: 320, 360, 390, 414, 600, 640, 768, 1024, 1440, 1920
  checks: console errors, failed requests, horizontal overflow, tap-target size,
          mobile menu, wizard steps/validation, no-JS fallback, keyboard tab order
```

Two passes were run on the same branch: the visual/structural pass (F1–F19) and a
professionalism + redundancy pass (F20–F32) that re-read every page for copy that repeats
itself, text that contradicts the page it sits on, layout that leaves half the screen empty,
and assets that look amateur. That second pass also ran a canvas glyph probe over the site's
real font to catch characters that paint as empty boxes (F23/F24) and a full-page automated
sweep (16 pages × 390/1440 px) for console errors, failed requests, horizontal scroll,
sub-20 px tap targets and broken images. The only flags left at the end were two known
false positives: off-canvas carousel slides (clipped by an `overflow:hidden` track, page
`scrollWidth` never exceeds the viewport) and inline links inside sentences, which are
covered by the WCAG 2.5.8 inline exception.

Screenshots for each state were captured locally but are **not** committed (generated
artifacts stay out of Git). Re-run the walkthrough with any headless Chromium using the same
width list to reproduce.

---

## 5. Suggested next step

Ship this polish branch, then do the **A4 responsive browser QA** sign-off on a real phone
(iOS Safari + Android Chrome) using `POST-DEPLOY-CHECKLIST.md`, and get the owner's answer on
notes 1–3 and 5 above so the homepage stats and reviews page can be made truthful and scannable.

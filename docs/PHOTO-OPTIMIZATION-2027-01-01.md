# Photo optimization — 2027-01-01

## Result

- **48 referenced images optimized** across field, roadside, shop responsive, and social-image assets.
- Selected assets: **9,743,247 bytes before → 7,525,878 bytes after**; **2,217,369 bytes saved (22.76%)**.
- Whole `assets/photos/` inventory: **25,441,752 → 23,224,383 bytes**, an **8.72%** reduction.
- No filenames, dimensions, HTML/CSS references, canonical URLs, alt text, or discovery registrations were changed by this photo pass.
- Candidates were generated outside the repository. Only referenced candidates with at least 10% byte savings were applied; larger outputs and low-saving candidates were excluded.

## Method

- ImageMagick 6.9.11-60. WebP candidates used quality 82, method 6, and metadata stripping; JPEG social-image candidates used quality 85, progressive encoding, 4:2:0 sampling, and metadata stripping.
- Every applied file was checked with `identify` for unchanged dimensions. Every WebP also passed the RIFF/WEBP signature check.
- ImageMagick RMSE comparisons were run against the original bytes; the maximum normalized RMSE among applied files was **2.0327%** (Q16 RMSE divided by 65,535).

## Category totals

| Category | Files | Before (bytes) | After (bytes) | Saved (bytes) |
|---|---:|---:|---:|---:|
| field | 21 | 3,153,200 | 2,348,466 | 804,734 |
| roadside | 12 | 2,707,236 | 2,057,830 | 649,406 |
| shop | 2 | 253,400 | 226,322 | 27,078 |
| og | 13 | 3,629,411 | 2,893,260 | 736,151 |
| **Total** | **48** | **9,743,247** | **7,525,878** | **2,217,369** |

## Visual QA

- Compared original and candidate images visually for `roadside/mobile-team.webp`, `field/ac-pressure-diagnostics.webp`, `roadside/responsive/roadside-team-600.webp`, `og/og-article-mobile-vs-tow.jpg`, and `og/og-article-truck-lockout.jpg`.
- The comparisons showed no visible cropping or color shift; people, foliage, truck lettering, and gauge details remained clear at the inspected sizes.
- This was image-level visual QA. No Chromium, Chrome, Firefox, Playwright, Selenium, or other browser renderer was available in the sandbox, so page-level browser rendering and production delivery remain unverified.

## Before/after inventory

| Asset | Dimensions | Before (bytes) | After (bytes) | Saved (bytes) | Reduction |
|---|---:|---:|---:|---:|---:|
| `assets/photos/field/ac-pressure-diagnostics.webp` | 1200×800 | 222,208 | 172,568 | 49,640 | 22.3% |
| `assets/photos/field/coolant-service.webp` | 1200×800 | 218,408 | 168,346 | 50,062 | 22.9% |
| `assets/photos/field/engine-bay-battery-check.webp` | 1200×800 | 228,200 | 173,560 | 54,640 | 23.9% |
| `assets/photos/field/motorhome-engine-repair.webp` | 1200×800 | 200,200 | 152,352 | 47,848 | 23.9% |
| `assets/photos/field/motorhome-engine-service.webp` | 1200×800 | 272,854 | 220,422 | 52,432 | 19.2% |
| `assets/photos/field/motorhome-undercarriage-service.webp` | 1200×800 | 249,182 | 206,128 | 43,054 | 17.3% |
| `assets/photos/field/responsive/ac-pressure-diagnostics-600.webp` | 600×400 | 99,852 | 56,734 | 43,118 | 43.2% |
| `assets/photos/field/responsive/ac-pressure-diagnostics-800.webp` | 800×533 | 105,928 | 93,242 | 12,686 | 12.0% |
| `assets/photos/field/responsive/coolant-service-600.webp` | 600×400 | 91,358 | 50,578 | 40,780 | 44.6% |
| `assets/photos/field/responsive/coolant-service-800.webp` | 800×533 | 98,984 | 87,512 | 11,472 | 11.6% |
| `assets/photos/field/responsive/engine-bay-battery-check-600.webp` | 600×400 | 103,444 | 55,072 | 48,372 | 46.8% |
| `assets/photos/field/responsive/motorhome-engine-repair-600.webp` | 600×400 | 87,026 | 47,624 | 39,402 | 45.3% |
| `assets/photos/field/responsive/motorhome-engine-repair-800.webp` | 800×533 | 91,288 | 80,724 | 10,564 | 11.6% |
| `assets/photos/field/responsive/motorhome-engine-service-600.webp` | 600×400 | 105,514 | 61,364 | 44,150 | 41.8% |
| `assets/photos/field/responsive/motorhome-undercarriage-service-600.webp` | 600×400 | 87,594 | 51,498 | 36,096 | 41.2% |
| `assets/photos/field/responsive/roadside-pickup-tire-service-600.webp` | 600×400 | 97,438 | 53,606 | 43,832 | 45.0% |
| `assets/photos/field/responsive/roadside-pickup-tire-service-800.webp` | 800×533 | 104,192 | 93,038 | 11,154 | 10.7% |
| `assets/photos/field/responsive/skid-steer-engine-repair-600.webp` | 600×400 | 104,170 | 59,804 | 44,366 | 42.6% |
| `assets/photos/field/responsive/skid-steer-engine-repair-800.webp` | 800×533 | 111,462 | 100,068 | 11,394 | 10.2% |
| `assets/photos/field/roadside-pickup-tire-service.webp` | 1200×800 | 231,358 | 176,142 | 55,216 | 23.9% |
| `assets/photos/field/skid-steer-engine-repair.webp` | 1200×800 | 242,540 | 188,084 | 54,456 | 22.5% |
| `assets/photos/og/og-article-cost-factors.jpg` | 1200×630 | 292,966 | 257,954 | 35,012 | 12.0% |
| `assets/photos/og/og-article-fault-codes.jpg` | 1200×630 | 242,105 | 195,988 | 46,117 | 19.0% |
| `assets/photos/og/og-article-fleet-pm.jpg` | 1200×630 | 230,345 | 206,923 | 23,422 | 10.2% |
| `assets/photos/og/og-article-i10-breakdown.jpg` | 1200×630 | 304,862 | 268,538 | 36,324 | 11.9% |
| `assets/photos/og/og-article-mobile-vs-tow.jpg` | 1200×630 | 353,413 | 237,485 | 115,928 | 32.8% |
| `assets/photos/og/og-article-skid-steer.jpg` | 1200×630 | 343,294 | 240,383 | 102,911 | 30.0% |
| `assets/photos/og/og-article-spring-prep.jpg` | 1200×630 | 267,780 | 195,791 | 71,989 | 26.9% |
| `assets/photos/og/og-article-tire-repair.jpg` | 1200×630 | 217,835 | 183,638 | 34,197 | 15.7% |
| `assets/photos/og/og-article-truck-lockout.jpg` | 1200×630 | 379,719 | 256,320 | 123,399 | 32.5% |
| `assets/photos/og/og-article-winterize-diesel.jpg` | 1200×630 | 221,048 | 184,828 | 36,220 | 16.4% |
| `assets/photos/og/og-corridor-defuniak-springs.jpg` | 1200×630 | 307,456 | 264,666 | 42,790 | 13.9% |
| `assets/photos/og/og-corridor-ponce-de-leon-tallahassee.jpg` | 1200×630 | 206,926 | 177,094 | 29,832 | 14.4% |
| `assets/photos/og/og-landing-panama-city.jpg` | 1200×630 | 261,662 | 223,652 | 38,010 | 14.5% |
| `assets/photos/roadside/mobile-repair-action.webp` | 1200×800 | 305,062 | 251,730 | 53,332 | 17.5% |
| `assets/photos/roadside/mobile-team.webp` | 1200×800 | 374,880 | 307,516 | 67,364 | 18.0% |
| `assets/photos/roadside/mobile-truck-roadside.webp` | 1200×800 | 305,596 | 253,934 | 51,662 | 16.9% |
| `assets/photos/roadside/responsive/mobile-repair-action-600.webp` | 600×400 | 118,570 | 71,478 | 47,092 | 39.7% |
| `assets/photos/roadside/responsive/mobile-team-600.webp` | 600×400 | 135,182 | 77,640 | 57,542 | 42.6% |
| `assets/photos/roadside/responsive/mobile-truck-roadside-600.webp` | 600×400 | 112,844 | 67,768 | 45,076 | 39.9% |
| `assets/photos/roadside/responsive/roadside-team-600.webp` | 600×400 | 136,222 | 78,128 | 58,094 | 42.6% |
| `assets/photos/roadside/responsive/tire-repair-action-600.webp` | 600×400 | 117,152 | 72,366 | 44,786 | 38.2% |
| `assets/photos/roadside/responsive/vehicle-roadside-service-600.webp` | 600×400 | 118,838 | 70,964 | 47,874 | 40.3% |
| `assets/photos/roadside/roadside-team.webp` | 1200×800 | 354,974 | 288,080 | 66,894 | 18.8% |
| `assets/photos/roadside/tire-repair-action.webp` | 1200×800 | 311,950 | 259,354 | 52,596 | 16.9% |
| `assets/photos/roadside/vehicle-roadside-service.webp` | 1200×800 | 315,966 | 258,872 | 57,094 | 18.1% |
| `assets/photos/shop/responsive/shop-034-800.webp` | 800×533 | 132,354 | 117,556 | 14,798 | 11.2% |
| `assets/photos/shop/responsive/shop-035-800.webp` | 800×533 | 121,046 | 108,766 | 12,280 | 10.1% |

## Validation and limits

- `python3 scripts/site_audit.py`: PASS (88 HTML pages, 72 JSON-LD blocks, 65 sitemap URLs, 47 responsive images).
- `python3 scripts/qa_check.py`: PASS (5,941 internal targets, 770 fragments, 134 image-sitemap entries).
- Component check: PASS (88/88). JavaScript syntax, Node behavior suites (39 tests), IndexNow tests (8 tests), and `git diff --check`: PASS.
- Extensionless local preview: HTTP 200 passed for `/`, the changed service/article pages, `/repairs/brake-repair`, and representative optimized WebP/JPEG assets; the brake page also passed the safety/category smoke assertions.
- These are repository and local-image checks, not production Core Web Vitals, indexing, ranking, rich-result, form-delivery, or call outcomes.

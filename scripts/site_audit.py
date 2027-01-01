#!/usr/bin/env python3
"""Dependency-free source integrity checks for the static GitHub Pages site."""

from __future__ import annotations

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from urllib.robotparser import RobotFileParser
import html as _html
import itertools
import json
import re
import sys
import xml.etree.ElementTree as ET

from indexnow import find_keys

ROOT = Path(__file__).resolve().parents[1]
EXPECTED_CANONICAL_ORIGIN = ("https", "bowdenheavyduty.com")
EXPECTED_BUSINESS_ADDRESS = {
    "streetAddress": "748 Greyhound Ln",
    "addressLocality": "Youngstown",
    "addressRegion": "FL",
    "postalCode": "32466",
    "addressCountry": "US",
}
EXPECTED_VISIBLE_ADDRESS = "748 Greyhound Ln, Youngstown, FL 32466"
SITE_CONFIG = json.loads((ROOT / "site-config.json").read_text(encoding="utf-8"))
COVERAGE_CONFIG = SITE_CONFIG["coverage"]
EXPECTED_AREA_SERVED = [
    *[
        {"@type": "Place" if name == "Youngstown" else "City", "name": name}
        for name in COVERAGE_CONFIG["cities"]
    ],
    *[
        {"@type": "AdministrativeArea", "name": f"{name} County, Florida"}
        for name in COVERAGE_CONFIG["counties"]
    ],
    *[
        {"@type": "Place", "name": zone["schema_name"]}
        for zone in COVERAGE_CONFIG["priority_zones"]
    ],
]
EXPECTED_DISPATCH_CONTACT = {
    "@type": "ContactPoint",
    "contactType": "Emergency roadside dispatch",
    "telephone": SITE_CONFIG["business"]["phone_href"].removeprefix("tel:"),
    "hoursAvailable": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [f"https://schema.org/{day}" for day in (
            "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
        )],
        "opens": "00:00",
        "closes": "23:59",
    },
}
# www is tolerated only so legacy absolute URLs still parse; the canonical-origin
# gates (sitemap + per-page canonical) enforce the apex host everywhere it matters.
SAME_SITE_HOSTS = {"bowdenheavyduty.com", "www.bowdenheavyduty.com"}
VOID_ELEMENTS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}
CSS_URL_RE = re.compile(r"url\(\s*(['\"]?)(.*?)\1\s*\)", re.IGNORECASE)


class PageAudit(HTMLParser):
    """Collect IDs, local-resource references, and basic accessibility metadata."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.idrefs: list[tuple[str, str]] = []
        self.label_for_ids: set[str] = set()
        self.form_controls: list[tuple[dict[str, str | None], bool]] = []
        self.legacy_visibility_classes: set[str] = set()
        self.gallery_cards: list[dict[str, object]] = []
        self._gallery_stack: list[dict[str, object]] = []
        self._label_depth = 0
        self.refs: list[tuple[str, str]] = []
        self.images: list[dict[str, str | None]] = []
        self.json_ld: list[str] = []
        self.robots: list[str] = []
        self.canonicals: list[str] = []
        self.metadata: dict[str, list[str]] = {}
        self.titles: list[str] = []
        self.noscript_text: list[str] = []
        self.noscript_phones: list[str] = []
        self.raw_html = ""
        self._inside_title = False
        self._title_data: list[str] = []
        self._inside_json_ld = False
        self._inside_noscript = False
        self._json_data: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        self.legacy_visibility_classes.update(
            set((values.get("class") or "").split()) & {"reveal", "fade-in", "stagger"}
        )
        if tag == "figure" and "gallery-card" in (values.get("class") or "").split():
            self._gallery_stack.append({
                "attrs": values,
                "alt": None,
                "caption_parts": [],
                "in_caption": False,
            })
        elif tag == "img" and self._gallery_stack:
            self._gallery_stack[-1]["alt"] = values.get("alt")
        elif tag == "figcaption" and self._gallery_stack:
            self._gallery_stack[-1]["in_caption"] = True

        if tag == "label":
            self._label_depth += 1
            label_target = values.get("for")
            if label_target:
                self.label_for_ids.add(label_target)
        if tag in {"input", "select", "textarea"}:
            control_type = (values.get("type") or "").lower()
            if tag != "input" or control_type not in {"hidden", "submit", "button", "reset", "image"}:
                self.form_controls.append((values, self._label_depth > 0))

        element_id = values.get("id")
        if element_id:
            self.ids.append(element_id)

        for attr in ("aria-labelledby", "aria-describedby", "aria-controls", "aria-owns", "aria-activedescendant", "for", "headers"):
            value = values.get(attr)
            if value:
                self.idrefs.extend((attr, target) for target in value.split())

        for attr in ("href", "src", "action", "poster", "srcset", "imagesrcset", "data-fullsize"):
            value = values.get(attr)
            if value:
                self.refs.append((attr, value))

        if tag == "img":
            self.images.append(values)

        if tag == "title":
            self._inside_title = True
            self._title_data = []

        meta_name = (values.get("name") or "").lower()
        meta_property = (values.get("property") or "").lower()
        meta_key = meta_name or meta_property
        if tag == "meta" and meta_key:
            content = values.get("content") or ""
            self.metadata.setdefault(meta_key, []).append(content)
            if meta_key in {"og:image", "twitter:image", "twitter:image:src"} and content:
                self.refs.append(("meta image", content))
        if tag == "meta" and meta_name in {"robots", "googlebot"}:
            self.robots.append((values.get("content") or "").lower())

        if tag == "link" and "canonical" in (values.get("rel") or "").lower().split():
            canonical = values.get("href")
            if canonical:
                self.canonicals.append(canonical.strip())

        if tag == "noscript":
            self._inside_noscript = True
        elif self._inside_noscript and tag == "a":
            href = values.get("href") or ""
            if href.lower().startswith("tel:"):
                self.noscript_phones.append(href)

        if tag == "script" and (values.get("type") or "").lower() == "application/ld+json":
            self._inside_json_ld = True
            self._json_data = []

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)
        if tag not in VOID_ELEMENTS:
            self.handle_endtag(tag)

    def handle_data(self, data: str) -> None:
        if self._gallery_stack and self._gallery_stack[-1]["in_caption"]:
            caption_parts = self._gallery_stack[-1]["caption_parts"]
            if isinstance(caption_parts, list):
                caption_parts.append(data)
        if self._inside_title:
            self._title_data.append(data)
        if self._inside_json_ld:
            self._json_data.append(data)
        if self._inside_noscript:
            self.noscript_text.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "figcaption" and self._gallery_stack:
            self._gallery_stack[-1]["in_caption"] = False
        if tag == "figure" and self._gallery_stack:
            self.gallery_cards.append(self._gallery_stack.pop())
        if tag == "label":
            self._label_depth = max(0, self._label_depth - 1)
        if tag == "title" and self._inside_title:
            self.titles.append(" ".join("".join(self._title_data).split()))
            self._title_data = []
            self._inside_title = False
        if tag == "script" and self._inside_json_ld:
            self.json_ld.append("".join(self._json_data))
            self._json_data = []
            self._inside_json_ld = False
        if tag == "noscript":
            self._inside_noscript = False


def local_target(page: Path, raw_url: str) -> tuple[Path, str] | None:
    """Map a local or canonical same-site URL to a checkout file."""
    raw_url = raw_url.strip()
    if not raw_url:
        return None
    parsed = urlsplit(raw_url)
    if parsed.scheme or parsed.netloc or raw_url.startswith("//"):
        scheme = parsed.scheme.lower() or ("https" if raw_url.startswith("//") else "")
        try:
            port = parsed.port
        except ValueError:
            return None
        allowed_port = port is None or (scheme == "https" and port == 443) or (scheme == "http" and port == 80)
        if (
            scheme not in {"http", "https"}
            or (parsed.hostname or "").lower() not in SAME_SITE_HOSTS
            or parsed.username is not None
            or parsed.password is not None
            or not allowed_port
        ):
            return None

    path_text = unquote(parsed.path)
    if path_text.startswith("/"):
        target = ROOT / path_text.lstrip("/")
    elif path_text:
        target = page.parent / path_text
    else:
        target = page

    if path_text.endswith("/"):
        target /= "index.html"
    elif not target.is_file():
        # Canonical URLs are extensionless (.html files serve at /name):
        candidate = target.with_name(target.name + ".html")
        if candidate.is_file():
            target = candidate
        elif target.is_dir():
            target /= "index.html"

    target = target.resolve()
    try:
        target.relative_to(ROOT)
    except ValueError:
        raise ValueError(f"reference escapes repository: {raw_url}") from None
    return target, unquote(parsed.fragment)


def iter_json_objects(value: object):
    """Yield every object nested inside a decoded JSON-LD value."""
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from iter_json_objects(child)
    elif isinstance(value, list):
        for child in value:
            yield from iter_json_objects(child)


def contrast_ratio(foreground: str, background: str) -> float:
    """Calculate WCAG contrast for six-digit hexadecimal CSS colors."""
    def luminance(color: str) -> float:
        channels = [int(color[index:index + 2], 16) / 255 for index in (1, 3, 5)]
        linear = [channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4 for channel in channels]
        return sum(weight * channel for weight, channel in zip((0.2126, 0.7152, 0.0722), linear))

    lighter, darker = sorted((luminance(foreground), luminance(background)), reverse=True)
    return (lighter + 0.05) / (darker + 0.05)



def add_local_reference_errors(
    page: Path,
    reference_kind: str,
    raw_url: str,
    audits: dict[Path, PageAudit],
    errors: list[str],
) -> None:
    try:
        result = local_target(page, raw_url)
    except ValueError as exc:
        errors.append(f"{page.relative_to(ROOT)}: {reference_kind} {exc}")
        return
    if result is None:
        return

    target, fragment = result
    if not target.is_file():
        errors.append(f"{page.relative_to(ROOT)}: missing {reference_kind} target {raw_url}")
        return
    if fragment and target.suffix.lower() == ".html":
        target_audit = audits.get(target)
        if target_audit is None:
            target_audit = PageAudit()
            target_audit.feed(target.read_text(encoding="utf-8", errors="replace"))
            audits[target] = target_audit
        if fragment not in set(target_audit.ids):
            errors.append(f"{page.relative_to(ROOT)}: missing fragment #{fragment} in {target.relative_to(ROOT)}")


def hero_mobile_css(css_text: str) -> str:
    """Return the balanced small-screen block containing page hero rules."""
    for match in re.finditer(r'@media\s*\(max-width:\s*768px\)\s*\{', css_text):
        opening = css_text.find("{", match.start())
        depth = 0
        for index in range(opening, len(css_text)):
            char = css_text[index]
            if char == "{":
                depth += 1
            elif char == "}":
                depth -= 1
                if depth == 0:
                    body = css_text[opening + 1:index]
                    if ".page-hero-bg" in body:
                        return body
                    break
    return ""


def print_anti_slop_report(indexable_pages, word_counts):
    """Human-readable anti-slop report: worst near-duplicate pairs and thinnest pages.

    Informational only — exit codes are controlled by the audit gates, not this
    report. Run with: python3 scripts/site_audit.py --report
    """
    print("\nAnti-slop report (informational):")
    if not indexable_pages:
        print("  no indexable pages to measure")
        return
    pairs = []
    for (name_a, shingles_a), (name_b, shingles_b) in itertools.combinations(sorted(indexable_pages), 2):
        pairs.append((len(shingles_a & shingles_b) / min(len(shingles_a), len(shingles_b)), name_a, name_b))
    pairs.sort(reverse=True)
    print(f"  indexable pages measured: {len(indexable_pages)}")
    print("  worst 8-gram containment pairs (gate: 0.60 fails):")
    for containment, name_a, name_b in pairs[:10]:
        print(f"    {containment:5.0%}  {name_a}  <->  {name_b}")
    print("  thinnest indexable pages (gate: <120 words fails):")
    for name, count in sorted(word_counts.items(), key=lambda item: item[1])[:5]:
        print(f"    {count:5d} words  {name}")


def main() -> int:
    errors: list[str] = []
    if not (ROOT / ".nojekyll").is_file():
        errors.append(".nojekyll: GitHub Pages must publish this static site without Jekyll processing")
    cname_path = ROOT / "CNAME"
    if not cname_path.is_file() or cname_path.read_text(encoding="utf-8").strip() != "bowdenheavyduty.com":
        errors.append("CNAME: keep the GitHub Pages custom domain set to bowdenheavyduty.com")
    html_files = sorted(ROOT.rglob("*.html"))
    # GitHub Pages cannot apply the legacy _redirects file. Keep the old DPF
    # URL as a noindex static alias to the EGR-only page, not as a landing page.
    # The remaining legacy extensionless URLs become directory-index aliases so
    # GitHub Pages serves them (with a trailing-slash redirect) before any
    # third-party or cached link can 404.
    static_redirects = {
        "repairs/egr-dpf-repair.html": "/repairs/egr-repair",
        "articles/what-causes-dpf-failure-in-heavy-duty-trucks.html": "/repairs/egr-repair",
        "services/welding-fabrication.html": "/services",
        "repairs/brake-repair.html": "/repairs#drivetrain-chassis",
        "repairs/diesel-engine-repair.html": "/repairs#engine-emissions",
        "repairs/exhaust-system-repair.html": "/repairs#engine-emissions",
        "repairs/hvac-ac-repair.html": "/services/mobile-truck-repair",
        "repairs/suspension-repair.html": "/repairs#drivetrain-chassis",
        "repairs/transmission-clutch-repair.html": "/repairs#drivetrain-chassis",
        "repairs/performance-ecm-tuning.html": "/repairs/diagnostics-electrical-repair",
        "company/about.html": "/about",
        "company/careers.html": "/careers",
        "company/privacy-policy.html": "/privacy",
        "service/index.html": "/services",
        "company/about/index.html": "/about",
        "company/careers/index.html": "/careers",
        "company/privacy-policy/index.html": "/privacy",
        "services/specific-truck-modifications/index.html": "/services#services-body",
        "repairs/suspension-repair/index.html": "/repairs#drivetrain-chassis",
        "repairs/engine-repair-overhaul/index.html": "/repairs#engine-emissions",
        "repairs/transmission-clutch-repair/index.html": "/repairs#drivetrain-chassis",
    }
    audits: dict[Path, PageAudit] = {}
    json_ld_count = 0
    page_hero_scenes: set[str] = set()

    for page in html_files:
        parser = PageAudit()
        parser.raw_html = page.read_text(encoding="utf-8", errors="replace")
        parser.feed(parser.raw_html)
        parser.close()
        audits[page.resolve()] = parser
        # dispatch.html is an internal console with its own small footer, not a
        # public marketing footer; every other site footer uses the shared partial.
        if '<footer class="site-footer"' in parser.raw_html and page.relative_to(ROOT).as_posix() != "dispatch.html" and "bhd:footer-coverage:start" not in parser.raw_html:
            errors.append(f"{page.relative_to(ROOT)}: footer must use the shared coverage component")

        for hero_bg in re.findall(r"<div\b[^>]*\bclass=\"page-hero-bg\"[^>]*>", parser.raw_html, flags=re.I):
            scene_match = re.search(r"\bdata-scene=\"([a-z-]+)\"", hero_bg, flags=re.I)
            if not scene_match:
                errors.append(f"{page.relative_to(ROOT)}: page hero background must declare a mapped photo scene")
            else:
                page_hero_scenes.add(scene_match.group(1))

        duplicate_ids = sorted(value for value, count in Counter(parser.ids).items() if count > 1)
        if duplicate_ids:
            errors.append(f"{page.relative_to(ROOT)}: duplicate IDs: {', '.join(duplicate_ids)}")
        for tag_name in ("div", "nav", "ul", "section"):
            opened = len(re.findall(rf"<{tag_name}\b", parser.raw_html))
            closed = len(re.findall(rf"</{tag_name}\s*>", parser.raw_html))
            if opened != closed:
                errors.append(
                    f"{page.relative_to(ROOT)}: unbalanced <{tag_name}> tags ({opened} opened, {closed} closed)"
                )
        for stray in re.finditer(r"</nav>", parser.raw_html):
            before = parser.raw_html[: stray.start()]
            last_open = before.rfind("<nav")
            if last_open == -1 or before[last_open:].count("</nav>") > 0:
                errors.append(f"{page.relative_to(ROOT)}: stray </nav> with no matching <nav>")
                break
        if parser.legacy_visibility_classes:
            classes = ", ".join(sorted(parser.legacy_visibility_classes))
            errors.append(f"{page.relative_to(ROOT)}: obsolete reveal/animation classes remain: {classes}")
        page_ids = set(parser.ids)
        for relation, target_id in parser.idrefs:
            if target_id not in page_ids:
                errors.append(f"{page.relative_to(ROOT)}: {relation} references missing ID #{target_id}")
        for control, has_wrapping_label in parser.form_controls:
            control_id = control.get("id")
            has_accessible_name = (
                has_wrapping_label
                or bool(control_id and control_id in parser.label_for_ids)
                or bool((control.get("aria-label") or "").strip())
                or bool((control.get("aria-labelledby") or "").strip())
            )
            if not has_accessible_name:
                errors.append(
                    f"{page.relative_to(ROOT)}: form control needs a label or accessible name"
                )
        for card in parser.gallery_cards:
            attributes = card.get("attrs")
            caption_parts = card.get("caption_parts")
            if not isinstance(attributes, dict) or not isinstance(caption_parts, list):
                continue
            caption = " ".join("".join(caption_parts).split())
            data_caption = (attributes.get("data-caption") or "").strip()
            accessible_label = (attributes.get("aria-label") or "").strip()
            image_alt = (card.get("alt") or "").strip()
            if not caption or caption != data_caption or caption != image_alt:
                errors.append(
                    f"{page.relative_to(ROOT)}: gallery image alt, lightbox caption, and visible caption must match"
                )
            if accessible_label != f"View photo: {caption}":
                errors.append(
                    f"{page.relative_to(ROOT)}: gallery control label must match its visible photo caption"
                )

        auto_repair_count = 0
        for block_number, block in enumerate(parser.json_ld, start=1):
            json_ld_count += 1
            try:
                data = json.loads(block)
            except json.JSONDecodeError as exc:
                errors.append(
                    f"{page.relative_to(ROOT)}: invalid JSON-LD block {block_number}: {exc}"
                )
                continue
            for entity in iter_json_objects(data):
                entity_type = entity.get("@type", [])
                types = entity_type if isinstance(entity_type, list) else [entity_type]
                if "PostalAddress" in types:
                    actual_address = {
                        field: entity.get(field)
                        for field in EXPECTED_BUSINESS_ADDRESS
                    }
                    if actual_address != EXPECTED_BUSINESS_ADDRESS:
                        errors.append(
                            f"{page.relative_to(ROOT)}: PostalAddress JSON-LD must match the verified Youngstown business address"
                        )
                if any(kind in {"AutoRepair", "EmergencyService", "LocalBusiness"} for kind in types):
                    if entity.get("telephone") != "+1-850-740-8081":
                        errors.append(
                            f"{page.relative_to(ROOT)}: local business JSON-LD must use the dispatch number"
                        )
                if "AutoRepair" in types:
                    auto_repair_count += 1
                    origin = "://".join(EXPECTED_CANONICAL_ORIGIN) + "/"
                    if (entity.get("@id"), entity.get("url"), entity.get("name")) != (
                        origin + "#business", origin, SITE_CONFIG["business"]["name"]
                    ) or not isinstance(entity.get("address"), dict) or entity["address"].get("@type") != "PostalAddress":
                        errors.append(f"{page.relative_to(ROOT)}: AutoRepair must identify the same named Youngstown business with its address")
                    if entity.get("contactPoint") != EXPECTED_DISPATCH_CONTACT:
                        errors.append(f"{page.relative_to(ROOT)}: AutoRepair must publish 24/7 dispatch ContactPoint hours")
                    if {"openingHours", "openingHoursSpecification", "specialOpeningHoursSpecification"} & entity.keys():
                        errors.append(f"{page.relative_to(ROOT)}: verified 24/7 hours apply to dispatch, not the shop")
                if any(kind in {"Service", "AutoRepair", "EmergencyService"} for kind in types):
                    if entity.get("areaServed") != EXPECTED_AREA_SERVED:
                        errors.append(
                            f"{page.relative_to(ROOT)}: {entity.get('name', 'service')} areaServed must match site-config.json"
                        )
                if any(kind in {"Review", "AggregateRating"} for kind in types):
                    errors.append(
                        f"{page.relative_to(ROOT)}: review/rating JSON-LD needs explicit verified approval"
                    )

        # FAQPage JSON-LD questions and answers must mirror the visible FAQ text
        # verbatim, so structured data can never silently drift from on-page content.
        visible_source = re.sub(r"<!--.*?-->", " ", parser.raw_html, flags=re.S)
        visible_source = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", visible_source, flags=re.S | re.I)
        visible_text = re.sub(r"<[^>]+>", " ", visible_source)
        visible_text = re.sub(r"\s+", " ", _html.unescape(visible_text))
        for block_number, block in enumerate(parser.json_ld, start=1):
            try:
                data = json.loads(block)
            except json.JSONDecodeError:
                continue  # reported by the JSON-LD pass above
            for entity in iter_json_objects(data):
                if not isinstance(entity, dict):
                    continue
                node_type = entity.get("@type")
                type_list = node_type if isinstance(node_type, list) else [node_type]
                if "FAQPage" not in type_list:
                    continue
                main_entity = entity.get("mainEntity", []) or []
                if not isinstance(main_entity, list) or not main_entity:
                    errors.append(
                        f"{page.relative_to(ROOT)}: FAQPage must list questions and answers"
                    )
                    continue
                for qa in main_entity:
                    if not isinstance(qa, dict):
                        errors.append(
                            f"{page.relative_to(ROOT)}: FAQPage questions must be objects"
                        )
                        continue
                    answer = qa.get("acceptedAnswer") or {}
                    answer_text = answer.get("text", "") if isinstance(answer, dict) else ""
                    question_text = qa.get("name") or ""
                    answer_text = answer_text or ""
                    normalized_question = re.sub(
                        r"\s+", " ", _html.unescape(str(question_text))
                    ).strip()
                    normalized_answer = re.sub(
                        r"\s+", " ", _html.unescape(str(answer_text))
                    ).strip()
                    if not normalized_question or not normalized_answer:
                        errors.append(
                            f"{page.relative_to(ROOT)}: FAQPage questions and answers must include text"
                        )
                        continue
                    if normalized_question not in visible_text:
                        errors.append(
                            f"{page.relative_to(ROOT)}: FAQPage question must match the visible FAQ text verbatim"
                        )
                    if normalized_answer not in visible_text:
                        errors.append(
                            f"{page.relative_to(ROOT)}: FAQPage answer must match the visible FAQ text verbatim"
                        )

        if page == ROOT / "index.html" and auto_repair_count != 1:
            errors.append("index.html: expected a single AutoRepair business node")

        for kind, raw_url in parser.refs:
            if kind in {"srcset", "imagesrcset"}:
                # This site uses ordinary local URL/width candidates (no data URLs).
                for candidate in raw_url.split(","):
                    fields = candidate.strip().split()
                    if fields:
                        add_local_reference_errors(page, kind, fields[0], audits, errors)
            else:
                add_local_reference_errors(page, kind, raw_url, audits, errors)

    # Keep visible business-address references and the Google Maps embed aligned
    # with the same owner-confirmed Youngstown address used by PostalAddress JSON-LD.
    for page in html_files:
        page_text = page.read_text(encoding="utf-8", errors="replace")
        if "748 Greyhound" in page_text and EXPECTED_VISIBLE_ADDRESS not in page_text:
            errors.append(
                f"{page.relative_to(ROOT)}: business address must use {EXPECTED_VISIBLE_ADDRESS}"
            )
    home_audit = audits.get((ROOT / "index.html").resolve())
    if home_audit:
        if EXPECTED_VISIBLE_ADDRESS not in home_audit.raw_html:
            errors.append(f"index.html: display the verified business address {EXPECTED_VISIBLE_ADDRESS}")
        map_embeds = [
            value for kind, value in home_audit.refs
            if kind == "src" and "maps.google.com/maps?q=" in value
        ]
        if not any(
            "Bowden+Heavy+Duty" in value
            and "748+Greyhound+Ln" in value
            and "Youngstown" in value
            and "32466" in value
            and "output=embed" in value
            for value in map_embeds
        ):
            errors.append("index.html: embed the Bowden Heavy Duty Google Maps business location at its verified address")
        profile_url = "https://share.google/kUio5qlikarwmNVI3"
        review_url = "https://g.page/r/CVWGVFjChJe6EBM/review"
        if profile_url not in home_audit.raw_html:
            errors.append("index.html: include the agency-confirmed Google Business Profile share URL")
        home_hrefs = {value for kind, value in home_audit.refs if kind == "href"}
        if profile_url not in home_hrefs:
            errors.append("index.html: Google Maps/profile CTA must use the agency-confirmed Business Profile share URL")
        if f'"hasMap": "{profile_url}"' not in home_audit.raw_html:
            errors.append("index.html: hasMap must use the agency-confirmed Google Business Profile share URL")
        if "https://www.google.com/search?q=bowden+heavy+duty+reviews" in home_audit.raw_html:
            errors.append("index.html: replace the generic Google review search with the direct review link")
        if "review-stars" in home_audit.raw_html or "Google review · 5 stars" in home_audit.raw_html:
            errors.append("index.html: do not publish reviewer star ratings until the source rating for each quote is verified")
        review_audit = audits.get((ROOT / "reviews.html").resolve())
        review_hrefs = {value for kind, value in review_audit.refs if kind == "href"} if review_audit else set()
        if review_url not in {value for kind, value in home_audit.refs if kind == "href"}:
            errors.append("index.html: review CTA must use the agency-confirmed direct Google review URL")
        if review_url not in review_hrefs:
            errors.append("reviews.html: review CTA must use the agency-confirmed direct Google review URL")
        if "https://www.google.com/search?q=bowden+heavy+duty+reviews" in (review_audit.raw_html if review_audit else ""):
            errors.append("reviews.html: replace the generic Google review search with the direct review link")
        if not review_audit or not re.search(r'<div class="review-search-panel" data-review-search hidden>', review_audit.raw_html):
            errors.append("reviews.html: review search must remain hidden when JavaScript is unavailable")
        if review_audit and len(re.findall(r'<article class="review-full-card">', review_audit.raw_html)) < 25:
            errors.append("reviews.html: preserve all 25 customer review excerpts while adding search")
        if not review_audit or "data-review-grid" not in review_audit.raw_html or "data-review-search-clear" not in review_audit.raw_html:
            errors.append("reviews.html: search enhancement must retain its grid and clear control")

        for stale_coverage_claim in ("~100 mi", "Approx. service radius", "Counties covered"):
            if stale_coverage_claim in home_audit.raw_html:
                errors.append(f"index.html: remove the unverified homepage coverage statistic: {stale_coverage_claim}")
        if not re.search(
            r'<div class="work-band-stats">.*?<strong>24/7</strong>.*?Breakdown dispatch.*?'
            r'<strong>I-10</strong>.*?Pensacola to Tallahassee.*?'
            r'<strong>Call</strong>.*?Confirm availability &amp; ETA',
            home_audit.raw_html,
            flags=re.S,
        ):
            errors.append("index.html: work-band stats must use the owner-confirmed I-10 route and dispatch-confirmed availability/ETA copy")

        route_stamp_pos = home_audit.raw_html.find('class="hero-route-stamp"')
        hero_text_start = home_audit.raw_html.find('<div class="hero-text">')
        hero_badge_pos = home_audit.raw_html.find('class="hero-badge"')
        hero_visual_pos = home_audit.raw_html.find('<div class="hero-visual">')
        if not (hero_text_start < route_stamp_pos < hero_badge_pos < hero_visual_pos):
            errors.append("index.html: service-area route chip must stay aligned in the hero text column, ahead of the dispatch badge")

    # Guard the core static routes against accidental removal or blank stubs.
    critical_main_markers = {
        "index.html": "24/7 Mobile",
        "services.html": "Our Services",
        "repairs.html": "Technical Services",
        "careers.html": "Careers",
        "fleet.html": "Keep your fleet working.",
        "services/truck-lockout-assistance.html": "24/7 Truck &amp; Trailer Lockout Assistance",
    }
    for relative_path, marker in critical_main_markers.items():
        page_path = ROOT / relative_path
        if not page_path.is_file():
            errors.append(f"{relative_path}: required GitHub Pages route is missing")
            continue
        page_text = page_path.read_text(encoding="utf-8", errors="replace")
        main_match = re.search(r"<main\b[^>]*>(.*?)</main\s*>", page_text, flags=re.I | re.S)
        if not main_match:
            errors.append(f"{relative_path}: required main landmark is missing")
        elif marker.casefold() not in main_match.group(1).casefold():
            errors.append(f"{relative_path}: expected main-page content marker is missing: {marker}")

    home_audit = audits.get((ROOT / "index.html").resolve())
    if home_audit:
        home_hrefs = {value for kind, value in home_audit.refs if kind == "href"}
        for required_route in ("/services", "/repairs", "/about", "/careers", "/fleet", "/contact", "/contact#service-form"):
            if required_route not in home_hrefs:
                errors.append(f"index.html: must link to {required_route}")
        for moved_id in ("about", "booking-wizard", "booking-form"):
            if moved_id in home_audit.ids:
                errors.append(f"index.html: #{moved_id} was moved off the homepage and must not reappear")

        home_images: dict[str, list[dict[str, str | None]]] = {}
        home_first_image_index: dict[str, int] = {}
        for image_index, image in enumerate(home_audit.images):
            image_src = image.get("src")
            if image_src:
                home_images.setdefault(image_src, []).append(image)
                home_first_image_index.setdefault(image_src, image_index)
        service_card_images = (
            "/assets/photos/work/work-011-md.webp",
            "/assets/photos/work/work-008-md.webp",
            "/assets/photos/shop/shop-009.webp",
            "/assets/photos/work/work-005-md.webp",
            "/assets/photos/roadside/mobile-team.webp",
            "/assets/photos/field/engine-bay-battery-check.webp",
        )
        work_band_photo_index = home_first_image_index.get("/assets/photos/work/work-003-md.webp")
        service_card_positions: list[int] = []
        for image_src in service_card_images:
            image_position = home_first_image_index.get(image_src)
            if image_position is None:
                errors.append(f"index.html: required homepage service-card image is missing: {image_src}")
            elif work_band_photo_index is not None and image_position >= work_band_photo_index:
                errors.append(f"index.html: service-card image must appear before the work gallery band: {image_src}")
            else:
                service_card_positions.append(image_position)
        if service_card_positions != sorted(service_card_positions):
            errors.append("index.html: homepage service-card photos must remain in the expected order")
        priority_images = (
            "/assets/photos/shop/shop-002.webp",
            "/assets/photos/work/work-011-md.webp",
            "/assets/photos/work/work-008-md.webp",
        )
        for image_src in priority_images:
            occurrences = home_images.get(image_src, [])
            image = occurrences[0] if occurrences else None
            if image and image.get("loading") != "eager":
                errors.append(f"index.html: priority homepage image must remain loading=eager: {image_src}")
        hero_occurrences = home_images.get("/assets/photos/shop/shop-002.webp", [])
        hero_image = hero_occurrences[0] if hero_occurrences else None
        if hero_image and hero_image.get("fetchpriority") != "high":
            errors.append("index.html: hero photo must retain fetchpriority=high")
        home_srcsets = {
            fields[0]
            for kind, value in home_audit.refs if kind in {"srcset", "imagesrcset"}
            for candidate in value.split(",")
            if (fields := candidate.strip().split())
        }
        responsive_hero = "/assets/photos/shop/responsive/shop-002-600.webp"
        mobile_hero = "/assets/photos/shop/responsive/shop-002-800.webp"
        for candidate in (responsive_hero, mobile_hero):
            if candidate not in home_srcsets:
                errors.append(f"index.html: responsive hero candidate is missing from srcset: {candidate}")
        hero_sizes = re.search(r'<img\b[^>]*src="/assets/photos/shop/shop-002\.webp"[^>]*\bsizes="([^"]+)"', home_audit.raw_html)
        preload_sizes = re.search(r'<link\b[^>]*as="image"[^>]*href="/assets/photos/shop/shop-002\.webp"[^>]*\bimagesizes="([^"]+)"', home_audit.raw_html)
        if not hero_sizes or not preload_sizes or hero_sizes.group(1) != preload_sizes.group(1) or "100vw" not in hero_sizes.group(1):
            errors.append("index.html: hero image and preload sizes must match and use the full viewport for the desktop backdrop")
        critical_webps = (*service_card_images, "/assets/photos/shop/shop-002.webp", responsive_hero, mobile_hero)
        for image_src in critical_webps:
            asset_path = ROOT / image_src.lstrip("/")
            try:
                with asset_path.open("rb") as image_file:
                    signature = image_file.read(12)
            except OSError as exc:
                errors.append(f"index.html: cannot read critical image {image_src}: {exc}")
                continue
            riff_size = int.from_bytes(signature[4:8], "little") if len(signature) >= 8 else 0
            if (
                len(signature) < 12
                or signature[:4] != b"RIFF"
                or signature[8:12] != b"WEBP"
                or riff_size + 8 > asset_path.stat().st_size
            ):
                errors.append(f"index.html: critical image is not a complete WebP container: {image_src}")

    unique_titles: dict[str, Path] = {}
    unique_descriptions: dict[str, Path] = {}
    unique_canonicals: dict[str, Path] = {}
    required_social = (
        "og:title", "og:description", "og:url", "og:image",
        "twitter:card", "twitter:title", "twitter:description", "twitter:image",
    )
    for page in html_files:
        page_audit = audits[page.resolve()]
        relative = page.relative_to(ROOT)
        if len(page_audit.titles) != 1 or not page_audit.titles[0]:
            errors.append(f"{relative}: expected exactly one non-empty page title")
        if len(page_audit.metadata.get("description", [])) != 1 or not page_audit.metadata["description"][0].strip():
            errors.append(f"{relative}: expected exactly one non-empty meta description")

        for image_number, image in enumerate(page_audit.images, start=1):
            src = image.get("src", "(missing src)")
            if "alt" not in image:
                errors.append(f"{relative}: image {image_number} ({src}) is missing alt text")
            elif not str(image.get("alt") or "").strip():
                # Bing Webmaster Tools reports empty alt attributes as missing.
                errors.append(f"{relative}: image {image_number} ({src}) has empty alt text")
            for dimension in ("width", "height"):
                value = image.get(dimension, "")
                if not value or not value.isdigit() or int(value) <= 0:
                    errors.append(f"{relative}: image {image_number} ({src}) needs a positive {dimension}")
            if image.get("loading") not in {"lazy", "eager"}:
                errors.append(f"{relative}: image {image_number} ({src}) needs loading=lazy or loading=eager")
            if image.get("decoding") != "async":
                errors.append(f"{relative}: image {image_number} ({src}) needs decoding=async")

        is_noindex = any(
            "noindex" in re.split(r"[\s,]+", directive.lower())
            for directive in page_audit.robots
        )
        if is_noindex:
            continue

        title = page_audit.titles[0].strip() if page_audit.titles else ""
        description = page_audit.metadata.get("description", [""])[0].strip()
        if not 30 <= len(title) <= 70:
            errors.append(f"{relative}: indexable title should be 30–70 characters (got {len(title)})")
        if not 120 <= len(description) <= 170:
            errors.append(f"{relative}: indexable meta description should be 120–170 characters (got {len(description)})")
        for label, value, seen in (
            ("title", title, unique_titles),
            ("meta description", description, unique_descriptions),
        ):
            if value in seen:
                errors.append(f"{relative}: duplicate indexable {label} also used by {seen[value].relative_to(ROOT)}")
            elif value:
                seen[value] = page

        if len(page_audit.canonicals) != 1:
            errors.append(f"{relative}: indexable page must have exactly one canonical URL")
        else:
            canonical = page_audit.canonicals[0]
            parsed_canonical = urlsplit(canonical)
            if (
                (parsed_canonical.scheme.lower(), parsed_canonical.netloc.lower()) != EXPECTED_CANONICAL_ORIGIN
                or parsed_canonical.query
                or parsed_canonical.fragment
            ):
                errors.append(f"{relative}: canonical must use the configured HTTPS site origin")
            expected_path = "/" + relative.as_posix()
            if relative.name == "index.html":
                expected_path = expected_path.removesuffix("index.html")
            else:
                expected_path = expected_path.removesuffix(".html")  # canonical URLs are extensionless
            if parsed_canonical.path != expected_path:
                errors.append(f"{relative}: canonical must use the exact static route {expected_path}")
            if canonical in unique_canonicals:
                errors.append(f"{relative}: duplicate indexable canonical also used by {unique_canonicals[canonical].relative_to(ROOT)}")
            else:
                unique_canonicals[canonical] = page
            if page_audit.metadata.get("og:url", [None])[0] != canonical:
                errors.append(f"{relative}: og:url must match the canonical URL")

        for key in required_social:
            if len(page_audit.metadata.get(key, [])) != 1 or not page_audit.metadata[key][0].strip():
                errors.append(f"{relative}: indexable page needs exactly one non-empty {key} tag")
        for key in ("og:image", "twitter:image"):
            image_url = urlsplit(page_audit.metadata.get(key, [""])[0])
            if image_url.scheme.lower() != "https" or not image_url.netloc:
                errors.append(f"{relative}: {key} must be an absolute HTTPS URL")

    sitemap = ROOT / "sitemap.xml"
    try:
        sitemap_root = ET.parse(sitemap).getroot()
        if not sitemap_root.tag.endswith("urlset"):
            errors.append("sitemap.xml: expected a urlset document")
        sitemap_urls = [node.text.strip() for node in sitemap_root.iter() if node.tag.endswith("loc") and node.text]
    except (ET.ParseError, OSError) as exc:
        errors.append(f"sitemap.xml: cannot parse XML: {exc}")
        sitemap_urls = []

    for alias, target in static_redirects.items():
        alias_path = ROOT / alias
        alias_text = alias_path.read_text(encoding="utf-8", errors="replace") if alias_path.is_file() else ""
        alias_audit = audits.get(alias_path.resolve())
        if not alias_path.is_file():
            errors.append(f"{alias}: static redirect alias is missing")
            continue
        if not alias_audit or not any(
            "noindex" in re.split(r"[\s,]+", directive.lower())
            for directive in alias_audit.robots
        ):
            errors.append(f"{alias}: static redirect alias must be noindex")
        if f'content="0; url={target}"' not in alias_text:
            errors.append(f"{alias}: static redirect must refresh to {target}")
        if f'href="{target}"' not in alias_text:
            errors.append(f"{alias}: static redirect needs a fallback link to {target}")
        alias_hrefs = {
            value for kind, value in (alias_audit.refs if alias_audit else [])
            if kind == "href"
        }
        if "tel:+18507408081" not in alias_hrefs or "(850) 740-8081" not in alias_text:
            errors.append(
                f"{alias}: static redirect alias needs a visible dispatch phone fallback"
            )
        old_url = f"https://bowdenheavyduty.com/{alias}"
        if old_url in sitemap_urls:
            errors.append(f"sitemap.xml: redirect alias must be excluded: {old_url}")

    duplicate_sitemap_urls = sorted(url for url, count in Counter(sitemap_urls).items() if count > 1)
    if duplicate_sitemap_urls:
        errors.append("sitemap.xml: duplicate URLs: " + ", ".join(duplicate_sitemap_urls))
    missing_sitemap_urls = sorted(set(unique_canonicals) - set(sitemap_urls))
    if missing_sitemap_urls:
        errors.append("sitemap.xml: missing indexable canonical URLs: " + ", ".join(missing_sitemap_urls))

    home_audit = audits.get((ROOT / "index.html").resolve())
    canonical_origin: tuple[str, str] | None = None
    home_canonicals = home_audit.canonicals if home_audit else []
    if len(home_canonicals) != 1:
        errors.append("index.html: expected exactly one canonical URL for sitemap validation")
    else:
        home_canonical = urlsplit(home_canonicals[0])
        if home_canonical.scheme.lower() != "https" or not home_canonical.netloc or home_canonical.query or home_canonical.fragment:
            errors.append("index.html: canonical URL must be an absolute HTTPS URL without query or fragment")
        else:
            canonical_origin = (home_canonical.scheme.lower(), home_canonical.netloc.lower())
            if canonical_origin != EXPECTED_CANONICAL_ORIGIN:
                errors.append(
                    "index.html: canonical origin must remain https://bowdenheavyduty.com"
                )

    for sitemap_url in sitemap_urls:
        parsed_url = urlsplit(sitemap_url)
        if parsed_url.scheme.lower() != "https" or not parsed_url.netloc:
            errors.append(f"sitemap.xml: URL must be absolute HTTPS: {sitemap_url}")
            continue
        if canonical_origin and (parsed_url.scheme.lower(), parsed_url.netloc.lower()) != canonical_origin:
            errors.append(f"sitemap.xml: URL is outside the homepage canonical origin: {sitemap_url}")
        if parsed_url.query or parsed_url.fragment:
            errors.append(f"sitemap.xml: canonical URLs must not include query strings or fragments: {sitemap_url}")
        try:
            result = local_target(ROOT / "index.html", parsed_url.path or "/")
        except ValueError as exc:
            errors.append(f"sitemap.xml: {exc}")
            continue
        if result is None or not result[0].is_file():
            errors.append(f"sitemap.xml: missing local target for {sitemap_url}")
            continue

        target, _ = result
        page_audit = audits.get(target)
        if target.suffix.lower() != ".html" or page_audit is None:
            errors.append(f"sitemap.xml: URL does not resolve to an audited HTML page: {sitemap_url}")
            continue
        if len(page_audit.canonicals) != 1:
            errors.append(f"{target.relative_to(ROOT)}: expected exactly one canonical URL")
        elif page_audit.canonicals[0] != sitemap_url:
            errors.append(f"sitemap.xml: canonical mismatch for {sitemap_url} (page says {page_audit.canonicals[0]})")
        if any("noindex" in re.split(r"[\s,]+", content) for content in page_audit.robots):
            errors.append(f"sitemap.xml: noindex page must be excluded: {sitemap_url}")

    robots_file = ROOT / "robots.txt"
    robots_text = robots_file.read_text(encoding="utf-8", errors="replace") if robots_file.exists() else ""
    sitemap_lines = [
        line.split(":", 1)[1].strip()
        for line in robots_text.splitlines()
        if line.strip().lower().startswith("sitemap:")
    ]
    valid_sitemap_line = any(
        (parts := urlsplit(line)).scheme.lower() == "https"
        and parts.path == "/sitemap.xml"
        and not parts.query
        and not parts.fragment
        and (canonical_origin is None or (parts.scheme.lower(), parts.netloc.lower()) == canonical_origin)
        for line in sitemap_lines
    )
    if not valid_sitemap_line:
        errors.append("robots.txt: missing canonical HTTPS Sitemap URL ending in /sitemap.xml")

    robots = RobotFileParser()
    robots.parse(robots_text.splitlines())
    for canonical in unique_canonicals:
        if not robots.can_fetch("Googlebot", canonical):
            errors.append(f"robots.txt: Googlebot must be allowed to crawl {canonical}")

    indexnow_keys = find_keys()
    if len(indexnow_keys) != 1:
        errors.append(
            "IndexNow: expected one root <key>.txt file containing exactly its own name "
            f"(no extra spaces or newline); found {len(indexnow_keys)}"
        )

    thanks_audit = audits.get((ROOT / "thanks.html").resolve())
    if not thanks_audit or not any("noindex" in re.split(r"[\s,]+", content) for content in thanks_audit.robots):
        errors.append("thanks.html: expected a robots/googlebot noindex meta tag")
    if any(urlsplit(url).path.rstrip("/").endswith("/thanks") for url in sitemap_urls):
        errors.append("sitemap.xml: thanks.html must remain excluded (noindex)")

    # GitHub Pages ignores Cloudflare/Netlify `_redirects` and `_headers` files.
    # The reference pass above therefore requires internal links and asset URLs
    # to map directly to real files or directory index files in this repository.

    responsive_dir = ROOT / "assets/photos/shop/responsive"
    responsive_assets = set(responsive_dir.glob("*.webp")) if responsive_dir.is_dir() else set()
    referenced_responsive: set[Path] = set()
    for page, audit in audits.items():
        for kind, value in audit.refs:
            if kind not in {"srcset", "imagesrcset"}:
                continue
            for candidate in value.split(","):
                fields = candidate.strip().split()
                if not fields:
                    continue
                try:
                    result = local_target(page, fields[0])
                except ValueError:
                    continue  # The normal reference pass already reports this.
                if result and result[0] in responsive_assets:
                    referenced_responsive.add(result[0])
    unused_responsive = sorted(str(path.relative_to(ROOT)) for path in responsive_assets - referenced_responsive)
    if unused_responsive:
        errors.append("unreferenced responsive images: " + ", ".join(unused_responsive))

    # Guardrails for the previously audited safety fixes: don't silently restore
    # stale coverage, estimate, or dispatch promises while changing site content.
    guardrails = {
        "index.html": ("straight-line distance to an estimated ZIP-code location", "Then review your estimate"),
        "contact.html": ("straight-line distance to an estimated ZIP-code location", "Then review your estimate"),
    }
    for relative_path, (required_phrase, forbidden_phrase) in guardrails.items():
        text = (ROOT / relative_path).read_text(encoding="utf-8", errors="replace")
        page_audit = audits.get((ROOT / relative_path).resolve())
        if required_phrase not in text:
            errors.append(f"{relative_path}: missing coverage caveat")
        if forbidden_phrase in text:
            errors.append(f"{relative_path}: stale estimate promise has returned")
        noscript_text = " ".join(page_audit.noscript_text) if page_audit else ""
        if not page_audit or "tel:+18507408081" not in page_audit.noscript_phones:
            errors.append(f"{relative_path}: no-JavaScript fallback must link to dispatch by phone")
        if relative_path == "contact.html":
            if "The online service request requires JavaScript" not in noscript_text:
                errors.append(f"{relative_path}: missing no-JavaScript booking-form explanation")
            noscript_rules = re.sub(r"\s+", "", noscript_text).lower()
            if "#booking-wizard{display:none!important}" not in noscript_rules:
                errors.append(f"{relative_path}: hide the JavaScript-only booking wizard when scripts are disabled")
            if 'id="booking-wizard" data-step="0" hidden' not in text:
                errors.append(f"{relative_path}: keep the booking wizard hidden until its enhancement script is ready")
            booking_js = (ROOT / "assets/booking.js").read_text(encoding="utf-8", errors="replace")
            if "wizard.hidden = false" not in booking_js:
                errors.append("assets/booking.js: reveal the booking wizard only after initialization")

    shared_subpages = (
        "services/mobile-truck-repair.html",
        "repairs/diagnostics-electrical-repair.html",
        "services/auto-repair.html",
    )
    for relative_path in shared_subpages:
        text = (ROOT / relative_path).read_text(encoding="utf-8", errors="replace")
        for marker in ("bhd:coverage-card:start", "bhd:dispatch-steps:start"):
            if marker not in text:
                errors.append(f"{relative_path}: missing shared component marker {marker}")
        for stale_copy in ("give you a dispatch time", "No surprises"):
            if stale_copy in text:
                errors.append(f"{relative_path}: remove unsupported dispatch/pricing promise: {stale_copy}")

    for relative_path in ("index.html", "contact.html", "service-area.html"):
        text = (ROOT / relative_path).read_text(encoding="utf-8", errors="replace")
        if 'id="coverage-estimate-disclaimer"' not in text:
            errors.append(f"{relative_path}: ZIP output must include a persistent estimate disclaimer")
        if 'aria-describedby="coverage-result coverage-estimate-disclaimer"' not in text:
            errors.append(f"{relative_path}: ZIP input must describe both the result and estimate disclaimer")
        if "bhd:site-config:start" not in text:
            errors.append(f"{relative_path}: ZIP estimator must read the shared site config")

    main_js = (ROOT / "assets/main.js").read_text(encoding="utf-8", errors="replace")
    for relative_path in ("index.html", "contact.html", "service-area.html"):
        estimator_source = (ROOT / relative_path).read_text(encoding="utf-8", errors="replace")
        if not re.search(r'<form class="coverage-form"[^>]*\bhidden>', estimator_source):
            errors.append(f"{relative_path}: keep the ZIP estimator hidden until its enhancement is ready")
    if main_js.count("coverageForm.hidden = false") != 2:
        errors.append("assets/main.js: reveal the ZIP estimator only after installing its submit handler")
    style_path = ROOT / "assets/style.css"
    style_css = style_path.read_text(encoding="utf-8", errors="replace")
    for scene in sorted(page_hero_scenes):
        if f'.page-hero-bg[data-scene="{scene}"]' not in style_css and scene != "truck":
            errors.append(f"assets/style.css: page hero photo scene has no background mapping ({scene})")
    mobile_hero_scenes = {
        scene
        for scene, _ in re.findall(
            r'\.page-hero-bg\[data-scene="([^"]+)"\]\s*\{[^}]*--page-hero-photo:\s*url\("([^"]+)"\)',
            hero_mobile_css(style_css),
        )
    }
    missing_mobile_hero_scenes = sorted(page_hero_scenes - mobile_hero_scenes)
    if missing_mobile_hero_scenes:
        errors.append(
            "assets/style.css: page hero scene(s) missing small-screen photo mapping: "
            + ", ".join(missing_mobile_hero_scenes)
        )
    route_chip_rule = re.search(r"\.hero-route-stamp\s*\{([^}]*)\}", style_css, flags=re.S)
    if not route_chip_rule or not re.search(r"position\s*:\s*relative\b", route_chip_rule.group(1)):
        errors.append("assets/style.css: service-area route chip must remain in the hero text flow, not pinned to the viewport edge")
    for match in CSS_URL_RE.finditer(style_css):
        add_local_reference_errors(style_path, "CSS url", match.group(2), audits, errors)
    for page in html_files:
        page_text = page.read_text(encoding="utf-8", errors="replace")
        for match in CSS_URL_RE.finditer(page_text):
            add_local_reference_errors(page, "inline CSS url", match.group(2), audits, errors)
    css_colors = {
        name: re.findall(rf"--{re.escape(name)}\s*:\s*(#[0-9a-fA-F]{{6}})\b", style_css)
        for name in ("red", "red-dark", "bg", "surface", "surface-2", "white")
    }
    contrast_pairs = (("red", "bg"), ("red", "surface"), ("red", "surface-2"), ("red-dark", "white"))
    for foreground_name, background_name in contrast_pairs:
        foreground_values = css_colors[foreground_name]
        background_values = css_colors[background_name]
        if not foreground_values or not background_values:
            errors.append(f"assets/style.css: missing color token for contrast check ({foreground_name}/{background_name})")
        elif contrast_ratio(foreground_values[-1], background_values[-1]) < 4.5:
            errors.append(f"assets/style.css: {foreground_name} on {background_name} is below 4.5:1 text contrast")
    if "reveal-enabled" in main_js or "reveal-enabled" in style_css:
        errors.append("scroll-reveal code must not hide page content behind JavaScript/observer state")
    if "img.alt = caption || '';" not in main_js:
        errors.append("photo lightbox must expose the active photo caption as its image alternative")
    if re.search(r"\.page-hero-content[^{}]*\{[^}]*animation\s*:", style_css, flags=re.S):
        errors.append("subpage hero content must not depend on an opacity entrance animation")
    nav_focus_rule = re.search(r"\.site-header\s+\.nav-links\s+a:focus-visible\s*\{([^}]*)\}", style_css, flags=re.S)
    if not nav_focus_rule or not re.search(r"outline-offset\s*:\s*-\d+px", nav_focus_rule.group(1)) or not re.search(r"box-shadow\s*:\s*none", nav_focus_rule.group(1)):
        errors.append("assets/style.css: sticky-header navigation focus rings must stay inset and avoid viewport-edge clipping")
    coverage_rule = re.search(r"\.coverage-result\s*\{([^}]*)\}", style_css, flags=re.S)
    if coverage_rule and re.search(r"opacity\s*:\s*0\b", coverage_rule.group(1)):
        errors.append("ZIP coverage guidance must remain visible before a lookup is submitted")
    if re.search(r"\.work-item:nth-child\(n\+5\)[^{]*\{\s*display\s*:\s*none", style_css):
        errors.append("mobile layout must not silently hide the later homepage work photos")
    gallery_caption_rule = re.search(r"\.gallery-card-overlay\s*\{([^}]*)\}", style_css, flags=re.S)
    if not gallery_caption_rule or not re.search(r"opacity\s*:\s*1\b", gallery_caption_rule.group(1)):
        errors.append("photo captions must remain visible without hover")
    for zip_code in ("32578", "32536", "32501", "32301", "32304", "32327", "36301"):
        if re.search(rf"['\"]{zip_code}['\"]\s*:", main_js):
            errors.append(f"assets/main.js: unapproved ZIP {zip_code} is in the lookup")
    for obsolete in ("navigator.geolocation", "bowdenPrefillBooking"):
        if obsolete.lower() in main_js.lower():
            errors.append(f"assets/main.js: obsolete GPS/triage code found ({obsolete})")

    article_cta_targets = {
        "articles/dot-inspection-requirements-every-fleet-manager-should-know.html": ("tel:+18507408081", "/contact?service=dot-inspection#service-form"),
        "articles/signs-your-automobile-has-an-engine-performance-issue.html": ("tel:+18507408081", "/contact?service=diesel-repair#service-form"),
        "articles/whats-causing-weak-airflow-in-your-semi-trucks-hvac-system.html": ("tel:+18507408081", "/contact?service=diesel-repair#service-form"),
        "articles/when-should-you-call-roadside-services-for-suspension-problems.html": ("tel:+18507408081", "/contact?service=emergency-roadside#service-form"),
        "articles/mobile-diesel-mechanic-roadside-call.html": ("tel:+18507408081", "/contact?service=diesel-repair#service-form"),
        "articles/mobile-diesel-repair-cost-factors.html": ("tel:+18507408081", "/contact?service=diesel-repair#service-form"),
        "articles/diesel-fault-codes-explained.html": ("tel:+18507408081", "/contact?service=diesel-repair#service-form"),
        "articles/semi-truck-overheating-on-i-10.html": ("tel:+18507408081", "/repairs/coolant-system-repair"),
        "articles/fleet-preventive-maintenance-vs-breakdown-repair.html": ("tel:+18507408081", "/fleet"),
        "articles/what-to-do-when-your-semi-breaks-down-on-i-10.html": ("tel:+18507408081", "/contact?service=emergency-roadside#service-form"),
    }
    article_cta_pattern = re.compile(r'<a\s+href="([^"]+)"\s+class="btn btn-(?:primary|outline) btn-lg">')
    for relative_path, expected_targets in article_cta_targets.items():
        article_source = (ROOT / relative_path).read_text(encoding="utf-8", errors="replace")
        article_ctas = set(article_cta_pattern.findall(article_source))
        for expected_target in expected_targets:
            if expected_target not in article_ctas:
                errors.append(f"{relative_path}: service CTA row must lead directly to {expected_target}")
    # Floor for any article NOT pinned above: every published article must still
    # carry the dispatch call CTA and at least one outline next-step CTA.
    article_paths = sorted((ROOT / "articles").glob("*.html"))
    for article_path in article_paths:
        if article_path.name == "index.html":
            continue
        rel_art = article_path.relative_to(ROOT).as_posix()
        if rel_art in article_cta_targets:
            continue
        if rel_art in static_redirects:
            continue  # noindex legacy aliases are not articles
        article_source = article_path.read_text(encoding="utf-8", errors="replace")
        article_ctas = set(article_cta_pattern.findall(article_source))
        if "tel:+18507408081" not in article_ctas:
            errors.append(f"{rel_art}: article must carry the 24/7 dispatch call CTA (btn-lg)")
        if not article_ctas - {"tel:+18507408081"}:
            errors.append(f"{rel_art}: article must carry an outline next-step CTA (btn-lg)")

    conversion_pages = {
        "services/dot-inspection.html": "DOT inspection",
        "services/preventive-maintenance.html": "preventive maintenance",
        "services/rv-repair.html": "RV repair",
    }
    for relative_path, label in conversion_pages.items():
        page_audit = audits.get((ROOT / relative_path).resolve())
        hrefs = {value for kind, value in page_audit.refs if kind == "href"} if page_audit else set()
        if "tel:+18507408081" not in hrefs:
            errors.append(f"{relative_path}: {label} page must provide a direct dispatch call link")
        if "/contact#service-form" not in hrefs:
            errors.append(f"{relative_path}: {label} page must link to the service request form")

    wizard_source = (ROOT / "contact.html").read_text(encoding="utf-8", errors="replace")
    if '<option value="truck-trailer-lockout">Truck &amp; Trailer Lockout Assistance</option>' not in wizard_source:
        errors.append("contact.html: service-request wizard must offer a dedicated truck/trailer lockout option")

    fleet_audit = audits.get((ROOT / "fleet.html").resolve())
    if not fleet_audit or "fleet-account-form" not in fleet_audit.ids:
        errors.append("fleet.html: fleet inquiry form target is missing")
    elif "tel:+18507408081" not in {value for kind, value in fleet_audit.refs if kind == "href"}:
        errors.append("fleet.html: fleet inquiry page must provide a direct dispatch call link")
    fleet_source = (ROOT / "fleet.html").read_text(encoding="utf-8", errors="replace")
    if '<noscript><style>#fleet-account-form{display:none!important}</style></noscript>' not in fleet_source:
        errors.append("fleet.html: hide the JavaScript-only fleet form when scripts are unavailable")
    if 'id="fleet-account-form" class="fleet-account-form" novalidate hidden' not in fleet_source:
        errors.append("fleet.html: keep the fleet form hidden until its enhancement script is ready")
    fleet_js = (ROOT / "assets/fleet.js").read_text(encoding="utf-8", errors="replace")
    if "form.hidden = false" not in fleet_js:
        errors.append("assets/fleet.js: reveal the fleet form only after installing its submit handler")
    fleet_form_end = fleet_source.find('</form>')
    fleet_fallback = fleet_source.find('<noscript><p class="form-note">The online application requires JavaScript.')
    if fleet_form_end < 0 or fleet_fallback <= fleet_form_end:
        errors.append("fleet.html: keep the no-JavaScript dispatch fallback outside the hidden form")
    dispatch_source = (ROOT / "dispatch.html").read_text(encoding="utf-8", errors="replace")
    if '<form id="dispatch-pin-form" method="post" novalidate>' not in dispatch_source:
        errors.append("dispatch.html: the PIN form must use POST rather than exposing the PIN in a GET query")
    dispatch_css = (ROOT / "assets/dispatch.css").read_text(encoding="utf-8", errors="replace")
    if ".dispatch-guard[hidden]" not in dispatch_css or ".dispatch-dashboard[hidden]" not in dispatch_css:
        errors.append("assets/dispatch.css: hidden PIN guard and dashboard states must override display rules")

    roadside_text = (ROOT / "services/roadside-assistance.html").read_text(encoding="utf-8", errors="replace")
    if "realistic arrival window" in roadside_text.lower():
        errors.append("services/roadside-assistance.html: unapproved arrival-window promise has returned")
    if "lockout assistance" not in roadside_text.lower() or "do you offer truck lockout assistance?" not in roadside_text.lower():
        errors.append("services/roadside-assistance.html: truck lockout service must remain directly discoverable with a matching FAQ")
    roadside_audit = audits.get((ROOT / "services/roadside-assistance.html").resolve())
    lockout_path = ROOT / "services/truck-lockout-assistance.html"
    if not lockout_path.is_file():
        errors.append("services/truck-lockout-assistance.html: dedicated truck lockout page is missing")
    else:
        lockout_text = lockout_path.read_text(encoding="utf-8", errors="replace")
        lockout_audit = audits.get(lockout_path.resolve())
        lockout_hrefs = {value for kind, value in lockout_audit.refs if kind == "href"} if lockout_audit else set()
        if "lockout assistance" not in lockout_text.lower() or "truck lockout questions" not in lockout_text.lower():
            errors.append("services/truck-lockout-assistance.html: dedicated lockout page must include clear service copy and matching FAQ")
        for target in ("tel:+18507408081", "/contact?service=truck-trailer-lockout#service-form", "/services/roadside-assistance"):
            if target not in lockout_hrefs:
                errors.append(f"services/truck-lockout-assistance.html: must link to {target}")
        if "/services/truck-lockout-assistance" not in {value for kind, value in (roadside_audit.refs if roadside_audit else [])}:
            errors.append("services/roadside-assistance.html: must link to the dedicated truck lockout page")
        services_index = audits.get((ROOT / "services.html").resolve())
        if "/services/truck-lockout-assistance" not in {value for kind, value in (services_index.refs if services_index else [])}:
            errors.append("services.html: must link to the dedicated truck lockout page")
    roadside_schema = []
    if roadside_audit:
        for block in roadside_audit.json_ld:
            try:
                roadside_schema.append(json.loads(block))
            except json.JSONDecodeError:
                continue  # The JSON-LD validation pass reports malformed blocks.
    area_names = set()
    for block in roadside_schema:
        nodes = block.get("@graph", []) if isinstance(block, dict) else []
        for node in nodes:
            if isinstance(node, dict) and node.get("@type") == "Service":
                area_names.update(
                    place.get("name") for place in node.get("areaServed", [])
                    if isinstance(place, dict) and isinstance(place.get("name"), str)
                )
    confirmed_route_areas = {"Pensacola", "Tallahassee", "Cottondale", "Grand Ridge", "Ponce de Leon"}
    if not confirmed_route_areas.issubset(area_names):
        errors.append("services/roadside-assistance.html: Service schema must include the owner-confirmed route communities")
    # Owner direction: DPF services and regeneration/filter wording are removed.
    # Keep EGR diagnostics and repair without reintroducing DPF through copy,
    # metadata, JSON-LD, drafts, or the crawler summary.
    dpf_wording = re.compile(
        r"\bDPF\b|\b(?:diesel[\s-]+)?particulate[\s-]+filters?\b|\bregen(?:eration)?\b",
        flags=re.I,
    )
    for relative_path in [*(str(page.relative_to(ROOT)) for page in html_files), "llms.txt"]:
        content = (ROOT / relative_path).read_text(encoding="utf-8", errors="replace")
        if dpf_wording.search(content):
            errors.append(f"{relative_path}: remove DPF and regeneration wording; retain EGR-only diagnostics and repair")
    # APPROVAL-HOLD.md: military / first-responder / owner-operator discount
    # eligibility claims were removed sitewide and remain unapproved. They
    # leaked back into contact/services copy once (2026-12-31 audit) — keep
    # them out until the owner approves written offer terms.
    discount_wording = re.compile(
        r"(?:owner[\s-]operator|military|first[\s-]responder)[^.\n]{0,60}discount"
        r"|discount[^.\n]{0,60}(?:owner[\s-]operator|military|first[\s-]responder)",
        flags=re.I,
    )
    for relative_path in [*(str(page.relative_to(ROOT)) for page in html_files), "llms.txt"]:
        content = (ROOT / relative_path).read_text(encoding="utf-8", errors="replace")
        if discount_wording.search(content):
            errors.append(f"{relative_path}: unapproved discount eligibility claim; see docs/APPROVAL-HOLD.md")

    # Third-party embeds and scripts: every external script/iframe host must be
    # on this allowlist, and each allowed embed must be disclosed in privacy.html
    # (a Google Maps embed was undisclosed until the 2026-12-31 company audit).
    # Adding a vendor (analytics, chat, booking widget) requires a privacy
    # review first — update this allowlist and privacy.html together.
    third_party_allowlist = {"maps.google.com": "Google Maps"}
    embed_pattern = re.compile(
        r'<(script|iframe)\b[^>]*?\bsrc="(https?://[^"/]+)[^"]*"',
        flags=re.I,
    )
    privacy_text = (ROOT / "privacy.html").read_text(encoding="utf-8", errors="replace")
    for page in html_files:
        relative_path = str(page.relative_to(ROOT))
        content = page.read_text(encoding="utf-8", errors="replace")
        for tag, host in embed_pattern.findall(content):
            host_key = host.lower().split("://", 1)[1]
            if host_key not in third_party_allowlist:
                errors.append(f"{relative_path}: external <{tag}> from {host_key} is not on the third-party allowlist; privacy review required")
            elif third_party_allowlist[host_key] not in privacy_text:
                errors.append(f"{relative_path}: embed from {host_key} is not disclosed in privacy.html")

    # Hero preloads must not drift from the CSS hero they warm up. The truck-scene
    # pages switched to work-013-md.webp (desktop) / work-013-600w (mobile) in the
    # 2026-12-31 CSS pass, but their <head> preloads still pointed at work-002-md —
    # the browser fetched a ~34 KB photo at high priority that was painted nowhere,
    # then discovered the real hero after CSS. Require the preloaded file to be
    # either the scene's CSS background (any variant) or a content <img> referenced
    # elsewhere in the page (the article/county lead-photo pattern).
    hero_scene_rules = re.findall(
        r'\[data-scene="([^"]+)"\]\s*\{[^}]*--page-hero-photo:\s*url\("([^"]+)"\)',
        (ROOT / "assets/style.css").read_text(encoding="utf-8", errors="replace"),
    )
    hero_scene_urls: dict[str, list[str]] = {}
    for scene_name, scene_url in hero_scene_rules:
        hero_scene_urls.setdefault(scene_name, []).append(scene_url)

    def _hero_stem(url: str) -> str:
        base = url.rsplit("/", 1)[-1]
        for variant in ("-600", "-800", "-400"):
            if base.lower().endswith(f"{variant}.webp"):
                return base[: -len(f"{variant}.webp")].lower()
        return base.rsplit(".", 1)[0].lower()

    for page in html_files:
        content = page.read_text(encoding="utf-8", errors="replace")
        scene = re.search(r'data-scene="([^"]+)"', content)
        preload_link = next(
            (tag
             for tag in re.findall(r"<link\b[^>]*>", content)
             if 'rel="preload"' in tag and 'as="image"' in tag),
            None,
        )
        if not scene or not preload_link or scene.group(1) not in hero_scene_urls:
            continue
        preload_match = re.search(r'href="([^"]+)"', preload_link)
        if not preload_match:
            continue
        preload_path = preload_match.group(1)
        scene_stems = {_hero_stem(url) for url in hero_scene_urls[scene.group(1)]}
        if _hero_stem(preload_path) in scene_stems:
            continue
        if content.count(preload_path) > 1 or re.search(r"<img\b[^>]*" + re.escape(preload_path), content):
            continue  # preloaded file is the page's content (LCP) image
        relative_path = str(page.relative_to(ROOT))
        scene_list = ", ".join(sorted(hero_scene_urls[scene.group(1)]))
        errors.append(
            f'{relative_path}: hero preload "{preload_path}" matches neither the CSS "{scene.group(1)}" '
            f"scene background ({scene_list}) nor a content image; update the preload or the scene"
        )

    if "Florida Panhandle Service Area" not in (ROOT / "index.html").read_text(encoding="utf-8", errors="replace"):
        errors.append("index.html: hero service-area badge must name the Florida Panhandle without implying an I-10-only route")
    home_title = home_audit.titles[0] if home_audit and home_audit.titles else ""
    home_description = home_audit.metadata.get("description", [""])[0] if home_audit else ""
    if "Florida Panhandle" not in home_title or "Pensacola to Tallahassee" not in home_description:
        errors.append("index.html: search snippet must reflect the Florida Panhandle and approved Pensacola-to-Tallahassee coverage")
    if home_audit:
        hero_h1 = re.search(r'<h1>(.*?)</h1>', home_audit.raw_html, flags=re.S)
        hero_focus = re.search(r'<p class="hero-lead">(.*?)</p>', home_audit.raw_html, flags=re.S)
        hero_tags = re.search(r'<div class="hero-service-tags"[^>]*>(.*?)</div>', home_audit.raw_html, flags=re.S)
        if not hero_h1 or not all(term in hero_h1.group(1) for term in ("Heavy-Duty", "Truck Repair")):
            errors.append("index.html: the main headline must prioritize heavy-duty truck repair")
        if not hero_focus or "semis on I-10" not in hero_focus.group(1):
            errors.append("index.html: the hero copy must identify semis on I-10 as a specialty")
        if not hero_tags or "Semis" not in hero_tags.group(1) or "Heavy-duty trucks" not in hero_tags.group(1):
            errors.append("index.html: the hero service types must prioritize semis and heavy-duty trucks")
        for secondary_service in ("/services/rv-repair", "/services/auto-repair"):
            if secondary_service not in {value for kind, value in home_audit.refs if kind == "href"}:
                errors.append(f"index.html: retain the secondary service link {secondary_service}")

    area_path = ROOT / "service-area.html"
    if not area_path.is_file():
        errors.append("service-area.html: required service-area page is missing")
    else:
        area_audit = audits.get(area_path.resolve())
        if area_audit:
            if "straight-line distance to an estimated ZIP-code location" not in area_audit.raw_html:
                errors.append("service-area.html: missing approximate ZIP coverage caveat")
            if "tel:+18507408081" not in {value for kind, value in area_audit.refs if kind == "href"}:
                errors.append("service-area.html: must provide a direct dispatch call link")

    skip_dispatch_bar = {"dispatch.html", "company/about.html", "company/careers.html", "company/privacy-policy.html"}
    for page in html_files:
        rel = page.relative_to(ROOT).as_posix()
        if rel in skip_dispatch_bar or rel in static_redirects:
            continue
        if 'class="dispatch-bar"' not in audits[page.resolve()].raw_html:
            errors.append(f"{rel}: public page must include the sticky mobile dispatch call bar")

    services_hub_hrefs = {
        value for kind, value in (audits[(ROOT / "services.html").resolve()].refs if (ROOT / "services.html").resolve() in audits else [])
        if kind == "href"
    }
    for subpage in sorted((ROOT / "services").glob("*.html")):
        rel = subpage.relative_to(ROOT).as_posix()
        url_path = "/" + rel.removesuffix(".html")
        sub_audit = audits.get(subpage.resolve())
        if not sub_audit:
            continue
        if rel in static_redirects:
            continue  # noindex legacy aliases are not service pages
        if url_path not in services_hub_hrefs:
            errors.append(f"services.html: missing link to dedicated service page {url_path}")
        bc_match = re.search(r'<nav class="breadcrumb"[^>]*>(.*?)</nav>', sub_audit.raw_html, flags=re.S)
        if not bc_match or "/services" not in bc_match.group(1):
            errors.append(f"{rel}: visible breadcrumb must link back to /services")
        sub_hrefs = {value for kind, value in sub_audit.refs if kind == "href"}
        if "tel:+18507408081" not in sub_hrefs:
            errors.append(f"{rel}: service page must include a direct dispatch call link")
        sub_areas: set[str] = set()
        for block in sub_audit.json_ld:
            try:
                parsed = json.loads(block)
            except json.JSONDecodeError:
                continue
            for node in (parsed.get("@graph", []) if isinstance(parsed, dict) else []):
                if isinstance(node, dict) and node.get("@type") == "Service":
                    sub_areas.update(
                        place.get("name") for place in node.get("areaServed", [])
                        if isinstance(place, dict) and isinstance(place.get("name"), str)
                    )
        if not confirmed_route_areas.issubset(sub_areas):
            errors.append(f"{rel}: Service schema must include the owner-confirmed route communities")

    about_audit = audits.get((ROOT / "about.html").resolve())
    about_text = (ROOT / "about.html").read_text(encoding="utf-8", errors="replace")
    if not about_audit or "about-story" not in about_audit.ids or "Kevin and Melony Bowden" not in about_text:
        errors.append("about.html: must host the #about-story section with the founders' story")

    stylesheet_hrefs: set[str] = set()
    script_srcs: set[str] = set()
    broken_svg_markers = (
        ('M18 2h-1M2 12h.01M20 7H2', 'garbled Facebook SVG icon path'),
        ('M3 17h1m14 0h1', 'garbled dashed RV SVG icon path'),
        ('M3 12h1m16 0h1M12 12v8', 'truncated vertical-bar SVG icon path'),
        ('M12 2v6m0 0c-4', 'broken teardrop SVG icon path'),
        ('l-1.41 1.41a1 1 0 0 0 1.41 1.41l1.6-1.6z', 'truncated wrench SVG icon path'),
    )
    allowed_service_values = set(re.findall(r'<select[^>]*name="service_type"[^>]*>(.*?)</select>', wizard_source, flags=re.S) and re.findall(r'<option\s+value="([^"]+)"', re.search(r'<select[^>]*name="service_type"[^>]*>(.*?)</select>', wizard_source, flags=re.S).group(1)))
    for html_file in html_files:
        rel_html = html_file.relative_to(ROOT).as_posix()
        raw_html = html_file.read_text(encoding="utf-8", errors="replace")
        for marker, desc in broken_svg_markers:
            if marker in raw_html:
                errors.append(f"{rel_html}: {desc} must not be used")
        if re.search(r'<path d="M22 11\.08V12a10 10 0 1 1-5\.93-9\.14"\s*/>\s*</svg>', raw_html):
            errors.append(f"{rel_html}: check-circle <svg> is missing its checkmark stroke")
        if re.search(r'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"\s*/>\s*</svg>', raw_html):
            errors.append(f"{rel_html}: map-pin <svg> is missing its center circle")
        if re.search(r"</svg>\s*<svg", raw_html):
            errors.append(f"{rel_html}: adjacent split <svg> elements should be merged into one SVG icon")
        if rel_html != "dispatch.html":
            if not rel_html.startswith("drafts/"):
                page_stylesheets = re.findall(
                    r'<link\b[^>]*rel="stylesheet"[^>]*href="(/assets/style\.css[^"]*)"',
                    raw_html,
                )
                page_style_preloads = re.findall(
                    r'<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="style")[^>]*href="(/assets/style\.css[^"]*)"',
                    raw_html,
                )
                stylesheet_hrefs.update(page_stylesheets)
                if page_stylesheets and (
                    len(page_stylesheets) != 1 or page_style_preloads != page_stylesheets
                ):
                    errors.append(f"{rel_html}: stylesheet preload URL must match the stylesheet URL")
                for m_js in re.finditer(r'<script\b[^>]*src="(/assets/main\.js[^"]*)"', raw_html):
                    script_srcs.add(m_js.group(1))
            if '<nav class="footer-legal">' in raw_html:
                errors.append(f"{rel_html}: <nav class=\"footer-legal\"> must include aria-label=\"Legal\"")
            headings = [int(m.group(1)) for m in re.finditer(r"<h([1-6])\b[^>]*>", raw_html)]
            for prev_h, next_h in zip(headings, headings[1:]):
                if next_h > prev_h + 1:
                    errors.append(f"{rel_html}: heading level skips from <h{prev_h}> to <h{next_h}>")
                    break
            for m_svc in re.finditer(r'href="/contact\?service=([^"#]+)', raw_html):
                if m_svc.group(1) not in allowed_service_values:
                    errors.append(f"{rel_html}: unknown ?service={m_svc.group(1)} preselection parameter")
            for m_svg in re.finditer(r"<svg\b([^>]*)>", raw_html):
                svg_attrs = m_svg.group(1)
                mw = re.search(r'\bwidth="(\d+)"', svg_attrs)
                mh = re.search(r'\bheight="(\d+)"', svg_attrs)
                if not mw or not mh:
                    errors.append(f"{rel_html}: inline <svg> must declare explicit numeric width and height attributes")
                    break
                if 'viewBox="0 0 24 24"' in svg_attrs and (int(mw.group(1)) > 48 or int(mh.group(1)) > 48):
                    errors.append(f"{rel_html}: 24x24 UI <svg> icon exceeds 48px ({mw.group(1)}x{mh.group(1)})")
                    break
        if rel_html == "404.html" and "/dispatch" in raw_html:
            errors.append("404.html: public error page should not link to internal /dispatch")
        if rel_html == "thanks.html":
            main_m = re.search(r"<main\b[^>]*>(.*?)</main>", raw_html, flags=re.I | re.S)
            if main_m and "dispatch-bar" in main_m.group(1):
                errors.append("thanks.html: dispatch-bar must sit outside <main> (after </footer>)")
    if len(stylesheet_hrefs) > 1:
        errors.append(f"public HTML pages must share one stylesheet URL version (found {sorted(stylesheet_hrefs)})")
    if len(script_srcs) > 1:
        errors.append(f"public HTML pages must share one main.js URL version (found {sorted(script_srcs)})")
    if 'svg[viewBox="0 0 24 24"]' not in style_css:
        errors.append("assets/style.css: missing svg[viewBox=\"0 0 24 24\"] defensive max-size rule")
    if re.search(r"\.chapter-reveal\s*\{[^}]*opacity\s*:\s*0?\.\d+", style_css, flags=re.S):
        errors.append("assets/style.css: .chapter-reveal must not dim sections below opacity: 1 (tall mobile sections can stay faded)")
    for fallback_selector in ("html:not(.js-enabled) .nav-links", "html:not(.js-enabled) .hamburger"):
        if fallback_selector not in style_css:
            errors.append(f"assets/style.css: missing no-JavaScript navigation fallback selector {fallback_selector}")
    for obsolete_motion in ("chapter-reveal", "reading-progress", "data-parallax", "pointer-lit", "data-count"):
        if obsolete_motion in main_js:
            errors.append(f"assets/main.js: remove nonessential observer/decorative motion token {obsolete_motion}")

    # Subpage consistency, hub linking, gallery, and unique non-placeholder feature photos
    if home_audit:
        for core_svc in (
            "/services/roadside-assistance",
            "/services/mobile-truck-repair",
            "/services/preventive-maintenance",
            "/services/dot-inspection",
            "/services/rv-repair",
            "/services/auto-repair",
            "/gallery",
        ):
            if core_svc not in home_hrefs:
                errors.append(f"index.html: must link directly to {core_svc}")

    repairs_hub_audit = audits.get((ROOT / "repairs.html").resolve())
    repairs_hub_text = (ROOT / "repairs.html").read_text(encoding="utf-8", errors="replace")
    repairs_hub_hrefs = {v for k, v in repairs_hub_audit.refs if k == "href"} if repairs_hub_audit else set()
    if 'class="subpage-assurance"' not in repairs_hub_text:
        errors.append("repairs.html: must include the .subpage-assurance strip")
    for repair_path in sorted((ROOT / "repairs").glob("*.html")):
        if repair_path.relative_to(ROOT).as_posix() in static_redirects:
            continue
        route = f"/repairs/{repair_path.name.removesuffix('.html')}"
        if route not in repairs_hub_hrefs:
            errors.append(f"repairs.html: must link to existing subpage {route}")

    services_hub_text = (ROOT / "services.html").read_text(encoding="utf-8", errors="replace")
    core_card_count = services_hub_text.count('class="service-list-item"')
    if services_hub_text.count('class="sli-media"') != core_card_count:
        errors.append("services.html: every core service card must include a .sli-media photo")
    services_hub_imgs = [
        re.sub(r"-600(?=\.webp$)", "", src.rsplit("/", 1)[-1])
        for src in re.findall(r'<img\b[^>]*\bsrc="([^"]+)"', services_hub_text)
        if "logo-" not in src
    ]
    if len(services_hub_imgs) != len(set(services_hub_imgs)):
        errors.append(f"services.html: photos must not repeat on the services hub ({services_hub_imgs})")

    gallery_path = ROOT / "gallery.html"
    gallery_audit = audits.get(gallery_path.resolve())
    if not gallery_audit:
        errors.append("gallery.html: dedicated shop & field photo gallery page is missing")
    else:
        if len(gallery_audit.gallery_cards) < 32:
            errors.append(f"gallery.html: expected at least 32 gallery cards, found {len(gallery_audit.gallery_cards)}")
        fullsize_paths = []
        for card in gallery_audit.gallery_cards:
            attrs = card.get("attrs")
            if isinstance(attrs, dict):
                fullsize_paths.append(attrs.get("data-fullsize"))
        if len(fullsize_paths) != len(set(fullsize_paths)):
            errors.append("gallery.html: full-size photo paths must be unique; remove duplicate gallery images")
        if "lightbox" not in gallery_audit.ids:
            errors.append("gallery.html: must include #lightbox dialog")
    if "/gallery" not in about_text:
        errors.append("about.html: must link to /gallery")
    if "View All 18 Shop &amp; Truck Photos" in about_text or "View All 18 Shop &amp; Truck Photos" in home_audit.raw_html:
        errors.append("about.html/index.html: replace the stale 18-photo gallery CTA with a count-free gallery link")

    office_photo_re = re.compile(r"\b(?:shop-0(?:06|10|11|12)(?:-600)?|work-012-md)\.webp\b")
    for html_file in html_files:
        rel_html = html_file.relative_to(ROOT).as_posix()
        if rel_html == "gallery.html":
            continue
        raw_text = html_file.read_text(encoding="utf-8", errors="replace")
        bad_office = office_photo_re.search(raw_text)
        if bad_office:
            errors.append(f"{rel_html}: office-building/sign photo must appear only on gallery.html ({bad_office.group(0)})")
    bad_css_office = office_photo_re.search(style_css)
    if bad_css_office:
        errors.append(f"assets/style.css: office-building/sign photo must not be used as a CSS background ({bad_css_office.group(0)})")

    folder_subpage_photos: dict[str, dict[str, str]] = {"services": {}, "repairs": {}}
    all_subpage_photos: set[str] = set()
    for folder in ("services", "repairs"):
        for sub_path in sorted((ROOT / folder).glob("*.html")):
            rel_sub = sub_path.relative_to(ROOT).as_posix()
            if rel_sub in static_redirects:
                continue
            sub_text = sub_path.read_text(encoding="utf-8", errors="replace")
            for marker, desc in (
                ('class="subpage-assurance"', ".subpage-assurance strip"),
                ('class="subpage-lead-grid"', ".subpage-lead-grid layout"),
                ('class="subpage-related"', ".subpage-related navigation block"),
                ('class="steps-grid--3"', "3-column .steps-grid--3 block"),
                ('class="nav-parent-active"', "active parent navigation marker"),
                ('/contact?service=', "preselected ?service= contact CTA"),
            ):
                if marker not in sub_text:
                    errors.append(f"{rel_sub}: missing consistent {desc}")
            if not re.search(r'<h2\b[^>]*id="faq-heading"', sub_text):
                errors.append(f"{rel_sub}: FAQ heading must use <h2> (not <h3>) with id=\"faq-heading\"")
            m_photo = re.search(r'<figure class="subpage-photo">.*?<img[^>]*\bsrc="([^"]+)"', sub_text, flags=re.S)
            if not m_photo:
                errors.append(f"{rel_sub}: missing .subpage-photo feature image")
            else:
                photo_src = m_photo.group(1)
                if photo_src.endswith(("shop-006.webp", "shop-010.webp", "shop-011.webp", "shop-012.webp", "shop-017.webp")):
                    errors.append(f"{rel_sub}: must not use office exterior/sign or empty-workbench placeholder photo ({photo_src})")
                if photo_src in folder_subpage_photos[folder]:
                    errors.append(f"{rel_sub}: duplicate feature photo {photo_src} (also used on {folder_subpage_photos[folder][photo_src]})")
                else:
                    folder_subpage_photos[folder][photo_src] = rel_sub
                    all_subpage_photos.add(photo_src)
    if len(all_subpage_photos) < 16:
        errors.append(f"services/repairs subpages should use at least 16 distinct non-office photos (found {len(all_subpage_photos)})")

    for repair_path in sorted((ROOT / "repairs").glob("*.html")):
        rel_rep = repair_path.relative_to(ROOT).as_posix()
        if rel_rep in static_redirects:
            continue
        rep_audit = audits.get(repair_path.resolve())
        rep_text = repair_path.read_text(encoding="utf-8", errors="replace")
        rep_hrefs = {v for k, v in rep_audit.refs if k == "href"} if rep_audit else set()
        rep_bc = re.search(r'<nav class="breadcrumb"[^>]*>(.*?)</nav>', rep_text, flags=re.S)
        if not rep_bc or "/repairs" not in rep_bc.group(1):
            errors.append(f"{rel_rep}: visible breadcrumb must link back to /repairs")
        if "/service-area" not in rep_hrefs:
            errors.append(f"{rel_rep}: must link to /service-area")
        rep_areas: set[str] = set()
        for block in (rep_audit.json_ld if rep_audit else []):
            try:
                parsed = json.loads(block)
            except json.JSONDecodeError:
                continue
            for node in (parsed.get("@graph", []) if isinstance(parsed, dict) else []):
                if isinstance(node, dict) and node.get("@type") == "Service":
                    rep_areas.update(
                        place.get("name") for place in node.get("areaServed", [])
                        if isinstance(place, dict) and isinstance(place.get("name"), str)
                    )
        if not confirmed_route_areas.issubset(rep_areas):
            errors.append(f"{rel_rep}: Service schema must include the owner-confirmed route communities")

    for article_path in sorted((ROOT / "articles").glob("*.html")):
        if article_path.name == "index.html":
            continue
        rel_art = article_path.relative_to(ROOT).as_posix()
        if rel_art in static_redirects:
            continue  # noindex legacy aliases are not articles
        art_text = article_path.read_text(encoding="utf-8", errors="replace")
        art_bc = re.search(r'<nav class="breadcrumb"[^>]*>(.*?)</nav>', art_text, flags=re.S)
        if not art_bc or "/articles/" not in art_bc.group(1):
            errors.append(f"{rel_art}: visible breadcrumb must link back to /articles/")
        if 'class="subpage-assurance"' not in art_text:
            errors.append(f"{rel_art}: missing consistent .subpage-assurance strip")
        if 'article-lead-photo' not in art_text:
            errors.append(f"{rel_art}: missing consistent .article-lead-photo lead image")
    if 'class="subpage-assurance"' not in (ROOT / "careers.html").read_text(encoding="utf-8", errors="replace"):
        errors.append("careers.html: missing consistent .subpage-assurance strip")

    # Performance & bundle-split guards
    fleet_js_path = ROOT / "assets/fleet.js"
    booking_js_path = ROOT / "assets/booking.js"
    dispatch_js_path = ROOT / "assets/dispatch.js"
    dispatch_css_path = ROOT / "assets/dispatch.css"
    for split_asset in (fleet_js_path, booking_js_path, dispatch_js_path, dispatch_css_path):
        if not split_asset.is_file():
            errors.append(f"missing split asset: {split_asset.relative_to(ROOT).as_posix()}")
    if fleet_js_path.is_file():
        fleet_block = fleet_js_path.read_text(encoding="utf-8", errors="replace")
        if "WEB3FORMS_ENDPOINT" not in fleet_block or "/api/bookings" in fleet_block:
            errors.append("assets/fleet.js: fleet inquiry form must submit via Web3Forms rather than /api/bookings")
    if booking_js_path.is_file():
        booking_block = booking_js_path.read_text(encoding="utf-8", errors="replace")
        if "WEB3FORMS_ENDPOINT" not in booking_block:
            errors.append("assets/booking.js: booking wizard must submit via Web3Forms")
    for excluded_marker in ("/* ── Dispatch Admin", "/* ── Booking Wizard", "/* ── Fleet account"):
        if excluded_marker in main_js:
            errors.append(f"assets/main.js: page-specific bundle '{excluded_marker}' should stay split out")
    for excluded_css in (".work-order-modal", ".booking-table"):
        if excluded_css in style_css:
            errors.append(f"assets/style.css: dispatch-only selector '{excluded_css}' should stay in assets/dispatch.css")
    if ".dispatch-bar" not in style_css:
        errors.append("assets/style.css: public mobile .dispatch-bar styles must remain in assets/style.css")
    if "bowden-enter-up" in style_css or "bowden-enter-image" in style_css:
        errors.append("assets/style.css: above-the-fold hero must not re-introduce opacity/clip-path entrance animations")
    for html_file in html_files:
        rel_html = html_file.relative_to(ROOT).as_posix()
        raw_html = html_file.read_text(encoding="utf-8", errors="replace")
        if rel_html != "dispatch.html" and re.search(r'<script\b[^>]*src="/assets/main\.js[^"]*"(?![^>]*\bdefer\b)[^>]*>', raw_html):
            errors.append(f"{rel_html}: /assets/main.js script tag should include defer")
    if 'src="/assets/booking.js' not in (ROOT / "contact.html").read_text(encoding="utf-8", errors="replace"):
        errors.append("contact.html: must load split /assets/booking.js")
    if 'src="/assets/fleet.js' not in (ROOT / "fleet.html").read_text(encoding="utf-8", errors="replace"):
        errors.append("fleet.html: must load split /assets/fleet.js")
    disp_html = (ROOT / "dispatch.html").read_text(encoding="utf-8", errors="replace")
    if 'href="/assets/dispatch.css' not in disp_html or 'src="/assets/dispatch.js' not in disp_html:
        errors.append("dispatch.html: must load split /assets/dispatch.css and /assets/dispatch.js")
    home_raw = (ROOT / "index.html").read_text(encoding="utf-8", errors="replace")
    if re.search(r'<link\b[^>]*logo-128\.webp[^>]*fetchpriority="high"', home_raw):
        errors.append("index.html: logo-128.webp preload must not use fetchpriority=\"high\" (reserve for LCP hero)")
    gal_raw = (ROOT / "gallery.html").read_text(encoding="utf-8", errors="replace")
    if re.search(r'<img\b[^>]*class="gallery-card-img"[^>]*src="/assets/photos/shop/shop-\d+\.webp"', gal_raw):
        errors.append("gallery.html: gallery thumbnails should load 600w responsive images in src (keep 1200w in data-fullsize)")


    # ------------------------------------------------------------------
    # Anti-AI-slop guards. This is a real business live on GitHub Pages:
    # no fabricated, templated, placeholder, or generic-filler content.
    # ------------------------------------------------------------------

    def _visible_text(raw):
        # Regions between bhd:*:start/end markers are generated from shared
        # partial files by scripts/build_components.cjs — byte-identical chrome
        # on every page, not page copy. Excluding them (like the header/footer)
        # makes the near-duplicate gate compare hand-written copy only.
        text = re.sub(r"<!--\s*bhd:[a-z0-9-]+:start\s*-->.*?<!--\s*bhd:[a-z0-9-]+:end\s*-->", " ", raw, flags=re.S | re.I)
        text = re.sub(r"<!--.*?-->", " ", text, flags=re.S)
        text = re.sub(r"<(script|style|title)\b[^>]*>.*?</\1>", " ", text, flags=re.S | re.I)
        # Shared page chrome is excluded so near-duplicate checks compare real copy.
        text = re.sub(r"<header\b.*?</header>", " ", text, flags=re.S | re.I)
        text = re.sub(r"<footer\b.*?</footer>", " ", text, flags=re.S | re.I)
        text = re.sub(r'<div class="dispatch-bar"[^>]*>.*?</div>', " ", text, flags=re.S | re.I)
        text = re.sub(r"<[^>]+>", " ", text)
        return re.sub(r"\s+", " ", _html.unescape(text)).strip()

    placeholder_patterns = [
        (r"lorem ipsum", "lorem ipsum filler text"),
        (r"\b(todo|tbd)\b", "TODO/TBD marker"),
        (r"coming soon|under construction", "unfinished-page marker"),
        (r"sample (text|content)|dummy (text|content)|placeholder (text|content)", "sample/dummy content"),
        (r"insert (your|text|the \w+ here)", "unfilled insertion prompt"),
        (r"\[(first|last|full|your)?\s*(name|company|city|address|phone|email|date|business)\s*\]", "unfilled [bracket] placeholder"),
        (r"\{\{", "unsubstituted build token {{...}}"),
        (r"\bxxx+\b", "xxx placeholder"),
    ]
    ai_slop_vocabulary = [
        r"in today'?s fast-paced",
        r"ever-evolving|ever-changing",
        r"\bdelve\b",
        r"\btapestry\b",
        r"game[- ]chang\w*",
        r"navigating the (complex|ever)",
        r"cutting-edge",
        r"state-of-the-art",
        r"world-class",
        r"seamlessly?\b",
        r"unlock the (full|power|potential)",
        r"embark on",
        r"elevate your",
        r"unleash(ed|ing)?\b",
        r"revolutioniz\w*",
        # Expanded 2026-12-31: every pattern below measured zero occurrences
        # across the shipped corpus before being added as a hard gate.
        r"\bmoreover\b",
        r"\bfurthermore\b",
        r"when it comes to\b",
        r"look no further\b",
        r"it('| i)s important to note\b",
        r"it is worth noting\b",
        r"in conclusion\b",
        r"at the end of the day\b",
        r"second to none\b",
        r"\bunmatched\b",
        r"\bunparalleled\b",
        r"best[- ]in[- ]class\b",
        r"industry[- ]leading\b",
        r"market[- ]leading\b",
        r"top[- ]notch\b",
        r"peace of mind\b",
        r"hassle[- ]free\b",
        r"worry[- ]free\b",
        r"stress[- ]free\b",
        r"supercharge\w*\b",
        r"\bholistic\b",
        r"\bparadigm\b",
        r"\bsynerg\w*\b",
        r"one[- ]stop (shop|solution)\b",
        r"turnkey solution\b",
        r"as an ai\b",
        r"as a language model\b",
        r"as an artificial intelligence\b",
        r"we'?ve got you covered\b",
        r"rest assured\b",
        r"say goodbye to\b",
        r"\bempower\w*\b",
        r"\bstreamline\w*\b",
        r"\btransform(ing|ative|ed)\b",
    ]
    for page in html_files:
        raw_html = page.read_text(encoding="utf-8", errors="replace")
        rel_slop = page.relative_to(ROOT).as_posix()
        visible = _visible_text(raw_html)
        lowered = visible.lower()
        for pattern, label in placeholder_patterns:
            if re.search(pattern, lowered, flags=re.I):
                errors.append(f"{rel_slop}: {label} found — remove it or replace it with real, owner-approved content")
        for pattern in ai_slop_vocabulary:
            if re.search(pattern, lowered, flags=re.I):
                errors.append(f"{rel_slop}: generic AI-filler phrase matching /{pattern}/ found — rewrite with concrete, local, verifiable substance")
        if re.search(r'alt="(image|photo|picture|img|icon|graphic|banner)( of)?"', raw_html, flags=re.I):
            errors.append(f"{rel_slop}: generic image alt text — describe the actual photo")
        if re.search(r"<img\b[^>]*src=\"https?://", raw_html, flags=re.I):
            errors.append(f"{rel_slop}: externally hosted <img> — images must be local owner assets")

    def _shingles(text, n=8):
        tokens = text.lower().split()
        if len(tokens) < 120:
            return set()
        return {tuple(tokens[i:i + n]) for i in range(len(tokens) - n + 1)}

    indexable_pages = []
    indexable_word_counts = {}
    for page in html_files:
        rel_slop = page.relative_to(ROOT).as_posix()
        page_audit = audits.get(page.resolve())
        if not page_audit:
            continue
        if any("noindex" in re.split(r"[\s,]+", directive.lower()) for directive in page_audit.robots):
            continue  # noindex aliases and utility pages are not doorway risks
        tokens = _visible_text(page_audit.raw_html).split()
        indexable_word_counts[rel_slop] = len(tokens)
        if len(tokens) < 120:
            errors.append(
                f"thin indexable page: {rel_slop} has only {len(tokens)} visible words — "
                "doorway risk; add genuinely useful, owner-approved content or noindex it"
            )
            continue
        shingles = _shingles(" ".join(tokens))
        if shingles:
            indexable_pages.append((rel_slop, shingles))
    for (name_a, shingles_a), (name_b, shingles_b) in itertools.combinations(sorted(indexable_pages), 2):
        containment = len(shingles_a & shingles_b) / min(len(shingles_a), len(shingles_b))
        if containment >= 0.60:
            errors.append(
                f"near-duplicate pages: {name_a} and {name_b} share {containment:.0%} of 8-gram content — "
                "this looks like a templated doorway page; merge, differentiate, or get owner approval"
            )

    if "--report" in sys.argv:
        print_anti_slop_report(indexable_pages, indexable_word_counts)

    print(
        f"Audited {len(html_files)} HTML pages, {json_ld_count} JSON-LD blocks, "
        f"{len(sitemap_urls)} sitemap URLs, and {len(responsive_assets)} responsive images."
    )
    if errors:
        print(f"FAIL: {len(errors)} issue(s):")
        for error in errors:
            print(f"  - {error}")
        return 1

    print("PASS: GitHub Pages static marker, core page/content and navigation guards, required homepage photos, WebP signatures and loading priorities, direct local page/asset paths, internal links/ARIA/forms, gallery labels, CSS URLs/fragments, image attributes, palette, title/description and social metadata, JSON-LD, complete canonical sitemap coverage, no-JS fallbacks, coverage guardrails, anti-AI-slop gates (filler vocabulary, near-duplicate 8-gram detector, thin-indexable-page floor), and no legacy reveal classes.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

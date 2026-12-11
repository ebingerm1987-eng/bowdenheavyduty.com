#!/usr/bin/env python3
"""Dependency-free integrity checks for this static Cloudflare Pages site."""

from __future__ import annotations

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import re
import sys
import tomllib
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
EXPECTED_CANONICAL_ORIGIN = ("https", "www.bowdenheavyduty.com")
VOID_ELEMENTS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}


class PageAudit(HTMLParser):
    """Collect IDs and local-resource references without rewriting the HTML."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.refs: list[tuple[str, str]] = []
        self.json_ld: list[str] = []
        self.robots: list[str] = []
        self.canonicals: list[str] = []
        self.noscript_text: list[str] = []
        self.noscript_phones: list[str] = []
        self._inside_json_ld = False
        self._inside_noscript = False
        self._json_data: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        element_id = values.get("id")
        if element_id:
            self.ids.append(element_id)

        for attr in ("href", "src", "action", "poster", "srcset", "imagesrcset"):
            value = values.get(attr)
            if value:
                self.refs.append((attr, value))

        meta_name = (values.get("name") or "").lower()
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
        if self._inside_json_ld:
            self._json_data.append(data)
        if self._inside_noscript:
            self.noscript_text.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "script" and self._inside_json_ld:
            self.json_ld.append("".join(self._json_data))
            self._json_data = []
            self._inside_json_ld = False
        if tag == "noscript":
            self._inside_noscript = False


def local_target(page: Path, raw_url: str) -> tuple[Path, str] | None:
    """Map a same-site URL to a file in the checkout; external URLs are ignored."""
    raw_url = raw_url.strip()
    if not raw_url:
        return None
    parsed = urlsplit(raw_url)
    if parsed.scheme or parsed.netloc or raw_url.startswith("//"):
        return None

    path_text = unquote(parsed.path)
    if path_text.startswith("/"):
        target = ROOT / path_text.lstrip("/")
    elif path_text:
        target = page.parent / path_text
    else:
        target = page

    if path_text.endswith("/") or target.is_dir():
        target /= "index.html"

    target = target.resolve()
    try:
        target.relative_to(ROOT)
    except ValueError:
        raise ValueError(f"reference escapes repository: {raw_url}") from None
    return target, unquote(parsed.fragment)


def parse_pages_headers(path: Path) -> dict[str, dict[str, str]]:
    """Read Cloudflare's simple path/header pairs from a Pages _headers file."""
    rules: dict[str, dict[str, str]] = {}
    current_path: str | None = None
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line[0].isspace():
            current_path = line.strip()
            rules[current_path] = {}
            continue
        if current_path is None:
            continue
        name, separator, value = line.strip().partition(":")
        if separator:
            rules[current_path][name.strip()] = value.strip()
    return rules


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


def main() -> int:
    errors: list[str] = []
    html_files = sorted(ROOT.rglob("*.html"))
    audits: dict[Path, PageAudit] = {}
    json_ld_count = 0

    for page in html_files:
        parser = PageAudit()
        parser.feed(page.read_text(encoding="utf-8", errors="replace"))
        parser.close()
        audits[page.resolve()] = parser

        duplicate_ids = sorted(value for value, count in Counter(parser.ids).items() if count > 1)
        if duplicate_ids:
            errors.append(f"{page.relative_to(ROOT)}: duplicate IDs: {', '.join(duplicate_ids)}")

        for block_number, block in enumerate(parser.json_ld, start=1):
            json_ld_count += 1
            try:
                json.loads(block)
            except json.JSONDecodeError as exc:
                errors.append(
                    f"{page.relative_to(ROOT)}: invalid JSON-LD block {block_number}: {exc}"
                )

        for kind, raw_url in parser.refs:
            if kind in {"srcset", "imagesrcset"}:
                # This site uses ordinary local URL/width candidates (no data URLs).
                for candidate in raw_url.split(","):
                    fields = candidate.strip().split()
                    if fields:
                        add_local_reference_errors(page, kind, fields[0], audits, errors)
            else:
                add_local_reference_errors(page, kind, raw_url, audits, errors)

    sitemap = ROOT / "sitemap.xml"
    try:
        sitemap_root = ET.parse(sitemap).getroot()
        if not sitemap_root.tag.endswith("urlset"):
            errors.append("sitemap.xml: expected a urlset document")
        sitemap_urls = [node.text.strip() for node in sitemap_root.iter() if node.tag.endswith("loc") and node.text]
    except (ET.ParseError, OSError) as exc:
        errors.append(f"sitemap.xml: cannot parse XML: {exc}")
        sitemap_urls = []

    duplicate_sitemap_urls = sorted(url for url, count in Counter(sitemap_urls).items() if count > 1)
    if duplicate_sitemap_urls:
        errors.append("sitemap.xml: duplicate URLs: " + ", ".join(duplicate_sitemap_urls))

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
                    "index.html: canonical origin must remain https://www.bowdenheavyduty.com"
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

    thanks_audit = audits.get((ROOT / "thanks.html").resolve())
    if not thanks_audit or not any("noindex" in re.split(r"[\s,]+", content) for content in thanks_audit.robots):
        errors.append("thanks.html: expected a robots/googlebot noindex meta tag")
    if any(urlsplit(url).path.rstrip("/").endswith("/thanks.html") for url in sitemap_urls):
        errors.append("sitemap.xml: thanks.html must remain excluded (noindex)")

    redirects_file = ROOT / "_redirects"
    redirect_sources: set[str] = set()
    redirect_rules: list[tuple[str, str, str]] = []
    redirect_count = 0
    if redirects_file.exists():
        for line_number, line in enumerate(redirects_file.read_text(encoding="utf-8").splitlines(), start=1):
            stripped = line.strip()
            if not stripped or stripped.startswith("#"):
                continue
            fields = stripped.split()
            if len(fields) != 3:
                errors.append(f"_redirects:{line_number}: expected exactly source destination status")
                continue
            source, destination, status = fields[:3]
            redirect_count += 1
            redirect_rules.append((source, destination, status))
            if source in redirect_sources:
                errors.append(f"_redirects:{line_number}: duplicate source {source}")
            redirect_sources.add(source)
            if not re.fullmatch(r"(?:200|301|302|404|410)", status):
                errors.append(f"_redirects:{line_number}: unexpected status {status}")
            destination_path = urlsplit(destination).path
            if (
                status in {"301", "302"}
                and destination_path.lower().endswith(".html")
                and source.rstrip("/").lower() == destination_path[:-5].rstrip("/").lower()
            ):
                errors.append(
                    f"_redirects:{line_number}: {source} redirects to its own .html page; "
                    "use the host's clean-URL mapping instead to avoid a redirect loop"
                )
            add_local_reference_errors(ROOT / "index.html", "redirect", destination, audits, errors)
    else:
        errors.append("_redirects: Cloudflare Pages redirect file is missing")

    # Keep Netlify and Cloudflare routing/security rules synchronized while both
    # deployment paths are retained in the repository. The Pages _redirects file
    # is intentionally a SUBSET of netlify.toml: Cloudflare Pages natively serves
    # /about from about.html and 308-redirects /about.html back to /about, so any
    # rule pointing an extensionless source at its own .html form loops forever
    # (308 -> 301 -> 308 ...) and breaks every link to that page.
    try:
        netlify_config = tomllib.loads((ROOT / "netlify.toml").read_text(encoding="utf-8"))
        netlify_redirects = [
            (rule["from"], rule["to"], str(rule.get("status", 301)))
            for rule in netlify_config.get("redirects", [])
        ]
        netlify_rule_set = set(netlify_redirects)
        for source, destination, status in redirect_rules:
            if (source, destination, status) not in netlify_rule_set:
                errors.append(f"_redirects: rule not mirrored in netlify.toml: {source} -> {destination}")
            destination_path = destination.split("#", 1)[0]
            if destination_path.endswith(".html") and source == destination_path[: -len(".html")]:
                errors.append(
                    f"_redirects: {source} -> {destination} loops on Cloudflare Pages "
                    "(the .html destination canonicalizes back to the source)"
                )
        # Every legacy route dropped from _redirects must still resolve natively
        # on Pages (extensionless serving of source.html or source/index.html).
        mirrored_sources = {source for source, _, _ in redirect_rules}
        for source, _destination, _status in netlify_redirects:
            if source in mirrored_sources:
                continue
            native_html = ROOT / (source.lstrip("/") + ".html")
            native_index = ROOT / source.lstrip("/") / "index.html"
            if not native_html.is_file() and not native_index.is_file():
                errors.append(
                    f"_redirects: legacy route {source} is not mirrored and Pages cannot serve it natively"
                )

        pages_headers = parse_pages_headers(ROOT / "_headers")
        netlify_headers = {
            rule["for"]: {name: str(value) for name, value in rule.get("values", {}).items()}
            for rule in netlify_config.get("headers", [])
        }
        if pages_headers != netlify_headers:
            errors.append("_headers: rules differ from netlify.toml headers")

        required_headers = {
            "x-content-type-options": "nosniff",
            "x-frame-options": "SAMEORIGIN",
            "referrer-policy": "strict-origin-when-cross-origin",
            "permissions-policy": "geolocation=(), microphone=(), camera=()",
            "cross-origin-opener-policy": "same-origin",
            "x-permitted-cross-domain-policies": "none",
        }
        configured_headers = {
            name.lower(): value
            for name, value in pages_headers.get("/*", {}).items()
        }
        for name, expected_value in required_headers.items():
            if configured_headers.get(name) != expected_value:
                errors.append(f"_headers: required global security header missing or changed: {name}")
        if pages_headers.get("/assets/photos/*", {}).get("Cache-Control") != "public, max-age=86400":
            errors.append("_headers: photo cache policy missing or changed")
    except (OSError, KeyError, tomllib.TOMLDecodeError) as exc:
        errors.append(f"deployment config mirror: cannot compare Netlify and Pages rules: {exc}")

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
        if "The online service request requires JavaScript" not in noscript_text:
            errors.append(f"{relative_path}: missing no-JavaScript booking-form explanation")
        if not page_audit or "tel:+18507408081" not in page_audit.noscript_phones:
            errors.append(f"{relative_path}: no-JavaScript booking fallback must link to dispatch by phone")
        noscript_rules = re.sub(r"\s+", "", noscript_text).lower()
        if "#booking-wizard{display:none!important}" not in noscript_rules:
            errors.append(f"{relative_path}: hide the JavaScript-only booking wizard when scripts are disabled")

    main_js = (ROOT / "assets/main.js").read_text(encoding="utf-8", errors="replace")
    for zip_code in ("32578", "32536", "32501", "32301", "32304", "32327", "36301"):
        if re.search(rf"['\"]{zip_code}['\"]\s*:", main_js):
            errors.append(f"assets/main.js: unapproved ZIP {zip_code} is in the lookup")
    for obsolete in ("navigator.geolocation", "bowdenPrefillBooking"):
        if obsolete.lower() in main_js.lower():
            errors.append(f"assets/main.js: obsolete GPS/triage code found ({obsolete})")

    roadside_text = (ROOT / "services/roadside-assistance.html").read_text(encoding="utf-8", errors="replace")
    if "realistic arrival window" in roadside_text.lower():
        errors.append("services/roadside-assistance.html: unapproved arrival-window promise has returned")


    print(
        f"Audited {len(html_files)} HTML pages, {json_ld_count} JSON-LD blocks, "
        f"{len(sitemap_urls)} sitemap URLs, {redirect_count} Pages redirects, "
        f"and {len(responsive_assets)} responsive images."
    )
    if errors:
        print(f"FAIL: {len(errors)} issue(s):")
        for error in errors:
            print(f"  - {error}")
        return 1

    print("PASS: HTML references/fragments, JSON-LD, canonical sitemap/noindex, deployment mirrors, redirect-loop guardrails, security headers, no-JS phone fallbacks, coverage guardrails, and responsive-image usage.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

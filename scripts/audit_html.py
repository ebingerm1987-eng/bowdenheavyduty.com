#!/usr/bin/env python3
"""Lightweight HTML accessibility and structure audit for the static site."""
from html.parser import HTMLParser
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
IGNORED = {".git", "node_modules", ".arena", ".cache", "dist", "build"}


class AuditParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.duplicate_ids = []
        self.h1_count = 0
        self.has_lang = False
        self.has_viewport = False
        self.has_description = False
        self.has_main = False
        self.has_skip_link = False
        self.in_title = False
        self.title_text = []
        self.in_jsonld = False
        self.jsonld_text = []
        self.jsonld_errors = []
        self.stack = []
        self.tag_errors = []
        self.void = {
            "area", "base", "br", "col", "embed", "hr", "img", "input",
            "link", "meta", "param", "source", "track", "wbr"
        }

    def handle_starttag(self, tag, attrs):
        attr_map = dict(attrs)
        if tag == "html":
            self.has_lang = attr_map.get("lang") == "en"
        if tag == "meta":
            if attr_map.get("name") == "viewport":
                self.has_viewport = True
            if attr_map.get("name") == "description" and attr_map.get("content"):
                self.has_description = True
        if tag == "h1":
            self.h1_count += 1
        if tag == "main":
            self.has_main = True
        if tag == "a" and attr_map.get("class") == "skip-link":
            self.has_skip_link = True
        if tag == "title":
            self.in_title = True
        if tag == "script" and attr_map.get("type") == "application/ld+json":
            self.in_jsonld = True
            self.jsonld_text = []
        if "id" in attr_map:
            element_id = attr_map["id"]
            if element_id in self.ids:
                self.duplicate_ids.append(element_id)
            self.ids.add(element_id)
        if tag not in self.void:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script" and self.in_jsonld:
            self.in_jsonld = False
            raw = "".join(self.jsonld_text).strip()
            if raw:
                try:
                    import json
                    json.loads(raw)
                except Exception as exc:
                    self.jsonld_errors.append(str(exc))
        if tag in self.void:
            return
        if not self.stack:
            self.tag_errors.append(f"unexpected </{tag}>")
            return
        if self.stack[-1] != tag:
            self.tag_errors.append(f"expected </{self.stack[-1]}>, got </{tag}>")
            if tag in self.stack:
                while self.stack and self.stack[-1] != tag:
                    self.stack.pop()
                if self.stack:
                    self.stack.pop()
        else:
            self.stack.pop()

    def handle_data(self, data):
        if self.in_title:
            self.title_text.append(data)
        if self.in_jsonld:
            self.jsonld_text.append(data)


def walk(directory):
    for path in sorted(directory.rglob("*.html")):
        if any(part in IGNORED for part in path.parts):
            continue
        yield path


def main():
    errors = []
    files = list(walk(ROOT))
    for path in files:
        parser = AuditParser()
        parser.feed(path.read_text(encoding="utf-8"))
        rel = path.relative_to(ROOT)
        title = " ".join("".join(parser.title_text).split())
        if not title:
            errors.append(f"{rel}: missing title")
        if not parser.has_lang:
            errors.append(f"{rel}: html element must declare lang=\"en\"")
        if not parser.has_viewport:
            errors.append(f"{rel}: missing viewport meta tag")
        if not parser.has_description:
            errors.append(f"{rel}: missing meta description")
        if parser.h1_count != 1:
            errors.append(f"{rel}: expected exactly one h1, found {parser.h1_count}")
        if not parser.has_main:
            errors.append(f"{rel}: missing main element")
        if not parser.has_skip_link:
            errors.append(f"{rel}: missing skip link")
        if parser.duplicate_ids:
            errors.append(f"{rel}: duplicate ids: {', '.join(sorted(set(parser.duplicate_ids)))}")
        if parser.tag_errors:
            errors.append(f"{rel}: {'; '.join(parser.tag_errors[:5])}")
        if parser.stack:
            errors.append(f"{rel}: unclosed tags: {', '.join(parser.stack[-5:])}")
        if parser.jsonld_errors:
            errors.append(f"{rel}: invalid JSON-LD: {'; '.join(parser.jsonld_errors)}")

    if errors:
        print("HTML audit failed:\n")
        for error in errors:
            print(" - " + error)
        return 1

    print(f"HTML audit passed: {len(files)} pages have titles, metadata, one h1, main landmarks, skip links, balanced tags, and valid JSON-LD.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

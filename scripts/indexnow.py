#!/usr/bin/env python3
"""Tell IndexNow search engines (Bing, Yandex, and others) which pages changed.

  python3 scripts/indexnow.py --since <commit>   pages added, edited, or removed since a commit
  python3 scripts/indexnow.py --home             the homepage only, to test the setup
  python3 scripts/indexnow.py --all              every sitemap page (use sparingly)

Add --dry-run to print the list without contacting anything. Pages are only
submitted once the live site serves the version in this checkout.
"""

from __future__ import annotations

from http.client import HTTPException
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen
import argparse
import json
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
HOST = "bowdenheavyduty.com"
SITE = f"https://{HOST}"
ENDPOINT = "https://api.indexnow.org/indexnow"  # Shares submissions with every participating engine.
USER_AGENT = f"{HOST} IndexNow submitter"
ACCEPTED = {200: "the key is verified", 202: "the key is still being verified, which needs no action"}
KEY_RE = re.compile(r"[A-Za-z0-9-]{8,128}")
# Bumping style.css?v=... rewrites every page without changing its content.
ASSET_VERSION_RE = re.compile(rb"(/assets/[^\"'?\s]+)\?v=[\w.-]+")

LIVE_TIMEOUT = 600
LIVE_POLL = 15
SUBMIT_ATTEMPTS = 4
SUBMIT_RETRY = 60


def find_keys() -> list[str]:
    """Return keys from root <key>.txt files whose contents equal their filename."""
    return [
        path.stem
        for path in sorted(ROOT.glob("*.txt"))
        if KEY_RE.fullmatch(path.stem) and path.read_bytes() == path.stem.encode()
    ]


def sitemap_urls(xml: bytes) -> list[str]:
    return [node.text.strip() for node in ET.fromstring(xml).iter() if node.tag.endswith("loc") and node.text]


def page_file(url: str) -> str:
    path = unquote(urlsplit(url).path).lstrip("/")
    return path + "index.html" if path == "" or path.endswith("/") else path


def local_bytes(name: str) -> bytes | None:
    path = ROOT / name
    return path.read_bytes() if path.is_file() else None


def bytes_at(commit: str, name: str) -> bytes | None:
    result = subprocess.run(["git", "show", f"{commit}:{name}"], cwd=ROOT, capture_output=True)
    return result.stdout if result.returncode == 0 else None


def content(page: bytes | None) -> bytes | None:
    return None if page is None else ASSET_VERSION_RE.sub(rb"\1", page)


def changed_urls(since: str, key: str) -> list[str]:
    """Return sitemap URLs added, edited, or removed since a commit."""
    known = subprocess.run(["git", "cat-file", "-e", f"{since}^{{commit}}"], cwd=ROOT, capture_output=True)
    if known.returncode != 0:
        sys.exit(f"Commit {since} is not in this checkout, so changed pages cannot be determined.")

    current = sitemap_urls(local_bytes("sitemap.xml") or b"")
    if bytes_at(since, f"{key}.txt") is None:
        print("This key is new, so every sitemap page is included once.")
        return current

    old_sitemap = bytes_at(since, "sitemap.xml")
    previous = sitemap_urls(old_sitemap) if old_sitemap else []
    edited = [
        url
        for url in current
        if url not in previous or content(local_bytes(page_file(url))) != content(bytes_at(since, page_file(url)))
    ]
    return edited + [url for url in previous if url not in current]


def is_live(url: str, expected: bytes | None) -> bool:
    """Check that a URL serves the expected bytes, or is gone when None is expected."""
    # The query string bypasses GitHub Pages' ten-minute CDN cache.
    request = Request(f"{url}?indexnow-check={time.time_ns()}", headers={"User-Agent": USER_AGENT})
    try:
        with urlopen(request, timeout=20) as response:
            return response.read() == expected
    except HTTPError as exc:
        return expected is None and exc.code in (404, 410)
    except (OSError, HTTPException):
        return False


def wait_until_live(urls: list[str]) -> list[str]:
    """Wait for GitHub Pages to publish this checkout; return URLs that never matched."""
    deadline = time.monotonic() + LIVE_TIMEOUT
    pending = urls
    while True:
        pending = [url for url in pending if not is_live(url, local_bytes(page_file(url)))]
        if not pending or time.monotonic() >= deadline:
            return pending
        print(f"Waiting for {len(pending)} of {len(urls)} URLs to go live...", flush=True)
        time.sleep(LIVE_POLL)


def report(level: str, message: str) -> None:
    """Print a result, shown at the top of the run page when in GitHub Actions."""
    print(f"::{level} title=IndexNow::{message}" if os.environ.get("GITHUB_ACTIONS") else message, flush=True)


def submit(urls: list[str], key: str) -> int | None:
    """Submit URLs and return the final HTTP status, or None if IndexNow was unreachable."""
    payload = {"host": HOST, "key": key, "keyLocation": f"{SITE}/{key}.txt", "urlList": urls}
    request = Request(
        ENDPOINT,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": USER_AGENT},
    )
    for attempt in range(1, SUBMIT_ATTEMPTS + 1):
        try:
            with urlopen(request, timeout=30) as response:
                status, detail = response.status, ""
        except HTTPError as exc:
            status, detail = exc.code, exc.read().decode(errors="replace")[:500]
        except (OSError, HTTPException) as exc:
            status, detail = None, str(exc)
        print(f"IndexNow attempt {attempt}: HTTP {status} {detail}".rstrip(), flush=True)
        if status in ACCEPTED or status in (400, 422):  # 400 and 422 mean a bad request; retrying cannot help.
            break
        if attempt < SUBMIT_ATTEMPTS:  # Includes 403, which can mean a new key is still being verified.
            time.sleep(SUBMIT_RETRY)
    return status


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--since", metavar="COMMIT")
    mode.add_argument("--home", action="store_true")
    mode.add_argument("--all", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    keys = find_keys()
    if len(keys) != 1:
        sys.exit(f"Expected one root <key>.txt file containing exactly its own name; found {len(keys)}.")
    key = keys[0]

    if args.home:
        urls = [f"{SITE}/"]
    elif args.all:
        urls = sitemap_urls(local_bytes("sitemap.xml") or b"")
    else:
        urls = changed_urls(args.since, key)
    if not urls:
        report("notice", "No indexable pages changed, so nothing was submitted.")
        return 0
    print(f"{len(urls)} URL(s) to submit:", *urls, sep="\n  ")
    if args.dry_run:
        return 0

    key_url = f"{SITE}/{key}.txt"
    not_live = wait_until_live([key_url, *urls])
    if key_url in not_live:
        report("error", f"{key_url} is not live, so nothing was submitted.")
        return 1
    ready = [url for url in urls if url not in not_live]
    if not_live:
        report("error", "Not submitted, because the live page does not match this commit: " + ", ".join(not_live))
    if not ready:
        return 1
    status = submit(ready, key)
    if status in ACCEPTED:
        report("notice", f"IndexNow accepted {len(ready)} page(s) and {ACCEPTED[status]} (HTTP {status}).")
    else:
        report("error", f"IndexNow did not accept the submission (HTTP {status}). Re-run this job later.")
    return 0 if status in ACCEPTED and not not_live else 1


if __name__ == "__main__":
    sys.exit(main())

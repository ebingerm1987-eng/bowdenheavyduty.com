"""Offline tests for scripts/indexnow.py: a throwaway Git site plus a fake network."""

from contextlib import redirect_stdout
from email.message import Message
from pathlib import Path
from unittest import mock
from urllib.error import HTTPError
import io
import json
import subprocess
import sys
import tempfile
import unittest

import indexnow

KEY = "0123456789abcdef"
SITE = indexnow.SITE


def sitemap(*paths):
    locs = "".join(f"<url><loc>{SITE}{path}</loc></url>" for path in paths)
    return f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{locs}</urlset>'


class IndexNowTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.statuses = [200]
        self.stale = set()
        self.payloads = []
        for target, value in {"ROOT": self.root, "LIVE_TIMEOUT": 0, "urlopen": self.fake_urlopen}.items():
            patcher = mock.patch.object(indexnow, target, value)
            patcher.start()
            self.addCleanup(patcher.stop)
        sleeper = mock.patch.object(indexnow.time, "sleep")
        sleeper.start()
        self.addCleanup(sleeper.stop)

        self.git("init", "-q")
        self.write("sitemap.xml", sitemap("/", "/a.html", "/articles/", "/old.html"))
        for name in ("index.html", "a.html", "articles/index.html", "old.html", "thanks.html"):
            self.write(name, f'<link href="/assets/style.css?v=1"><p>{name}</p>')
        self.before_key = self.commit()
        self.write(f"{KEY}.txt", KEY)
        self.base = self.commit()

    def git(self, *args):
        identity = ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false"]
        return subprocess.run(["git", *identity, *args], cwd=self.root, check=True, capture_output=True, text=True).stdout

    def write(self, name, text):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def commit(self):
        self.git("add", "-A")
        self.git("commit", "-qm", "change")
        return self.git("rev-parse", "HEAD").strip()

    def fake_urlopen(self, request, timeout):
        def reply(status, body=b""):
            if status >= 400:
                raise HTTPError(request.full_url, status, "error", Message(), io.BytesIO(body))
            response = mock.MagicMock(status=status)
            response.__enter__.return_value = response
            response.read.return_value = body
            return response

        if request.full_url == indexnow.ENDPOINT:
            self.payloads.append(json.loads(request.data))
            return reply(self.statuses.pop(0))
        url = request.full_url.split("?")[0]
        page = self.root / indexnow.page_file(url)
        if url in self.stale:
            return reply(200, b"previous version")
        return reply(200, page.read_bytes()) if page.is_file() else reply(404)

    def run_main(self, *args):
        self.output = io.StringIO()
        with mock.patch.object(sys, "argv", ["indexnow.py", *args]), redirect_stdout(self.output):
            return indexnow.main()

    def test_result_is_shown_on_the_github_run_page(self):
        with mock.patch.dict(indexnow.os.environ, GITHUB_ACTIONS="true"):
            self.assertEqual(self.run_main("--home"), 0)
            self.assertIn("::notice title=IndexNow::IndexNow accepted 1 page(s) and the key is verified", self.output.getvalue())
            self.assertEqual(self.payloads[0]["urlList"], [f"{SITE}/"])
            self.statuses = [202]
            self.run_main("--home")
            self.assertIn("still being verified", self.output.getvalue())
            self.statuses = [403] * indexnow.SUBMIT_ATTEMPTS
            self.assertEqual(self.run_main("--home"), 1)
            self.assertIn("::error title=IndexNow::IndexNow did not accept the submission (HTTP 403)", self.output.getvalue())

    def test_new_key_submits_the_whole_sitemap(self):
        self.assertEqual(self.run_main("--since", self.before_key), 0)
        self.assertEqual(
            self.payloads,
            [{
                "host": "bowdenheavyduty.com",
                "key": KEY,
                "keyLocation": f"{SITE}/{KEY}.txt",
                "urlList": [f"{SITE}/", f"{SITE}/a.html", f"{SITE}/articles/", f"{SITE}/old.html"],
            }],
        )

    def test_submits_edited_added_and_removed_pages_only(self):
        self.write("articles/index.html", "new words")
        self.write("new.html", "new page")
        self.write("thanks.html", "noindex page, not in the sitemap")
        (self.root / "old.html").unlink()
        self.write("sitemap.xml", sitemap("/", "/a.html", "/articles/", "/new.html"))
        self.commit()
        self.assertEqual(self.run_main("--since", self.base), 0)
        self.assertEqual(self.payloads[0]["urlList"], [f"{SITE}/articles/", f"{SITE}/new.html", f"{SITE}/old.html"])

    def test_asset_version_bump_submits_nothing(self):
        for page in self.root.rglob("*.html"):
            page.write_text(page.read_text().replace("?v=1", "?v=20270101b"))
        self.commit()
        self.assertEqual(self.run_main("--since", self.base), 0)
        self.assertEqual(self.payloads, [])

    def test_page_that_never_goes_live_is_held_back_and_fails(self):
        self.stale = {f"{SITE}/a.html"}
        self.assertEqual(self.run_main("--all"), 1)
        self.assertNotIn(f"{SITE}/a.html", self.payloads[0]["urlList"])

    def test_nothing_is_submitted_without_a_live_key(self):
        self.stale = {f"{SITE}/{KEY}.txt"}
        self.assertEqual(self.run_main("--all"), 1)
        self.assertEqual(self.payloads, [])

    def test_retries_pending_verification_but_not_a_bad_request(self):
        self.statuses = [403, 202]
        self.assertEqual(self.run_main("--all"), 0)
        self.statuses = [422]
        self.assertEqual(self.run_main("--all"), 1)

    def test_key_filename_must_match_its_contents(self):
        self.write(f"{KEY}.txt", "a-different-key")
        with self.assertRaises(SystemExit):
            self.run_main("--all")


if __name__ == "__main__":
    unittest.main()

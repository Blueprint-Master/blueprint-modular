import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import warnings
from zipfile import ZipFile, ZipInfo


VERIFIER = Path(__file__).resolve().parents[2] / "scripts/maker/verify-g5-archive.py"


class VerifyMakerG5Archive(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.reference = self.root / "G5.zip.manifest.json"
        self.archive = self.root / "app.zip"
        self.expected = {"app/page.tsx": b"page source", "package.json": b'{"name":"app"}'}
        self.reference.write_text(json.dumps({
            name: hashlib.sha256(data).hexdigest() for name, data in self.expected.items()
        }), encoding="utf-8")

    def verify(self):
        job = subprocess.run(
            [sys.executable, str(VERIFIER), str(self.archive), str(self.reference)],
            check=False, capture_output=True, text=True,
        )
        return job.returncode, json.loads(job.stdout)

    def test_equal_contents_survive_zip_timestamp_changes(self):
        archive_digests = set()
        for year in (2024, 2026):
            with ZipFile(self.archive, "w") as archive:
                archive.writestr("app/", b"")
                for name, body in self.expected.items():
                    archive.writestr(ZipInfo(name, (year, 1, 1, 0, 0, 0)), body)
            code, report = self.verify()
            self.assertEqual(code, 0)
            self.assertTrue(report["matches"])
            self.assertEqual(report["archiveEntries"], 2)
            self.assertEqual(report["npmLockfiles"], [])
            archive_digests.add(report["archiveSha256"])
        self.assertEqual(len(archive_digests), 2)

    def test_reports_root_npm_lockfiles_even_when_the_contents_differ(self):
        with ZipFile(self.archive, "w") as archive:
            for name, body in self.expected.items():
                archive.writestr(name, body)
            for name in ("package-lock.json", "npm-shrinkwrap.json", "app/package-lock.json"):
                archive.writestr(name, "{}")
        code, report = self.verify()
        self.assertEqual(code, 1)
        self.assertEqual(report["npmLockfiles"], ["npm-shrinkwrap.json", "package-lock.json"])
        self.assertIn("app/package-lock.json", report["extra"])

    def test_reports_missing_extra_and_changed_in_one_result(self):
        with ZipFile(self.archive, "w") as archive:
            archive.writestr("package.json", '{"name":"different"}')
            archive.writestr("README.md", "unexpected")
        code, report = self.verify()
        self.assertEqual(code, 1)
        self.assertEqual(report["missing"], ["app/page.tsx"])
        self.assertEqual(report["extra"], ["README.md"])
        self.assertEqual([entry["path"] for entry in report["changed"]], ["package.json"])

    def test_rejects_duplicate_zip_members(self):
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            with ZipFile(self.archive, "w") as archive:
                archive.writestr("package.json", "{}")
                archive.writestr("package.json", "{}")
        code, report = self.verify()
        self.assertEqual(code, 2)
        self.assertIn("Duplicate ZIP member", report["error"])

    def test_rejects_duplicate_keys_in_the_reference(self):
        digest = hashlib.sha256(b"{}").hexdigest()
        self.reference.write_text(
            '{"package.json":"%s","package.json":"%s"}' % (digest, digest), encoding="utf-8",
        )
        with ZipFile(self.archive, "w") as archive:
            archive.writestr("package.json", "{}")
        code, report = self.verify()
        self.assertEqual(code, 2)
        self.assertIn("Duplicate reference entry", report["error"])

    def test_rejects_an_unreadable_archive(self):
        self.archive.write_bytes(b"unfinished")
        code, report = self.verify()
        self.assertEqual(code, 2)
        self.assertFalse(report["matches"])

import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]


def load_script(name, filename):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts" / filename)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


package = load_script("package_python_wheel", "package-python-wheel.py")
artifacts = load_script("verify_python_wheel_artifacts", "verify-python-wheel-artifacts.py")


class WheelIdentityTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.protocol = json.loads((ROOT / "tests/fixtures/python-wheel-identity-54.json").read_text())
        cls.cases = {case["id"]: case for case in cls.protocol["cases"]}

    def make_wheel(self, path, members, *, reverse=False, year=2025, mode=0o100755):
        items = list(members.items())
        if reverse:
            items.reverse()
        with ZipFile(path, "w", compression=ZIP_DEFLATED) as wheel:
            for name, data in items:
                info = ZipInfo(name, (year, 6, 1, 12, 30, 0))
                info.create_system = 3
                info.external_attr = mode << 16
                wheel.writestr(info, data, compress_type=ZIP_DEFLATED)

    def test_normalization_ignores_zip_order_time_and_mode(self):
        members = {"bpm/a.py": b"a = 1\n", "pkg.dist-info/METADATA": b"Version: 1\n"}
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            self.make_wheel(tmp / "a.whl", members, year=2024, mode=0o100600)
            self.make_wheel(tmp / "b.whl", members, reverse=True, year=2030, mode=0o100755)
            package.normalize_wheel(tmp / "a.whl", tmp / "a-normal.whl")
            package.normalize_wheel(tmp / "b.whl", tmp / "b-normal.whl")
            self.assertEqual((tmp / "a-normal.whl").read_bytes(), (tmp / "b-normal.whl").read_bytes())

    def test_content_change_changes_normalized_bytes(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            self.make_wheel(tmp / "a.whl", {"bpm/a.py": b"a = 1\n"})
            self.make_wheel(tmp / "b.whl", {"bpm/a.py": b"a = 2\n"})
            package.normalize_wheel(tmp / "a.whl", tmp / "a-normal.whl")
            package.normalize_wheel(tmp / "b.whl", tmp / "b-normal.whl")
            self.assertNotEqual((tmp / "a-normal.whl").read_bytes(), (tmp / "b-normal.whl").read_bytes())

    def test_candidate_identity_matches_frozen_cases(self):
        same = self.cases["same-revision-same-candidate"]
        self.assertEqual(package.candidate_version(self.protocol["baseVersion"], same["revisions"][0]),
                         same["expectedVersion"])
        different = self.cases["different-revision-different-candidate"]
        actual = [package.candidate_version(self.protocol["baseVersion"], revision)
                  for revision in different["revisions"]]
        self.assertEqual(actual, different["expectedVersions"])
        self.assertEqual(len(set(actual)), 2)

    def test_invalid_revisions_abstain(self):
        for revision in self.cases["invalid-revision-abstains"]["invalidRevisions"]:
            with self.subTest(revision=revision), self.assertRaises(ValueError):
                package.validate_revision(revision)

    def test_release_mode_is_explicit_and_unstamped(self):
        case = self.cases["release-mode-is-explicit"]
        self.assertEqual(package.base_version(ROOT), case["expectedVersion"])
        with tempfile.TemporaryDirectory() as tmp, self.assertRaises(ValueError):
            package.pack(Path(tmp), ROOT, "0123456789abcdef0123456789abcdef01234567", release=True)

    def test_workflows_use_candidate_packager_and_cross_job_gate(self):
        gate = (ROOT / ".github/workflows/gate.yml").read_text()
        modules = (ROOT / ".github/workflows/modules-install.yml").read_text()
        self.assertIn("package-python-wheel.py", gate)
        self.assertIn("package-python-wheel.py", modules)
        self.assertIn("--revision \"$GITHUB_SHA\" --check-reproducible", gate)
        self.assertIn("--revision \"$GITHUB_SHA\" --check-reproducible", modules)
        self.assertIn("verify-python-wheel-artifacts.py", gate)
        self.assertNotIn("--release", gate)
        self.assertNotIn("--release", modules)
        self.assertNotIn("python -m pip wheel --no-deps . -w", gate)
        self.assertNotIn("python3 -m pip wheel --no-deps . -w", modules)


if __name__ == "__main__":
    unittest.main()

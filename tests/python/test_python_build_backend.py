"""Frozen contract for the isolated Python build backend (lot 75)."""

import json
from pathlib import Path
import tomllib
import unittest


ROOT = Path(__file__).resolve().parents[2]


class PythonBuildBackendTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.protocol = json.loads(
            (ROOT / "tests/fixtures/python-build-backend-75.json").read_text(encoding="utf-8")
        )
        cls.project = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))

    def test_protocol_records_the_unbounded_baseline_before_the_fix(self):
        baseline = self.protocol["baseline"]
        self.assertTrue(self.protocol["frozenBeforeImplementation"])
        self.assertEqual(baseline["buildRequirement"], "setuptools>=61.0")
        self.assertFalse(baseline["exactlyPinned"])
        self.assertTrue(baseline["backendCanChangeWithoutSourceChange"])

    def test_build_backend_is_the_reviewed_exact_version(self):
        self.assertEqual(
            self.project["build-system"]["requires"],
            [self.protocol["candidate"]["buildRequirement"]],
        )
        self.assertEqual(self.project["build-system"]["build-backend"], "setuptools.build_meta")

    def test_backend_preserves_the_declared_python_floor(self):
        candidate = self.protocol["candidate"]
        self.assertEqual(candidate["backendRequiresPython"], candidate["projectRequiresPython"])
        self.assertEqual(self.project["project"]["requires-python"], candidate["projectRequiresPython"])


if __name__ == "__main__":
    unittest.main()

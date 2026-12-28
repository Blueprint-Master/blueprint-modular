"""Verify that a successful HTTP response alone cannot certify a write."""
from copy import deepcopy
from pathlib import Path
import runpy
import unittest

verify = runpy.run_path(str(Path(__file__).with_name("verify-write-effects.py")))["verify"]
fixture = [{"width": 390, "firstGesture": "click", "checks": [
    {"phase": "edit", "patchRequests": 1, "statuses": [200], "stored": {"value": 0},
     "rendered": "0", "detailValue": 0},
    {"phase": "invalid", "patchRequests": 0, "visibleError": "Value required"},
]}]


class WriteEffectsTests(unittest.TestCase):
    def test_exact_observations(self):
        actual = deepcopy(fixture)
        actual[0]["checks"][0]["passed"] = False
        self.assertTrue(all(case["passed"] for case in verify(fixture, actual)))

    def test_mismatch_with_success_status(self):
        mutations = [
            ("patchRequests", 2),
            ("stored", {"value": 3}),
            ("rendered", "—"),
            ("detailValue", None),
            ("detailValue", False),
        ]
        for field, value in mutations:
            with self.subTest(field=field, value=value):
                actual = deepcopy(fixture)
                actual[0]["checks"][0][field] = value
                result = verify(fixture, actual)[0]
                self.assertFalse(result["passed"])
                self.assertEqual(result["differences"][0]["field"], field)

    def test_refusal_requires_no_write(self):
        actual = deepcopy(fixture)
        actual[0]["checks"][1]["patchRequests"] = 1
        self.assertFalse(verify(fixture, actual)[1]["passed"])

    def test_missing_and_duplicate_phases_fail(self):
        for checks in ([], fixture[0]["checks"] * 2):
            with self.subTest(checks=checks):
                actual = deepcopy(fixture)
                actual[0]["checks"] = checks
                with self.assertRaises(ValueError):
                    verify(fixture, actual)

    def test_missing_and_duplicate_runs_fail(self):
        for actual in ([], fixture * 2):
            with self.subTest(actual=actual):
                with self.assertRaises(ValueError):
                    verify(fixture, actual)


if __name__ == "__main__":
    unittest.main()

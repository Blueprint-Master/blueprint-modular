"""Frozen contract for the privileged PyPI publisher action (lot 76)."""

import json
from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[2]


class PyPIPublisherActionTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.protocol = json.loads(
            (ROOT / "tests/fixtures/pypi-publisher-action-76.json").read_text(encoding="utf-8")
        )
        cls.workflow = (ROOT / ".github/workflows/workflow.yml").read_text(encoding="utf-8")

    def test_protocol_records_the_privileged_moving_baseline(self):
        baseline = self.protocol["baseline"]
        self.assertTrue(self.protocol["frozenBeforeImplementation"])
        self.assertEqual(baseline["reference"], "pypa/gh-action-pypi-publish@release/v1")
        self.assertFalse(baseline["immutable"])
        self.assertIn(baseline["oidcPermission"], self.workflow)

    def test_publisher_action_uses_the_reviewed_full_commit(self):
        reference = self.protocol["candidate"]["reference"]
        self.assertRegex(reference, r"^pypa/gh-action-pypi-publish@[0-9a-f]{40}$")
        self.assertIn(f"uses: {reference}", self.workflow)
        self.assertNotIn("pypa/gh-action-pypi-publish@release/v1", self.workflow)

    def test_release_label_remains_reviewable_beside_the_sha(self):
        release = self.protocol["candidate"]["release"]
        expected = rf"uses:\s+{re.escape(self.protocol['candidate']['reference'])}\s+#\s+{re.escape(release)}"
        self.assertRegex(self.workflow, expected)


if __name__ == "__main__":
    unittest.main()

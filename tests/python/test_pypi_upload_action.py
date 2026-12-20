"""Frozen contract for the PyPI release artifact upload action (lot 78)."""

import json
from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[2]


class PyPIUploadActionTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.protocol = json.loads(
            (ROOT / "tests/fixtures/pypi-upload-action-78.json").read_text(encoding="utf-8")
        )
        cls.workflow = (ROOT / ".github/workflows/workflow.yml").read_text(encoding="utf-8")

    def test_protocol_records_the_moving_upload_baseline(self):
        baseline = self.protocol["baseline"]
        self.assertTrue(self.protocol["frozenBeforeImplementation"])
        self.assertEqual(baseline["reference"], "actions/upload-artifact@v4")
        self.assertFalse(baseline["immutable"])

    def test_upload_action_uses_the_reviewed_full_commit(self):
        reference = self.protocol["candidate"]["reference"]
        self.assertRegex(reference, r"^actions/upload-artifact@[0-9a-f]{40}$")
        self.assertIn(f"uses: {reference}", self.workflow)
        self.assertNotIn("actions/upload-artifact@v4", self.workflow)

    def test_upstream_evidence_is_bound_to_the_official_repository(self):
        candidate = self.protocol["candidate"]
        self.assertEqual(candidate["repository"], "actions/upload-artifact")
        self.assertRegex(candidate["upstreamActionBlob"], r"^[0-9a-f]{40}$")

    def test_qualified_wheel_payload_remains_identical(self):
        baseline = self.protocol["baseline"]
        self.assertRegex(
            self.workflow,
            rf"uses:\\s+actions/upload-artifact@[^\\s]+(?:\\s+#.*)?\\n"
            rf"\\s+with:\\n"
            rf"\\s+name:\\s+{re.escape(baseline['artifactName'])}\\n"
            rf"\\s+path:\\s+{re.escape(baseline['artifactPath'])}",
        )

    def test_release_label_remains_reviewable_beside_the_sha(self):
        release = self.protocol["candidate"]["release"]
        expected = rf"uses:\\s+{re.escape(self.protocol['candidate']['reference'])}\\s+#\\s+{re.escape(release)}"
        self.assertRegex(self.workflow, expected)


if __name__ == "__main__":
    unittest.main()

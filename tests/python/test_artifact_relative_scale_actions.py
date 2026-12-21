"""Lock the relative-scale qualification to reviewed action sources."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "artifact-relative-scale.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "artifact-relative-scale-actions-85.json"


class ArtifactRelativeScaleActionsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.workflow = WORKFLOW.read_text(encoding="utf-8")
        cls.contract = json.loads(FIXTURE.read_text(encoding="utf-8"))

    def _assert_action_is_pinned(self, action_name: str) -> None:
        action = next(
            item for item in self.contract["actions"] if item["name"] == action_name
        )
        expected = (
            f'uses: {action_name}@{action["commit"]} '
            f'# {action["humanVersion"]}'
        )
        self.assertEqual(self.workflow.count(expected), action["expectedCount"])
        self.assertNotRegex(
            self.workflow,
            rf"uses:\s*{re.escape(action_name)}@v\d+(?:\s|$)",
        )
        self.assertRegex(action["commit"], r"^[0-9a-f]{40}$")
        self.assertRegex(action["actionBlob"], r"^[0-9a-f]{40}$")

    def test_checkout_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/checkout")

    def test_setup_node_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/setup-node")

    def test_upload_artifact_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/upload-artifact")

    def test_trigger_permissions_and_matrix_are_preserved(self) -> None:
        required = (
            "branches: [master, codex/qualification-scale-bbf646f9]",
            "permissions:\n  contents: read",
            "runs-on: ubuntu-24.04",
            "timeout-minutes: 20",
            "matrix:\n        revision: [baseline, candidate]",
            "ref: ${{ github.event.pull_request.head.sha }}",
            "persist-credentials: false",
            "node-version: '22'",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)

    def test_operational_qualification_is_preserved(self) -> None:
        required = (
            "verify-artifact-relative-scale.py",
            "verify-artifact-gap-signs.py",
            "verify-artifact-neutral-band.py",
            "verify-artifact-small-gaps.py",
            "verify-artifact-chart-values.py",
            "node_modules/.bin/vitest run gate/interpret.test.ts",
            "blueprint-modules-v*.zip",
            "standalone.tar.gz",
            "if-no-files-found: error",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)


if __name__ == "__main__":
    unittest.main()


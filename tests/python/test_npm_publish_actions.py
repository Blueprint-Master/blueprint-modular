"""Lock the privileged npm workflow to reviewed action source identities."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "publish-core.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "npm-publish-actions-80.json"


class NpmPublishActionsTest(unittest.TestCase):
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
        self.assertIn(expected, self.workflow)
        self.assertNotRegex(
            self.workflow,
            rf"uses:\s*{re.escape(action_name)}@v\d+(?:\s|$)",
        )
        self.assertRegex(action["commit"], r"^[0-9a-f]{40}$")
        self.assertRegex(action["actionBlob"], r"^[0-9a-f]{40}$")

    def test_checkout_action_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/checkout")

    def test_setup_node_action_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/setup-node")

    def test_privileged_boundary_and_release_identity_are_preserved(self) -> None:
        required = (
            "id-token: write",
            "version:",
            "source_commit:",
            '"${{ inputs.version }}"',
            '"${{ inputs.source_commit }}"',
            "verify-npm-core-release.mjs",
            "git merge-base --is-ancestor",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)

    def test_action_inputs_and_publish_command_are_unchanged(self) -> None:
        required = (
            "ref: ${{ inputs.source_commit }}",
            "fetch-depth: 0",
            "persist-credentials: false",
            'node-version: "24"',
            'registry-url: "https://registry.npmjs.org"',
            "run: npm run publish:core",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)


if __name__ == "__main__":
    unittest.main()

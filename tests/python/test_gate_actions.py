"""Lock the convergence gate to reviewed action sources without weakening it."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "gate.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "gate-actions-83.json"


class GateActionsTest(unittest.TestCase):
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

    def test_setup_python_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/setup-python")

    def test_artifact_upload_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/upload-artifact")

    def test_artifact_downloads_are_immutable(self) -> None:
        self._assert_action_is_pinned("actions/download-artifact")

    def test_gate_execution_contract_is_preserved(self) -> None:
        required = (
            "on:\n  pull_request:",
            "uses: ./.github/workflows/modules-install.yml",
            "runs-on: ubuntu-24.04",
            "image: postgres:16",
            "node-version: '22'",
            "python-version: '3.12'",
            "run: npm run gate",
            "scripts/package-python-wheel.py",
            "scripts/verify-skeleton-wheel.py",
            "scripts/artifact-qa/browser.py",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)

        pull_request = re.search(
            r"\n  pull_request:\s*\n(?P<body>[\s\S]*?)"
            r"(?=\n  [a-zA-Z_]+:|\n\njobs:)",
            self.workflow,
        )
        self.assertIsNotNone(pull_request)
        self.assertNotRegex(pull_request.group("body"), r"^\s+branches:", re.MULTILINE)

    def test_wheel_identity_contract_is_preserved(self) -> None:
        required = (
            "needs: [gate, modules-install]",
            "name: blueprint-modular-wheel",
            "name: blueprint-modules-${{ github.sha }}",
            "scripts/verify-python-wheel-artifacts.py",
            '--revision "$GITHUB_SHA"',
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)


if __name__ == "__main__":
    unittest.main()

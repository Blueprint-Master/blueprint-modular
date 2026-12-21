"""Lock the release-archive qualification workflow to reviewed action sources."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "modules-install.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "modules-install-actions-82.json"
# Blob IDs are audit evidence; only the full commit SHAs execute in the workflow.


class ModulesInstallActionsTest(unittest.TestCase):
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

    def test_checkout_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/checkout")

    def test_setup_node_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/setup-node")

    def test_artifact_upload_is_immutable(self) -> None:
        self._assert_action_is_pinned("actions/upload-artifact")

    def test_installation_and_service_contract_is_preserved(self) -> None:
        required = (
            "permissions:\n  contents: read",
            "image: postgres:16",
            "image: mysql:8.4",
            "ref: ${{ (github.base_ref == 'codex/qualification-chart-0a097121'",
            "node-version: '22'",
            "npm run build:modules-bundle",
            "npm run build:standalone",
            "npx --no-install prisma migrate deploy",
            "scripts/verify-studio-insertions.py",
            "scripts/verify-modules-install.py",
            "scripts/verify-module-distributions.py",
            "scripts/verify-packed-modules.mjs",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)

    def test_release_artifact_contract_is_preserved(self) -> None:
        required = (
            "name: blueprint-modules-${{ github.sha }}",
            "${{ runner.temp }}/release/blueprint-modules-v*.zip",
            "${{ runner.temp }}/release/*.whl",
            "${{ runner.temp }}/release/*.tgz",
            "if-no-files-found: error",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)


if __name__ == "__main__":
    unittest.main()

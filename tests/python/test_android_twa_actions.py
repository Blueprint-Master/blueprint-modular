"""Lock the Android/TWA build boundary to reviewed action source identities.

The fixture records both the resolved commit and reviewed action.yml blob.
"""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "android-twa.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "android-twa-actions-81.json"
# Blob IDs are audit evidence; only the full commit SHAs execute in the workflow.


class AndroidTwaActionsTest(unittest.TestCase):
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

    def test_all_third_party_actions_are_immutable(self) -> None:
        for action in self.contract["actions"]:
            with self.subTest(action=action["name"]):
                self._assert_action_is_pinned(action["name"])

    def test_java_migration_uses_reviewed_node24_v5_source(self) -> None:
        setup_java = next(
            item
            for item in self.contract["actions"]
            if item["name"] == "actions/setup-java"
        )
        self.assertEqual("node24", setup_java["runtime"])
        self.assertNotIn("actions/setup-java@v4", self.workflow)

    def test_android_build_and_optional_signing_contract_is_preserved(self) -> None:
        required = (
            "permissions:\n  contents: read",
            'node-version: "22"',
            "distribution: temurin",
            'java-version: "17"',
            '"build-tools;36.1.0"',
            '"platforms;android-36"',
            "ANDROID_KEYSTORE_B64: ${{ secrets.ANDROID_KEYSTORE_B64 }}",
            "ANDROID_KEYSTORE_PASSWORD: ${{ secrets.ANDROID_KEYSTORE_PASSWORD }}",
            "ANDROID_KEY_PASSWORD: ${{ secrets.ANDROID_KEY_PASSWORD }}",
            "run: bash android/build-twa.sh",
            'AAPT2="$ANDROID_HOME/build-tools/36.1.0/aapt2"',
            'APKSIGNER="$ANDROID_HOME/build-tools/36.1.0/apksigner"',
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)

    def test_apk_artifact_contract_is_preserved(self) -> None:
        required = (
            "name: apk-${{ github.event.repository.name }}-${{ github.sha }}",
            "path: ${{ runner.temp }}/apk/",
            "if-no-files-found: error",
            "retention-days: 30",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)


if __name__ == "__main__":
    unittest.main()

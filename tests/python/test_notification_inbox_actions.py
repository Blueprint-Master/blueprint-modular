"""Lock the notification continuity qualification to reviewed action sources."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "notification-inbox.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "notification-inbox-actions-84.json"


class NotificationInboxActionsTest(unittest.TestCase):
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

    def test_trigger_and_permissions_are_preserved(self) -> None:
        required = (
            "pull_request:",
            "'components/NotificationBell.tsx'",
            "'components/usePersonalInbox.ts'",
            "'contexts/NotificationHistoryContext.tsx'",
            "'tests/notification-bell-inbox.test.tsx'",
            "'tests/notification-history-hydration.test.tsx'",
            "'.github/workflows/notification-inbox.yml'",
            "permissions:\n  contents: read",
            "runs-on: ubuntu-24.04",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)

    def test_inbox_qualification_is_preserved(self) -> None:
        required = (
            "ref: ${{ github.event.pull_request.head.sha }}",
            "node-version: '22'",
            "npm ci --ignore-scripts --no-audit --no-fund",
            "npx --no-install vitest run tests/notification-bell-inbox.test.tsx tests/notification-history-hydration.test.tsx",
        )
        for marker in required:
            with self.subTest(marker=marker):
                self.assertIn(marker, self.workflow)


if __name__ == "__main__":
    unittest.main()

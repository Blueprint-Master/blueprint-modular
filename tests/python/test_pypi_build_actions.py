import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "workflow.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "pypi-build-actions-79.json"


def _protocol() -> dict:
    return json.loads(FIXTURE.read_text(encoding="utf-8"))


def _build_job() -> str:
    workflow = WORKFLOW.read_text(encoding="utf-8")
    return workflow.split("\n  pypi-publish:", 1)[0]


class PypiBuildActionsTest(unittest.TestCase):
    protocol = _protocol()

    def test_protocol_is_frozen_and_records_official_evidence(self) -> None:
        self.assertIs(self.protocol["frozenBeforeImplementation"], True)
        self.assertEqual(len(self.protocol["actions"]), 3)
        for action in self.protocol["actions"]:
            with self.subTest(action=action["name"]):
                self.assertRegex(action["commit"], r"^[0-9a-f]{40}$")
                self.assertRegex(action["actionBlob"], r"^[0-9a-f]{40}$")
                self.assertTrue(action["commitUrl"].endswith(f"/commit/{action['commit']}"))

    def _assert_action_is_pinned(self, name: str) -> None:
        action = next(item for item in self.protocol["actions"] if item["name"] == name)
        build = _build_job()
        self.assertIn(f"uses: {action['name']}@{action['commit']}", build)
        self.assertNotIn(f"{action['name']}@{action['previousRef']}", build)

    def test_checkout_is_pinned_to_reviewed_commit(self) -> None:
        self._assert_action_is_pinned("actions/checkout")

    def test_setup_python_is_pinned_to_reviewed_commit(self) -> None:
        self._assert_action_is_pinned("actions/setup-python")

    def test_setup_node_is_pinned_to_reviewed_commit(self) -> None:
        self._assert_action_is_pinned("actions/setup-node")

    def test_build_runtime_inputs_are_unchanged(self) -> None:
        build = _build_job()
        preserved = self.protocol["preservedInputs"]
        self.assertIn(f"python-version: '{preserved['python-version']}'", build)
        self.assertIn(f"node-version: '{preserved['node-version']}'", build)

    def test_build_steps_and_publisher_boundary_are_preserved(self) -> None:
        workflow = WORKFLOW.read_text(encoding="utf-8")
        build = _build_job()
        self.assertIn('run: python scripts/verify-pypi-release-ref.py "$GITHUB_REF"', build)
        self.assertIn("run: bash scripts/build-python-runtime.sh", build)
        self.assertIn(
            "run: python scripts/package-python-wheel.py dist --release --check-reproducible",
            build,
        )
        self.assertIn("permissions:\n      id-token: write", workflow)
        self.assertIn(
            "pypa/gh-action-pypi-publish@7245906fb61fa33a13554f9d5fb856fe61758086",
            workflow,
        )

"""Frozen contract for the wheel handed to PyPI (lot 74)."""

import json
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[2]


class PyPIWheelPublicationTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.protocol = json.loads(
            (ROOT / "tests/fixtures/pypi-wheel-publication-74.json").read_text(encoding="utf-8")
        )
        cls.workflow = (ROOT / ".github/workflows/workflow.yml").read_text(encoding="utf-8")

    def test_protocol_records_the_reproduced_baseline_before_the_fix(self):
        baseline = self.protocol["baseline"]
        self.assertTrue(self.protocol["frozenBeforeImplementation"])
        self.assertFalse(baseline["sameSourceBuildsByteIdentical"])
        self.assertNotEqual(baseline["firstSha256"], baseline["secondSha256"])
        self.assertEqual(baseline["observedDifference"], "dist-info ZIP timestamps")
        self.assertTrue(baseline["workflowUsedGenericBuild"])

    def test_workflow_builds_the_reviewed_reproducible_release_wheel(self):
        command = "python scripts/package-python-wheel.py dist --release --check-reproducible"
        self.assertIn(command, self.workflow)
        self.assertNotIn("python -m build", self.workflow)
        self.assertNotIn("pip install build", self.workflow)
        self.assertIn("path: dist/*.whl", self.workflow)

    def test_workflow_installs_the_exact_wheel_outside_the_checkout(self):
        create = 'python -m venv "$RUNNER_TEMP/pypi-wheel-venv"'
        install = 'python" -m pip install --no-deps dist/*.whl'
        outside = 'cd "$RUNNER_TEMP"'
        identity = 'bpm.__version__ == version("blueprint-modular")'
        check = 'python" -m pip check'
        for token in (create, install, outside, identity, check):
            self.assertIn(token, self.workflow)

    def test_release_checks_precede_artifact_transfer(self):
        guard = 'python scripts/verify-pypi-release-ref.py "$GITHUB_REF"'
        runtime = "bash scripts/build-python-runtime.sh"
        package = "python scripts/package-python-wheel.py dist --release --check-reproducible"
        install = 'python" -m pip install --no-deps dist/*.whl'
        upload = "uses: actions/upload-artifact@v4"
        positions = [self.workflow.index(token) for token in (guard, runtime, package, install, upload)]
        self.assertEqual(positions, sorted(positions))


if __name__ == "__main__":
    unittest.main()

import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[2]
PROTOCOL = json.loads((ROOT / "tests/fixtures/pypi-release-ref-70.json").read_text())


def load_guard():
    path = ROOT / "scripts/verify-pypi-release-ref.py"
    spec = importlib.util.spec_from_file_location("verify_pypi_release_ref", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class PyPIReleaseRefTest(unittest.TestCase):
    def test_frozen_reference_cases(self):
        guard = load_guard()
        for case in PROTOCOL["cases"]:
            with self.subTest(case=case["id"]):
                try:
                    guard.verify_versions(
                        case["ref"], case["projectVersion"], case["runtimeVersion"]
                    )
                    accepted = True
                except ValueError:
                    accepted = False
                self.assertEqual(accepted, case["accepted"])

    def test_repository_versions_match_current_exact_tag(self):
        guard = load_guard()
        project, runtime = guard.read_versions(ROOT)
        self.assertEqual(project, runtime)
        self.assertEqual(guard.verify_release_ref(f"refs/tags/v{project}", ROOT), project)

    def test_command_refuses_mismatch_without_writing(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "bpm").mkdir()
            (root / "pyproject.toml").write_text('[project]\nversion = "1.2.3"\n')
            (root / "bpm/__init__.py").write_text('__version__ = "1.2.3"\n')
            result = subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "scripts/verify-pypi-release-ref.py"),
                    "refs/tags/v1.2.4",
                    "--source",
                    str(root),
                ],
                text=True,
                capture_output=True,
            )
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("does not match", result.stderr)
            self.assertEqual(sorted(path.relative_to(root).as_posix() for path in root.rglob("*")), [
                "bpm", "bpm/__init__.py", "pyproject.toml"
            ])

    def test_publish_workflow_invokes_guard_before_build(self):
        workflow = (ROOT / ".github/workflows/workflow.yml").read_text()
        guard = 'python scripts/verify-pypi-release-ref.py "$GITHUB_REF"'
        build = "python scripts/package-python-wheel.py dist --release --check-reproducible"
        self.assertIn(guard, workflow)
        self.assertIn(build, workflow)
        self.assertLess(workflow.index(guard), workflow.index(build))


if __name__ == "__main__":
    unittest.main()

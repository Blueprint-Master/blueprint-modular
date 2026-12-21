"""Installed-wheel contract for Blueprint Modular package data.

The protocol fixture records the four warnings observed on the frozen master
before the packaging correction.  These tests qualify the candidate wheel;
they do not publish it or make any production claim.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import zipfile


ROOT = Path(__file__).resolve().parents[2]
PROTOCOL_PATH = ROOT / "tests" / "fixtures" / "python-package-data-92.json"


class PythonPackageDataContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.protocol = json.loads(PROTOCOL_PATH.read_text(encoding="utf-8"))

    def test_protocol_preserves_the_observed_baseline(self) -> None:
        self.assertTrue(self.protocol["frozenBeforeFix"])
        self.assertEqual(
            self.protocol["baseline"]["buildBackendWarnings"],
            [
                "bpm.frontend",
                "bpm.frontend.src",
                "bpm.static",
                "bpm.static.assets",
            ],
        )
        self.assertFalse(self.protocol["limits"]["publication"])
        self.assertFalse(self.protocol["limits"]["productionVerified"])

    def test_package_data_is_explicit_not_implicitly_discovered(self) -> None:
        config = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
        self.assertIn("[tool.setuptools]\n", config)
        self.assertIn("include-package-data = false", config)
        self.assertIn("[tool.setuptools.package-data]\n", config)
        self.assertIn('"static/**/*"', config)
        self.assertIn('"frontend/src/**/*"', config)

    def test_built_wheel_has_no_ambiguous_package_warning_and_keeps_assets(self) -> None:
        with tempfile.TemporaryDirectory(prefix="bpm-wheel-92-") as temp_dir:
            output_dir = Path(temp_dir) / "dist"
            result = subprocess.run(
                [
                    sys.executable,
                    "-m",
                    "pip",
                    "wheel",
                    str(ROOT),
                    "--no-deps",
                    "--no-build-isolation",
                    "--wheel-dir",
                    str(output_dir),
                ],
                cwd=ROOT,
                check=False,
                capture_output=True,
                text=True,
            )
            build_output = result.stdout + result.stderr
            self.assertEqual(result.returncode, 0, build_output)
            self.assertNotIn("BuildBackendWarning", build_output)

            wheels = list(output_dir.glob("blueprint_modular-*.whl"))
            self.assertEqual(len(wheels), 1, wheels)
            with zipfile.ZipFile(wheels[0]) as wheel:
                members = set(wheel.namelist())
                for required in self.protocol["requiredPaths"]:
                    self.assertIn(required, members)
                assets = [name for name in members if name.startswith("bpm/static/assets/")]
                self.assertGreaterEqual(len(assets), self.protocol["minimumAssetCount"])

    def test_installed_wheel_exposes_runtime_and_frontend_assets(self) -> None:
        with tempfile.TemporaryDirectory(prefix="bpm-install-92-") as temp_dir:
            temp = Path(temp_dir)
            wheel_dir = temp / "dist"
            target = temp / "site"
            build = subprocess.run(
                [
                    sys.executable,
                    "-m",
                    "pip",
                    "wheel",
                    str(ROOT),
                    "--no-deps",
                    "--no-build-isolation",
                    "--wheel-dir",
                    str(wheel_dir),
                ],
                cwd=ROOT,
                check=False,
                capture_output=True,
                text=True,
            )
            self.assertEqual(build.returncode, 0, build.stdout + build.stderr)
            wheel = next(wheel_dir.glob("blueprint_modular-*.whl"))
            install = subprocess.run(
                [
                    sys.executable,
                    "-m",
                    "pip",
                    "install",
                    "--no-deps",
                    "--target",
                    str(target),
                    str(wheel),
                ],
                check=False,
                capture_output=True,
                text=True,
            )
            self.assertEqual(install.returncode, 0, install.stdout + install.stderr)
            probe = subprocess.run(
                [
                    sys.executable,
                    "-c",
                    (
                        "from importlib.resources import files; "
                        "root=files('bpm'); "
                        "assert root.joinpath('static/index.html').is_file(); "
                        "assert root.joinpath('frontend/index.html').is_file(); "
                        "from bpm.cli import main; assert callable(main)"
                    ),
                ],
                check=False,
                capture_output=True,
                text=True,
                env={**os.environ, "PYTHONPATH": str(target)},
            )
            self.assertEqual(probe.returncode, 0, probe.stdout + probe.stderr)


if __name__ == "__main__":
    unittest.main()

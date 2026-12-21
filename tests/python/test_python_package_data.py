"""Frozen contract for explicit Python package data (lot 73)."""

import json
from pathlib import Path
import tomllib
import unittest


ROOT = Path(__file__).resolve().parents[2]


class PythonPackageDataTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.protocol = json.loads(
            (ROOT / "tests/fixtures/python-package-data-73.json").read_text(encoding="utf-8")
        )
        cls.project = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))

    def test_protocol_was_frozen_before_implementation(self):
        self.assertTrue(self.protocol["frozenBeforeImplementation"])
        self.assertEqual(self.protocol["baseline"]["warningCount"], 4)
        self.assertEqual(
            self.protocol["baseline"]["warningPackages"],
            ["bpm.frontend", "bpm.frontend.src", "bpm.static", "bpm.static.assets"],
        )

    def test_setuptools_uses_only_the_reviewed_package_data_table(self):
        setuptools = self.project["tool"]["setuptools"]
        self.assertIs(setuptools.get("include-package-data"), False)
        self.assertEqual(setuptools["packages"]["find"]["include"], ["bpm*"])
        self.assertIs(setuptools["packages"]["find"]["namespaces"], False)

        package_data = setuptools["package-data"]["bpm"]
        self.assertIn("manifest.json", package_data)
        self.assertIn("static/**/*", package_data)
        self.assertIn("frontend/src/**/*", package_data)
        self.assertIn("frontend/package-lock.json", package_data)

    def test_runtime_directories_are_data_not_namespace_packages(self):
        for relative in ("bpm/frontend", "bpm/frontend/src", "bpm/static", "bpm/static/assets"):
            with self.subTest(relative=relative):
                self.assertFalse((ROOT / relative / "__init__.py").exists())


if __name__ == "__main__":
    unittest.main()

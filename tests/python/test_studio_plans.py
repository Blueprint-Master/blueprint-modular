"""Contract checks for a locally built Python runtime or installed wheel."""
import io
import json
from pathlib import Path
import unittest
from unittest.mock import patch
import zipfile

import bpm


class StudioPlans(unittest.TestCase):
    def setUp(self):
        bpm.reset_current_nodes()
        self.addCleanup(bpm.reset_current_nodes)
        self.plan = dict(target="app", title="Mon trajet", components=[
            {"name": "bpm.autocomplete", "fields": {"title": "Gare", "lines": "Paris\nLille"}},
        ])

    def test_build_required(self):
        with patch("bpm.studio._ASSETS", Path(__file__).parent):
            with self.assertRaisesRegex(RuntimeError, "build-python-runtime"):
                bpm.studio_catalogue()

    def test_no_lossy_floats_or_oversized_input(self):
        for plan in [[], {"n": float("nan")}, {"title": "🌅" * 250001}]:
            with self.assertRaises(ValueError):
                bpm.studio_check(plan)

    def test_only_html_and_zip(self):
        with self.assertRaises(ValueError):
            bpm.studio_export(self.plan, format="exe")

    def test_in_memory_preview_does_not_invoke_node(self):
        with patch("bpm.studio._asset"), patch("subprocess.run") as node:
            bpm.studio_screen(self.plan)
            saved, = bpm.get_current_nodes()
            self.assertEqual(saved["type"], "studio_screen")
            self.assertEqual(json.loads(saved["props"]["plan"]), self.plan)
            self.plan["title"] = "Changed"
            self.assertNotIn("Changed", saved["props"]["plan"])
            node.assert_not_called()

    def test_built_bridge(self):
        # A plain checkout has no wheel assets until the frontend build.
        if (Path(bpm.__file__).resolve().parents[1] / "pyproject.toml").exists() and not (
            Path(bpm.__file__).parent / "static/assets/studio.mjs"
        ).exists():
            self.skipTest("Build the Python runtime before running export checks")
        catalog = bpm.studio_catalogue()
        self.assertIn("bpm.autocomplete", [x["name"] for x in catalog["components"] if x["insertable"]])
        self.assertTrue(bpm.studio_check(self.plan)["valid"])
        self.assertIn(b"<!doctype html>", bpm.studio_export(self.plan))
        with zipfile.ZipFile(io.BytesIO(bpm.studio_export(self.plan, format="zip"))) as archive:
            self.assertIn("app.webmanifest", archive.namelist())
            self.assertEqual(json.loads(archive.read("project.json"))["name"], self.plan["title"])
        with patch("shutil.which", return_value=None):
            with self.assertRaisesRegex(RuntimeError, "Node"):
                bpm.studio_check(self.plan)

"""The wheel must expose the same 188 Studio routes as the React build."""
from collections import Counter
import json
from pathlib import Path
import unittest

import bpm


ROOT = Path(__file__).resolve().parents[2]
PROTOCOL = json.loads(
    (ROOT / "studio/tests/fixtures/runtime-routes-69.json").read_text(encoding="utf-8")
)


class StudioRouteParity(unittest.TestCase):
    def test_bundled_catalogue_keeps_exact_routes(self):
        assets = Path(bpm.__file__).parent / "static/assets"
        if not (assets / "studio.json").is_file():
            self.skipTest("Build the Python runtime before checking the bundled catalogue")
        catalogue = bpm.studio_catalogue()
        components = catalogue["components"]
        self.assertEqual(sorted(catalogue["targets"]), PROTOCOL["expected"]["targets"])
        self.assertEqual(len(components), PROTOCOL["expected"]["total"])
        self.assertEqual(len({item["name"] for item in components}), len(components))
        self.assertTrue(all(item["insertable"] for item in components))
        self.assertEqual(
            Counter(item["mode"] for item in components),
            Counter(PROTOCOL["expected"]["routes"]),
        )
        for item in components:
            self.assertEqual(
                item["entry"], f"@blueprint-modular/core/{item['mode']}", item["name"]
            )
            self.assertTrue(item["type"], item["name"])


if __name__ == "__main__":
    unittest.main()

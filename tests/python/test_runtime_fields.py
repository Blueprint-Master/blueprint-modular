"""Every node a public function emits has a renderer, and every field answers the script."""
from pathlib import Path
import re
import unittest

import bpm
from bpm import server

ROOT = Path(__file__).resolve().parents[2]


class RuntimeFields(unittest.TestCase):
    def setUp(self):
        bpm.reset_current_nodes()
        bpm.session_state.clear()

    tearDown = setUp

    def test_fields_return_what_the_browser_sends_and_show_it_again(self):
        cases = [
            (bpm.textarea, "textarea", {}, "note"),
            (bpm.checkbox, "checkbox", {}, True),
            (bpm.radiogroup, "radiogroup", {"options": ["a", "b"], "value": "a"}, "b"),
            (bpm.slider, "slider", {"value": 2}, 7.0),
            (bpm.dateinput, "dateinput", {}, "2026-12-31"),
            (bpm.colorpicker, "colorpicker", {}, "#ff0000"),
        ]
        for function, kind, options, sent in cases:
            with self.subTest(kind=kind):
                server._apply_action("field_change", {"type": kind, "key": "k", "value": sent})
                self.assertEqual(function("Label", key="k", **options), sent)
                self.assertEqual(bpm.get_current_nodes()[-1]["props"]["value"], sent)

    def test_input_and_toggle_show_the_kept_value_after_a_reload(self):
        for function, action, sent in ((bpm.input, "input_change", "Grace"), (bpm.toggle, "toggle_change", True)):
            for key in ("k", None):
                with self.subTest(function=function.__name__, key=key):
                    self.setUp()
                    function("Label", key=key)
                    emitted = bpm.get_current_nodes()[-1]["props"]
                    server._apply_action(action, {"key": emitted["key"], "value": sent})
                    bpm.reset_current_nodes()
                    self.assertEqual(function("Label", key=key), sent)
                    self.assertEqual(bpm.get_current_nodes()[-1]["props"]["value"], sent)

    def test_unknown_field_types_do_not_reach_the_session(self):
        server._apply_action("field_change", {"type": "clicked", "key": "pay", "value": True})
        self.assertEqual(dict(bpm.session_state), {})

    def test_each_emitted_node_has_a_renderer(self):
        renderer = (ROOT / "bpm/frontend/src/NodeRenderer.tsx").read_text(encoding="utf-8")
        core = (ROOT / "packages/core/src/bpm.tsx").read_text(encoding="utf-8")
        handled = set(re.findall(r"case '(\w+)'", renderer)) | set(re.findall(r"^  (\w+)[:,(]", core, re.M))
        emitted = set(re.findall(r'_node\(\s*"(\w+)"', (ROOT / "bpm/__init__.py").read_text(encoding="utf-8")))
        self.assertEqual(emitted - handled, set())


if __name__ == "__main__":
    unittest.main()

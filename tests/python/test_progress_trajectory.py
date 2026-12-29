import json
import unittest

import bpm


class ProgressTrajectory(unittest.TestCase):
    def setUp(self):
        bpm.reset_current_nodes()

    def tearDown(self):
        bpm.reset_current_nodes()

    def test_numeric_history_is_transported_in_order_and_projects_fields(self):
        context = dict(reference=80, direction="higher_is_better")
        history = [dict(t=2000, v=72, internal="omit"), dict(t=1000, v=20)]
        bpm.progress(history, max=100, show_value=True, context=context)
        history[0]["v"] = 99
        props = bpm.get_current_nodes()[0]["props"]
        self.assertEqual(props["value"], [{"t": 2000, "v": 72}, {"t": 1000, "v": 20}])
        self.assertEqual(props["context"], context)
        self.assertNotIn("internal", json.dumps(props, allow_nan=False))

    def test_empty_and_duplicate_history_remain_explicit_for_core(self):
        bpm.progress([])
        bpm.progress([dict(t=1000, v=20), dict(t=1000, v=72)])
        self.assertEqual([len(node["props"]["value"]) for node in bpm.get_current_nodes()], [0, 2])

    def test_malformed_history_rejects_atomically(self):
        for value in ([None], [{"t": 1000}], [{"t": "1000", "v": 20}],
                      [{"t": 1000, "v": float("inf")}], [{"t": True, "v": 20}]):
            with self.subTest(value=value), self.assertRaises(ValueError):
                bpm.progress(value)
        self.assertEqual(bpm.get_current_nodes(), [])

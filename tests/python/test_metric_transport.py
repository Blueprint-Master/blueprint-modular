import json
from decimal import Decimal
import unittest

import bpm


class MetricTransport(unittest.TestCase):
    def setUp(self):
        bpm.reset_current_nodes()

    tearDown = setUp

    def test_bad_values_abstain_inside_rows(self):
        values = (None, float("nan"), -float("inf"), float("inf"), False,
                  Decimal("NaN"), " ", "—", " — ", [], {"private": 4})
        refs = [bpm.metric("A", value, "+7 %") for value in values]
        refs.append(bpm.metric("B", 0, 0))
        bpm.metric_row(refs)
        raw = json.dumps(bpm.get_current_nodes(), allow_nan=False)
        self.assertNotIn("private", raw)
        row = json.loads(raw)[0]["props"]["metrics"]
        for item in row[:-1]:
            self.assertEqual(item["props"], dict(label="A", value="—", delta=None, unavailable="value"))
        self.assertEqual(row[-1]["props"], dict(label="B", value=0, delta=0))

    def test_bad_delta_preserves_observation(self):
        for delta in (float("inf"), float("nan"), True, Decimal("-Infinity")):
            bpm.metric("A", 18, delta)
        for node in bpm.get_current_nodes():
            self.assertEqual(node["props"], dict(label="A", value=18, delta=None, unavailable="delta"))

    def test_display_only_numbers_and_text(self):
        for value in (2**53 + 1, -(2**53 + 1), Decimal("0.0030"), "12 km", "0", "-", "–"):
            bpm.metric("A", value, "-2 h")
            self.assertEqual(bpm.get_current_nodes()[-1]["props"],
                             dict(label="A", value=str(value), delta="-2 h"))
        bpm.metric("A", 2**53 - 1, 2**53 + 1)
        self.assertEqual(bpm.get_current_nodes()[-1]["props"],
                         dict(label="A", value=2**53 - 1, delta="9007199254740993"))

    def test_comparison_stays_strict(self):
        with self.assertRaises(ValueError):
            bpm.metric("A", 2**53 + 1, context={})
        with self.assertRaises(ValueError):
            bpm.metric("A", float("nan"), context={})
        with self.assertRaises(ValueError):
            bpm.metric("A", 12, name=float("inf"))
        self.assertEqual(bpm.get_current_nodes(), [])

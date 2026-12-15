import unittest
import bpm


class Instruments(unittest.TestCase):
    def setUp(self):
        bpm.reset_current_nodes()

    def tearDown(self):
        bpm.reset_current_nodes()

    def test_scoped_context_and_visible_keys(self):
        basis = dict(unit="km/h", source="example", period="day", quality="verified")
        c = dict(reference=10, direction="lower_is_better", measures=dict(observed=basis, target=basis))
        bpm.metric("Speed", 0, context=c)
        bpm.progress(1, max=3, context=dict(reference=3, direction="higher_is_better"))
        bpm.line_chart([dict(x=0, y=0, hidden="private")], context=c)
        basis["unit"] = "m/s"
        metric, bar, line = bpm.get_current_nodes()
        self.assertEqual(metric["props"]["context"]["measures"]["target"]["unit"], "km/h")
        self.assertEqual(bar["props"]["max"], 3)
        self.assertEqual(line["props"]["data"], [{"x": 0, "y": 0}])
        self.assertEqual(metric["props"]["value"], 0)

    def test_invalid_is_atomic(self):
        for value in (float("nan"), float("inf"), True, 2**53, "13"):
            with self.assertRaises(ValueError):
                bpm.metric("A", value, context={})
            with self.assertRaises(ValueError):
                bpm.progress(1, context=dict(reference=value))
            with self.assertRaises(ValueError):
                bpm.line_chart([dict(x=0, y=value)])
        for c in (dict(secret="X"), dict(measures={}), dict(normalRange=[1])):
            with self.assertRaises(ValueError):
                bpm.metric("A", 10, context=c)
        with self.assertRaises(ValueError):
            bpm.metric("A", 10, delta=1, context={})
        self.assertEqual(bpm.get_current_nodes(), [])

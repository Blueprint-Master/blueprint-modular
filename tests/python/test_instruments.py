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
            # Une mesure absente est un trou ; une mesure fausse reste refusée.
            if value != value:
                continue
            with self.assertRaises(ValueError):
                bpm.line_chart([dict(x=0, y=value)])
        for c in (dict(secret="X"), dict(measures={}), dict(normalRange=[1])):
            with self.assertRaises(ValueError):
                bpm.metric("A", 10, context=c)
        with self.assertRaises(ValueError):
            bpm.metric("A", 10, delta=1, context={})
        self.assertEqual(bpm.get_current_nodes(), [])

    def test_calendar_axis_preserves_civil_dates_and_projects_observations(self):
        context = dict(reference=10, direction="higher_is_better")
        series = [
            {"x": "2024-02-28", "y": 8, "internal": "discard"},
            {"x": "2024-02-29", "y": 12},
            {"x": "2024-03-01", "y": 13},
        ]
        bpm.line_chart(series, context=context)
        node, = bpm.get_current_nodes()
        self.assertEqual(node, {
            "type": "lineChart",
            "props": {
                "data": [{"x": row["x"], "y": row["y"]} for row in series],
                "context": context,
            },
        })

    def test_a_missing_measure_leaves_a_gap_and_invalid_ones_are_refused(self):
        bpm.line_chart([{"x": 0, "y": 1}, {"x": 1, "y": None}, {"x": 2, "y": float("nan")}, {"x": 3, "y": 4}])
        self.assertEqual([p["y"] for p in bpm.get_current_nodes()[-1]["props"]["data"]], [1, None, None, 4])
        for row in ({"x": 1}, {"x": 1, "y": "NaN"}, {"x": None, "y": 1}, {"x": float("nan"), "y": 1}):
            with self.subTest(row=row), self.assertRaises(ValueError):
                bpm.line_chart([{"x": 0, "y": 1}, row])

    def test_numpy_scalars_count_as_numbers(self):
        class Scalar:
            dtype, ndim = "int64", 0
            def item(self): return 125000

        bpm.metric("Total", Scalar(), delta=Scalar())
        bpm.metric("Total", Scalar(), context=dict(reference=Scalar(), direction="higher_is_better"))
        bpm.line_chart([{"x": Scalar(), "y": Scalar()}])
        plain, judged, chart = bpm.get_current_nodes()
        self.assertEqual((plain["props"]["value"], plain["props"]["delta"]), (125000, 125000))
        self.assertNotIn("unavailable", plain["props"])
        self.assertEqual((judged["props"]["value"], judged["props"]["context"]["reference"]), (125000, 125000))
        self.assertEqual(chart["props"]["data"], [{"x": 125000, "y": 125000}])

    def test_numpy_nanoseconds_stay_dates_and_durations(self):
        from datetime import datetime, timedelta
        class Nano:
            ndim = 0
            def __init__(self, kind, unit="ns"): self.kind, self.unit = kind, unit
            @property
            def dtype(self): return type("D", (), {"kind": self.kind, "itemsize": 8})()
            def astype(self, target): return Nano(self.kind, target[-3:-1])
            def item(self):
                if self.unit == "ns": return 1782864000000000000
                return datetime(2026, 7, 1) if self.kind == "M" else timedelta(hours=1)

        bpm.table([{"jour": Nano("M")}])
        self.assertEqual(bpm.get_current_nodes()[-1]["props"]["rows"], [{"jour": "2026-07-01"}])
        bpm.metric("Durée", Nano("m"))
        self.assertEqual(bpm.get_current_nodes()[-1]["props"]["unavailable"], "value")
        bpm.line_chart([{"x": Nano("M"), "y": 1}])
        self.assertEqual(bpm.get_current_nodes()[-1]["props"]["data"], [{"x": "2026-07-01", "y": 1}])
        with self.assertRaises(ValueError):
            bpm.line_chart([{"x": 1, "y": Nano("m")}])

    def test_date_objects_name_the_same_days_as_text(self):
        from datetime import date, datetime, timezone
        bpm.line_chart([{"x": date(2026, 7, 1), "y": 1}, {"x": datetime(2026, 8, 1), "y": 2}])
        self.assertEqual([p["x"] for p in bpm.get_current_nodes()[-1]["props"]["data"]], ["2026-07-01", "2026-08-01"])
        for x in (datetime(2026, 8, 1, 9), datetime(2026, 8, 1, tzinfo=timezone.utc)):
            with self.subTest(x=x), self.assertRaises(ValueError):
                bpm.line_chart([{"x": date(2026, 7, 1), "y": 1}, {"x": x, "y": 2}])

    def test_calendar_axis_rejects_noncanonical_dates_and_mixed_units_atomically(self):
        for x in ("2026-02-29", "2024-02-30", "2024-2-29", "20240229",
                  "2024-W09-4", "2024-02-29T00:00:00Z", "2024-02-29\n",
                  "29/02/2024", "12", True, None, 1709251200000):
            with self.subTest(x=x), self.assertRaises(ValueError):
                bpm.line_chart([{"x": "2024-02-28", "y": 10}, {"x": x, "y": 12}])
        self.assertEqual(bpm.get_current_nodes(), [])

    def test_numeric_axis_keeps_numeric_types_and_zero(self):
        bpm.line_chart([{"x": -1.5, "y": 8}, {"x": 0, "y": 12}])
        node, = bpm.get_current_nodes()
        self.assertEqual(node["props"]["data"], [{"x": -1.5, "y": 8}, {"x": 0, "y": 12}])

    def test_calendar_axis_without_comparison_rejects_repeated_dates_atomically(self):
        for second_value in (8, 13):
            with self.subTest(second_value=second_value), self.assertRaisesRegex(ValueError, "distinct"):
                bpm.line_chart([{"x": "2024-02-28", "y": 8},
                                {"x": "2024-03-01", "y": 12},
                                {"x": "2024-02-28", "y": second_value}])
        self.assertEqual(bpm.get_current_nodes(), [])

    def test_calendar_axis_without_comparison_sorts_a_copy(self):
        series = [{"x": "2026-03-10", "y": 9}, {"x": "2026-03-01", "y": 2},
                  {"x": "2026-03-04", "y": 7.25}]
        snapshot = [row.copy() for row in series]
        bpm.line_chart(series)
        node, = bpm.get_current_nodes()
        self.assertEqual(node["props"]["data"], [snapshot[1], snapshot[2], snapshot[0]])
        self.assertNotIn("context", node["props"])
        self.assertEqual(series, snapshot)

    def test_calendar_axis_with_comparison_keeps_duplicates_for_visible_abstention(self):
        series = [{"x": "2024-02-28", "y": 8}, {"x": "2024-02-28", "y": 13}]
        context = dict(reference=10, direction="higher_is_better")
        bpm.line_chart(series, context=context)
        node, = bpm.get_current_nodes()
        self.assertEqual(node["props"], {"data": series, "context": context})

    def test_numeric_axis_keeps_repeated_coordinates_and_input_order(self):
        series = [{"x": 10, "y": 8}, {"x": 4, "y": 2}, {"x": 10, "y": 13}]
        bpm.line_chart(series)
        node, = bpm.get_current_nodes()
        self.assertEqual(node["props"]["data"], series)

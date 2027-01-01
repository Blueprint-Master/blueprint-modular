import unittest
import bpm


class Explorer(unittest.TestCase):
    def setUp(self):
        bpm.reset_current_nodes()

    def tearDown(self):
        bpm.reset_current_nodes()

    def test_project_columns_before_sending(self):
        column = dict(key="n", label="Lots", type="number")
        bpm.data_explorer([{"n": 0, "private": "omit"}, {"n": None}], columns=[column], mode="analytics")
        node, = bpm.get_current_nodes()
        self.assertEqual(node, dict(type="dataExplorer", props=dict(
            mode="analytics", data=[{"n": 0}, {"n": None}], columns=[column])))

    def test_unions_keys_and_preserves_false(self):
        bpm.data_explorer([{"a": False}, {"b": "suite"}], page_size=1)
        node, = bpm.get_current_nodes()
        self.assertEqual(node["props"]["data"], [{"a": False, "b": None}, {"a": None, "b": "suite"}])
        self.assertEqual(node["props"]["pageSize"], 1)

    def test_empty_pandas_cells_and_days_do_not_break_the_page(self):
        from datetime import date, datetime
        bpm.data_explorer([{"n": float("nan"), "jour": date(2026, 7, 1), "a": datetime(2026, 7, 1, 9, 30)}])
        self.assertEqual(bpm.get_current_nodes()[0]["props"]["data"], [{"n": None, "jour": "2026-07-01", "a": "2026-07-01 09:30:00"}])
        bpm.data_explorer([{"d": datetime(2026, 7, 1)}], columns=[dict(key="d", label="D", type="date")], mode="analytics")
        self.assertEqual(bpm.get_current_nodes()[1]["props"]["data"], [{"d": "2026-07-01"}])

    def test_a_column_with_hours_keeps_them_on_every_row(self):
        from datetime import datetime
        bpm.data_explorer([{"h": datetime(2026, 7, 10, 9, 30)}, {"h": datetime(2026, 7, 2)}])
        self.assertEqual([r["h"] for r in bpm.get_current_nodes()[0]["props"]["data"]], ["2026-07-10 09:30:00", "2026-07-02 00:00:00"])

    def test_rejects_bad_inputs_atomically(self):
        col = dict(key="n", label="Lots", type="number")
        for options in [dict(mode="analytics"), dict(mode="unknown"), dict(columns=[]),
                        dict(columns=[col,col]), dict(page_size=True), dict(page_size=0),
                        dict(columns=[dict(col, label=" ")]), dict(columns=[dict(col, key="__proto__")]),
                        dict(columns=[dict(col, unsupported=True)]),
                        dict(mode="analytics",columns=[col],exportable=True),
                        dict(mode="analytics",columns=[dict(col,type="enum",enumValues=["a"])]),
                        dict(mode="analytics",columns=[dict(col,type="date")])]:
            with self.subTest(options=options), self.assertRaises(ValueError):
                bpm.data_explorer([{"n": 1}], **options)
        for value in [float("inf"), 2**53, [], {}, True, "12x"]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                bpm.data_explorer([{"n": value}], columns=[col])
        self.assertEqual(bpm.get_current_nodes(), [])

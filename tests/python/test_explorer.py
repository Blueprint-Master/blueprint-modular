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
        for value in [float("nan"), float("inf"), 2**53, [], {}, True, "12x"]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                bpm.data_explorer([{"n": value}], columns=[col])
        self.assertEqual(bpm.get_current_nodes(), [])

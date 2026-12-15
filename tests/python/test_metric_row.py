import unittest
import bpm
from bpm.cli import _nodes_to_html


class Rows(unittest.TestCase):
    def setUp(self):
        bpm.reset_current_nodes()

    def tearDown(self):
        bpm.reset_current_nodes()

    def test_group_only_the_last_metrics(self):
        bpm.metric("alone", 1)
        a = bpm.metric("A", 2)
        b = bpm.metric("B", 3, name="b", context=dict(reference=1, direction="higher_is_better"))
        self.assertFalse(a)
        before = bpm.get_current_nodes()
        bpm.metricRow([a, b])
        self.assertEqual(bpm.get_current_nodes(), [
            before[0], {"type": "metrics_row", "props": {"metrics": before[1:]}}])
        self.reject([a, b])

    def reject(self, refs):
        before = bpm.get_current_nodes()
        with self.assertRaises(ValueError):
            bpm.metric_row(refs)
        self.assertEqual(before, bpm.get_current_nodes())

    def test_order_and_identity(self):
        a = bpm.metric("A", 1)
        b = bpm.metric("A", 1)
        for refs in ([], [None], [b, a], [a, a], [b, b], [a]):
            self.reject(refs)
        bpm.write("middle")
        c = bpm.metric("C", 2)
        self.reject([b, c])
        bpm.reset_current_nodes()
        bpm.metric("C", 2)
        self.reject([c])

    def test_fallback_keeps_metric_labels_as_text(self):
        bpm.metric_row([bpm.metric("</script>", 1)])
        self.assertEqual(_nodes_to_html(bpm.get_current_nodes()).count("</script>"), 1)

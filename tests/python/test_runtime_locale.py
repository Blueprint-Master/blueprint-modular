"""The page language reaches the browser, even when the script then fails."""
from datetime import datetime
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import bpm
from bpm import server


class RuntimeLocale(unittest.TestCase):
    def setUp(self):
        bpm.reset_current_nodes()

    tearDown = setUp

    def answer(self, source):
        with TemporaryDirectory() as directory:
            app = Path(directory, "app.py")
            app.write_text(source, encoding="utf-8")
            handler = object.__new__(server.BPMHandler)
            handler.path, handler.script_path = "/api/nodes", str(app)
            with patch.object(handler, "_send") as send:
                handler.do_GET()
            status, _, body = send.call_args.args
            return status, json.loads(body, parse_constant=self.fail)

    def test_french_stays_the_default(self):
        _, page = self.answer("import bpm\nbpm.write('ok')\n")
        self.assertEqual((page["title"], page["locale"]), ("BPM App", "fr"))

    def test_the_script_chooses_title_and_language(self):
        _, page = self.answer("import bpm\nbpm.set_page_config(page_title='Sales', locale='en')\n")
        self.assertEqual((page["title"], page["locale"]), ("Sales", "en"))

    def test_an_empty_pandas_cell_does_not_blank_the_page(self):
        handler_page = self.answer("import bpm\nbpm.table([{'a': float('nan'), 'b': [1.5, float('inf')]}])\n")[1]
        self.assertEqual(handler_page["nodes"][0]["props"]["rows"], [{"a": None, "b": [1.5, None]}])

    def test_empty_pandas_dates_are_empty_cells(self):
        class NaT(datetime):
            """Comme pandas.NaT : un datetime différent de lui-même."""
            def __eq__(self, other): return False
            def __ne__(self, other): return True
            __hash__ = datetime.__hash__

        rows = [{"day": datetime(2026, 7, 1), "at": datetime(2026, 7, 1, 9)}, {"day": NaT(1, 1, 1), "at": datetime(2026, 7, 2)}]
        bpm.table(rows)
        sent = json.loads(json.dumps(server._json_safe(bpm.get_current_nodes()), default=str))[0]["props"]["rows"]
        self.assertEqual(sent[0], {"day": "2026-07-01", "at": "2026-07-01 09:00:00"})
        self.assertIsNone(sent[1]["day"])
        self.assertEqual(rows[0]["day"], datetime(2026, 7, 1))

    def test_an_error_is_shown_in_the_chosen_language(self):
        status, page = self.answer("import bpm\nbpm.set_page_config(locale='en')\n1/0\n")
        self.assertEqual((status, page["locale"]), (500, "en"))

    def test_an_unknown_language_is_refused(self):
        with self.assertRaisesRegex(ValueError, "got 'de'"):
            bpm.set_page_config(locale="de")

    def test_existing_calls_emit_the_same_node(self):
        bpm.set_page_config("App", layout="wide", icon="x")
        self.assertEqual(bpm.get_current_nodes()[-1]["props"], {"page_title": "App", "layout": "wide", "icon": "x"})

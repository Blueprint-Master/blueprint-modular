"""Verify calculated cells in a standalone browser recipe against frozen labels."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class RecipeServer(SimpleHTTPRequestHandler):
    def __init__(self, *args, endpoint, payload, **kwargs):
        self.endpoint = endpoint
        self.payload = payload
        super().__init__(*args, **kwargs)

    def log_message(self, *_):
        pass

    def do_GET(self):
        if self.path != self.endpoint:
            super().do_GET()
            return
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(self.payload)))
        self.end_headers()
        self.wfile.write(self.payload)


def text(value):
    return " ".join(value.split())


def check_table(browser, url, base, recipe, width, evidence):
    with browser.new_context(viewport={"width": width, "height": 900}) as context:
        page = context.new_page()
        page.set_default_timeout(5000)
        errors, external, requests = [], [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda r: requests.append(r.status)
                if r.url == base + recipe["endpoint"] else None)

        def keep_local(route):
            if route.request.url.startswith(base + "/") and route.request.method == "GET":
                route.continue_()
            else:
                external.append(route.request.url)
                route.abort()

        page.route("**/*", keep_local)
        page.goto(url)
        table = page.get_by_role("table")
        expect(table).to_be_visible()
        expected = recipe["expected"]
        rows = table.locator("tbody tr")
        expect(rows).to_have_count(len(expected))
        headers = [text(value) for value in table.get_by_role("columnheader").all_inner_texts()]
        indexes = []
        for header in (recipe["rowColumn"], recipe["valueColumn"]):
            assert headers.count(header) == 1, (header, headers)
            indexes.append(headers.index(header))
        label_index, value_index = indexes
        actual = {}
        for row in rows.all():
            cells = [text(value) for value in row.get_by_role("cell").all_inner_texts()]
            label = cells[label_index]
            assert label not in actual, label
            actual[label] = cells[value_index]
        assert actual.keys() == expected.keys(), {"expected": list(expected), "actual": list(actual)}
        assert not errors and not external and requests == [200], (errors, external, requests)
        cases = [{"row": label, "expected": value, "actual": actual[label],
                  "passed": value == actual[label]} for label, value in expected.items()]
        if evidence:
            page.screenshot(path=evidence / f"table-{width}.png", full_page=True)
        return {"width": width, "cases": cases}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html", type=Path)
    parser.add_argument("fixture", type=Path)
    parser.add_argument("--evidence", type=Path)
    args = parser.parse_args()
    recipe = json.loads(args.fixture.read_text())
    assert recipe["endpoint"].startswith("/") and not recipe["endpoint"].startswith("//")
    assert recipe["expected"] and recipe["rowColumn"] != recipe["valueColumn"]
    assert all(text(key) == key and text(value) == value for key, value in recipe["expected"].items())
    payload = json.dumps(recipe["rows"], allow_nan=False).encode()
    if args.evidence:
        args.evidence.mkdir(exist_ok=True, parents=True)
    html = args.html.resolve()
    handler = partial(RecipeServer, directory=html.parent, endpoint=recipe["endpoint"], payload=payload)

    results = []
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        try:
            for width in (390, 1440):
                results.append(check_table(browser, f"{base}/{html.name}", base, recipe, width, args.evidence))
        finally:
            browser.close()
            server.shutdown()

    print(json.dumps(results, ensure_ascii=False, indent=2))
    if not all(case["passed"] for result in results for case in result["cases"]):
        raise SystemExit(1)


if __name__ == "__main__":
    main()

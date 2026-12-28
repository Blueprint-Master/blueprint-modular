"""Verify calculated cells in a local Maker browser recipe against frozen labels."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import re
from pathlib import Path
from threading import Thread
from urllib.parse import urlencode, urlsplit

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
        cases = read_cases(page, recipe)
        assert not errors and not external and requests == [200], (errors, external, requests)
        if evidence:
            page.screenshot(path=evidence / f"table-{width}.png", full_page=True)
        return {"width": width, "cases": cases}


def read_cases(page, recipe):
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
    cases = [{"row": label, "expected": value, "actual": actual[label],
              "passed": value == actual[label]} for label, value in expected.items()]
    return cases


def read_api_cases(payload, contract):
    assert isinstance(payload, list), "Expected a JSON array from the table route"
    row_key, value_key = contract["rowKey"], contract["valueKey"]
    expected = contract["expected"]
    received = {}
    for row in payload:
        assert isinstance(row, dict) and isinstance(row.get(row_key), str), "Expected named JSON rows"
        label = row[row_key]
        if label in expected:
            assert label not in received, ("Duplicate JSON row", label)
            received[label] = row
    cases = []
    for label, wanted in expected.items():
        row = received.get(label, {})
        present = value_key in row
        observed = row.get(value_key)
        scalar = observed is None or type(observed) in {str, int, float, bool}
        numeric = type(observed) in {int, float} and type(wanted) in {int, float}
        matches = scalar and (type(observed) is type(wanted) or numeric) and observed == wanted
        cases.append({"row": label, "expected": wanted, "actual": observed if scalar else None,
                      "present": present, "passed": present and matches})
    return cases


def read_dashboard_collections(payload, contracts):
    cases = []
    for key, contract in contracts.items():
        rows = payload.get(key)
        row_key = contract["rowKey"]
        assert isinstance(rows, list) and all(
            isinstance(row, dict) and isinstance(row.get(row_key), str) for row in rows
        ), ("Expected a named dashboard collection", key)
        actual = [row[row_key] for row in rows]
        expected = contract["order"]
        cases.append({"collection": key, "expected": expected, "actual": actual, "passed": actual == expected})
        for field, values in contract["fields"].items():
            checks = read_api_cases(rows, {"rowKey": row_key, "valueKey": field, "expected": values})
            cases.extend(dict(case, collection=key, field=field) for case in checks)
    return cases


def read_dashboard_cases(page, payload, contract):
    assert isinstance(payload, dict), "Expected a JSON object from the dashboard route"
    api_cases = []
    for key, wanted in contract["expected"].items():
        observed = payload.get(key)
        numeric = type(observed) in {int, float} and type(wanted) in {int, float}
        scalar = observed is None or type(observed) in {int, float}
        matches = scalar and (numeric or observed is None and wanted is None) and observed == wanted
        api_cases.append({"key": key, "expected": wanted, "present": key in payload,
                          "actual": observed if scalar else None, "passed": key in payload and matches})

    for label, card in contract["cards"].items():
        # A numeric companion card settles before reading the null placeholders.
        if type(payload.get(card["key"])) in {int, float}:
            expect(metric_value(page, label)).to_contain_text(re.compile(r"\d"))
    cards = read_metric_cases(page, {label: card["value"] for label, card in contract["cards"].items()})
    return cards, api_cases + read_dashboard_collections(payload, contract.get("collections", {}))


def metric_value(page, label):
    metric = page.locator(".bpm-metric").filter(has=page.get_by_text(label, exact=True))
    value = metric.locator(":scope > .font-bold")
    expect(value).to_be_visible()
    return value


def read_metric_cases(page, cards):
    cases = []
    for label, wanted in cards.items():
        actual = text(metric_value(page, label).inner_text())
        cases.append({"row": label, "expected": wanted, "actual": actual, "passed": wanted == actual})
    return cases


def read_list_view_cases(page, contract):
    ready = contract["ready"]
    expect(metric_value(page, ready["label"])).to_have_text(ready["value"])
    result = read_metric_cases(page, contract["cards"])
    for label, target in contract.get("textChecks", {}).items():
        actual = [text(value) for value in page.locator(target["selector"]).all_inner_texts()]
        wanted = target["values"]
        result.append({"row": label, "expected": wanted, "actual": actual, "passed": wanted == actual})
    return result


def fetch_detail(page, path):
    return page.evaluate("""async path => {
      const response = await fetch(path, {credentials: 'same-origin', redirect: 'manual'});
      return {status: response.status, item: response.ok ? await response.json() : null};
    }""", path)


def read_detail_cases(page, endpoint, payload, contract):
    details = contract["details"]
    row_key, value_key = contract["rowKey"], contract["valueKey"]
    cases = []
    for label, item_id in details["ids"].items():
        response = fetch_detail(page, f"{endpoint}/{item_id}")
        if response["status"] != 200:
            cases.append({"row": label, "status": response["status"], "passed": False})
            continue
        item = response["item"]
        assert isinstance(item, dict), ("Expected a JSON detail object", label)
        single = {"rowKey": row_key, "valueKey": value_key, "expected": {label: contract["expected"][label]}}
        case, = read_api_cases([item], single)
        identity = item.get("id") == item_id
        case.update(status=response["status"], identity=identity, passed=case["passed"] and identity)
        if details.get("compareSiblingFields"):
            original = next(row for row in payload if row[row_key] == label)
            actual_fields = {key: value for key, value in item.items() if key != value_key}
            list_fields = {key: value for key, value in original.items() if key != value_key}
            sibling_match = actual_fields == list_fields
            case.update(siblingFieldsMatch=sibling_match, passed=case["passed"] and sibling_match)
        cases.append(case)
    absent = fetch_detail(page, f"{endpoint}/{details['missingId']}")
    return cases + [{"row": "missing-detail", "status": absent["status"], "passed": absent["status"] == 404}]


def read_allowed_methods(page, endpoint, details):
    item_id = next(iter(details["ids"].values()))
    cases = []
    for label, path in (("list", endpoint), ("detail", f"{endpoint}/{item_id}")):
        result = page.evaluate("""async path => {
          const response = await fetch(path, {method: 'OPTIONS', credentials: 'same-origin', redirect: 'manual'});
          return {status: response.status, allow: response.headers.get('Allow')};
        }""", path)
        expected = sorted(details["allowedMethods"][label])
        actual = sorted(method.strip() for method in (result["allow"] or "").split(",") if method.strip())
        cases.append({"route": label, "status": result["status"], "expected": expected,
                      "actual": actual, "passed": result["status"] == 204 and actual == expected})
    return cases


def check_authenticated(browser, url, base, recipe, width, evidence):
    with browser.new_context(viewport={"width": width, "height": 900}) as context:
        page = context.new_page()
        page.set_default_timeout(10000)
        endpoint = base + recipe["endpoint"]
        login_api = base + "/api/auth/login"
        anonymous = context.request.get(endpoint, max_redirects=0).status
        assert anonymous == 401, ("Expected an authenticated read", anonymous)
        details = recipe.get("api", {}).get("details")
        if details:
            first_id = next(iter(details["ids"].values()))
            anonymous_detail = context.request.get(f"{endpoint}/{first_id}", max_redirects=0).status
            assert anonymous_detail == 401, ("Expected an authenticated detail read", anonymous_detail)
        options_urls = set()
        if details and "allowedMethods" in details:
            options_urls = {endpoint, f"{endpoint}/{first_id}"}
        errors, blocked, responses = [], [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        destination = urlsplit(url)
        target = destination.path or "/"
        if destination.query:
            target += "?" + destination.query

        def forward_local(route):
            request = route.request
            if request.url.startswith(base + "/") and (
                request.method == "GET"
                or (request.method == "POST" and request.url == login_api)
                or (request.method == "OPTIONS" and request.url in options_urls)
            ):
                route.continue_()
            else:
                blocked.append((request.method, urlsplit(request.url).netloc))
                route.abort()

        page.route("**/*", forward_local)
        page.goto(base + "/login?" + urlencode({"next": target}))
        page.locator("#login-username").fill(os.environ["MODULAR_TEST_USERNAME"])
        page.locator("#login-password").fill(os.environ["MODULAR_TEST_PASSWORD"])
        page.on("response", lambda response: responses.append(response)
                if response.url == endpoint and response.request.method == "GET" else None)
        with page.expect_response(lambda response: response.url == login_api
                                  and response.request.method == "POST") as result:
            page.locator("form button[type=submit]").click()
        assert result.value.status == 200, ("Generated login failed", result.value.status)
        page.wait_for_url(url)
        session = page.evaluate("""async () => {
          const response = await fetch('/api/auth/session');
          const body = await response.json();
          return {status: response.status, signedIn: Boolean(body.user)};
        }""")
        assert session == {"status": 200, "signedIn": True}, ("No authenticated session", session)
        cases = []
        if "listView" in recipe:
            cases = read_list_view_cases(page, recipe["listView"])
        elif "dashboard" not in recipe:
            cases = read_cases(page, recipe)
        dashboard_checks = []
        if "dashboard" in recipe:
            if not responses:
                page.wait_for_event("response", predicate=lambda response: response.url == endpoint
                                    and response.request.method == "GET")
            assert len(responses) == 1, "Expected a single dashboard GET"
            cases, dashboard_checks = read_dashboard_cases(page, responses[0].json(), recipe["dashboard"])
        requests = [response.status for response in responses]
        assert not errors and requests and all(status == 200 for status in requests), (errors, requests)
        assert not [entry for entry in blocked if entry[1] == destination.netloc], blocked
        if evidence:
            page.screenshot(path=evidence / f"table-{width}.png", full_page=True)
        report = {"width": width, "anonymousStatus": anonymous, "loginStatus": result.value.status,
                "sessionStatus": session["status"], "readStatuses": requests,
                "blockedExternalRequests": len(blocked), "cases": cases}
        if "dashboard" in recipe:
            report["apiCases"] = dashboard_checks
        if "api" in recipe:
            payloads = [response.json() for response in responses]
            report["apiCases"] = [dict(case, response=index)
                                  for index, payload in enumerate(payloads, 1)
                                  for case in read_api_cases(payload, recipe["api"])]
            if details:
                report["detailCases"] = read_detail_cases(page, recipe["endpoint"], payloads[0], recipe["api"])
                report["anonymousDetailStatus"] = anonymous_detail
                if options_urls:
                    report["methodCases"] = read_allowed_methods(page, recipe["endpoint"], details)
        return report



def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", help="Standalone HTML path, or a full loopback view URL with --authenticated")
    parser.add_argument("fixture", type=Path)
    parser.add_argument("--evidence", type=Path)
    parser.add_argument("--authenticated", action="store_true", help="Use the generated Maker login and storage")
    args = parser.parse_args()
    recipe = json.loads(args.fixture.read_text())
    assert recipe["endpoint"].startswith("/") and not recipe["endpoint"].startswith("//")
    if "dashboard" in recipe:
        contract = recipe["dashboard"]
        if not args.authenticated or "api" in recipe or "listView" in recipe:
            parser.error("Dashboard checks require --authenticated and a dashboard-only recipe")
        scalars = contract["expected"]
        if (not scalars or not contract["cards"]
                or any(value is not None and type(value) not in {int, float} for value in scalars.values())
                or any(card["key"] not in scalars or not isinstance(card["value"], str)
                       for card in contract["cards"].values())):
            parser.error("Provide numeric or null expectations and card labels bound to known JSON keys")
        for collection in contract.get("collections", {}).values():
            order = collection["order"]
            if (not isinstance(collection["rowKey"], str) or not collection["rowKey"]
                    or not isinstance(order, list) or not all(isinstance(row, str) for row in order)
                    or len(order) != len(set(order)) or not isinstance(collection["fields"], dict) or not collection["fields"]
                    or any(not isinstance(values, dict) or set(values) != set(order) or any(
                        value is not None and type(value) not in {str, int, float, bool} for value in values.values()
                    ) for values in collection["fields"].values())):
                parser.error("Provide complete scalar expectations for uniquely named dashboard rows")
    elif "listView" in recipe:
        view = recipe["listView"]
        if not (args.authenticated and "api" in recipe and view["cards"]
                and view["ready"]["label"] in view["cards"]
                and view["ready"]["value"] == view["cards"][view["ready"]["label"]]):
            parser.error("Provide authenticated list checks and a readiness card with a known value")
    else:
        assert recipe["expected"] and recipe["rowColumn"] != recipe["valueColumn"]
        assert all(text(key) == key and text(value) == value for key, value in recipe["expected"].items())
    if "api" in recipe:
        contract = recipe["api"]
        if not args.authenticated:
            parser.error("The optional api checks require --authenticated")
        if (not contract["rowKey"] or not contract["valueKey"] or not contract["expected"]
                or ("listView" not in recipe and not contract["expected"].keys() <= recipe["expected"].keys())
                or any(value is not None and type(value) not in {str, int, float, bool}
                       for value in contract["expected"].values())):
            parser.error("Provide JSON scalar expectations for known table rows")
        if "details" in contract:
            details = contract["details"]
            ids = details["ids"]
            valid_id = re.compile(r"[A-Za-z0-9_-]+").fullmatch
            if (not re.fullmatch(r"/api/[A-Za-z0-9_-]+", recipe["endpoint"])
                    or not isinstance(ids, dict) or not ids or not ids.keys() <= contract["expected"].keys()
                    or any(not isinstance(value, str) or not valid_id(value) for value in ids.values())
                    or len(ids.values()) != len(set(ids.values()))
                    or not isinstance(details["missingId"], str) or not valid_id(details["missingId"])
                    or details["missingId"] in ids.values()):
                parser.error("Provide known labels, unique detail IDs and a distinct missing ID for an entity route")
            if "allowedMethods" in details:
                methods = details["allowedMethods"]
                known_methods = {"GET", "HEAD", "OPTIONS", "POST", "PUT", "PATCH", "DELETE"}
                if (not isinstance(methods, dict) or methods.keys() != {"list", "detail"}
                        or any(not isinstance(verbs, list) or not verbs
                               or any(not isinstance(verb, str) or verb not in known_methods for verb in verbs)
                               or len(verbs) != len(set(verbs)) for verbs in methods.values())):
                    parser.error("Provide unique uppercase HTTP methods for the list and detail OPTIONS checks")
    if args.evidence:
        args.evidence.mkdir(exist_ok=True, parents=True)
    if args.authenticated:
        url = urlsplit(args.source)
        if (url.scheme != "http" or url.hostname != "127.0.0.1" or not url.port
                or url.username or url.password or url.fragment or url.path.startswith("//")):
            parser.error("--authenticated requires a local HTTP URL at 127.0.0.1 with an explicit port")
        if not (os.getenv("MODULAR_TEST_USERNAME") and os.getenv("MODULAR_TEST_PASSWORD")):
            parser.error("Set MODULAR_TEST_USERNAME and MODULAR_TEST_PASSWORD for the local fixture")
        base = f"http://127.0.0.1:{url.port}"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
            try:
                results = [check_authenticated(browser, args.source, base, recipe, width, args.evidence)
                           for width in (390, 1440)]
            finally:
                browser.close()
    else:
        results = check_standalone(args, recipe)
    print(json.dumps(results, ensure_ascii=False, indent=2))
    if not all(case["passed"] for result in results
               for group in ("cases", "apiCases", "detailCases", "methodCases")
               for case in result.get(group, [])):
        raise SystemExit(1)


def check_standalone(args, recipe):
    payload = json.dumps(recipe["rows"], allow_nan=False).encode()
    html = Path(args.source).resolve()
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

    return results


if __name__ == "__main__":
    main()

"""Run outside the repository against an installed wheel. Uses only synthetic data."""
import csv
import io
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import time
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect


def verify(work):
    app = work / "explorer.py"
    app.write_text('''import bpm

rows = [
    dict(city='Lyon', n=12, hidden='not-in-client'),
    dict(city='Nantes', n=12.5),
    dict(city='Lille', n=0),
    dict(city='Paris', n=-2),
    dict(city='=2+2', n=1),
    dict(city='Quai "A"; Nord', n=4),
]
bpm.title("Étapes")
bpm.data_explorer(rows, page_size=2, exportable=True, columns=[
    dict(key="city", label='Ville; libellé'), dict(key="n", label="Lots", type="number", sortable=True),
])
bpm.title("Filtrer")
bpm.data_explorer(rows, mode="analytics", columns=[
    dict(key="city", label="Lieu", type="string"), dict(key="n", label="Volume", type="number"),
])
''', encoding="utf-8")
    with socket.socket() as test:
        test.bind(("127.0.0.1", 0))
        port = test.getsockname()[1]
    origin = f"http://127.0.0.1:{port}"
    env = dict(os.environ, BROWSER="true")
    env.pop("BPM_SERVER_URL", None)
    child = subprocess.Popen([shutil.which("bpm"), "run", str(app), "--port", str(port)], cwd=work, env=env)
    try:
        for i in range(60):
            try:
                with urlopen(origin + "/api/nodes", timeout=1) as response:
                    nodes = json.load(response)["nodes"]
                    assert "not-in-client" not in json.dumps(nodes)
                    assert sum(n["type"] == "dataExplorer" for n in nodes) == 2, nodes
                    break
            except OSError:
                time.sleep(.1)
        else:
            raise TimeoutError("Local runtime did not start")
        errors, results = [], []
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
            page = browser.new_page()
            page.set_default_timeout(4000)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: errors.append(r.url[:100]) if
                    r.url.startswith("http") and not r.url.startswith(origin + "/") else None)
            for w in [320, 390, 1024, 1440]:
                page.set_viewport_size(dict(width=w, height=920))
                page.goto(origin)
                classic = page.locator(".bpm-data-explorer")
                analytics = page.locator(".bpm-data-explorer-analytics")
                classic.wait_for()
                analytics.wait_for()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.screenshot(path=str(work / f"explorer-{w}.png"), full_page=True)
                def download():
                    with page.expect_download() as dl:
                        classic.get_by_role("button", name="Exporter CSV").click()
                    return list(csv.reader(io.StringIO(dl.value.path().read_text(encoding="utf-8-sig")), delimiter=";"))
                all_rows = download()
                assert len(all_rows) == 7 and all_rows[0][0] == "Ville; libellé"
                assert all_rows[-1][0] == 'Quai "A"; Nord' and all_rows[-2][0] == "'=2+2"
                assert all_rows[4][1] == "-2"
                classic.get_by_role("button", name="Page suivante").click()
                expect(classic.locator("tbody")).to_contain_text("Lille")
                classic.locator('input[type="search"]').fill("Lyon")
                expect(classic.locator("tbody")).to_contain_text("Lyon")
                assert download()[1:] == [["Lyon", "12"]]
                for value, count in [("12",1),("12,5",1),("12:13",2),("12x",0),("0",1),("",6)]:
                    analytics.get_by_label("Volume").fill(value)
                    expect(analytics.locator("tbody tr")).to_have_count(count)
                analytics.get_by_label("Lieu").fill("Nantes")
                with page.expect_response(origin + "/api/nodes"):
                    pass
                expect(analytics.locator("tbody tr")).to_have_count(1)
                expect(analytics.locator("tbody")).to_contain_text("Nantes")
                results.append(dict(width=w, csv=len(all_rows)-1, filtered=1))
                print(w, "OK", flush=True)
            browser.close()
        assert not errors, errors[:4]
        (work / "explorer.json").write_text(json.dumps(results, indent=2))
    finally:
        child.terminate()
        child.wait(timeout=10)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        verify(Path(os.getenv("MODULAR_EXPLORER_PROOFS", tmp)).resolve())

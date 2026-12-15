"""Run outside the repository. Argument 1 = source directory, 2 = flat or grouped."""
from pathlib import Path
import json
import os
import shutil
import socket
import subprocess
import sys
import time
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect
from rows import corpus
import bpm
from bpm.cli import _nodes_to_html

repo = Path(sys.argv[1])
mode = sys.argv[2]
assert mode in ("flat", "grouped")
grouped = mode == "grouped"
rows = [row for _, _, row in corpus(repo)]
expected = [args for row in rows for args, _ in row]
assert len(expected) == 35
lines = ["import bpm"]
for row in rows:
    metrics = [f"bpm.metric({args[0]!r},{args[1]!r},**{kwargs!r})" for args, kwargs in row]
    lines.extend(["bpm.metricRow([" + ",".join(metrics) + "])"] if grouped else metrics)
lines.extend(['bpm.metric("Variation brute", 3, delta="− deux points")',
              'bpm.metric("Inchangé", 3, delta=0)'])
if grouped:
    lines.append('bpm.metric_row([bpm.metric("Sans sens", 3, context=dict(reference=2))])')
    bpm.metric_row([bpm.metric("<A>", 3), bpm.metric("B", 2, context={"reference": 1})])
    Path("fallback.html").write_text(_nodes_to_html(bpm.get_current_nodes()), encoding="utf-8")
app = Path.cwd() / "module_rows.py"
app.write_text("\n".join(lines), encoding="utf-8")
with socket.socket() as test:
    test.bind(("127.0.0.1", 0))
    port = test.getsockname()[1]
origin = f"http://127.0.0.1:{port}"
env = dict(os.environ, BROWSER="/bin/true")
env.pop("BPM_SERVER_URL", None)
errors, results = [], []
child = subprocess.Popen([shutil.which("bpm"), "run", str(app), "--port", str(port)], env=env)
try:
    for _ in range(100):
        try:
            with urlopen(origin + "/api/nodes", timeout=1) as res:
                raw = res.read()
                nodes = json.loads(raw)["nodes"]
                assert len(nodes) == (16 if grouped else 37)
                Path("nodes.json").write_bytes(raw)
                break
        except OSError:
            time.sleep(.1)
    else:
        raise TimeoutError("runtime")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for width in [320, 390, 1024, 1440]:
            page = browser.new_page(viewport=dict(width=width, height=920))
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") and not r.url.startswith(origin+"/") else None)
            start = time.perf_counter()
            page.goto(origin)
            expect(page.locator(".bpm-metric-card")).to_have_count(37)
            duration = round((time.perf_counter() - start)*1000)
            labels = page.locator(".bpm-metric-label").all_text_contents()
            values = page.locator(".bpm-metric-value").all_text_contents()
            assert list(zip(labels[:35], values[:35])) == [(a, str(b)) for a, b in expected]
            deltas = page.locator(".bpm-metric-delta").all_inner_texts()
            sizes = page.locator(".bpm-metrics-row").evaluate_all("els=>els.map(e=>e.childElementCount)")
            overflow = page.evaluate("document.documentElement.scrollWidth - innerWidth")
            if grouped:
                assert sizes == list(map(len, rows)) + [2, 1], sizes
                expect(page.locator('[data-judgment="abstain"]')).to_have_count(1)
                assert deltas == ["▲ 1", "▲ 8", "− deux points", "0"], deltas
                assert overflow <= 0, overflow
                assert page.locator(".bpm-metric-card").evaluate_all("els => els.every(e => e.scrollWidth <= e.clientWidth+1)")
            page.screenshot(path=f"{mode}-{width}.png", full_page=True)
            results.append(dict(width=width, apiBytes=len(raw), localMs=duration, sizes=sizes,
                                overflow=overflow, deltas=deltas, exact=35))
            if grouped:
                page.goto(Path("fallback.html").resolve().as_uri())
                expect(page.locator(".bpm-metrics_row .bpm-metric")).to_have_count(2)
                expect(page.locator("body")).to_contain_text("<A>")
                expect(page.locator('[data-judgment="abstain"]')).to_have_count(1)
            page.close()
        browser.close()
finally:
    child.terminate()
    child.wait(timeout=10)
assert not errors, errors
Path("browser.json").write_text(json.dumps(results, ensure_ascii=False, indent=2))

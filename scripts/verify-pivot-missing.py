"""Exercise the published React entry point against known empty and populated groups."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
for name in ("tarball", "modules", "chromium"):
    parser.add_argument(name, type=Path)
parser.add_argument("--expect-baseline", action="store_true")
args = parser.parse_args()
modules = args.modules.resolve()
app = """
import React from 'react';
import { createRoot } from 'react-dom/client';
import { bpm } from '@blueprint-modular/core';
const rows = [{r:'A',c:'X',v:0}, {r:'B',c:'Y',v:null}, {r:'C',c:'Z',v:-12}];
const ops = ['avg', 'min', 'max', 'sum', 'count'];
createRoot(document.querySelector('main')).render(
  <>{ops.map(agg => <section key={agg} id={agg}>{bpm.pivotTable({
    data:rows, rowKey:'r', colKey:'c', valueKey:'v', agg
  })}</section>)}</>
);
"""
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    scope = root / "node_modules/@blueprint-modular"
    scope.mkdir(parents=True)
    with tarfile.open(args.tarball) as package:
        package.extractall(scope, filter="data")
    (scope / "package").rename(scope / "core")
    (root / "app.jsx").write_text(app)
    (root / "index.html").write_text('<meta charset="utf-8"><main></main><script src="app.js"></script>')
    subprocess.run([modules / ".bin/esbuild", "app.jsx", "--bundle", "--outfile=app.js",
                    "--external:react-plotly.js", "--loader:.png=dataurl", "--loader:.svg=dataurl",
                    "--loader:.woff2=dataurl"], cwd=root, env={**os.environ, "NODE_PATH": str(modules)}, check=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=str(args.chromium.resolve()))
        page = browser.new_page()
        page.goto((root / "index.html").as_uri())
        results = []
        for op in ("avg", "min", "max", "sum", "count"):
            rows = page.locator(f"#{op} tbody tr")
            rows.first.wait_for()
            # Missing intersection, NULL, all-NULL row and column, true zero,
            # negative observation and grand total respectively.
            missing = "—" if op in ("avg", "min", "max") else "0"
            total = {"avg":"-6.00", "min":"-12", "max":"0", "sum":"-12", "count":"3"}[op]
            cases = [
                (0, 2, missing), (1, 2, "1" if op == "count" else missing),
                (1, 4, "1" if op == "count" else missing), (3, 2, "1" if op == "count" else missing),
                (0, 1, {"avg":"0.00", "count":"1"}.get(op, "0")),
                (2, 3, {"avg":"-12.00", "count":"1"}.get(op, "-12")), (3, 4, total)]
            for row, col, expected in cases:
                actual = rows.nth(row).locator("td").nth(col).inner_text()
                results.append(dict(op=op, row=row, col=col, expected=expected, actual=actual))
            if op in ("avg", "min", "max"):
                headers = page.locator(f"#{op} th")
                headers.first.click()
                order = [row.locator("td").first.inner_text() for row in rows.all()[:3]]
                results.append(dict(op=op, axis="rows", expected="ACB", actual="".join(order)))
                headers.nth(1).click()
                columns = [th.inner_text().split()[0] for th in headers.all()[1:4]]
                results.append(dict(op=op, axis="cols", expected="XZY", actual="".join(columns)))
        browser.close()
failures = [case for case in results if case["actual"] != case["expected"]]
print(json.dumps(dict(sha256=hashlib.sha256(args.tarball.read_bytes()).hexdigest(),
                      passed=len(results)-len(failures), checked=len(results), cases=results), ensure_ascii=False))
if args.expect_baseline:
    assert len(failures) == 18
    assert all(case["actual"] == {"rows":"ABC", "cols":"XYZ"}[case["axis"]] for case in failures if "axis" in case)
    assert sum("axis" in case for case in failures) == 6
    assert all(case["expected"] == "—" and
        case["actual"] == ("0.00" if case["op"] == "avg" else "0") for case in failures if "axis" not in case)
else:
    assert not failures, failures

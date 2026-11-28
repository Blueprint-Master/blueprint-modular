"""Read French grouped amounts, totals and controls in the installed React package."""
import argparse
import hashlib
import json
import os
import subprocess
import tarfile
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


CASES = {
    "numbers": ("3239,06", "809,77", "4"),
    "narrow": ("3239,06", "809,77", "4"),
    "nbsp": ("3239,06", "809,77", "4"),
    "space": ("3239,06", "809,77", "4"),
    "negative": ("-1232567,78", "-616283,89", "2"),
    "invalid": ("", "", "5"),
    "zero": ("0,00", "0,00", "1"),
    "missing": ("", "", "0"),
}


def exercise(page, width):
    checks = []
    for mode, totals in CASES.items():
        page.get_by_role("button", name=mode, exact=True).click()
        expect(page.locator("tbody tr")).to_have_count(6)
        footer = page.locator("tfoot td").all_text_contents()[1:]
        cells = page.locator("tbody tr td:nth-child(2)").all_text_contents()
        codes = page.locator("tbody tr td:first-child").all_text_contents()
        actual = dict(zip(("sum", "avg", "count"), footer, strict=True))
        expected = dict(zip(("sum", "avg", "count"), totals, strict=True))
        expected["identifier"] = ["1 234"] * 6
        actual["identifier"] = codes
        if mode in ("numbers", "narrow", "nbsp", "space"):
            expected["cells"] = ["1234,56", "2000,10", "4,40", "0,00", "—", ""]
            actual["cells"] = cells
            sort = page.get_by_role("columnheader", name="TTC")
            for direction in ("ascending", "descending"):
                sort.click()
                expect(sort).to_have_attribute("aria-sort", direction)
                visible = page.locator("tbody tr td:nth-child(2)").all_text_contents()
                actual[direction] = [v for v in visible if v not in ("—", "")]
                ordered = ["0,00", "4,40", "1234,56", "2000,10"]
                expected[direction] = ordered if direction == "ascending" else ordered[::-1]
            # Restore the original row order and sort state for the next representation.
            page.reload()
        elif mode == "invalid":
            expected["cells"] = ["12 34,56", "1 234.56", "01 234", "1 234 567", "1 234 EUR", "—"]
            actual["cells"] = cells
        for key, value in expected.items():
            checks.append(dict(width=width, mode=mode, check=key, actual=actual[key],
                               expected=value, ok=actual[key] == value))
    return checks


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("tarball", type=Path)
parser.add_argument("dependencies", type=Path)
parser.add_argument("chromium", type=Path)
parser.add_argument("--baseline", action="store_true")
args = parser.parse_args()
records = []
with tempfile.TemporaryDirectory() as temp:
    root = Path(temp)
    core = root / "node_modules/@blueprint-modular/core"
    core.mkdir(parents=True)
    with tarfile.open(args.tarball) as archive:
        archive.extractall(core, filter="data")
    for file in (core / "package").iterdir():
        file.rename(core / file.name)
    (core / "package").rmdir()
    (root / "entry.jsx").write_bytes(Path(__file__).with_name("table-grouped-amount-consumer.jsx").read_bytes())
    (root / "index.html").write_text(
        '<!doctype html><html lang="fr"><meta charset="utf-8"><link rel="stylesheet" href="main.css">'
        '<div id="root"></div><script src="main.js"></script></html>'
    )
    modules = args.dependencies.resolve()
    subprocess.run(
        [str(modules / ".bin/esbuild"), "entry.jsx", "--bundle", "--platform=browser",
         "--loader:.png=dataurl", "--loader:.svg=dataurl", "--loader:.woff2=dataurl",
         "--external:react-plotly.js", "--outfile=main.js", "--metafile=meta.json"],
        env=dict(os.environ, NODE_PATH=str(modules)), cwd=root, check=True,
    )
    meta = json.loads((root / "meta.json").read_bytes())
    imports = {spec["original"]: spec["path"] for spec in meta["inputs"]["entry.jsx"]["imports"]}
    assets = {"@blueprint-modular/core": "dist/index.mjs", "@blueprint-modular/core/style.css": "dist/style.css"}
    for spec, path in assets.items():
        assert imports[spec] == "node_modules/@blueprint-modular/core/" + path
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=str(args.chromium.resolve()))
        for width in (390, 1280):
            page = browser.new_page(viewport={"width": width, "height": 900}, locale="fr-FR")
            page.goto((root / "index.html").as_uri())
            records.extend(exercise(page, width))
            page.close()
        browser.close()

print(json.dumps(dict(sha256=hashlib.sha256(args.tarball.read_bytes()).hexdigest(), artifact=args.tarball.name,
                      imports=list(assets.values()), passed=sum(row["ok"] for row in records),
                      checked=len(records), records=records), ensure_ascii=False, indent=2))
failures = {(r["width"], r["mode"], r["check"]) for r in records if not r["ok"]}
expected_failures = set()
if args.baseline:
    for width in (390, 1280):
        for mode in ("narrow", "nbsp", "space"):
            expected_failures.update((width, mode, k) for k in ("sum", "avg", "cells", "ascending", "descending"))
        expected_failures.update((width, "negative", k) for k in ("sum", "avg"))
raise SystemExit(0 if failures == expected_failures and len(records) == 90 else 1)

"""Read the tooltip, value and judgment of reference-aware cells from the installed core."""
import argparse
import hashlib
import json
import os
import subprocess
import tarfile
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(page, width):
    rows = page.locator("tbody tr")
    expect(rows).to_have_count(4)
    results = []
    for index, value in enumerate([8, 10, 12]):
        cells = rows.nth(index).locator("td")
        for column, kind in enumerate(["cost", "gain"]):
            observed = cells.nth(column).locator("[data-judgment]")
            amount = observed.inner_text()
            status = observed.get_attribute("data-judgment")
            expected_status = {
                "cost": ["favorable", "neutral", "unfavorable"],
                "gain": ["unfavorable", "neutral", "favorable"],
            }[kind][index]
            assert (amount, status) == (str(value), expected_status)
            expected = f"écart {value - 10:+} vs repère 10"
            actual = observed.get_attribute("title")
            results.append(dict(width=width, kind=kind, value=value, title=actual,
                                expected=expected, judgment=status, ok=actual == expected))
        assert cells.nth(2).inner_text() == str(value)
        assert cells.nth(2).locator("[data-judgment]").count() == 0
    for cell in rows.nth(3).locator("td").all():
        assert cell.inner_text() == "—" and cell.locator("[data-judgment]").count() == 0
    return results


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("tarball", type=Path)
parser.add_argument("dependencies", type=Path)
parser.add_argument("chromium", type=Path)
parser.add_argument("--baseline", action="store_true", help="Require exactly the four historical cost inversions")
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
    (root / "entry.jsx").write_bytes(Path(__file__).with_name("table-context-gap-consumer.jsx").read_bytes())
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
assert len(records) == 12
failures = {(row["width"], row["kind"], row["value"]) for row in records if not row["ok"]}
if args.baseline:
    assert failures == {(width, "cost", value) for width in (390, 1280) for value in (8, 12)}
    for row in records:
        if not row["ok"]:
            assert row["title"] == f"écart {10 - row['value']:+} vs repère 10"
else:
    assert not failures, failures

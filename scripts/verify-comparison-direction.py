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
    records = []
    values = [None, -2, -2, 0, 4]
    for mode in ("lower", "higher", "disabled"):
        if mode != "lower":
            page.get_by_role("button", name="Direction" if mode == "higher" else "Surbrillance").click()
        rows = page.locator("tbody tr")
        expect(rows).to_have_count(len(values))
        for row, value in enumerate(values):
            for col, dimension in enumerate(("cost", "gain", "raw"), start=1):
                cell = rows.nth(row).locator("td").nth(col)
                lower = mode == "lower" and dimension == "cost"
                judged = dimension != "raw" and value is not None
                status = None
                if judged:
                    status = "neutral" if value == 0 else "favorable" if (value < 0) == lower else "unfavorable"
                title = f"écart {value:+d} vs repère 0" if judged else None
                best = mode != "disabled" and row == (1 if lower else 4)
                expected = [title, status, best]
                actual = [cell.get_attribute("title"), cell.get_attribute("data-judgment"),
                          cell.evaluate("el => el.style.background === 'var(--bpm-success-soft)'")]
                # The old cost tooltip used the oriented gap, and highlighted the largest cost.
                old = expected if not lower else [
                    f"écart {-value:+d} vs repère 0" if judged else None, status, row == 4]
                records.append(dict(width=width, mode=mode, dimension=dimension, row=row,
                                    actual=actual, expected=expected, baseline=old))
    return records

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("tarball", type=Path)
parser.add_argument("dependencies", type=Path)
parser.add_argument("chromium", type=Path)
parser.add_argument("--baseline", action="store_true", help="Require the historical tooltip and highlight on every observed cell")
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
    (root / "entry.jsx").write_bytes(Path(__file__).with_name("comparison-direction-consumer.jsx").read_bytes())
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

passed = sum(row["actual"] == row["expected"] for row in records)
print(json.dumps(dict(sha256=hashlib.sha256(args.tarball.read_bytes()).hexdigest(),
                      passed=passed, checked=len(records), cases=records), ensure_ascii=False))
assert len(records) == 90
criterion = "baseline" if args.baseline else "expected"
assert all(row["actual"] == row[criterion] for row in records)
if args.baseline:
    assert passed == 84

"""Read sorted, filtered costs and their arithmetic judgments from the installed core."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile

from playwright.sync_api import expect, sync_playwright


def build_consumer(root, tarball, dependencies):
    core = root / "node_modules/@blueprint-modular/core"
    core.mkdir(parents=True)
    with tarfile.open(tarball) as archive:
        archive.extractall(core, filter="data")
    for entry in (core / "package").iterdir():
        entry.rename(core / entry.name)
    consumer = Path(__file__).with_name("table-accounting-consumer.jsx")
    (root / "entry.jsx").write_bytes(consumer.read_bytes())
    (root / "index.html").write_text(
        '<!doctype html><html lang="fr"><meta charset="utf-8">'
        '<link rel="stylesheet" href="main.css"><div id="root"></div><script src="main.js"></script></html>'
    )
    subprocess.run(
        [dependencies / ".bin/esbuild", "entry.jsx", "--bundle", "--platform=browser",
         "--loader:.png=dataurl", "--loader:.svg=dataurl", "--loader:.woff2=dataurl",
         "--external:react-plotly.js", "--outfile=main.js", "--metafile=meta.json"],
        env=dict(os.environ, NODE_PATH=str(dependencies)), cwd=root, check=True,
    )
    specifiers = json.loads((root / "meta.json").read_bytes())["inputs"]["entry.jsx"]["imports"]
    imports = {entry["original"]: entry["path"] for entry in specifiers}
    for name, asset in {"@blueprint-modular/core": "index.mjs", "@blueprint-modular/core/style.css": "style.css"}.items():
        assert imports[name] == f"node_modules/@blueprint-modular/core/dist/{asset}"


def exercise(page, width):
    records = []

    def record(stage, actual, expected):
        records.append(dict(width=width, stage=stage, actual=actual, expected=expected, ok=actual == expected))

    def snapshot(stage, order, total):
        ids = "".join(page.locator("tbody tr td:first-child").all_text_contents())
        record(stage, [ids, page.locator("tfoot td").last.inner_text()], [order, total])

    expect(page.locator("tbody tr")).to_have_count(4)
    sort = page.get_by_role("columnheader", name="Coût")
    menu = page.get_by_role("button", name="Filtrer : Statut", exact=True)
    snapshot("ensemble", "ABCD", "4691,50")
    row = page.get_by_role("row").filter(has=page.get_by_role("cell", name="A", exact=True))
    cell = row.locator("[data-judgment]")
    actual = [cell.get_attribute("title"), cell.get_attribute("data-judgment")] if cell.count() else None
    record("écart arithmétique et jugement", actual, ["écart -759.25 vs repère 2000", "favorable"])
    sort.click()
    expect(sort).to_have_attribute("aria-sort", "ascending")
    snapshot("tri croissant", "DBAC", "4691,50")
    record("filtre accessible", menu.count(), 1)
    if menu.count():
        menu.click()
        page.get_by_role("checkbox", name="Ouvert", exact=True).set_checked(True)
        page.get_by_role("checkbox", name="Clos", exact=True).set_checked(False)
        page.get_by_role("button", name="Appliquer", exact=True).click()
        snapshot("filtre appliqué", "DAC", "3491,00")
        page.get_by_role("button", name="Ajouter", exact=True).click()
        snapshot("nouvelle ligne visible", "DEAC", "4641,25")
        sort.click()
        expect(sort).to_have_attribute("aria-sort", "descending")
        snapshot("tri décroissant filtré", "CAED", "4641,25")
        menu.click()
        page.get_by_role("button", name="Effacer", exact=True).click()
        snapshot("effacement du filtre", "CABED", "5841,75")
    return records


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("tgz", type=Path)
parser.add_argument("dependencies", type=Path)
parser.add_argument("chromium", type=Path)
parser.add_argument("--expect-307", action="store_true", help="Check the specific known failures on 2e0b3bf4")
args = parser.parse_args()
records = []
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    build_consumer(root, args.tgz, args.dependencies.resolve())
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=str(args.chromium.resolve()))
        for width in (390, 1280):
            page = browser.new_page(viewport={"width": width, "height": 900}, locale="fr-FR")
            page.goto((root / "index.html").as_uri())
            records.extend(exercise(page, width))
            page.close()
        browser.close()
passed = sum(row["ok"] for row in records)
print(json.dumps(dict(sha256=hashlib.sha256(args.tgz.read_bytes()).hexdigest(), passed=passed,
                      exercised=len(records), planned=16, records=records), ensure_ascii=False, indent=2))
if args.expect_307:
    assert len(records) == 16 and passed == 2
    for width in (390, 1280):
        observed = {r["stage"]: r for r in records if r["width"] == width}
        assert {k for k, v in observed.items() if v["ok"]} == {"filtre accessible"}
        assert observed["ensemble"]["actual"] == ["ABCD", "0,00"]
        assert observed["écart arithmétique et jugement"]["actual"] is None
        assert observed["tri croissant"]["actual"] == ["DABC", "0,00"]
else:
    assert passed == len(records) == 16

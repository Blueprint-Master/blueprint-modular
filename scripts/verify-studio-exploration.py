"""Exercise the four data controls offline, using the installed wheel and its own exports."""
import json
import os
from pathlib import Path
import tempfile
from zipfile import ZipFile

import bpm
from playwright.sync_api import expect, sync_playwright


FIELDS = {
    "masterDetail": dict(title="Étapes", lines="Arles | Les arènes\nSète | Le port"),
    "filterPanel": dict(title="Haltes", lines="Gare | Train\nMarché | Marche\nQuai | Marche"),
    "codeEditor": dict(title="Extrait", body="Ligne initiale"),
    "jsonEditor": dict(title="Données", body='{"trajets":2}'),
}


def exercise(page):
    def control(key):
        root = page.locator(f'[data-core="bpm.{key}"]')
        expect(root.get_by_role("heading", name=FIELDS[key]["title"], exact=True)).to_be_visible()
        return root

    detail = control("masterDetail")
    detail.locator('input[type="search"]').fill("Sète")
    expect(detail.get_by_text("Arles", exact=True)).to_have_count(0)
    detail.get_by_text("Sète", exact=True).click()
    expect(detail.get_by_text("Le port", exact=True)).to_be_visible()

    filters = control("filterPanel")
    rows = filters.locator("li")
    expect(rows).to_have_count(3)
    filters.get_by_label("Marche", exact=True).check()
    expect(rows).to_have_count(2)
    query = filters.locator('input[type="text"]')
    query.fill("gare")
    expect(rows).to_have_count(0)
    query.fill("quai")
    expect(rows).to_have_count(1)
    expect(rows).to_contain_text("Quai")
    filters.get_by_role("button", name="Réinitialiser").click()
    expect(rows).to_have_count(3)

    code = control("codeEditor").locator("textarea")
    expect(code).to_have_value("Ligne initiale")
    text = "const valeur = 0;\n// texte seul"
    code.fill(text)
    editor = control("jsonEditor")
    content = editor.locator("textarea")
    assert json.loads(content.input_value()) == {"trajets": 2}
    valid = editor.get_by_text("JSON valide", exact=True)
    expect(valid).to_be_visible()
    content.fill('{"trajets":')
    expect(valid).to_have_count(0)
    content.fill('{"trajets":0}')
    content.blur()
    expect(valid).to_be_visible()
    expect(content).to_have_value('{\n  "trajets": 0\n}')
    expect(code).to_have_value(text)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def verify(work):
    results, errors = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for target in ("site", "app", "desktop", "extension"):
            plan = dict(title="Parcours", target=target, components=[
                dict(name="bpm." + name, fields=fields) for name, fields in FIELDS.items()
            ])
            report = bpm.studio_check(plan)
            assert report["valid"] and len(report["items"]) == len(FIELDS)
            assert not any(item["sampleOnly"] or item["defaults"] for item in report["items"])
            folder = work / target
            folder.mkdir(parents=True, exist_ok=True)
            archive = folder / "export.zip"
            archive.write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(archive) as product:
                assert product.testzip() is None
                assert json.loads(product.read("project.json"))["target"] == target
                product.extractall(folder)
            for width in (320, 390, 1024, 1440):
                page = browser.new_page(offline=True, viewport=dict(width=width, height=844))
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
                page.set_default_timeout(5000)
                page.goto((folder / "index.html").as_uri())
                exercise(page)
                page.screenshot(path=str(folder / f"{width}.png"), full_page=True)
                results.append(dict(target=target, width=width, controls=list(FIELDS)))
                page.close()
        browser.close()
    assert not errors, errors
    (work / "exploration.json").write_text(json.dumps(results, indent=2))
    print(f"{len(results)} offline layouts passed with selection, filtering, reset and editing")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        verify(Path(os.getenv("MODULAR_EXPLORATION_PROOFS", tmp)).resolve())

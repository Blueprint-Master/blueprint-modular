"""Offline behavior of editable tables in outputs from an installed wheel."""
import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


def exercise(page, path, width, screenshots):
    page.set_viewport_size(dict(width=width, height=850))
    page.goto(path.as_uri())
    explorer = page.locator('[data-core="bpm.dataExplorer"]')
    pivot = page.locator('[data-core="bpm.pivotTable"]')
    pagination = page.locator('[data-core="bpm.pagination"]')
    query = explorer.get_by_role("searchbox")
    query.wait_for()
    assert explorer.locator("table").evaluate("e => e.parentElement.scrollWidth <= e.parentElement.clientWidth + 1")
    cells = explorer.locator("tbody td")
    assert cells.all_text_contents() == ["003", "Reliure", "Lille", "002", "Gravure", "Lyon"]
    totals = pivot.locator("tbody td")
    assert totals.last.evaluate("""e => e.getBoundingClientRect().right <=
        e.closest("table").parentElement.getBoundingClientRect().right + 1""")
    assert totals.all_text_contents() == [
        "Nord", "0", "3", "3", "Sud", "15", "12", "27", "Total", "15", "15", "30",
    ], totals.all_text_contents()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("document.fonts.ready")
    entries = pagination.locator("ol li")
    assert entries.all_text_contents() == ["Cap Nord", "Quai Est"]
    pagination.get_by_role("button", name="Page suivante").press("Enter")
    assert pagination.get_by_text("Page 2 sur 2").is_visible()
    assert entries.all_text_contents() == ["Cap Sud"]
    assert pagination.get_by_role("button", name="Page suivante").is_disabled()
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png",
                    full_page=True, animations="disabled")
    pagination.get_by_role("button", name="Page précédente").click()
    assert entries.all_text_contents() == ["Cap Nord", "Quai Est"]
    pivot.get_by_role("columnheader", name="Zone").press("Enter")
    assert totals.first.text_content() == "Sud"
    query.fill("  LILLE ")
    explorer.get_by_role("button", name="Code").press("Enter")
    assert cells.all_text_contents() == ["001", "=Essai", "Lille", "003", "Reliure", "Lille"]
    next_page = explorer.get_by_role("button", name="Page suivante")
    previous_page = explorer.get_by_role("button", name="Page précédente")
    assert explorer.get_by_text("Page 1 sur 2").is_visible()
    assert previous_page.is_disabled()
    next_page.click()
    assert explorer.get_by_text("Page 2 sur 2").is_visible()
    assert cells.all_text_contents() == ["004", "Bois;Métal", "Lille"]
    assert next_page.is_disabled() and previous_page.is_enabled()
    with page.expect_download() as download:
        explorer.get_by_role("button", name="Exporter CSV").click()
    csv = download.value.path().read_bytes().decode("utf-8-sig")
    assert csv.split("\r\n") == [
        "Code;Atelier;Ville", "001;'=Essai;Lille", "003;Reliure;Lille", '004;"Bois;Métal";Lille',
    ], csv
    query.fill("introuvable")
    assert explorer.get_by_role("status").inner_text() == "Aucun résultat"
    assert not cells.count()
    query.fill("")
    assert cells.all_text_contents()[::3] == ["001", "002"]
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print(path.parent.name, width, "OK", flush=True)


def verify(out, screenshots):
    screenshots.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        page = browser.new_page(offline=True)
        page.set_default_timeout(5000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
        print(browser.version, bpm.__file__)
        for target in ("site", "app", "desktop", "extension"):
            folder = out / target
            folder.mkdir(parents=True, exist_ok=True)
            plan = dict(target=target, title="Suivi de production", components=[
                dict(name="bpm.dataExplorer", fields=dict(title="Ateliers ouverts", value="2",
                     lines="Code | Atelier | Ville\n003 | Reliure | Lille\n002 | Gravure | Lyon\n"
                           "001 | =Essai | Lille\n004 | Bois;Métal | Lille")),
                dict(name="bpm.pivotTable", fields=dict(title="Pièces produites", body="sum",
                     lines="Zone | Mois | Pièces\nNord|Mai|0\nNord|Juin|3\nSud|Mai|10\nSud|Juin|12\nSud|Mai|5")),
                dict(name="bpm.pagination", fields=dict(title="Escales", value="2",
                     lines="Cap Nord\nQuai Est\nCap Sud")),
            ])
            for name, lines in [
                ("dataExplorer", "Code|code\nA|y"), ("dataExplorer", "Code|Ville\nA|y|z"),
                ("pivotTable", "A|B|C\nX|Y|0\nZ|V|1"), ("pivotTable", "A|B|C\nX|Y|1,000"),
            ]:
                try:
                    bpm.studio_export(dict(plan, components=[dict(name="bpm."+name, fields=dict(lines=lines))]))
                except ValueError:
                    continue
                raise AssertionError((name, lines))
            (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
            (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(folder / "export.zip") as archive:
                assert archive.testzip() is None
                project = json.loads(archive.read("project.json"))
                assert project["target"] == target
                blocks = project["pages"][0]["blocks"][2:]
                assert [b["type"] for b in blocks] == ["ui_dataExplorer", "ui_pivotTable", "ui_pagination"]
                for block, spec in zip(blocks, plan["components"]):
                    assert spec["fields"].items() <= block.items()
                archive.extractall(folder)
            for width in (390, 1440):
                exercise(page, folder / "index.html", width, screenshots)
            single = out / f"{target}-standalone" / "index.html"
            single.parent.mkdir(exist_ok=True)
            single.write_bytes(bpm.studio_export(plan))
            for width in (390, 1440):
                exercise(page, single, width, screenshots)
        sparse = out / "average.html"
        sparse.write_bytes(bpm.studio_export(dict(target="site", title="Délais", components=[
            dict(name="bpm.pivotTable", fields=dict(title="Moyenne", body="avg",
                 lines="Zone|Période|Jours\nA|I|0\nA|I|2\nB|II|10")),
        ])))
        page.goto(sparse.as_uri())
        cells = page.locator('[data-core="bpm.pivotTable"] tbody td')
        cells.first.wait_for()
        assert cells.all_text_contents() == [
            "A", "1.00", "—", "1.00", "B", "—", "10.00", "10.00", "Total", "1.00", "10.00", "4.00",
        ], cells.all_text_contents()
        browser.close()
    assert not errors, errors[:5]
    print("16 invalid exports rejected, no page errors or HTTP requests")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

"""Offline regression for static flight boards exported from the installed Python wheel."""
import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


def exercise(page, path, width, screenshots):
    page.set_viewport_size(dict(width=width, height=844))
    page.goto(path.as_uri())
    board = page.locator('[data-core="bpm.airportBoard"]')
    board.get_by_text("Terminal Nord", exact=True).first.wait_for()
    board.get_by_text("2024-02-29 UTC · Exemple statique, sans suivi en direct").wait_for()
    table = board.get_by_role("table")
    assert table.locator("tbody tr").count() == 3
    assert table.get_by_text("Estimé 08:25").count() == 1
    assert table.get_by_text("Non renseigné").count() == 1
    assert table.get_by_text("23:59").count() == 1
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    selector = board.get_by_role("combobox")
    search = board.get_by_role("searchbox", name="Rechercher un vol")
    selector.select_option("arrival")
    assert table.locator("tbody tr").count() == 1
    assert "Montréal" in table.inner_text()
    search.fill("lisbonne")
    board.get_by_text("Aucun vol pour cette sélection.", exact=True).wait_for()
    selector.select_option("departure")
    assert table.locator("tbody tr").count() == 1
    assert "EX 12" in table.inner_text()
    search.fill("")
    assert table.locator("tbody tr").count() == 2
    selector.select_option("all")
    scroll = board.get_by_role("region", name="Tableau des vols défilable")
    if width < 400:
        assert scroll.evaluate("el => el.scrollWidth > el.clientWidth")
        scroll.evaluate("el => el.scrollLeft = el.scrollWidth")
        assert scroll.evaluate("el => el.scrollLeft > 0")
        scroll.evaluate("el => el.scrollLeft = 0")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png", full_page=True, animations="disabled")
    search.fill(" montreal ")
    assert "EX 34" in table.inner_text() and table.locator("tbody tr").count() == 1
    page.reload()
    table.wait_for()
    assert search.input_value() == "" and table.locator("tbody tr").count() == 3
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
            name = "bpm.airportBoard"
            lines = ("D|EX 12|Lisbonne|08:15|08:25|A3|Embarquement\n"
                     "A|EX 34|Montréal|09:00|-|-|-\n"
                     "D|EX 56|Oslo|23:59|-|C6|Prévu")
            fields = dict(title="Terminal Nord", lines=lines, body="2024-02-29")
            plan = dict(target=target, title="Vols du jour", components=[dict(name=name, fields=fields)])
            report = bpm.studio_check(plan)
            assert report["valid"] and report["items"][0]["sampleOnly"] is True
            for old, new in (("08:15", "24:00"), ("08:25", "08:60"), ("A|", "X|"),
                             ("EX 56", "ex12"), ("Oslo", "")):
                try:
                    broken = dict(fields, lines=lines.replace(old, new))
                    bpm.studio_export(dict(plan, components=[dict(name=name, fields=broken)]))
                except ValueError:
                    continue
                raise AssertionError((old, new))
            (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
            (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(folder / "export.zip") as archive:
                assert archive.testzip() is None
                project = json.loads(archive.read("project.json"))
                assert project["target"] == target
                block = project["pages"][0]["blocks"][-1]
                assert block["type"] == "ui_airportBoard" and fields.items() <= block.items()
                archive.extractall(folder)
            for width in (320, 390, 1440):
                exercise(page, folder / "index.html", width, screenshots)
            if target == "site":
                single = out / "standalone" / "index.html"
                single.parent.mkdir(exist_ok=True)
                single.write_bytes(bpm.studio_export(plan))
                for width in (320, 390, 1440):
                    exercise(page, single, width, screenshots)
        browser.close()
    assert not errors, errors[:5]
    print("20 invalid exports rejected, no page errors or HTTP requests")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

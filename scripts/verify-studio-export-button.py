"""Offline regression for CSV and JSON downloads exported from the installed Python wheel."""
import csv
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
    block = page.locator('[data-core="bpm.exportButton"]')
    block.get_by_text("Vérifier les données", exact=True).click()
    table = block.get_by_role("table")
    assert table.locator("tbody tr").count() == 2
    assert table.get_by_text("=2+2", exact=True).count() == 1
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png", full_page=True, animations="disabled")
    expected = [["Code", "Atelier", "Ville"], ["001", 'Émail; "bleu"', "Lille"], ["002", "=2+2", "Lyon"]]
    # Simulate a browser that cannot allocate a download URL, then restore it.
    page.evaluate("""() => {
        window.originalURLFactory = URL.createObjectURL;
        URL.createObjectURL = () => { throw Error('private cause') };
    }""")
    block.get_by_role("button", name="Télécharger CSV").click()
    alert = block.get_by_role("alert")
    assert "Export indisponible" in alert.inner_text() and "private cause" not in alert.inner_text()
    page.evaluate("URL.createObjectURL = window.originalURLFactory; delete window.originalURLFactory")
    for fmt in ("csv", "json"):
        button = block.get_by_role("button", name="Télécharger " + fmt.upper())
        assert button.bounding_box()["height"] >= 44
        with page.expect_download() as downloaded:
            if width == 1440:
                button.press("Enter")
            else:
                button.click()
        alert.wait_for(state="detached")
        file = downloaded.value
        assert file.suggested_filename == "ateliers-28." + fmt
        data = file.path().read_bytes()
        if fmt == "csv":
            assert data.startswith(b"\xef\xbb\xbf")
            rows = list(csv.reader(data.decode("utf-8-sig").splitlines(), delimiter=";"))
            assert rows == expected[:2] + [["002", "'=2+2", "Lyon"]]
        else:
            assert json.loads(data) == [dict(zip(expected[0], row)) for row in expected[1:]]
        print(path.parent.name, width, file.suggested_filename, len(data), flush=True)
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
        downloads = []
        page.on("download", lambda file: downloads.append(file.suggested_filename))
        for target in ("site", "app", "desktop", "extension"):
            folder = out / target
            folder.mkdir(parents=True, exist_ok=True)
            name = "bpm.exportButton"
            lines = 'Code|Atelier|Ville\n001|Émail; "bleu"|Lille\n002|=2+2|Lyon'
            fields = dict(title="Ateliers", lines=lines, body="ateliers-28")
            plan = dict(target=target, title="Données locales", components=[dict(name=name, fields=fields)])
            report = bpm.studio_check(plan)
            assert report["valid"] and report["items"][0]["sampleOnly"] is False
            for change in (dict(lines="A|a\n1|2"), dict(lines="A|B\n1"), dict(body="../table"),
                           dict(lines="__proto__\n1"), dict(url="https://example.invalid")):
                try:
                    broken = {**fields, **change}
                    bpm.studio_export(dict(plan, components=[dict(name=name, fields=broken)]))
                except ValueError:
                    continue
                raise AssertionError(change)
            (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
            (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(folder / "export.zip") as archive:
                assert archive.testzip() is None
                project = json.loads(archive.read("project.json"))
                assert project["target"] == target
                block = project["pages"][0]["blocks"][-1]
                assert block["type"] == "ui_exportButton" and fields.items() <= block.items()
                archive.extractall(folder)
            for width in (320, 390, 1440):
                exercise(page, folder / "index.html", width, screenshots)
            if target == "site":
                single = out / "standalone" / "index.html"
                single.parent.mkdir(exist_ok=True)
                single.write_bytes(bpm.studio_export(plan))
                for width in (320, 390, 1440):
                    exercise(page, single, width, screenshots)
        assert downloads == ["ateliers-28.csv", "ateliers-28.json"] * 15
        browser.close()
    assert not errors, errors[:5]
    print("20 invalid exports rejected, no page errors or HTTP requests")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

"""Offline regression for seat choices exported from the installed Python wheel."""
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
    cabin = page.locator('[data-core="bpm.seatMap"]')
    cabin.get_by_text("Simulation locale sans réservation.", exact=True).wait_for()
    cabin.get_by_text("Classe atelier", exact=True).wait_for()
    status = cabin.get_by_role("status")
    assert status.inner_text() == "Aucun siège sélectionné."
    assert cabin.get_by_role("button").count() == 6
    for name in ("Siège 1B, occupé", "Siège 1C, bloqué"):
        assert cabin.get_by_role("button", name=name).is_disabled()
    first = cabin.get_by_role("button", name="Siège 1A, disponible")
    second = cabin.get_by_role("button", name="Siège 2A, disponible")
    first.press("Enter")
    assert first.get_attribute("aria-pressed") == "true"
    assert status.inner_text() == "Sélection · 1A"
    second.press("Space")
    assert first.get_attribute("aria-pressed") == "false"
    assert status.inner_text() == "Sélection · 2A"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png", full_page=True, animations="disabled")
    second.click()
    assert status.inner_text() == "Aucun siège sélectionné."
    first.click()
    assert status.inner_text() == "Sélection · 1A"
    page.reload()
    status.wait_for()
    assert status.inner_text() == "Aucun siège sélectionné."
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
            name = "bpm.seatMap"
            lines = "1|A+|Bx|_|C-\n2|A+|B+|_|C+"
            fields = dict(title="Classe atelier", lines=lines, body="simple")
            plan = dict(target=target, title="Voyage local", components=[dict(name=name, fields=fields)])
            report = bpm.studio_check(plan)
            assert report["valid"] and report["items"][0]["sampleOnly"] is True
            for old, new in (("A+", "A"), ("Bx", "Ax"), ("2|", "1|"), ("C-", "C?"), ("1|", "0|")):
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
                assert block["type"] == "ui_seatMap" and fields.items() <= block.items()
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

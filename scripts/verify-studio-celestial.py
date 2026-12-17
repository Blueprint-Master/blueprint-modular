"""Offline regression for user-defined celestial diagrams exported from the installed Python wheel."""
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
    moon = page.locator('[data-core="bpm.moonPhase"]')
    moon.get_by_role("img", name="Quartier — 50 % éclairée").wait_for()
    assert moon.locator("polygon").get_attribute("transform") == "rotate(180 50 50)"
    body = page.locator('[data-core="bpm.celestialBody"]')
    rings = body.get_by_role("img", name="Auréole").locator("ellipse")
    assert rings.get_attribute("transform") == "rotate(-28 50 50)"
    assert rings.get_attribute("stroke") == "#d6ac79"
    scene = page.locator('[data-core="bpm.celestialScene"]')
    assert scene.locator("[data-celestial-object]").count() == 3
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    select = scene.get_by_role("combobox")
    assert select.input_value() == ""
    star = scene.get_by_role("button", name="Aube", exact=True)
    before = star.get_attribute("transform")
    scene.get_by_role("button", name="Tourner à droite").click()
    assert star.get_attribute("transform") != before
    star.press("Enter")
    assert star.get_attribute("aria-pressed") == "true" and select.input_value() == "1"
    select.select_option(label="Sillage")
    assert star.get_attribute("aria-pressed") == "false"
    status = scene.get_by_role("status")
    assert "X 50 · Y -12 · Z 8" in status.inner_text()
    assert scene.get_by_role("button", name="Sillage", exact=True).get_attribute("aria-pressed") == "true"
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png", full_page=True, animations="disabled")
    page.reload()
    select.wait_for()
    assert select.input_value() == "" and star.get_attribute("transform") == before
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
            lines = ("Aube|star|-60|15|0|#ffd28e\nSillage|ringed|50|-12|8|#84affe\n"
                     "Ivoire|moon|4|45|0|#d9d4c7")
            components = [
                dict(name="bpm.moonPhase", fields=dict(title="Quartier", body="south", value="0,25")),
                dict(name="bpm.celestialBody", fields=dict(title="Auréole", body="ringed",
                                                          value="-28", lines="#d6ac79")),
                dict(name="bpm.celestialScene", fields=dict(title="Trois astres", lines=lines)),
            ]
            plan = dict(target=target, title="Ciel imaginaire", components=components)
            report = bpm.studio_check(plan)
            assert report["valid"] and len(report["items"]) == 3
            for index, change in [(0, dict(value="1.25")), (0, dict(body="local")),
                                  (1, dict(body="alien")), (1, dict(lines="red")),
                                  (2, dict(lines=lines.replace("Sillage", "AUBE"))),
                                  (2, dict(lines=lines.replace("-60", "NaN"))),
                                  (2, dict(lines=lines.replace("-60", "90")))]:
                item = components[index]
                broken = dict(item, fields={**item["fields"], **change})
                try:
                    bpm.studio_export(dict(plan, components=[broken]))
                except ValueError:
                    continue
                raise AssertionError((index, change))
            (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
            (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(folder / "export.zip") as archive:
                assert archive.testzip() is None
                project = json.loads(archive.read("project.json"))
                assert project["target"] == target
                for block, item in zip(project["pages"][0]["blocks"][-3:], components, strict=True):
                    assert block["type"] == "ui_" + item["name"][4:]
                    assert item["fields"].items() <= block.items()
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
    print("28 invalid exports rejected, no page errors or HTTP requests")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

"""Verify exported SkyMap from an installed wheel with a local Chromium."""
import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


ROOT = Path(sys.argv[1]).resolve()
TARGETS = ("site", "app", "desktop", "extension")
WIDTHS = (390, 1440)
FIELDS = {
    "title": "Observations relevées",
    "body": "hours",
    "value": "380",
    "lines": "sirius | Sirius | 6.7525 | -16.7161\nvega | Véga | 18.6156 | 38.7837",
}


def plan(target, fields):
    return {
        "target": target,
        "title": "Coordonnées équatoriales",
        "components": [{"name": "bpm.skyMap", "fields": fields}],
    }


def export(target):
    folder = ROOT / target
    folder.mkdir(parents=True, exist_ok=True)
    spec = plan(target, FIELDS)
    (folder / "plan.json").write_text(json.dumps(spec, ensure_ascii=False, indent=2))
    mark = bpm.studio_check(spec)
    assert mark["valid"] and not mark["items"][0]["sampleOnly"]
    for fields in ({"body": "radians"}, {"lines": FIELDS["lines"].replace("6.7525", "25")}):
        try:
            bpm.studio_export(plan(target, {**FIELDS, **fields}), format="zip")
        except ValueError:
            continue
        raise AssertionError(f"Invalid coordinate contract accepted: {target}: {fields}")
    (folder / "autonome.html").write_bytes(bpm.studio_export(spec))
    bounded_zip = folder / "export.zip"
    bounded_zip.write_bytes(bpm.studio_export(spec, format="zip"))
    with ZipFile(bounded_zip) as archive:
        assert archive.testzip() is None
        project = json.loads(archive.read("project.json"))
        assert project["target"] == target
        block = next(b for b in project["pages"][0]["blocks"] if b["type"] == "ui_skyMap")
        assert FIELDS.items() <= block.items()
        archive.extractall(folder)
    return folder


def exercise(page, path, width):
    page.set_viewport_size({"width": width, "height": 900})
    page.goto(path.as_uri())
    sky = page.locator('[data-core="bpm.skyMap"]')
    star = sky.get_by_role("button", name="Sirius, ascension droite 6.753 h, déclinaison -16.716°")
    star.wait_for()
    assert sky.get_by_role("button", name="Véga", exact=False).count() == 1
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    star.press("Enter")
    assert star.get_attribute("aria-pressed") == "true"
    page.screenshot(path=path.parent / f"{path.stem}-{width}.png", full_page=True, animations="disabled")
    print(path.parent.name, path.name, width, "OK")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ["MODULAR_TEST_CHROMIUM"])
    page = browser.new_page(offline=True)
    page.set_default_timeout(5000)
    failures = []
    page.on("pageerror", lambda error: failures.append(str(error)))
    page.on("request", lambda request: failures.append(request.url) if request.url.startswith("http") else None)
    print("Chromium", browser.version)
    for target in TARGETS:
        destination = export(target)
        for html in ("index.html", "autonome.html"):
            for width in WIDTHS:
                exercise(page, destination / html, width)
    browser.close()
assert not failures, failures
print("16 renderings, 8 expected rejections, no HTTP requests or browser errors")

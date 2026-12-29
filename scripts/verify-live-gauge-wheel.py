"""Exercise the gauge contract through real offline Studio documents."""
import importlib.util
import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import expect, sync_playwright


path = Path(__file__).with_name("verify-progress-ring-wheel.py")
spec = importlib.util.spec_from_file_location("ring_fixtures", path)
fixtures = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fixtures)

CASES = (
    ("Bac de collecte", "-1,5", "8", "below"),
    ("Cuve de décantation", "0", "8", "within"),
    ("Réserve de rinçage", "2,5", "8", "within"),
    ("Réserve tampon", "8", "8", "within"),
    ("Marge du convoyeur", "9", "8", "above"),
)


def make_exports(target, out):
    folder = out / target
    folder.mkdir(parents=True)
    plan = dict(target=target, title="Mesures de l’atelier", components=[
        dict(name="bpm.liveGauge", fields=dict(title=label, value=value, reference=maximum))
        for label, value, maximum, _ in CASES
    ])
    report = bpm.studio_check(plan)
    assert report["valid"] and report["target"] == target
    assert len(report["items"]) == len(CASES)
    assert all("seuils" in item.get("limits", "").lower() for item in report["items"])
    contract = next(item for item in bpm.studio_catalogue()["components"] if item["name"] == "bpm.liveGauge")
    assert contract["fields"] == ["title", "value", "reference"]
    assert "seuil" not in contract["usage"].lower()
    unsupported = dict(plan, components=[dict(name="bpm.liveGauge", fields=dict(warningAbove="6"))])
    try:
        bpm.studio_check(unsupported)
    except ValueError:
        pass
    else:
        raise AssertionError((target, "warningAbove"))
    (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
    (folder / "standalone.html").write_bytes(bpm.studio_export(plan))
    zipped = folder / "export.zip"
    zipped.write_bytes(bpm.studio_export(plan, format="zip"))
    with ZipFile(zipped) as archive:
        assert archive.testzip() is None
        project = json.loads(archive.read("project.json"))
        assert project["target"] == target
        gauges = [b for b in project["pages"][0]["blocks"] if b["type"] == "ui_liveGauge"]
        assert [(b["title"], b["value"], b["reference"]) for b in gauges] == [case[:3] for case in CASES]
        archive.extractall(folder)
    for value, maximum in (("4 kg", "8"), ("NaN", "8"), ("4", "0"), ("4", "-5")):
        invalid = dict(plan, components=[dict(name="bpm.liveGauge", fields=dict(value=value, reference=maximum))])
        try:
            bpm.studio_export(invalid)
        except ValueError:
            continue
        raise AssertionError((target, value, maximum))
    return folder


def check_page(page, entry, width, screenshots):
    page.set_viewport_size(dict(width=width, height=920))
    page.goto(entry.as_uri())
    gauges = page.locator('[data-core="bpm.liveGauge"]')
    expect(gauges).to_have_count(len(CASES))
    for label, value, maximum, state in CASES:
        gauge = gauges.filter(has=page.get_by_role("heading", name=label, exact=True))
        expect(gauge.locator(f'[data-scale="{state}"]')).to_be_visible()
        expect(gauge.get_by_text(f"{value} / {maximum}", exact=True)).to_be_visible()
        expect(gauge.locator("svg line")).to_have_count(1 if state == "within" else 0)
        if state != "within":
            expect(gauge.get_by_role("status")).to_have_text("Hors échelle")
        else:
            expect(gauge.get_by_role("status")).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("document.fonts.ready")
    page.screenshot(path=screenshots / f"{entry.parent.name}-{entry.stem}-{width}.png", full_page=True,
                    animations="disabled")
    print(entry.parent.name, entry.name, width, "5 gauges OK", flush=True)


def verify(out, screenshots, wheel_exports=None, renderer=None):
    screenshots.mkdir(parents=True)
    errors, results = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        page = browser.new_page(offline=True)
        page.set_default_timeout(5000)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: errors.append(request.url) if request.url.startswith("http") else None)
        print(browser.version, bpm.__file__, flush=True)
        for target in fixtures.TARGETS:
            folder = (make_exports(target, out) if renderer is None else
                      fixtures.stage_studio_export(target, out, wheel_exports, renderer))
            for entry in ("index.html", "standalone.html"):
                for width in fixtures.WIDTHS:
                    check_page(page, folder / entry, width, screenshots)
                    results.append(dict(target=target, entry=entry, width=width, gauges=len(CASES)))
        browser.close()
    assert not errors, errors[:5]
    (out / "report.json").write_text(json.dumps(results, indent=2))


if __name__ == "__main__":
    studio = Path(sys.argv[4]).read_text() if len(sys.argv) == 5 else None
    original = Path(sys.argv[3]).resolve() if studio is not None else None
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(), original, studio)

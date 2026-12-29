"""Verify progress rings in real Chrome using the installed package's exports."""
import json
import math
import os
import re
from shutil import copytree, ignore_patterns
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import expect, sync_playwright


TARGETS = ("site", "app", "desktop", "extension")
WIDTHS = (390, 1440)
FIXTURES = (
    ("Tronçons réceptionnés", "0", "16", 0.0),
    ("Lots contrôlés", "2,5", "8", 2.5),
    ("Dossiers rapprochés", "12", "12", 12.0),
)


def plan_for(target):
    return dict(target=target, title="Avancement des opérations", components=[
        dict(name="bpm.progressRing", fields=dict(title=label, value=value, reference=ceiling))
        for label, value, ceiling, _ in FIXTURES
    ])


def make_exports(target, out):
    folder = out / target
    folder.mkdir(parents=True)
    plan = plan_for(target)
    (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
    (folder / "standalone.html").write_bytes(bpm.studio_export(plan))
    zipped = folder / "export.zip"
    zipped.write_bytes(bpm.studio_export(plan, format="zip"))
    with ZipFile(zipped) as archive:
        assert archive.testzip() is None
        project = json.loads(archive.read("project.json"))
        assert project["target"] == target
        rings = [block for block in project["pages"][0]["blocks"] if block["type"] == "ui_progressRing"]
        assert [(b["title"], b["value"], b["reference"]) for b in rings] == [row[:3] for row in FIXTURES]
        archive.extractall(folder)
    for value, maximum in (("-1", "8"), ("9", "8"), ("0", "0"), ("2 kg", "8")):
        invalid = dict(plan, components=[dict(name="bpm.progressRing", fields=dict(value=value, reference=maximum))])
        try:
            bpm.studio_export(invalid)
        except ValueError:
            continue
        raise AssertionError((target, value, maximum))
    return folder


def stage_studio_export(target, out, wheel_exports, renderer):
    folder = out / target
    copytree(wheel_exports / target, folder, ignore=ignore_patterns("export.zip"))
    external = folder / "product.js"
    standalone = folder / "standalone.html"

    def as_inline(js):
        return re.sub(r"</script", lambda _: r"<\/script", js, flags=re.IGNORECASE)

    original = as_inline(external.read_text())
    html = standalone.read_text()
    assert html.count(original) == 1, target
    standalone.write_text(html.replace(original, as_inline(renderer), 1))
    external.write_text(renderer)
    return folder


def check_page(page, entry, width, screenshots):
    page.set_viewport_size(dict(width=width, height=800))
    page.goto(entry.as_uri())
    expect(page.locator('[data-core="bpm.progressRing"]')).to_have_count(len(FIXTURES))
    for label, raw, ceiling, value in FIXTURES:
        meter = page.get_by_role("progressbar", name=label, exact=True)
        expect(meter).to_be_visible()
        expect(meter.locator("xpath=..").locator("span")).to_have_text(f"{raw} / {ceiling}")
        assert float(meter.get_attribute("aria-valuenow")) == value
        assert float(meter.get_attribute("aria-valuemax")) == float(ceiling)
        assert meter.get_attribute("aria-valuemin") == "0"
        track = meter.locator("circle").first
        expect(track).to_be_visible()
        active = meter.locator("circle[stroke-dasharray]")
        if value == 0:
            assert active.count() == 0 or active.evaluate("(el) => getComputedStyle(el).opacity === '0'")
        else:
            assert active.evaluate("(el) => getComputedStyle(el).opacity === '1'")
            length = float(active.get_attribute("stroke-dasharray"))
            offset = float(active.get_attribute("stroke-dashoffset"))
            assert math.isfinite(length) and length > 0
            assert math.isclose(offset, length * (1 - value / float(ceiling)), abs_tol=1e-10)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("document.fonts.ready")
    page.screenshot(path=screenshots / f"{entry.parent.name}-{entry.stem}-{width}.png", full_page=True,
                    animations="disabled")
    print(entry.parent.name, entry.name, width, "3 rings OK", flush=True)


def verify(out, screenshots, wheel_exports=None, renderer=None):
    screenshots.mkdir(parents=True, exist_ok=True)
    errors = []
    failures = []
    results = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        page = browser.new_page(offline=True)
        page.set_default_timeout(5000)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: errors.append(request.url) if request.url.startswith("http") else None)
        print(browser.version, bpm.__file__, flush=True)
        for target in TARGETS:
            folder = (
                make_exports(target, out) if renderer is None
                else stage_studio_export(target, out, wheel_exports, renderer)
            )
            for entry in ("index.html", "standalone.html"):
                for width in WIDTHS:
                    try:
                        check_page(page, folder / entry, width, screenshots)
                    except (AssertionError, ValueError) as error:
                        failures.append(f"{target}/{entry}/{width}: {error}")
                    else:
                        results.append(dict(target=target, entry=entry, width=width, rings=len(FIXTURES)))
        browser.close()
    assert not errors, errors[:5]
    assert not failures, "\n".join(failures)
    (out / "report.json").write_text(json.dumps(results, indent=2))
    print("48 rings rendered, zero page errors and HTTP requests", flush=True)
    if renderer is None:
        print("16 invalid plans rejected by the installed wheel", flush=True)


if __name__ == "__main__":
    studio = Path(sys.argv[4]).read_text() if len(sys.argv) == 5 else None
    original = Path(sys.argv[3]).resolve() if studio is not None else None
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(), original, studio)

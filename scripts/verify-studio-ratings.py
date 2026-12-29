"""Exercise the actual rating adapter in offline documents from the installed wheel."""

import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import expect, sync_playwright


def exercise(page, path, width, screenshots):
    page.set_viewport_size(dict(width=width, height=800))
    page.goto(path.as_uri())
    ratings = page.locator('[data-core="bpm.rating"]')
    expect(ratings).to_have_count(2)
    first, second = ratings.nth(0), ratings.nth(1)
    group = first.get_by_role("group", name="Note 2 sur 5")
    expect(group.get_by_role("button", pressed=True)).to_have_count(1)
    expect(second.get_by_role("group", name="Note 0 sur 5").get_by_role("button", pressed=True)).to_have_count(0)
    choice = group.get_by_role("button", name="4 sur 5")
    choice.press("Enter")
    selected = first.get_by_role("group", name="Note 4 sur 5")
    expect(selected.get_by_role("button", name="4 sur 5", pressed=True)).to_be_focused()
    expect(second.get_by_role("group", name="Note 0 sur 5")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("document.fonts.ready")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png", full_page=True, animations="disabled")
    selected.get_by_role("button", name="1 sur 5").click()
    expect(first.get_by_role("group", name="Note 1 sur 5")).to_be_visible()
    print(path.parent.name, width, "OK", flush=True)


def fixtures(out):
    for target in ("site", "app", "desktop", "extension"):
        folder = out / target
        folder.mkdir(parents=True, exist_ok=True)
        plan = dict(target=target, title="Suivi de la qualité", components=[
            dict(name="bpm.rating", fields=dict(title="Qualité de préparation", value="2")),
            dict(name="bpm.rating", fields=dict(title="Qualité de livraison", value="0")),
        ])
        for value in ("2.5", "6", "NaN"):
            invalid = dict(plan, components=[dict(name="bpm.rating", fields=dict(value=value))])
            try:
                bpm.studio_export(invalid)
            except ValueError:
                continue
            raise AssertionError((target, value))
        (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
        zipped = folder / "export.zip"
        zipped.write_bytes(bpm.studio_export(plan, format="zip"))
        with ZipFile(zipped) as archive:
            assert archive.testzip() is None
            project = json.loads(archive.read("project.json"))
            assert project["target"] == target
            blocks = project["pages"][0]["blocks"][2:]
            assert [(b["type"], b["value"]) for b in blocks] == [("ui_rating", "2"), ("ui_rating", "0")]
            archive.extractall(folder)
        single = out / f"{target}-standalone" / "index.html"
        single.parent.mkdir(exist_ok=True)
        single.write_bytes(bpm.studio_export(plan))
        yield folder / "index.html"
        yield single


def verify(out, screenshots):
    screenshots.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        page = browser.new_page(offline=True)
        page.set_default_timeout(5000)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: errors.append(request.url) if request.url.startswith("http") else None)
        print(browser.version, bpm.__file__)
        for path in fixtures(out):
            for width in (390, 1440):
                exercise(page, path, width, screenshots)
        browser.close()
    assert not errors, errors[:5]
    print("12 invalid exports rejected, no page errors or HTTP requests")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

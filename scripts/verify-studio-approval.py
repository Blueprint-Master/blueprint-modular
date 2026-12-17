"""Exercise the sample from a locally installed wheel, never against a service."""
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
    flow = page.locator('[data-core="bpm.approvalFlow"]')
    flow.get_by_text("Simulation locale", exact=False).wait_for()
    stages = flow.get_by_role("listitem")
    assert stages.count() == 3 and not flow.get_by_role("textbox").count()

    def button(name):
        return flow.get_by_role("button", name=name, exact=True)

    def verify(active):
        assert [i for i in range(3) if stages.nth(i).get_by_role("button").count()] == active
        assert button("Approuver").count() == button("Rejeter").count() == len(active)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    recover = button("Recommencer")
    verify([0])
    assert recover.is_disabled()
    button("Approuver").press("Enter")
    verify([1])
    stages.nth(0).get_by_text("Approuvé").wait_for()
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png", full_page=True, animations="disabled")
    button("Rejeter").click()
    verify([])
    flow.get_by_text("Le circuit est bloqué par un rejet.").wait_for()
    stages.nth(2).get_by_text("En attente").wait_for()
    assert not flow.get_by_text("Simulation terminée").count()
    recover.press("Enter")
    for i in range(3):
        verify([i])
        button("Approuver").click()
    verify([])
    flow.get_by_text("Simulation terminée").wait_for()
    assert flow.get_by_text("Approuvé", exact=True).count() == 3
    assert not page.evaluate("window.writes")
    page.reload()
    button("Approuver").wait_for()
    verify([0])
    assert recover.is_disabled()
    assert flow.get_by_text("En attente", exact=True).count() == 3
    print(path.parent.name, width, "OK", flush=True)


def verify(out, screenshots):
    screenshots.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        page = browser.new_page(offline=True)
        page.set_default_timeout(5000)
        page.add_init_script("""window.writes = [];
          const save = Storage.prototype.setItem;
          Storage.prototype.setItem = function(...args) {
            window.writes.push(args[0]); return save.apply(this, args);
          }""")
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
        print(browser.version, bpm.__file__)
        for target in ("site", "app", "desktop", "extension"):
            folder = out / target
            folder.mkdir(parents=True, exist_ok=True)
            name = "bpm.approvalFlow"
            fields = dict(title="Bon à tirer", lines="Relecture\nDirection artistique\nFabrication")
            plan = dict(target=target, title="Atelier papier", components=[dict(name=name, fields=fields)])
            report = bpm.studio_check(plan)
            assert report["valid"] and report["items"][0]["sampleOnly"] is True
            for change in (dict(lines="A\na"), dict(lines="A|approved\nB"), dict(status="approved"),
                           dict(onApprove="send"), dict(lines="A")):
                try:
                    bpm.studio_export(dict(plan, components=[dict(name=name, fields={**fields, **change})]))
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
                assert block["type"] == "ui_approvalFlow" and fields.items() <= block.items()
                archive.extractall(folder)
            for width in (390, 1440):
                exercise(page, folder / "index.html", width, screenshots)
            if target == "site":
                single = out / "standalone" / "index.html"
                single.parent.mkdir(exist_ok=True)
                single.write_bytes(bpm.studio_export(plan))
                for width in (390, 1440):
                    exercise(page, single, width, screenshots)
        browser.close()
    assert not errors, errors[:5]
    print("20 invalid exports rejected, no page errors or HTTP requests")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

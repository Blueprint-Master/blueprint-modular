"""Offline regression for schedules exported from the installed Python wheel."""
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
    chart = page.locator('[data-core="bpm.gantt"]')
    region = chart.get_by_role("region", name="Gantt")
    region.wait_for()
    status = chart.get_by_role("status")
    assert "Croquis" in status.inner_text() and "100%" in status.inner_text()
    assert region.get_by_role("button").count() == 3
    assert region.locator("time").count() >= 2
    assert region.locator("time").evaluate_all(
        "ticks => ticks.every((t,i) => !i || ticks[i-1].getBoundingClientRect().right + 6 <= t.getBoundingClientRect().left)"
    )
    assert region.locator("path[marker-end]").count() == 2
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    # Keep task names available all the way to the end of the calendar.
    assert region.evaluate("""el => {
        el.scrollLeft = el.scrollWidth;
        const x = el.querySelector("button").getBoundingClientRect().left;
        el.scrollLeft = 0;
        return Math.abs(x - el.getBoundingClientRect().left) < 1;
    }""")
    region.get_by_role("button", name="Gravure").press("Enter")
    assert "42.5%" in status.inner_text() and "Après · Croquis" in status.inner_text()
    assert region.locator('div[title^="Gravure"]').evaluate(
        """bar => {
          const region = bar.closest('[role=region]');
          const b = bar.getBoundingClientRect();
          return b.left >= region.querySelector('button').getBoundingClientRect().right &&
            b.right <= region.getBoundingClientRect().right + 1;
        }"""
    )
    region.get_by_role("button", name="Tirage").press("Space")
    assert "Jalon 2024-03-05" in status.inner_text() and "0%" in status.inner_text()
    # Click the bar itself after the label controls, including narrow scrollports.
    region.locator('div[title^="Gravure"]').click()
    assert "42.5%" in status.inner_text()
    region.get_by_role("button", name="Gravure").press("Enter")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png", full_page=True, animations="disabled")
    page.reload()
    status.wait_for()
    assert "100%" in status.inner_text()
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
            name = "bpm.gantt"
            lines = ("Croquis|2024-02-27|2024-02-29|100\n"
                     "Gravure|2024-03-01|2024-03-04|42,5|Croquis\n"
                     "Tirage|2024-03-05|2024-03-05|0|Gravure")
            fields = dict(title="Trois étapes", lines=lines)
            plan = dict(target=target, title="Atelier papier", components=[dict(name=name, fields=fields)])
            report = bpm.studio_check(plan)
            assert report["valid"] and report["items"][0]["sampleOnly"] is False
            for old, new in (("02-29", "02-30"), ("03-04", "02-29"), ("42,5", "101"),
                             ("|Gravure", "|Absent"), ("|100", "|NaN")):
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
                assert block["type"] == "ui_gantt" and fields.items() <= block.items()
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

"""Offline behavior of the two Core hierarchies in outputs from an installed wheel."""
import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


def exercise(page, path, width, screenshots):
    page.set_viewport_size(dict(width=width, height=850))
    page.goto(path.as_uri())
    org = page.locator('[data-core="bpm.orgChart"]')
    drill = page.locator('[data-core="bpm.drillDown"]')
    org.get_by_text("Les équipes", exact=True).wait_for()
    drill.get_by_text("Les parcours", exact=True).wait_for()
    assert org.get_by_text("Bois", exact=True).is_visible()
    assert not org.get_by_text("Sièges", exact=True).count()
    org.get_by_role("button", name="Replier Collectif").click()
    assert not org.get_by_text("Bois", exact=True).count()
    org.get_by_role("button", name="Déplier Collectif").click()
    org.get_by_role("button", name="Déplier Bois").click()
    org.get_by_text("Sièges", exact=True).wait_for()
    assert drill.get_by_role("button", name="Retour").is_disabled()
    north = drill.locator('tr[role=button]').filter(has_text="Nord")
    assert north.locator("td").all_text_contents() == ["Nord", "2"]
    north.press("Enter")
    assert drill.locator("tbody td").all_text_contents() == ["Pont", "3 km", "Lac", "6 km"]
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("document.fonts.ready")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png",
                    full_page=True, animations="disabled")
    drill.get_by_role("button", name="Retour").click()
    drill.locator('tr[role=button]').filter(has_text="Sud").click()
    assert drill.locator("tbody td").all_text_contents() == ["Col", "8 km"]
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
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
            plan = dict(target=target, title="Le collectif", components=[
                dict(name="bpm.orgChart", fields=dict(title="Les équipes",
                     lines="Collectif | Pilotage | —\nBois | Menuiserie | Collectif\nSièges | Assemblage | Bois")),
                dict(name="bpm.drillDown", fields=dict(title="Les parcours",
                     lines="Nord | Pont | 3 km\nNord | Lac | 6 km\nSud | Col | 8 km")),
            ])
            for name, lines in [
                ("orgChart", "A|x|—\nB|y|C"), ("orgChart", "A|x|B\nB|y|A"),
                ("drillDown", "G|I|1\nG|i|2"), ("drillDown", "G||2"),
            ]:
                try:
                    bpm.studio_export(dict(plan, components=[dict(name="bpm."+name, fields=dict(lines=lines))]))
                except ValueError:
                    continue
                raise AssertionError((name, lines))
            (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
            (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(folder / "export.zip") as archive:
                assert archive.testzip() is None
                project = json.loads(archive.read("project.json"))
                assert project["target"] == target
                blocks = project["pages"][0]["blocks"][2:]
                assert [b["type"] for b in blocks] == ["ui_orgChart", "ui_drillDown"]
                for block, spec in zip(blocks, plan["components"]):
                    assert spec["fields"].items() <= block.items()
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
    print("16 invalid exports rejected, no page errors or HTTP requests")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

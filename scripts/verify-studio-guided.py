"""Offline behavior of local guided choices in outputs from an installed wheel."""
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
    tree = page.locator('[data-core="bpm.decisionTree"]')
    form = page.locator('[data-core="bpm.wizardForm"]')

    def button(root, name):
        return root.get_by_role("button", name=name, exact=True)

    def radio(name):
        return form.get_by_role("radio", name=name, exact=True)

    button(tree, "Image").wait_for()
    button(tree, "Image").press("Enter")
    assert button(tree, "Format ?").get_attribute("aria-current") == "step"
    button(tree, "Petit").click()
    assert tree.get_by_role("status").inner_text() == "Projet ? → Image → Format ? → Petit → Carte"
    button(tree, "Lettre").click()
    assert tree.get_by_role("status").inner_text() == "Projet ? → Texte → Lettre"
    button(tree, "Recommencer").click()
    assert tree.get_by_role("status").inner_text() == "Projet ?"
    assert button(tree, "Recommencer").is_disabled()
    assert button(form, "Encre").is_disabled()
    button(form, "Suivant").press("Enter")
    assert form.get_by_role("alert").inner_text() == "Choisir une option."
    radio("Mat").check()
    button(form, "Suivant").click()
    assert not form.get_by_role("alert").count()
    radio("Noire").check()
    button(form, "Précédent").click()
    assert radio("Mat").is_checked()
    button(form, "Suivant").click()
    assert radio("Noire").is_checked()
    button(form, "Suivant").click()
    button(form, "Terminer").click()
    assert form.get_by_role("alert").count() == 1
    button(form, "Papier").press("Enter")
    assert not form.get_by_role("alert").count()
    radio("Satin").check()
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert form.locator("nav").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png",
                    full_page=True, animations="disabled")
    button(form, "Suivant").click()
    assert radio("Noire").is_checked()
    button(form, "Suivant").click()
    radio("A5").check()
    button(form, "Terminer").click()
    assert form.locator("dd").all_text_contents() == ["Satin", "Noire", "A5"]
    button(form, "Recommencer").click()
    assert not form.locator("input:checked").count()
    assert not form.locator("dd").count()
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
            plan = dict(target=target, title="Atelier papier", components=[
                dict(name="bpm.decisionTree", fields=dict(title="Choisir un support",
                     lines="Projet ?|Image|Format ?\nProjet ?|Texte|Lettre\nFormat ?|Petit|Carte\nFormat ?|Grand|Affiche")),
                dict(name="bpm.wizardForm", fields=dict(title="Composer mon tirage",
                     lines="Papier|Mat|Satin\nEncre|Noire|Bleue\nTaille|A4|A5")),
            ])
            for name, lines in [
                ("decisionTree", "A|x|B\nA|y|C\nB|x|A\nB|y|D"), ("decisionTree", "A|x|B\nA|X|C"),
                ("wizardForm", "A|x|y\nB|y|Y"), ("wizardForm", "A|x|y\na|u|v"),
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
                assert [b["type"] for b in blocks] == ["ui_decisionTree", "ui_wizardForm"]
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

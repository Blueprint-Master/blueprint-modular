"""Offline behavior of panels and local transitions in outputs from an installed wheel."""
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
    split = page.locator('[data-core="bpm.splitView"]')
    flow = page.locator('[data-core="bpm.flowDiagram"]')
    machine = page.locator('[data-core="bpm.stateMachine"]')
    page.locator('[data-core="bpm.empty"] .bpm-empty').get_by_text("À compléter", exact=True).wait_for()
    left, right = split.locator(".split-pane").all()
    assert left.inner_text().endswith("Quatre places")
    assert right.inner_text().endswith("Six places")
    handle = split.get_by_role("separator")
    if width == 390:
        handle.wait_for(state="detached")
        assert right.bounding_box()["y"] >= left.bounding_box()["y"] + left.bounding_box()["height"] - 1
    else:
        handle.wait_for()
        original = left.bounding_box()["width"]
        handle.press("ArrowRight")
        assert handle.get_attribute("aria-valuenow") == "55"
        assert left.bounding_box()["width"] > original
        box = handle.bounding_box()
        page.mouse.move(box["x"] + 3, box["y"] + 10)
        page.mouse.down()
        page.mouse.move(box["x"] - 90, box["y"] + 10, steps=8)
        page.mouse.up()
        assert left.bounding_box()["width"] < original

    def check(component, name, actions):
        component.locator("li[aria-current=step]").get_by_text(name, exact=True).wait_for()
        assert component.get_by_role("status").inner_text() == "Simulation locale · " + name
        assert component.locator("button").all_text_contents() == actions + ["Recommencer"]

    def choose(component, name):
        component.get_by_role("button", name=name, exact=True).press("Enter")

    flow.get_by_role("img", name="Diagramme de flux").wait_for()
    machine.get_by_role("img", name="Machine à états").wait_for()
    check(flow, "Projet", ["Dessiner"])
    choose(flow, "Dessiner")
    check(flow, "Plan", ["Construire"])
    choose(flow, "Construire")
    check(flow, "Objet", [])
    choose(flow, "Recommencer")
    check(flow, "Projet", ["Dessiner"])
    check(machine, "Prêt", ["Ouvrir", "Ranger"])
    choose(machine, "Ranger")
    check(machine, "Fermé", [])
    choose(machine, "Recommencer")
    choose(machine, "Ouvrir")
    check(machine, "En cours", ["Fermer"])
    assert machine.locator("svg line").evaluate_all(
        'edges => edges.length === 3 && edges.every(e => getComputedStyle(e).stroke !== "none")')
    machine.locator("summary").click()
    machine.get_by_text("Prêt → Fermé · Ranger", exact=True).wait_for()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("document.fonts.ready")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png",
                    full_page=True, animations="disabled")
    choose(machine, "Fermer")
    check(machine, "Prêt", ["Ouvrir", "Ranger"])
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
            plan = dict(target=target, title="Atelier de création", components=[
                dict(name="bpm.empty", fields=dict(title="À compléter")),
                dict(name="bpm.splitView", fields=dict(title="Capacité",
                     lines="Lundi | Quatre places\nMardi | Six places")),
                dict(name="bpm.flowDiagram", fields=dict(title="De l’idée à l’objet",
                     lines="Projet | Dessiner | Plan\nPlan | Construire | Objet")),
                dict(name="bpm.stateMachine", fields=dict(title="Poste de travail",
                     lines="Prêt | Ouvrir | En cours\nPrêt | Ranger | Fermé\nEn cours | Fermer | Prêt")),
            ])
            for name, lines in [
                ("splitView", "A|x\nA|y"), ("flowDiagram", "A|x|B\nC|y|A"),
                ("stateMachine", "A|x|B\nA|X|C"), ("stateMachine", "A|x|A"),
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
                assert [b["type"] for b in blocks] == ["ui_empty", "ui_splitView", "ui_flowDiagram", "ui_stateMachine"]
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

"""Exercise a user-defined directed graph through the installed wheel and offline exports."""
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
    graph = page.locator('[data-core="bpm.relationGraph"]')
    select = graph.get_by_role("combobox")
    select.wait_for()
    edges = graph.locator("svg line[marker-end]")
    labels = graph.locator("svg text")
    assert labels.all_text_contents() == ["1", "2", "3", "4", "5"]
    assert edges.count() == 4
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=screenshots / f"{path.parent.name}-{width}.png", full_page=True, animations="disabled")
    select.select_option(label="2 · Épreuve")
    assert labels.all_text_contents() == ["1", "2", "3"]
    assert edges.count() == 2
    assert graph.get_by_role("listitem").all_text_contents() == [
        "1 · Maquette prépare → 2 · Épreuve",
        "2 · Épreuve alimente → 3 · Tirage",
    ]
    assert graph.get_by_role("status").inner_text() == "Liens déclarés · 2 / 4"
    assert graph.locator("svg").evaluate("""svg => {
        const points = Array.from(svg.querySelectorAll("g > g"), g => {
            const box = g.getBBox(), t = g.transform.baseVal.getItem(0).matrix;
            return [t.e + box.width / 2, t.f + box.height / 2];
        });
        return [...svg.querySelectorAll("line")].every((line,i) => {
            const d = (n,p) => Math.hypot(line["x"+n].baseVal.value-p[0],line["y"+n].baseVal.value-p[1]);
            return d(1,points[i]) < 20 && d(2,points[i+1]) < 20;
        })
    }""")
    if width == 1440:
        node = graph.locator("svg g > g").first
        before = node.get_attribute("transform")
        node.hover()
        page.mouse.down()
        page.mouse.move(150, 100, steps=6)
        page.mouse.up()
        assert node.get_attribute("transform") != before
    graph.get_by_role("button", name="Rétablir la vue").press("Enter")
    assert select.input_value() == "" and edges.count() == 4
    select.select_option(value="5")
    assert labels.all_text_contents() == ["3", "5"]
    page.reload()
    select.wait_for()
    assert select.input_value() == "" and edges.count() == 4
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
            lines = ("Maquette | prépare | Épreuve\nÉpreuve | alimente | Tirage\n"
                     "Papier | rejoint | Tirage\nTirage | livre | Librairie")
            item = dict(name="bpm.relationGraph", fields=dict(title="Du dessin au livre", lines=lines))
            components = [item]
            plan = dict(target=target, title="Atelier d’édition", components=components)
            report = bpm.studio_check(plan)
            assert report["valid"] and len(report["items"]) == 1
            invalid = ["", "A|B", "A||B", "A|x|A", "A|x|B\nA|y|B", "A|x|B\nB|y|A",
                       "A|x|B\na|y|C", "É|x|B\nE\u0301|y|C", "A|x|B|C",
                       "A|x|" + "B"*49, "\n".join(f"{i}|x|{i+1}" for i in range(8)),
                       "\n".join(f"{i}|x|{j}" for i in range(6) for j in range(i+1, 6))]
            for value in invalid:
                broken = dict(item, fields=dict(title="Test", lines=value))
                try:
                    bpm.studio_export(dict(plan, components=[broken]))
                except ValueError:
                    continue
                raise AssertionError((target, value))
            (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
            (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(folder / "export.zip") as archive:
                assert archive.testzip() is None
                project = json.loads(archive.read("project.json"))
                assert project["target"] == target
                for block, item in zip(project["pages"][0]["blocks"][-1:], components, strict=True):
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
    print("48 invalid exports rejected, no page errors or HTTP requests")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

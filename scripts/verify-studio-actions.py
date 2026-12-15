"""Test ten configurable Core bindings from an installed wheel, offline."""
import json
import os
from pathlib import Path
import tempfile
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


def exercise(page, width, folder):
    def core(key):
        return page.locator(f'[data-core="bpm.{key}"]')

    assert core("title").locator("h1").inner_text() == "Autour du lac"
    assert core("container").locator(".bpm-container").evaluate(
        "e=>getComputedStyle(e).padding") == "20px"
    assert "Sentier nord" in core("container").inner_text()
    for key, content in [("column", "Veste"), ("grid", "600 m")]:
        box = core(key).locator(".bpm-" + key)
        assert content in box.inner_text()
        assert box.evaluate("""e => getComputedStyle(e).gridTemplateColumns.split(' ').length
            === (e.clientWidth < 520 ? 1 : 2)""")
    scroll = core("scrollContainer").locator(".bpm-scroll-container")
    assert scroll.evaluate("e=>{e.scrollTop=70;return e.scrollTop>0 && e.clientHeight===112}")
    action = core("button")
    trigger = action.locator(".bpm-button")
    trigger.press("Enter")
    assert action.locator("output").inner_text() == "Le refuge"
    trigger.press("Space")
    assert not action.locator("output").is_visible()
    tree = core("treeview")
    branch = tree.locator("[aria-expanded]").first
    leaf = tree.get_by_role("button", name="Rive", exact=True)
    assert leaf.is_visible()
    branch.press("Space")
    assert not leaf.is_visible()
    branch.press("Enter")
    leaf.press("Enter")
    assert tree.locator("output").inner_text() == "Matin / Rive"
    assert leaf.get_attribute("aria-pressed") == "true"
    for key, title in [("modal", "Repères"), ("drawer", "Informations"), ("confirmModal", "Choisir")]:
        start = core(key).get_by_role("button", name=title)
        start.click()
        panel = page.get_by_role("dialog", name=title)
        panel.wait_for()
        assert "Passerelle" in panel.inner_text()
        assert panel.evaluate("""e=>{
            const r=e.getBoundingClientRect();
            return r.x>=-0.1 && r.right<=innerWidth+0.1 && r.bottom<=innerHeight+0.1 &&
              e.scrollWidth<=e.clientWidth+1 && getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)';
        }"""), (key, width)
        if key == "modal":
            assert panel.evaluate("""e=>{
                const mid=s=>{const r=e.querySelector(s).getBoundingClientRect();return r.top+r.height/2};
                return Math.abs(mid("h3")-mid("button")) < 2;
            }""")
        page.keyboard.press("Shift+Tab")
        assert panel.evaluate("e=>e.contains(document.activeElement)")
        if folder.name == "app" and width in (390, 1440):
            page.screenshot(path=str(folder / f"{key}-{width}.png"))
        page.keyboard.press("Escape")
        panel.wait_for(state="hidden")
        assert start.evaluate("e=>document.activeElement===e")
        if key == "confirmModal":
            assert core(key).locator("output").inner_text() == "Annulé"
            start.click()
            panel.locator(".bpm-confirm-modal-confirm").click()
            assert core(key).locator("output").inner_text() == "Confirmé localement"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def verify(work):
    fields = {
        "title": dict(title="Autour du lac"),
        "container": dict(value="20", title="Départ", body="Sentier nord"),
        "grid": dict(value="2", title="Repères", lines="Altitude | 600 m\nDurée | 1 h"),
        "column": dict(value="2", title="Équipement", lines="Sac | Eau\nVeste | Pluie"),
        "scrollContainer": dict(title="Circuit", value="112", lines="\n".join(f"Étape {i}" for i in range(10))),
        "button": dict(title="Destination", body="Le refuge"),
        "treeview": dict(title="Journée", lines="Matin | Rive\nSoir | Col"),
        "modal": dict(title="Repères", body="Passerelle au sud"),
        "drawer": dict(title="Informations", body="Passerelle en bois"),
        "confirmModal": dict(title="Choisir", body="Passerelle ou détour par la route ?"),
    }
    errors, results = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        page = browser.new_page(offline=True)
        page.set_default_timeout(4000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
        for target in ("app", "desktop", "site", "extension"):
            plan = dict(title="Parcours", target=target,
                        components=[dict(name="bpm." + k, fields=v) for k, v in fields.items()])
            report = bpm.studio_check(plan)
            assert report["valid"] and all(not row["defaults"] for row in report["items"])
            assert [r["name"] for r in report["items"] if r["sampleOnly"]] == ["bpm.confirmModal"]
            folder = work / target
            folder.mkdir(parents=True, exist_ok=True)
            (folder / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
            archive = folder / "export.zip"
            archive.write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(archive) as data:
                assert data.testzip() is None
                data.extractall(folder)
            for width in (320, 390, 1024, 1440):
                page.set_viewport_size(dict(width=width, height=844))
                page.goto((folder / "index.html").as_uri())
                page.locator("main").wait_for()
                page.evaluate("document.fonts.ready")
                exercise(page, width, folder)
                results.append(dict(target=target, width=width, fields=list(fields)))
        browser.close()
    assert not errors, errors
    (work / "actions.json").write_text(json.dumps(results, indent=2))
    print(f"{len(results)} offline layouts passed, including focus restoration and local confirmation")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        verify(Path(os.getenv("MODULAR_ACTION_PROOFS", tmp)).resolve())

"""Exercise bpm.flightProfile from the real editor, installed Python wheel and exports."""
import argparse
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from zipfile import ZipFile

import bpm
from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


TITLE = "Altitude du parcours"
LINES = "Départ | 0 | 0\nSommet | 15 | 3000\nRetour | 30 | 0"
UNORDERED = LINES.replace("15 |", "31 |")


def check_profile(block, interactive=False):
    core = block.locator('[data-core="bpm.flightProfile"]')
    expect(core).to_be_visible()
    expect(block).to_contain_text(TITLE)
    summary = block.locator("summary")
    # The dark chart's light text must not leak onto the surrounding page.
    assert summary.evaluate("""el => {
        const secondary = node => getComputedStyle(node).getPropertyValue('--bpm-text-secondary');
        return secondary(el) === secondary(el.closest('.essential'));
    }""")
    path = core.locator("svg path[data-flight-profile]")
    expect(path).to_be_visible()
    # With the middle point at 15 of 30 minutes it must be centered.
    expect(path).to_have_attribute("d", "M78,245 L403,40 L728,245")
    expect(core.locator("svg g[role=button]")).to_have_count(3)
    expect(block.locator("aside[role=status]")).to_have_count(0)
    if not interactive:
        return
    menu = core.get_by_role("combobox")
    expect(menu).to_be_visible()
    menu.select_option(label="Sommet")
    peak = core.get_by_role("button", name="Sommet, 3000 m", exact=True)
    expect(peak).to_have_attribute("aria-pressed", "true")
    status = core.get_by_role("status")
    expect(status).to_have_text("Sommet · 15 min · 3000 m")
    core.get_by_role("button", name="Retour, 0 m", exact=True).press("Enter")
    expect(peak).to_have_attribute("aria-pressed", "false")
    expect(status).to_have_text("Retour · 30 min · 0 m")
    expect(menu.locator("option:checked")).to_have_text("Retour")
    core.get_by_role("button", name="Départ, 0 m", exact=True).click()
    expect(status).to_have_text("Départ · 0 min · 0 m")
    expect(menu.locator("option:checked")).to_have_text("Départ")
    menu.select_option(label="Sommet")
    expect(status).to_have_text("Sommet · 15 min · 3000 m")


def editor(page, host, width, out):
    page.set_viewport_size(dict(width=width, height=844))
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    add = "Ajouter" if width < 961 else "Bibliothèque"
    page.get_by_role("button", name=add, exact=True).first.click()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm.flightProfile", exact=True)).click()
    block = frame.locator("section.selected.ui_flightProfile")
    page.get_by_role("textbox", name="Titre", exact=True).fill(TITLE)
    lines = page.locator("textarea:visible")
    lines.fill(LINES)
    check_profile(block)
    lines.fill(UNORDERED)
    expect(block.locator("aside[role=status]")).to_be_visible()
    expect(block.locator("[data-flight-profile]")).to_have_count(0)
    lines.fill(LINES)
    check_profile(block)
    if width < 961:
        page.get_by_role("button", name="Fermer le panneau").click()
    page.reload()
    saved = frame.locator("section.ui_flightProfile").filter(has_text=TITLE)
    check_profile(saved)
    saved.scroll_into_view_if_needed()
    saved.get_by_role("combobox").select_option(label="Sommet")
    expect(saved.locator('[data-core="bpm.flightProfile"]').get_by_role("status")).to_have_text(
        "Sommet · 15 min · 3000 m"
    )
    page.screenshot(path=out / f"editor-{width}.png")
    print(width, "add, edit, reject out-of-order time, recover, reload and select OK", flush=True)


def check_rejections(plan):
    cases = [
        UNORDERED,
        LINES.replace("15 |", "0 |"),
        LINES.replace("3000", "0x10"),
        LINES.replace("3000", "1e999"),
        LINES.replace("3000", ""),
        LINES.replace("3000", "3000 | ft"),
    ]
    for lines in cases:
        bad = dict(plan, components=[dict(name="bpm.flightProfile", fields=dict(title=TITLE, lines=lines))])
        for action, kwargs in [(bpm.studio_check, {}), (bpm.studio_export, {"format": "zip"}),
                               (bpm.studio_export, {"format": "html"})]:
            try:
                action(bad, **kwargs)
            except ValueError:
                continue
            raise AssertionError((action.__name__, kwargs, bad))
    print(plan["target"], len(cases), "invalid plans rejected by check, ZIP and HTML", flush=True)


def exports(page, root, out):
    items = [dict(name="bpm.flightProfile", fields=dict(title=TITLE, lines=LINES))]
    for target in ("site", "app", "desktop", "extension"):
        folder = root / target
        folder.mkdir(parents=True, exist_ok=True)
        plan = dict(title="Essai de trajectoire", target=target, components=items)
        assert bpm.studio_check(plan)["valid"]
        check_rejections(plan)
        (folder / "plan.json").write_text(json.dumps(plan, indent=2))
        (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
        with ZipFile(folder / "export.zip") as archive:
            assert archive.testzip() is None
            archive.extractall(folder)
        paths = [folder / "index.html"]
        if target == "site":
            single = root / "standalone" / "index.html"
            single.parent.mkdir(exist_ok=True)
            single.write_bytes(bpm.studio_export(plan))
            paths.append(single)
        for path in paths:
            for width in (320, 390, 1440):
                page.set_viewport_size(dict(width=width, height=844))
                page.goto(path.as_uri())
                check_profile(page.locator("section.ui_flightProfile"), interactive=True)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.screenshot(path=out / f"{path.parent.name}-{width}.png", full_page=True)
                print(path.parent.name, width, "profile geometry, menu, keyboard and pointer OK", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("demo", type=Path)
    parser.add_argument("proofs", type=Path)
    parser.add_argument("--public", type=Path, default=Path(__file__).resolve().parents[1] / "public")
    args = parser.parse_args()
    args.proofs.mkdir(parents=True, exist_ok=True)
    errors = []
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=args.public)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        host = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for width in (390, 1440, None):
            page = browser.new_page(offline=width is None, service_workers="block")
            page.set_default_timeout(6000)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: errors.append(r.url[:80]) if r.url.startswith("http") and
                    not r.url.startswith(host + "/") else None)
            if width:
                editor(page, host, width, args.proofs)
            else:
                exports(page, args.demo.resolve(), args.proofs)
            page.close()
        browser.close()
        server.shutdown()
    assert not errors, errors
    print("OK")


if __name__ == "__main__":
    main()

"""Exercise numeric inputs from the real editor, installed Python wheel and exports."""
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


LINE = "Lun | 12,5\nMar | 25\nMer | 18,75"
BARS = "Nord | 7,5\nEst | 15\nSud | 30"


def check_line(block):
    expect(block.locator(".graph-key b")).to_have_text(["12,5", "25", "18,75"])
    path = block.locator(".graph svg path")
    expect(path).to_be_visible()
    # Third reading is exactly halfway between the two extremes.
    expect(path).to_have_attribute("d", "M10,190L280,10L550,100")
    expect(block.locator('aside[role="status"]')).to_have_count(0)


def editor(page, host, width, out):
    page.set_viewport_size(dict(width=width, height=844))
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    add = "Ajouter" if width < 961 else "Bibliothèque"
    page.get_by_role("button", name=add, exact=True).first.click()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm.lineChart", exact=True)).click()
    block = frame.locator("section.selected.lineChart")
    page.get_by_role("textbox", name="Titre", exact=True).fill("Production du matin")
    lines = page.get_by_role("textbox", name="Lignes", exact=True)
    lines.fill(LINE)
    check_line(block)
    lines.fill(LINE.replace("12,5", "0x10"))
    expect(block.locator('aside[role="status"]')).to_be_visible()
    expect(block.locator(".graph svg")).to_have_count(0)
    lines.fill(LINE)
    check_line(block)
    if width < 961:
        page.get_by_role("button", name="Fermer le panneau").click()
    page.reload()
    saved = frame.locator("section.lineChart").filter(has_text="Production du matin")
    check_line(saved)
    saved.scroll_into_view_if_needed()
    page.screenshot(path=out / f"editor-{width}.png")
    print(width, "add, decimal comma, rejected hex, recovery and reload OK", flush=True)


def check_rejections(plan):
    cases = [
        ("bpm.lineChart", dict(lines="Lun | 0x10\nMar | 25")),
        ("bpm.lineChart", dict(lines="Lun | 12 | 4\nMar | 25")),
        ("bpm.barChart", dict(lines="Nord | 7,5\nEst | 0b11")),
        ("bpm.barChart", dict(lines="Nord | 7,5\nEst | 15 | kg")),
        ("bpm.progress", dict(value="0x10")),
        ("bpm.progress", dict(reference="1e999")),
        ("bpm.metricRow", dict(lines="Livrés | 0o12 | kg")),
        ("bpm.metricRow", dict(lines="Livrés | 1,2.3 | kg")),
    ]
    for name, changes in cases:
        fields = next(c["fields"] for c in plan["components"] if c["name"] == name)
        bad = dict(plan, components=[dict(name=name, fields=fields | changes)])
        for action, kwargs in [(bpm.studio_check, {}), (bpm.studio_export, {"format": "zip"}),
                               (bpm.studio_export, {"format": "html"})]:
            try:
                action(bad, **kwargs)
            except ValueError:
                continue
            raise AssertionError((action.__name__, kwargs, bad))
    print(plan["target"], len(cases), "invalid plans rejected by check, ZIP and HTML", flush=True)


def check_render(page):
    check_line(page.locator("section.lineChart"))
    bars = page.locator("section.barChart")
    expect(bars.locator(".graph-key b")).to_have_text(["7,5", "15", "30"])
    rects = bars.locator(".graph svg rect")
    expect(rects).to_have_count(3)
    heights = rects.evaluate_all("els => els.map(el => el.height.baseVal.value)")
    assert heights == [40, 80, 160], heights
    progress = page.get_by_role("progressbar", name="Conditionnement")
    expect(progress).to_have_attribute("aria-valuenow", "12.5")
    expect(progress).to_have_attribute("aria-valuemax", "25")
    expect(page.locator(".bpm-progress-wrap")).to_contain_text("50 %")
    metrics = page.locator("section.metrics .bpm-metric")
    expect(metrics).to_have_count(2)
    for i, (label, value) in enumerate([("Livrés", "7,5 kg"), ("En attente", "5.25 kg")]):
        expect(metrics.nth(i)).to_contain_text(label)
        expect(metrics.nth(i)).to_contain_text(value)


def exports(page, root, out):
    items = [
        dict(name="bpm.lineChart", fields=dict(title="Production du matin", unit="kg", lines=LINE)),
        dict(name="bpm.barChart", fields=dict(title="Production par site", unit="kg", lines=BARS)),
        dict(name="bpm.progress", fields=dict(title="Conditionnement", value="12,5", reference="25")),
        dict(name="bpm.metricRow", fields=dict(lines="Livrés | 7,5 | kg\nEn attente | 5.25 | kg")),
    ]
    for target in ("site", "app", "desktop", "extension"):
        folder = root / target
        folder.mkdir(parents=True, exist_ok=True)
        plan = dict(title="Tableau de bord", target=target, components=items)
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
                check_render(page)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.screenshot(path=out / f"{path.parent.name}-{width}.png", full_page=True)
                print(path.parent.name, width, "charts, progress and metrics OK", flush=True)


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

"""Exercise metric judgments from the real editor, installed Python wheel and exports."""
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


def editor(page, host, width, out):
    page.set_viewport_size(dict(width=width, height=844))
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    add = "Ajouter" if width < 961 else "Bibliothèque"
    page.get_by_role("button", name=add, exact=True).first.click()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm.metric", exact=True)).click()
    block = frame.locator("section.selected.metric")
    select = page.locator('select:has(option[value="lower_is_better"])')
    expect(select).to_have_value("none")
    expect(block).to_contain_text("Sans jugement")

    def fill(name, text):
        page.get_by_role("textbox", name=name, exact=True).fill(text)

    fill("Titre", "Latence")
    fill("Valeur", "85")
    fill("Repère", "60")
    fill("Unité", "ms")
    select.select_option("lower_is_better")
    expect(block.locator("[data-judgment]")).to_have_attribute("data-judgment", "abstain")
    expect(block).to_contain_text("Bases de comparaison incomplètes")
    expect(block.locator(".bpm-metric .font-bold")).to_have_text("85")
    fill("Unité du repère", "ms")
    fill("Période du relevé", "jour")
    fill("Période du repère", "jour")
    expect(block).to_contain_text("Repère · 60 ms")
    for choice, verdict in [("lower_is_better", "unfavorable"), ("higher_is_better", "favorable"),
                            ("none", None), ("lower_is_better", "unfavorable")]:
        select.select_option(choice)
        if verdict is None:
            expect(block.locator("[data-judgment]")).to_have_count(0)
            expect(block).to_contain_text("Sans jugement")
        else:
            expect(block.locator("[data-judgment]")).to_have_attribute("data-judgment", verdict)
    fill("Valeur", "0x20")
    expect(block).to_contain_text("Indicateur à corriger")
    expect(block.locator("[data-judgment]")).to_have_count(0)
    fill("Valeur", "85")
    expect(block.locator("[data-judgment]")).to_have_attribute("data-judgment", "unfavorable")
    page.screenshot(path=out / f"editor-{width}.png")
    if width < 961:
        page.get_by_role("button", name="Fermer le panneau").click()
    page.reload()
    saved = frame.locator("section.metric").filter(has_text="Latence")
    expect(saved.locator("[data-judgment]")).to_have_attribute("data-judgment", "unfavorable")
    print(width, "add, change direction, abstain, invalid input, recovery and reload OK", flush=True)


def exports(page, root, out):
    items = [
        dict(name="bpm.metric", fields=dict(title=title, unit=unit, value=value,
                                          reference=ref, direction=direction,
                                          referenceUnit=unit, observedPeriod="jour", referencePeriod="jour"))
        for title, unit, value, ref, direction in [
            ("Latence", "ms", "85", "60", "lower_is_better"),
            ("Débit", "L/min", "118", "100", "higher_is_better"),
            ("Température", "°C", "31,2", "25", "none"),
            ("Taux de retour", "%", "8", "12", "lower_is_better"),
        ]
    ]
    for target in ("site", "app", "desktop", "extension"):
        folder = root / target
        folder.mkdir(parents=True, exist_ok=True)
        plan = dict(title="Tableau de bord", target=target, components=items)
        assert bpm.studio_check(plan)["valid"]
        for invalid in [dict(direction="higher"), dict(unit=" "), dict(value="0x20"),
                        dict(direction="constructor")]:
            try:
                bpm.studio_export(dict(plan, components=[dict(name="bpm.metric", fields=items[0]["fields"] | invalid)]))
            except ValueError:
                continue
            raise AssertionError(invalid)
        invalid_reference = dict(plan, components=[
            dict(name="bpm.metric", fields=items[0]["fields"] | {"reference": "1e999"}),
        ])
        assert bpm.studio_check(invalid_reference)["items"][0]["comparisonBasis"] == {
            "status": "abstain", "reason": "reference",
        }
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
                metrics = page.locator("section.metric .bpm-metric")
                expect(metrics).to_have_count(4)
                judgments = metrics.evaluate_all(
                    'els=>els.map(e=>e.closest("[data-judgment]")?.dataset.judgment)')
                assert judgments == ["unfavorable", "favorable", None, "favorable"], judgments
                for text in ("31,2", "Repère · 25 °C", "Sans jugement"):
                    expect(metrics.nth(2)).to_contain_text(text)
                expect(metrics.nth(3)).to_contain_text("pt")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.screenshot(path=out / f"{path.parent.name}-{width}.png", full_page=True)
                print(path.parent.name, width, *judgments, flush=True)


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

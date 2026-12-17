"""Check both local controls in the built Studio with synthetic local inputs.

Run from the delivery folder: python src/scripts/verify-studio-local-controls.py proofs/views
"""
import argparse
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


ALARM_TITLE = "Relevé de contrôle 043"
ALARM_ROWS = (
    "archive_1 | low | 2024-02-29T15:40:00Z | acknowledged | Cuve inspectée\n"
    "quai-2 | critical | 2026-12-17T17:02:13Z | active | Trappe ouverte"
)
MODEL_TITLE = "Modèles du banc 043"
MODEL_ROWS = "nord-7 | Montagne | Atelier A\nsud_2 | Rivière | Atelier B"


def field(page, name):
    return page.get_by_role("textbox", name=name, exact=True)


def core(block, kind):
    return block.locator(f'[data-core="bpm.{kind}"]')


def insert(page, frame, mobile, kind, title):
    add = "Ajouter" if mobile else "Bibliothèque"
    page.get_by_role("button", name=add, exact=True).first.click()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm." + kind, exact=True)).click()
    block = frame.locator("section.selected.ui_" + kind)
    expect(core(block, kind)).to_be_visible()
    title_field = field(page, "Titre")
    expect(title_field).not_to_have_value(title)
    title_field.fill(title)
    expect(core(block, kind)).to_contain_text(title)
    return block


def reject(block, kind):
    expect(block.locator("aside[role=status]")).to_be_visible()
    expect(core(block, kind)).to_have_count(0)


def alarms(block):
    view = core(block, "alarmPanel")
    expect(view).to_be_visible()
    expect(view).to_contain_text(ALARM_TITLE)
    expect(view.get_by_text("Trappe ouverte", exact=True)).to_be_visible()
    expect(view.get_by_text("Cuve inspectée", exact=True)).to_be_visible()
    text = view.inner_text()
    assert text.index("Trappe ouverte") < text.index("Cuve inspectée"), text
    expect(block.locator("aside[role=status]")).to_have_count(0)
    return view


def models(block, selected="Rivière"):
    view = core(block, "modelSelector")
    expect(view).to_be_visible()
    expect(view).to_contain_text(MODEL_TITLE)
    expect(view.locator(".bpm-model-selector button[aria-expanded]")).to_contain_text(selected)
    expect(block.locator("aside[role=status]")).to_have_count(0)
    return view


def editor(page, host, width, out):
    mobile = width < 961
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    block = insert(page, frame, mobile, "alarmPanel", ALARM_TITLE)
    rows = field(page, "Alarmes")
    rows.fill(ALARM_ROWS)
    alarms(block)
    for bad in (
        ALARM_ROWS.replace("2024", "2025"),
        ALARM_ROWS.replace("critical", "urgent"),
        ALARM_ROWS.replace("active", "resolved"),
        ALARM_ROWS.replace("quai-2", "ARCHIVE_1"),
        ALARM_ROWS.replace("17:02:13Z", "17:02:13"),
    ):
        rows.fill(bad)
        reject(block, "alarmPanel")
        rows.fill(ALARM_ROWS)
        alarms(block)
    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()

    block = insert(page, frame, mobile, "modelSelector", MODEL_TITLE)
    initial = field(page, "Modèle initial")
    options = field(page, "Modèles")
    initial.fill("nord-7")
    options.fill(MODEL_ROWS)
    models(block, "Montagne")
    initial.fill("sud_2")
    models(block)
    for control, bad, good in (
        (initial, "absent", "sud_2"),
        (options, MODEL_ROWS.splitlines()[1], MODEL_ROWS),
        (options, MODEL_ROWS.replace("nord-7", "SUD_2"), MODEL_ROWS),
        (options, MODEL_ROWS.replace("Atelier B", ""), MODEL_ROWS),
        (options, MODEL_ROWS.replace("nord-7", "nord 7"), MODEL_ROWS),
    ):
        control.fill(bad)
        reject(block, "modelSelector")
        control.fill(good)
        models(block)
    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()

    page.reload()
    for kind, check in (("alarmPanel", alarms), ("modelSelector", models)):
        saved = frame.locator("section.ui_" + kind)
        view = check(saved)
        view.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
        assert view.evaluate("""el => {
            const box = el.getBoundingClientRect();
            return box.left >= -1 && box.right <= el.ownerDocument.documentElement.clientWidth + 1
                && el.scrollWidth <= el.clientWidth + 1;
        }"""), (width, kind, "Control outside preview")
        page.screenshot(path=out / f"editor-{kind}-{width}.png")
        print(width, kind, "insert, edit, reject, recover, reload OK", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("proofs", type=Path)
    parser.add_argument("--public", type=Path, default=Path(__file__).resolve().parents[1] / "public")
    args = parser.parse_args()
    args.proofs.mkdir(parents=True, exist_ok=True)
    handler = partial(Quiet, directory=args.public)
    errors = []
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        host = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for width in (320, 390, 1440):
            page = browser.new_page(viewport=dict(width=width, height=844),
                                    has_touch=width < 961, service_workers="block")
            page.set_default_timeout(7000)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: errors.append(r.url[:80]) if r.url.startswith("http") and
                    not r.url.startswith(host + "/") else None)
            editor(page, host, width, args.proofs)
            page.close()
        browser.close()
        server.shutdown()
    assert not errors, errors
    print("OK")


if __name__ == "__main__":
    main()

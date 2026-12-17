"""Exercise the browser's network signal in a built Studio with a local synthetic note.

Run from the delivery folder: python src/scripts/verify-studio-network.py proofs/views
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


TITLE = "Carnet du trajet 046"
BODY = "En cas de coupure, conserver une copie du relevé."


def core(block):
    return block.locator('[data-core="bpm.offlineIndicator"]')


def configured(block):
    view = core(block)
    expect(view.locator("h2")).to_have_text(TITLE)
    expect(view).to_contain_text(BODY)
    expect(block.locator("aside[role=status]")).to_have_count(0)
    return view


def check_state(block, offline):
    view = configured(block)
    status = view.locator('[role="status"][data-network]')
    expect(status).to_have_attribute("data-network", "offline" if offline else "online")
    expect(status).to_be_visible()
    assert view.evaluate("el => el.ownerDocument.defaultView.navigator.onLine") is not offline
    assert status.inner_text().strip()
    expect(view.get_by_role("button")).to_have_count(0)
    return status.inner_text().strip()


def editor(page, host, width, out):
    mobile = width < 961
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    add = "Ajouter" if mobile else "Bibliothèque"
    page.get_by_role("button", name=add, exact=True).first.click()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm.offlineIndicator", exact=True)).click()
    block = frame.locator("section.selected.ui_offlineIndicator")
    expect(core(block)).to_be_visible()
    fields = [("Titre", TITLE), ("Consigne", BODY)]
    for name, value in fields:
        field = page.get_by_role("textbox", name=name, exact=True)
        expect(field).not_to_have_value(value)
        field.fill(value)
        expect(core(block)).to_contain_text(value)
    configured(block)
    for name, value in fields:
        field = page.get_by_role("textbox", name=name, exact=True)
        for invalid in ("   ", "a\tb"):
            field.fill(invalid)
            expect(block.locator("aside[role=status]")).to_be_visible()
            expect(core(block)).to_have_count(0)
            field.fill(value)
            configured(block)

    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()
    block = frame.locator("section.ui_offlineIndicator")
    initial = check_state(block, False)
    page.context.set_offline(True)
    try:
        assert check_state(block, True) != initial
        view = configured(block)
        view.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
        assert view.evaluate("""el => {
            const box = el.getBoundingClientRect();
            return box.left >= -1 && box.right <= el.ownerDocument.documentElement.clientWidth + 1
                && el.scrollWidth <= el.clientWidth + 1;
        }"""), (width, "Control outside preview")
        page.screenshot(path=out / f"editor-network-offline-{width}.png")
    finally:
        page.context.set_offline(False)
    assert check_state(block, False) == initial
    page.reload()
    assert check_state(block, False) == initial
    assert page.evaluate("""([title, body]) => {
        const raw = localStorage.getItem("modular-ateliers-v2");
        return raw && JSON.parse(raw).some(project =>
            project.pages.some(page => page.blocks.some(block =>
                block.type === "ui_offlineIndicator" && block.title === title && block.body === body)));
    }""", [TITLE, BODY]), (width, "Unexpected project storage")
    configured(block).evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
    page.screenshot(path=out / f"editor-network-online-{width}.png")
    print(width, "offlineIndicator insert, edit, 4 refusals and repairs, offline, online, reload OK", flush=True)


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

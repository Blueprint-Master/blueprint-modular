"""Check both local writing blocks in the built Studio with synthetic local inputs.

Run from the delivery folder: python src/scripts/verify-studio-writing.py proofs/views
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


THREAD_TITLE = "Épreuve collective 044"
ALIAS = "Reliure 044"
PROMPT_TITLE = "Consigne de relecture 044"
HINT = "Décrire les corrections…"
DRAFT = "Brouillon éphémère 044"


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


def thread(block):
    view = core(block, "commentThread")
    expect(view).to_contain_text(THREAD_TITLE)
    expect(view).to_contain_text(ALIAS)
    expect(block.locator(".local-thread textarea")).to_be_visible()
    expect(block.locator("aside[role=status]")).to_have_count(0)
    return view


def prompt(block, limit="64"):
    view = core(block, "promptInput")
    expect(view).to_contain_text(PROMPT_TITLE)
    entry = block.locator(".local-prompt textarea")
    expect(entry).to_be_visible()
    expect(entry).to_have_attribute("placeholder", HINT)
    expect(entry).to_have_attribute("maxlength", limit)
    expect(block.locator("aside[role=status]")).to_have_count(0)
    return view


def editor(page, host, width, out):
    mobile = width < 961
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    block = insert(page, frame, mobile, "commentThread", THREAD_TITLE)
    name = field(page, "Pseudonyme")
    depth = field(page, "Profondeur des réponses")
    name.fill(ALIAS)
    for value in ("0", "3", "1"):
        depth.fill(value)
        thread(block)
    for control, bad, good in (
        (name, "  ", ALIAS),
        (field(page, "Titre"), " ", THREAD_TITLE),
        (depth, "-1", "1"),
        (depth, "4", "1"),
        (depth, "1.5", "1"),
        (depth, "01", "1"),
    ):
        control.fill(bad)
        reject(block, "commentThread")
        control.fill(good)
        thread(block)
    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()

    block = insert(page, frame, mobile, "promptInput", PROMPT_TITLE)
    hint = field(page, "Texte indicatif")
    limit = field(page, "Limite de saisie")
    hint.fill(HINT)
    for value in ("1", "4000", "64"):
        limit.fill(value)
        prompt(block, value)
    for control, bad, good in (
        (hint, " ", HINT),
        (field(page, "Titre"), " ", PROMPT_TITLE),
        (limit, "0", "64"),
        (limit, "4001", "64"),
        (limit, "1e2", "64"),
        (limit, "064", "64"),
    ):
        control.fill(bad)
        reject(block, "promptInput")
        control.fill(good)
        prompt(block)
    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()

    for kind, check in (("commentThread", thread), ("promptInput", prompt)):
        entry = check(frame.locator("section.ui_" + kind)).locator("textarea")
        entry.fill(DRAFT)
        expect(entry).to_have_value(DRAFT)
    page.reload()
    for kind, check, value in (("commentThread", thread, "1"), ("promptInput", prompt, "64")):
        saved = frame.locator("section.ui_" + kind)
        view = check(saved)
        expect(view.locator("textarea")).to_have_value("")
        assert page.evaluate("""([kind, value, draft]) => {
            const raw = localStorage.getItem("modular-ateliers-v2");
            return raw && !raw.includes(draft) && JSON.parse(raw).some(project =>
                project.pages.some(page => page.blocks.some(block =>
                    block.type === "ui_" + kind && block.value === value)));
        }""", [kind, value, DRAFT]), (width, kind, "Unexpected project storage")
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

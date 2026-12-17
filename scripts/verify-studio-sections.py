"""Check both local section blocks in the built Studio with synthetic local inputs.

Run from the delivery folder: python src/scripts/verify-studio-sections.py proofs/views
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


BLOCKS = [
    ("topNav", ".local-nav", "Carnet du jour 045", "Matin | Départ à vélo\nSoir | Arrivée à pied"),
    ("contextMenu", ".local-menu", "Atelier 045", "Papier | Préparer les pages\nFil | Relier le cahier"),
]


def rows(n):
    return "\n".join(f"Étape {i} | Lire la fiche {i}" for i in range(1, n + 1))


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


def ready(block, kind, selector, title, first_text):
    view = core(block, kind)
    expect(view.locator("h2")).to_have_text(title)
    expect(view.locator(selector)).to_be_visible()
    expect(view.get_by_role("status")).to_contain_text(first_text)
    expect(block.locator("aside[role=status]")).to_have_count(0)
    return view


def edit(page, block, kind, selector, title, lines):
    control = field(page, "Rubriques")
    control.fill(rows(12))
    ready(block, kind, selector, title, "Lire la fiche 1")
    first = lines.splitlines()[0].split("|")[1].strip()
    control.fill(lines)
    ready(block, kind, selector, title, first)
    title_field = field(page, "Titre")
    title_field.fill("  ")
    reject(block, kind)
    title_field.fill(title)
    ready(block, kind, selector, title, first)
    for bad in (
        rows(1), rows(13), "A | Texte\n | Suite", "A | Texte\nB |  ",
        "A | Texte\nB | Suite | Autre", "A | Texte\n\nB | Suite",
        "Été | Juin\n e\u0301TÉ  | Août", "A | Texte\nB | \u200b",
        "A | Texte\nB | Li\tste",
    ):
        control.fill(bad)
        reject(block, kind)
        control.fill(lines)
        ready(block, kind, selector, title, first)


def editor(page, host, width, out):
    mobile = width < 961
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    for kind, selector, title, lines in BLOCKS:
        block = insert(page, frame, mobile, kind, title)
        edit(page, block, kind, selector, title, lines)
        if mobile:
            page.get_by_role("button", name="Fermer le panneau").click()

    for kind, selector, title, lines in BLOCKS:
        view = core(frame.locator("section.ui_" + kind), kind)
        label, text = map(str.strip, lines.splitlines()[1].split("|"))
        if kind == "contextMenu":
            view.get_by_role("button", name="Rubriques", exact=True).click()
            view.get_by_role("menuitem", name=label, exact=True).click()
            expect(view.get_by_role("menu")).to_have_count(0)
        else:
            view.get_by_role("button", name=label, exact=True).click()
        expect(view.get_by_role("status")).to_contain_text(text)

    page.reload()
    for kind, selector, title, lines in BLOCKS:
        block = frame.locator("section.ui_" + kind)
        first = lines.splitlines()[0].split("|")[1].strip()
        view = ready(block, kind, selector, title, first)
        assert page.evaluate("""([kind, title, lines]) => {
            const raw = localStorage.getItem("modular-ateliers-v2");
            return raw && JSON.parse(raw).some(project =>
                project.pages.some(page => page.blocks.some(block =>
                    block.type === "ui_" + kind && block.title === title && block.lines === lines)));
        }""", [kind, title, lines]), (width, kind, "Unexpected project storage")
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

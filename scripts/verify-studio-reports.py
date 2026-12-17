"""Check both document blocks in the built Studio with synthetic local inputs.

Run from the delivery folder: python src/scripts/verify-studio-reports.py proofs/views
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


HEADER = "Feuille de préparation"
CONTENT = "Atelier de reliure\nPréparer les couvertures"
FOOTER = "Épreuve interne"
REPORT = "Suivi de la collection"
SUBTITLE = "Série de démonstration"
SECTIONS = "heading | Finition\ntext | Reliure contrôlée\n\nkpi | Carnets | 097"
RENDERERS = {
    "printLayout": '[data-core="bpm.printLayout"] .bpm-print-header-block',
    "reportPage": '[data-core="bpm.reportPage"] article.bpm-report-page',
}


def field(page, name):
    return page.get_by_role("textbox", name=name, exact=True)


def insert(page, frame, mobile, kind, title):
    add = "Ajouter" if mobile else "Bibliothèque"
    page.get_by_role("button", name=add, exact=True).first.click()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm." + kind, exact=True)).click()
    block = frame.locator("section.selected.ui_" + kind)
    expect(block.locator(RENDERERS[kind])).to_be_visible()
    title_field = field(page, "Titre")
    expect(title_field).not_to_have_value(title)
    title_field.fill(title)
    expect(block.locator(RENDERERS[kind])).to_contain_text(title)
    return block


def reject(block, kind):
    expect(block.locator("aside[role=status]")).to_be_visible()
    expect(block.locator(RENDERERS[kind])).to_have_count(0)


def sheet(block, orientation="landscape"):
    expect(block.locator("aside[role=status]")).to_have_count(0)
    core = block.locator('[data-core="bpm.printLayout"]')
    expect(core.locator(".bpm-print-header-block")).to_contain_text(HEADER)
    expect(core.locator(".bpm-print-footer-block")).to_contain_text(FOOTER)
    for line in CONTENT.splitlines():
        expect(core).to_contain_text(line)
    expect(core.locator(f'xpath=.//style[contains(., "size: A4 {orientation};")]')).to_have_count(1)
    expect(core.locator("main")).to_have_count(0)
    return core


def report(block):
    expect(block.locator("aside[role=status]")).to_have_count(0)
    article = block.locator(RENDERERS["reportPage"])
    expect(article).to_be_visible()
    for value in (REPORT, SUBTITLE, "Finition", "Reliure contrôlée", "Carnets", "097"):
        expect(article.get_by_text(value, exact=True)).to_be_visible()
    expect(article.locator("button")).to_have_count(0)
    return article


def editor(page, host, width, out):
    mobile = width < 961
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    block = insert(page, frame, mobile, "printLayout", HEADER)
    orientation = field(page, "Orientation")
    content = field(page, "Contenu")
    footer = field(page, "Pied de page")
    content.fill(CONTENT)
    footer.fill(FOOTER)
    for mode in ("portrait", "landscape"):
        orientation.fill(mode)
        sheet(block, mode)
    for control, bad, good in ((orientation, "square", "landscape"),
                               (content, "  ", CONTENT), (footer, " ", FOOTER)):
        control.fill(bad)
        reject(block, "printLayout")
        control.fill(good)
        sheet(block)
    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()

    block = insert(page, frame, mobile, "reportPage", REPORT)
    field(page, "Sous-titre").fill(SUBTITLE)
    sections = field(page, "Sections")
    sections.fill(SECTIONS)
    report(block)
    for bad in ("chart | Volume | 2", "kpi | Total | ", "text | Deux | Colonnes",
                "\n".join(f"text | Ligne {i}" for i in range(21))):
        sections.fill(bad)
        reject(block, "reportPage")
        sections.fill(SECTIONS)
        report(block)
    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()

    page.reload()
    for kind, check in (("printLayout", sheet), ("reportPage", report)):
        saved = frame.locator("section.ui_" + kind)
        view = check(saved)
        view.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
        assert view.evaluate("""el => {
            const box = el.getBoundingClientRect();
            return box.left >= -1 && box.right <= el.ownerDocument.documentElement.clientWidth + 1
                && el.scrollWidth <= el.clientWidth + 1;
        }"""), (width, kind, "Document outside preview")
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

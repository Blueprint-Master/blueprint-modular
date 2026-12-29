"""Exercise the built Studio library in Chrome, from wording to insertion."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def verify(dist, proofs):
    proofs.mkdir(parents=True)
    records, errors = [], []
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(dist))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        host = f"http://127.0.0.1:{server.server_port}"
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
                for width in (390, 1440):
                    page = browser.new_page(viewport=dict(width=width, height=844))
                    page.on("pageerror", lambda e: errors.append(str(e)))
                    page.on("request", lambda r: errors.append(r.url) if
                            r.url.startswith("http") and not r.url.startswith(host + "/") else None)
                    page.goto(host + "/")
                    page.get_by_role("button", name="Ajouter" if width == 390 else "Bibliothèque",
                                     exact=True).first.click()
                    search = page.get_by_label("Rechercher un composant", exact=True)
                    intent = page.locator(".intent")
                    add = intent.get_by_role("button", name="Ajouter", exact=True)
                    for key, query, indication in (
                        ("integration", "bpm.liveGauge sans warningAbove mais avec criticalAbove",
                         "Studio ne configure pas les seuils"),
                        ("precision", "bpm.liveGauge avec seuil", "Précisez le maximum"),
                    ):
                        search.fill(query)
                        expect(intent.get_by_text(indication, exact=False)).to_be_visible()
                        expect(add).to_have_count(0)
                        page.evaluate("document.fonts.ready")
                        page.screenshot(path=proofs / f"{key}-{width}.png", animations="disabled")
                        records.append(dict(width=width, case=key))
                    search.fill("bpm.liveGauge sans seuil critique")
                    expect(intent.get_by_text("Prêt à ajouter", exact=True)).to_be_visible()
                    expect(add).to_have_count(1)
                    add.click()
                    preview = page.frame_locator('iframe[title="Produit interactif"]')
                    expect(preview.locator('section.selected [data-core="bpm.liveGauge"]')).to_be_visible()
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    page.screenshot(path=proofs / f"insertion-{width}.png", animations="disabled")
                    records.append(dict(width=width, case="insertion"))
                    page.close()
                print(browser.version, "6 parcours de bibliothèque vérifiés", flush=True)
                browser.close()
        finally:
            server.shutdown()
    assert not errors, errors[:5]
    (proofs / "report.json").write_text(json.dumps(records, indent=2))


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

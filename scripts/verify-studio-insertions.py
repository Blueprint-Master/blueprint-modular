"""Use the built editor over loopback. Select actual library entries and edit their titles."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def verify(browser, host, names):
    changed = {"bpm." + name for name in (
        "button", "title", "modal", "confirmModal", "drawer", "column", "grid",
        "container", "treeview", "scrollContainer",
    )}
    assert changed <= set(names)
    errors, results = [], []
    for width in (390, 1440):
        page = browser.new_page(viewport=dict(width=width, height=844))
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: errors.append(r.url[:100]) if
                r.url.startswith("http") and not r.url.startswith(host + "/") else None)
        page.set_default_timeout(5000)
        page.goto(host + "/atelier/")
        for i, name in enumerate(names):
            if i:
                page.evaluate("localStorage.clear()")
                page.reload()
            page.get_by_role("button", name="Ajouter" if width == 390 else "Bibliothèque", exact=True).first.click()
            options = page.locator(".catalog button")
            assert options.count() == 139
            options.filter(has=page.get_by_text(name, exact=True)).click()
            page.locator("code").and_(page.get_by_text(name, exact=True)).first.wait_for()
            preview = page.frame_locator('iframe[title="Produit interactif"]')
            block = preview.locator("main > section.selected")
            block.wait_for()
            assert block.evaluate("e=>e.childElementCount>0 && e.offsetHeight>0"), name
            if name in changed:
                value = "Essai " + name
                page.locator("input:visible").first.fill(value)
                block.locator(f'[data-core="{name}"]').get_by_text(value, exact=True).first.wait_for()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            results.append(dict(width=width, component=name, block=block.get_attribute("class").split()[0],
                                edited=name in changed))
        page.close()
    assert not errors, errors[:5]
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    public = Path(__file__).resolve().parents[1] / "public"
    catalog = json.loads((public / "atelier/catalogue.json").read_text())
    names = [c["name"] for c in catalog["components"] if c["insertable"]]
    assert len(set(names)) == len(names) == 100
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(public))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
                verify(browser, f"http://127.0.0.1:{server.server_port}", names)
                browser.close()
        finally:
            server.shutdown()

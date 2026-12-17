"""Exercise the built Studio under public/atelier without any sync service."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def verify(browser, host, width):
    page = browser.new_page(viewport={"width": width, "height": 844})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url[:100]) if
            r.url.startswith("http") and not r.url.startswith(host + "/") else None)
    page.set_default_timeout(8000)
    page.goto(host + "/atelier/")
    page.get_by_role("button", name="Ajouter" if width == 390 else "Bibliothèque", exact=True).first.click()
    page.locator(".catalog button").filter(has_text="bpm.syncStatus").click()
    choice = page.get_by_role("combobox", name="État simulé")
    expect(choice).to_have_value("local")
    preview = page.frame_locator('iframe[title="Produit interactif"]')
    sample = preview.locator("section.syncStatus")
    for value, text in [
        ("local", "Sur cet appareil"),
        ("queued", "En attente de synchronisation"),
        ("syncing", "Synchronisation…"),
        ("synced", "Synchronisé"),
        ("failed", "Échec de synchronisation"),
    ]:
        choice.select_option(value)
        expect(sample.get_by_role("status")).to_have_text(text)
        expect(sample.get_by_text("Exemple local · aucun service connecté")).to_be_visible()
        expect(sample.get_by_role("button")).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.reload()
    expect(sample.get_by_role("status")).to_have_text("Échec de synchronisation")
    assert not errors, errors
    page.close()
    print(width, "five simulated states, no retry, reload passed")


if __name__ == "__main__":
    public = Path(__file__).resolve().parents[1] / "public"
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(public))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
                for width in (390, 1440):
                    verify(browser, f"http://127.0.0.1:{server.server_port}", width)
                browser.close()
        finally:
            server.shutdown()

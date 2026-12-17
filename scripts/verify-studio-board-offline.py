"""Reopen the app and desktop exports produced by verify-studio-board.py without a server."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def verify(browser, folder, width):
    manifest = json.loads((folder / "app.webmanifest").read_text())
    assert manifest["start_url"] == "./" and manifest["display"] == "standalone"
    assert {icon["sizes"] for icon in manifest["icons"]} == {"192x192", "512x512"}
    context = browser.new_context(viewport=dict(width=width, height=844))
    errors = []
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(folder))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
        context.on("request", lambda r: errors.append(r.url[:100]) if not r.url.startswith(url) else None)
        page = context.new_page()
        page.set_default_timeout(10000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        try:
            page.goto(url)
            page.get_by_role("searchbox").wait_for()
            page.evaluate("""async () => {
                await Promise.race([
                    navigator.serviceWorker.ready,
                    new Promise((_, reject) => setTimeout(() => reject(Error('worker timeout')), 10000))
                ])
            }""")
            resources = page.evaluate("""async () => {
                const keys = await caches.keys()
                const list = (await Promise.all(keys.map(async k => (await caches.open(k)).keys()))).flat()
                return list.map(r => new URL(r.url).pathname)
            }""")
            assert set(resources) == {"/", "/index.html", "/app.webmanifest", "/product.js",
                                      "/product.css", "/icon-192.png", "/icon-512.png"}, resources
            page.close()
        finally:
            server.shutdown()
    # A fresh page, the HTTP server stopped and Chromium explicitly offline.
    context.set_offline(True)
    for entry in ("", "index.html"):
        page = context.new_page()
        page.set_default_timeout(5000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        response = page.goto(url + entry)
        assert response.ok and response.from_service_worker
        page.get_by_role("searchbox").fill("montreal")
        assert page.locator("tbody tr").count() == 1
        assert "EX 34" in page.get_by_role("table").inner_text()
        # Some headless builds still report navigator.onLine. Probe an uncached
        # resource on the stopped local server to check actual reachability.
        assert page.evaluate("!!navigator.serviceWorker.controller")
        assert page.evaluate("""async () => {
            try { await fetch('/uncached-probe', {cache: 'no-store'}) }
            catch (e) { return e instanceof TypeError }
            return false
        }""")
        page.close()
    context.close()
    assert not errors, errors[:5]
    print(folder.name, width, "7 cached resources, 2 offline navigations served by worker, search OK", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for target in ("app", "desktop"):
            for width in (390, 1440):
                verify(browser, Path(sys.argv[1]).resolve() / target, width)
        browser.close()

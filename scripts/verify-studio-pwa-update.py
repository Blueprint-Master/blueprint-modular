"""Exercise two nested exports and an update in real Chromium with a local HTTP cache."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def end_headers(self):
        # A previous document may still be fresh according to the HTTP cache.
        policy = "no-store" if self.path.endswith("/sw.js") else "max-age=3600"
        self.send_header("Cache-Control", policy)
        super().end_headers()


def export(folder, target, city):
    plan = dict(target=target, title="Terminal", components=[dict(
        name="bpm.airportBoard", fields=dict(title="Vols", body="2024-02-29",
            lines=f"D|EX 12|{city}|08:15|-|-|-"))])
    with ZipFile(BytesIO(bpm.studio_export(plan, format="zip"))) as archive:
        archive.extractall(folder)


def install(page, scope):
    return page.evaluate("""async scope => {
        const workers = await navigator.serviceWorker.getRegistrations()
        const previous = workers.find(r => r.scope === location.origin + scope)
        if (previous) await previous.update()
        const registration = previous || await navigator.serviceWorker.register(scope + 'sw.js')
        const worker = registration.installing || registration.waiting || registration.active
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(Error('worker timeout')), 12000)
            function check() {
                if (['activated', 'redundant'].includes(worker.state)) {
                    clearTimeout(timer)
                    resolve(worker.state)
                }
            }
            worker.addEventListener('statechange', check)
            check()
        })
    }""", scope)


def check(context, origin, path, city, capture):
    page = context.new_page()
    page.set_default_timeout(5000)
    try:
        response = page.goto(origin + path)
        assert response.ok and response.from_service_worker, path
        table = page.get_by_role("table")
        assert city in table.inner_text(), table.inner_text()
        search = page.get_by_role("searchbox")
        search.fill("aucun")
        assert table.locator("tbody tr").count() == 0
        search.fill(city.lower())
        assert city in table.inner_text()
        if capture:
            page.screenshot(path=str(capture), full_page=True)
    finally:
        page.close()


def verify(browser, root, width, target, child, output):
    annex = "/-annexe/"
    export(root / annex.strip("/"), child, "Oslo")
    export(root, target, "Lyon")
    (root / "control.html").write_text("<title>Local test</title>")
    context = browser.new_context(viewport=dict(width=width, height=800))
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}"
        try:
            page = context.new_page()
            page.goto(origin + "/control.html")
            assert install(page, annex) == "activated"
            child_keys = set(page.evaluate("caches.keys()"))
            assert len(child_keys) == 1
            base = "modular-" + origin + "/-"
            keep = {base + "notes", base + "-annexe/-123", base + "0007",
                    base + "2147483648", "unrelated"}
            obsolete = {base + "123", base + "-456"}
            page.evaluate("keys => Promise.all(keys.map(k => caches.open(k)))", list(keep | obsolete))
            assert install(page, "/") == "activated"
            keys = set(page.evaluate("caches.keys()"))
            # Force a cold HTTP cache. Cache Storage must suffice on its own.
            session = context.new_cdp_session(page)
            session.send("Network.clearBrowserCache")
            session.detach()
            print(width, target, "child preserved", child_keys <= keys,
                  "foreign preserved", keep <= keys, "legacy removed", not keys & obsolete, flush=True)
            context.set_offline(True)
            check(context, origin, annex, "Oslo", None)
            check(context, origin, "/", "Lyon", None)
            context.set_offline(False)
            assert child_keys | keep <= keys and not keys & obsolete
            active = keys - child_keys - keep
            assert len(active) == 1

            # Prime ordinary HTTP responses with a long max-age, including
            # the icon that will no longer be present on the server.
            assert page.evaluate("""async () => {
                const doc = await (await fetch('/index.html')).text()
                const icon = await fetch('/icon-512.png')
                await icon.arrayBuffer()
                return icon.ok && doc.includes('Lyon')
            }""")
            export(root, target, "Nice")
            icon = root / "icon-512.png"
            data = icon.read_bytes()
            icon.unlink()
            assert install(page, "/") == "redundant", "missing icon must prevent activation"
            context.set_offline(True)
            check(context, origin, "/", "Lyon", None)
            context.set_offline(False)
            print(width, "failed install retained Lyon", flush=True)
            icon.write_bytes(data)
            assert install(page, "/") == "activated"
            keys = set(page.evaluate("caches.keys()"))
            assert not keys & active and child_keys | keep <= keys
            assert len(keys - child_keys - keep) == 1
            page.close()
        finally:
            server.shutdown()
    context.set_offline(True)
    for path, city in [(annex, "Oslo"), ("/", "Nice")]:
        for suffix in ("", "index.html"):
            capture = output / f"{target}-{width}-{city}.png" if output and not suffix else None
            check(context, origin, path + suffix, city, capture)
    print(width, "offline after update, both scopes and both URLs OK", flush=True)
    context.close()


if __name__ == "__main__":
    output = Path(os.environ["PWA_VIEWS"]) if os.getenv("PWA_VIEWS") else None
    if output:
        output.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        print(browser.version, bpm.__file__, flush=True)
        for args in [(390, "app", "desktop"), (1440, "desktop", "app")]:
            with TemporaryDirectory() as work:
                verify(browser, Path(work), *args, output)
        browser.close()

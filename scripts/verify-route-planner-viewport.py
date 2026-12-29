"""Replay the three-stop viewport fixture from the private reconstruction bundle."""

import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import sys
import tempfile
import threading
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
screens = root / "captures"
screens.mkdir(exist_ok=True)
targets = ("app", "desktop", "extension", "site")
results = []

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

with tempfile.TemporaryDirectory() as temporary, sync_playwright() as runtime:
    zips = Path(temporary)
    for target in targets:
        with ZipFile(root / f"{target}.zip") as archive:
            archive.extractall(zips / target)
    handler = functools.partial(Quiet, directory=zips)
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    base = f"http://127.0.0.1:{server.server_port}"
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    browser = runtime.chromium.launch(
        executable_path=sys.argv[2], headless=True,
        args=["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote"],
    )
    try:
        for origin in ("Studio HTML", "Wheel HTML", "ZIP boucle locale"):
            for target in targets:
                for width in (390, 1440):
                    with browser.new_context(viewport={"width": width, "height": 900},
                                             offline=origin != "ZIP boucle locale",
                                             service_workers="block") as context:
                        page = context.new_page()
                        errors, external = [], []
                        page.on("pageerror", lambda e: errors.append(str(e)))
                        def route(request):
                            url = request.request.url
                            if url.startswith(("http://", "https://")) and not url.startswith(base + "/"):
                                external.append(url)
                                request.abort()
                            else:
                                request.continue_()
                        page.route("**/*", route)
                        if origin == "ZIP boucle locale":
                            url = f"{base}/{target}/index.html"
                        else:
                            folder = root / "studio" if origin == "Studio HTML" else root
                            url = (folder / f"{target}.html").as_uri()
                        page.goto(url, wait_until="load")
                        page.get_by_text("Arrêt A", exact=True).first.wait_for(timeout=15000)
                        page.get_by_text("5.49 km", exact=True).wait_for(timeout=5000)
                        page.get_by_role("button", name="Descendre", exact=True).first.click()
                        page.get_by_text("3.77 km", exact=True).wait_for(timeout=5000)
                        icons = page.locator(".leaflet-container .leaflet-marker-icon")
                        assert icons.count() == 3, (origin, target, width, icons.count())
                        visible_markers = icons.evaluate_all("""markers => markers.filter(marker => {
                          const map = marker.closest(".leaflet-container").getBoundingClientRect();
                          const icon = marker.getBoundingClientRect();
                          const x = icon.left + icon.width / 2;
                          const y = icon.top + icon.height / 2;
                          return x >= map.left && x <= map.right && y >= map.top && y <= map.bottom;
                        }).length""")
                        assert visible_markers == 3, (origin, target, width, visible_markers)
                        assert not errors, (origin, target, width, errors)
                        assert not external, (origin, target, width, external)
                        if origin == "Wheel HTML":
                            page.screenshot(path=screens / f"{target}-{width}.png")
                        overflow = page.evaluate("document.documentElement.scrollWidth - innerWidth")
                        results.append({"origin":origin,"target":target,"width":width,
                                        "distance_avant_km":5.49,"distance_apres_km":3.77,
                                        "marqueurs_visibles":visible_markers,"marqueurs_attendus":3,
                                        "erreurs_javascript":len(errors),"requêtes_externes":len(external),"débordement_racine_px":overflow})
        print(json.dumps({"chromium":browser.version,"checks":results}, ensure_ascii=False, indent=2))
    finally:
        browser.close()
        server.shutdown()

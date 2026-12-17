"""Recette des dialogues du Studio réel (build statique ou serveur Vite local).

python studio/scripts/verify-dialogs.py [--root public/atelier]
python studio/scripts/verify-dialogs.py --url http://127.0.0.1:5173/
"""
import argparse
from contextlib import contextmanager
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


@contextmanager
def serve(root):
    assert (root / "index.html").is_file(), f"Build Atelier absent : {root}"
    # Vite is built with base=/atelier/, so assets are resolved from that path.
    directory = root.parent
    with ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(Handler, directory=str(directory))
    ) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/{root.name}/"
        finally:
            server.shutdown()


VIEWPORTS = ((320, 640), (390, 844), (768, 1024), (1440, 900), (390, 400))


def viewport(value):
    try:
        width, height = (int(part) for part in value.split("x"))
        assert width > 0 and height > 0
    except (ValueError, AssertionError) as error:
        raise argparse.ArgumentTypeError("Format attendu : 390x844") from error
    return width, height


def verify(browser, url, viewports):
    rows = []
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    for width, height in viewports:
        errors.clear()
        page.set_viewport_size({"width": width, "height": height})
        if page.url != "about:blank":
            page.evaluate("localStorage.clear()")
        page.goto(url)
        page.locator(".atelier").wait_for()
        library = page.get_by_role("button", name="Bibliothèque", exact=True)
        if not library.is_visible():
            library = page.locator(".mobile").get_by_role("button", name="Ajouter", exact=True)
        assistant = page.get_by_role("button", name="Avec une IA", exact=True).filter(visible=True)

        library.click()
        dialog = page.get_by_role("dialog", name="Bibliothèque")
        search = dialog.get_by_role("textbox", name="Rechercher un composant")
        search.wait_for()
        # Focus the search on desktop, but not on touch (avoid an unwanted keyboard).
        assert search.evaluate("e => document.activeElement === e") == (width > 700)
        if height > 520:
            before = search.bounding_box()["y"]
            results = dialog.locator(".libraryResults")
            # The toolbar stays fixed while reviewing a catalog with overflow.
            assert results.evaluate("e => e.scrollHeight > e.clientHeight")
            results.evaluate("e => e.scrollTop = 90")
            assert results.evaluate("e => e.scrollTop") > 0
            assert abs(search.bounding_box()["y"] - before) <= 1

        search.fill("zzzz-test-inexistant-12345")
        dialog.get_by_text("Aucune correspondance fiable.", exact=False).wait_for()
        if height > 520:
            shift = round(search.bounding_box()["y"] - before, 2)
            assert abs(shift) <= 1, (width, height, shift)
            assert results.evaluate("e => e.scrollTop") == 0
        else:
            shift = None

        search.fill("")
        # Category switching and catalog insertion work even at short height.
        dialog.get_by_role("button", name="Tous", exact=True).click()
        first = dialog.locator(".catalog button").first
        first.scroll_into_view_if_needed()
        assert first.is_visible()
        page.keyboard.press("Escape")
        dialog.wait_for(state="detached")
        assert library.evaluate("e => document.activeElement === e")

        # Explicit close button is covered with the AI dialog.
        assistant.click()
        dialog = page.get_by_role("dialog", name="Composer avec une IA")
        plan = dialog.get_by_role("textbox", name="Plan JSON de l’assistant")
        plan.fill("{ faux JSON")
        dialog.get_by_role("button", name="Vérifier le plan").click()
        alert = dialog.get_by_role("alert")
        alert.wait_for()
        assert alert.get_attribute("id") in plan.get_attribute("aria-describedby").split()
        dialog.get_by_role("button", name="Fermer").click()
        dialog.wait_for(state="detached")
        assert assistant.evaluate("e => document.activeElement === e")

        # Exercise the third closing path (selecting a component).
        library.click()
        dialog = page.get_by_role("dialog", name="Bibliothèque")
        dialog.locator(".catalog button").first.click()
        dialog.wait_for(state="detached")
        # In compact mode insertion opens the settings panel over the trigger.
        # Focus belongs inside until the user returns to the canvas.
        if width <= 960:
            panel = page.get_by_role("dialog", name="Réglages", exact=True)
            dismiss = panel.get_by_role("button", name="Fermer le panneau")
            dismiss.wait_for(timeout=5000)
            assert dismiss.evaluate("e => document.activeElement === e")
            assert library.evaluate("e => !!e.closest('[inert]')")
            dismiss.click()
            panel.wait_for(state="detached")
        assert library.evaluate("e => document.activeElement === e")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors
        row = {
            "viewport": [width, height],
            "search_shift_px": shift,
            "inspector_after_insert": width <= 960,
            "focus_restored": ["escape", "close_button", "insertion"],
            "error_described_by": True,
            "no_horizontal_overflow": True,
            "js_errors": errors,
        }
        rows.append(row)
        print(json.dumps(row, ensure_ascii=False), flush=True)
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path("public/atelier"))
    parser.add_argument("--url", help="Alternative URL of a local development server")
    parser.add_argument("--viewport", type=viewport, action="append", help="Limit to specific viewports (e.g. 390x844)")
    args = parser.parse_args()
    viewports = args.viewport or VIEWPORTS
    with sync_playwright() as pw:
        launch = {"headless": True}
        if os.environ.get("MODULAR_TEST_CHROMIUM"):
            launch.update(
                executable_path=os.environ["MODULAR_TEST_CHROMIUM"],
                args=["--no-sandbox", "--disable-dev-shm-usage", "--single-process", "--no-zygote"],
            )
        browser = pw.chromium.launch(**launch)
        try:
            if args.url:
                verify(browser, args.url, viewports)
            else:
                with serve(args.root.resolve()) as url:
                    verify(browser, url, viewports)
        finally:
            browser.close()


if __name__ == "__main__":
    main()

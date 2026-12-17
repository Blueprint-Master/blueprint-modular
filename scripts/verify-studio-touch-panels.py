"""Exercise the built Studio with Playwright, serving local files only."""
import argparse
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page, width, host, out, baseline):
    page.set_default_timeout(6000)
    page.goto(host + "/atelier/")
    toolbar = page.locator(".mobile")
    assert page.evaluate("innerWidth") == width
    editor = page.locator(".stage")
    panels = page.locator(".side.opened")
    close = panels.get_by_role("button", name="Fermer le panneau", exact=True)
    for side, label in [("left", "Écrans"), ("right", "Réglages")]:
        trigger = toolbar.get_by_role("button", name=label, exact=True)
        trigger.tap()
        page.locator(f".side.{side}.opened").wait_for()
        panels.locator(".sidebody").evaluate("el => el.scrollTop = el.scrollHeight")
        data = panels.evaluate("""el => {
            const button = el.querySelector('button[aria-label="Fermer le panneau"]');
            const b = button?.getBoundingClientRect();
            const top = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
            return {
              closeInside: !!button && b.width >= 44 && b.height >= 44 &&
                b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth &&
                button.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),
              focusInside: el.contains(document.activeElement),
              backgroundInert: document.querySelector('.stage').inert && document.querySelector('.bar').inert,
              overlayCenterCovered: !top.closest('.veil')
            };
        }""")
        print(width, side, json.dumps(data), flush=True)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=out / f"{side}-{width}.png", animations="disabled")
        if baseline:
            assert not data["closeInside"]
            page.keyboard.press("Escape")
            continue
        assert all(data[k] for k in ("closeInside", "focusInside", "backgroundInert"))
        expect(close).to_be_focused()
        page.keyboard.press("Tab")
        assert panels.evaluate("el => el.contains(document.activeElement)")
        close.tap()
        expect(panels).to_have_count(0)
        expect(trigger).to_be_focused()
        assert not editor.evaluate("el => el.inert")
        trigger.tap()
        page.touchscreen.tap(width - 8 if side == "left" else 8, 200)
        expect(trigger).to_be_focused()

    if baseline:
        return
    screens = toolbar.get_by_role("button", name="Écrans")
    screens.tap()
    panels.locator(".project").tap()
    page.locator("dialog[open]").wait_for()
    page.keyboard.press("Escape")
    expect(page.locator("dialog[open]")).to_have_count(0)
    expect(panels.locator(".project")).to_be_focused()
    panels.locator(".layer button").first.tap()
    page.locator(".side.right.opened").wait_for()
    expect(close).to_be_focused()
    page.keyboard.press("Escape")
    expect(screens).to_be_focused()

    add = toolbar.get_by_role("button", name="Ajouter")
    add.tap()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm.fileUploader", exact=True)).tap()
    expect(close).to_be_focused()
    page.get_by_role("textbox", name="Extension", exact=True).fill("csv")
    close.tap()
    expect(add).to_be_focused()
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    reader = frame.locator('section.selected [data-core="bpm.fileUploader"]')
    picker = reader.locator('input[type="file"]')
    expect(picker).to_have_attribute("accept", ".csv")
    picker.set_input_files(dict(name="table.csv", mimeType="text/csv", buffer=b"A,B\n3,5"))
    expect(reader.locator("pre")).to_have_text("A,B\n3,5")
    reader.get_by_role("button", name="Effacer").tap()
    expect(reader.locator("pre")).to_have_count(0)
    screens.tap()
    page.set_viewport_size(dict(width=961, height=800))
    expect(panels).to_have_count(0)
    expect(page.locator(".veil")).to_have_count(0)
    page.set_viewport_size(dict(width=960, height=800))
    expect(toolbar).to_be_visible()
    expect(panels).to_have_count(0)
    assert not editor.evaluate("el => el.inert")
    print(width, "tap, overlay, nested Escape, selection, CSV, resize OK", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("out", type=Path)
    parser.add_argument("--baseline", action="store_true", help="Expect the old missing close controls")
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    root = Path(__file__).resolve().parents[1] / "public"
    errors = []
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=root)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        host = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for width in (320, 390, 768, 1440):
            touch = width < 961
            page = browser.new_page(viewport=dict(width=width, height=844), has_touch=touch,
                                    is_mobile=touch, locale="fr-FR", service_workers="block")
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(host + "/")
                       else (errors.append("external request"), route.abort()))
            page.clock.set_fixed_time("2026-12-16T12:00:00Z")
            if touch:
                check(page, width, host, args.out, args.baseline)
            else:
                page.goto(host + "/atelier/")
                page.locator(".left .layer button").first.click(timeout=6000)
                expect(page.locator(".side.right .tabs .current")).to_have_text("Bloc")
                expect(page.locator(".side.left")).to_be_visible()
                expect(page.locator(".mobile")).to_be_hidden()
                expect(page.locator(".veil")).to_be_hidden()
                expect(page.get_by_role("button", name="Fermer le panneau")).to_have_count(0)
                assert not page.locator(".stage").evaluate("el => el.inert")
                page.evaluate("document.fonts.ready")
                page.screenshot(path=args.out / "desktop.png", animations="disabled")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.close()
        browser.close()
        server.shutdown()
    assert not errors, errors
    print("OK", "baseline" if args.baseline else "candidate")


if __name__ == "__main__":
    main()

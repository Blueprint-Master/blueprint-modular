"""Insert, replace and play synthetic WAV and WebM files in the built Studio.

Use two short, non-personal files named test.wav and test.webm that differ from
the defaults. Run: python scripts/verify-studio-media.py FIXTURES SCREENSHOTS
"""
import argparse
import base64
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


CASES = (
    ("audio", "wav", "Écoute locale", "Signal sonore de test"),
    ("video", "webm", "Projection locale", "Séquence de test sans dialogue"),
)


def player(frame, kind, title, description, uri):
    block = frame.locator("section.ui_" + kind)
    expect(block.locator("h2")).to_have_text(title)
    expect(block).to_contain_text(description)
    node = block.locator(f'[data-core="bpm.{kind}"] {kind}.bpm-{kind}')
    expect(node).to_be_visible()
    assert node.get_attribute("src") == uri, kind
    assert node.evaluate("""el => el.controls && !el.autoplay &&
        el.getBoundingClientRect().width <= el.ownerDocument.documentElement.clientWidth + 1""")
    return node


def play(node, kind):
    node.scroll_into_view_if_needed()
    # Do not depend on audio output hardware. Require a moving decoder clock.
    result = node.evaluate("""async el => {
        el.muted = true;
        await Promise.race([
            (async () => {
                await el.play();
                while (el.currentTime < Math.min(0.25, el.duration / 2))
                    await new Promise(resolve => setTimeout(resolve, 20));
                el.pause();
            })(),
            new Promise((_, reject) => setTimeout(() => reject(Error("Playback timeout")), 5000))
        ]);
        return [el.currentTime, el.duration, el.videoWidth, el.videoHeight, el.error?.code];
    }""")
    elapsed, duration, w, h, error = result
    assert error is None and 0 < elapsed <= duration, result
    if kind == "video":
        assert w > 0 and h > 0, result
    return result


def editor(page, host, width, fixtures, out):
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    add = "Ajouter" if width < 961 else "Bibliothèque"
    saved = []
    for kind, suffix, title, description in CASES:
        mime = kind + "/" + suffix
        raw = (fixtures / ("test." + suffix)).read_bytes()
        uri = "data:" + mime + ";base64," + base64.b64encode(raw).decode()
        page.get_by_role("button", name=add, exact=True).first.click()
        page.locator(".catalog button").filter(has=page.get_by_text("bpm." + kind, exact=True)).click()
        block = frame.locator("section.selected.ui_" + kind)
        label = page.get_by_role("textbox", name="Titre", exact=True)
        alt = page.get_by_role("textbox", name="Description", exact=True)
        upload = page.locator(f'.side.right input[type=file][accept="{mime}"]')
        label.fill(title)
        expect(block.locator("h2")).to_have_text(title)
        expect(alt).not_to_have_value("")
        assert block.locator(kind).get_attribute("src") != uri, "Use a different fixture"
        upload.set_input_files(dict(name="test." + suffix, mimeType=mime, buffer=raw))
        expect(alt).to_have_value("")
        expect(block.locator("aside[role=status]")).to_be_visible()
        expect(block.locator(kind)).to_have_count(0)
        alt.fill(description)
        player(frame, kind, title, description, uri)
        # A bad replacement must leave both the old description and bytes intact.
        expect(page.locator(".modtoast")).to_have_count(0, timeout=6000)
        upload.set_input_files(dict(name="bad." + suffix, mimeType=mime, buffer=b"bad"))
        expect(page.locator(".modtoast")).to_contain_text("Import refusé")
        expect(alt).to_have_value(description)
        player(frame, kind, title, description, uri)
        saved.append((kind, title, description, uri))
        if width < 961:
            page.get_by_role("button", name="Fermer le panneau").click()
    page.reload()
    for kind, title, description, uri in saved:
        node = player(frame, kind, title, description, uri)
        result = play(node, kind)
        print(width, kind, "insert, edit, replace, reject, reload, playback", result, flush=True)
        page.screenshot(path=out / f"editor-{kind}-{width}.png")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("fixtures", type=Path)
    parser.add_argument("proofs", type=Path)
    parser.add_argument("--public", type=Path, default=Path(__file__).resolve().parents[1] / "public")
    args = parser.parse_args()
    args.proofs.mkdir(parents=True, exist_ok=True)
    errors = []
    handler = partial(Quiet, directory=args.public)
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
            editor(page, host, width, args.fixtures, args.proofs)
            page.close()
        browser.close()
        server.shutdown()
    assert not errors, errors
    print("OK")


if __name__ == "__main__":
    main()

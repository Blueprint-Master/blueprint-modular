"""Check both aviation blocks in the built Studio with synthetic local inputs.

Run from the delivery folder: python src/scripts/verify-studio-aviation.py proofs/views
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


MARKER = "Drone de démonstration"
PANEL = "Descente simulée"
CAPTION = "Exemple local sans connexion"
READING = "7 | -16 | 265 | 2100 | 340 | -280"


def field(page, name):
    return page.get_by_role("textbox", name=name, exact=True)


def insert(page, frame, mobile, kind, title):
    add = "Ajouter" if mobile else "Bibliothèque"
    page.get_by_role("button", name=add, exact=True).first.click()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm." + kind, exact=True)).click()
    block = frame.locator("section.selected.ui_" + kind)
    expect(block.locator(f'[data-core="bpm.{kind}"] svg[role=img]')).to_be_visible()
    label = field(page, "Titre")
    expect(label).not_to_have_value(title)
    label.fill(title)
    expect(block).to_contain_text(title)
    return block


def reject(block):
    expect(block.locator("aside[role=status]")).to_be_visible()
    expect(block.locator("svg[role=img]")).to_have_count(0)


def marker(block, shape="drone", heading=285):
    expect(block).to_contain_text(MARKER)
    expect(block.locator("aside[role=status]")).to_have_count(0)
    svg = block.locator('[data-core="bpm.aircraftMarker"] svg[viewBox="0 0 64 64"]')
    expect(svg).to_be_visible()
    group = svg.locator(f'g[transform="rotate({heading} 32 32)"]')
    expect(group.locator("path")).to_have_count(2 if shape == "propeller" else 1)
    expect(group.locator("ellipse")).to_have_count(1 if shape == "helicopter" else 0)
    expect(group.locator("circle")).to_have_count(5 if shape == "drone" else 0)
    return svg


def instruments(block):
    expect(block).to_contain_text(PANEL)
    expect(block.locator("aside[role=status]")).to_have_count(0)
    core = block.locator('[data-core="bpm.flightInstruments"]')
    expect(core).to_contain_text(CAPTION)
    svg = core.locator('svg[viewBox="0 0 300 300"]')
    expect(svg).to_be_visible()
    expect(svg.locator('g[transform="rotate(16 150 150)"] > g[transform="translate(0 14)"]')).to_have_count(1)
    expect(svg).to_contain_text("CAP 265°")
    assert svg.evaluate("""s => {
        const c = s.querySelector('circle[r="128"]'), t = s.querySelector(':scope > text').getBBox();
        const edge = c.cy.baseVal.value + c.r.baseVal.value + Number(c.getAttribute("stroke-width")) / 2;
        return t.y > edge && t.y + t.height <= s.viewBox.baseVal.height;
    }"""), "Heading crosses the rim or the viewBox"
    for value in ("2100", "340", "-280"):
        expect(core.get_by_text(value, exact=True)).to_be_visible()
    return svg


def editor(page, host, width, out):
    mobile = width < 961
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    block = insert(page, frame, mobile, "aircraftMarker", MARKER)
    shape, heading = field(page, "Silhouette"), field(page, "Cap (°)")
    for name, angle in (("jet", 0), ("propeller", 359), ("helicopter", 90), ("drone", 285)):
        shape.fill(name)
        heading.fill(str(angle))
        marker(block, name, angle)
    for control, bad, good in ((shape, "unknown", "drone"), (heading, "360", "285"),
                               (heading, "12.5", "285")):
        control.fill(bad)
        reject(block)
        control.fill(good)
        marker(block)
    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()

    block = insert(page, frame, mobile, "flightInstruments", PANEL)
    field(page, "Légende").fill(CAPTION)
    reading = field(page, "Relevé")
    reading.fill(READING)
    instruments(block)
    for bad in (READING.replace("265", "360"), READING.replace("340", ""),
                READING.replace("2100", "21.5"), READING + "\n" + READING):
        reading.fill(bad)
        reject(block)
        reading.fill(READING)
        instruments(block)
    if mobile:
        page.get_by_role("button", name="Fermer le panneau").click()

    page.reload()
    for kind, check in (("aircraftMarker", marker), ("flightInstruments", instruments)):
        saved = frame.locator("section.ui_" + kind)
        svg = check(saved)
        svg.scroll_into_view_if_needed()
        assert svg.evaluate("""el => {
            const box = el.getBoundingClientRect();
            return box.left >= -1 && box.right <= el.ownerDocument.documentElement.clientWidth + 1;
        }"""), (width, kind, "SVG outside preview")
        page.screenshot(path=out / f"editor-{kind}-{width}.png")
        print(width, kind, "insert, edit, SVG, reject, recover, reload OK", flush=True)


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

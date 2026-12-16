"""Exercise local rasters from the real editor, installed Python wheel and exports."""
import argparse
import base64
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from zipfile import ZipFile

import bpm
from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def fixture(page, kind, width):
    uri = page.evaluate("""([kind,w]) => {
        const c = document.createElement('canvas');
        c.width = w; c.height = 64;
        const g = c.getContext("2d");
        g.fillStyle="#faf8ef"; g.fillRect(0,0,w,64);
        g.fillStyle="#184b62"; g.fillRect(12,12,24,40);
        g.fillStyle="#cf662b"; g.fillRect(48,12,w-60,40);
        return c.toDataURL("image/"+kind);
    }""", [kind, width])
    assert uri.startswith("data:image/" + kind + ";base64,")
    return uri


def decoded(image, width):
    image.scroll_into_view_if_needed()
    image.evaluate("el => el.decode()")
    assert image.evaluate("el => [el.naturalWidth, el.naturalHeight]") == [width, 64]
    expect(image).to_be_visible()


def editor(page, host, width, out, baseline):
    page.set_viewport_size(dict(width=width, height=844))
    page.goto(host + "/atelier/")
    frame = page.frame_locator('iframe[title="Produit interactif"]')
    upload = page.locator('.side.right input[type=file][accept^="image/"]')
    add = page.get_by_role("button", name="Ajouter" if width < 961 else "Bibliothèque", exact=True).first

    def choose(kind, size):
        data = fixture(page, kind, size)
        upload.set_input_files(dict(name="test."+kind, mimeType="image/"+kind,
                                    buffer=base64.b64decode(data.split(",")[1])))

    add.click()
    page.get_by_title("Ajouter · Illustration", exact=True).click()
    choose("png", 124)
    if baseline:
        error = page.locator(".modtoast")
        expect(error).to_contain_text("Import refusé")
        print(width, error.inner_text(), flush=True)
        return
    decoded(frame.locator("section.selected.picture img"), 124)
    if width < 961:
        page.get_by_role("button", name="Fermer le panneau").click()
    add.click()
    page.locator(".catalog button").filter(has=page.get_by_text("bpm.image", exact=True)).click()
    alt = page.get_by_role("textbox", name="Texte alternatif", exact=True)
    label = page.get_by_role("textbox", name="Titre", exact=True)
    block = frame.locator("section.selected.ui_image")
    image = block.locator("img.bpm-image")
    expect(image).to_have_attribute("alt", "Disque bleu et carré orange")
    for size, kind in enumerate(("png", "jpeg", "webp"), 125):
        choose(kind, size)
        expect(alt).to_have_value("")
        expect(block.get_by_role("status")).to_be_visible()
        alt.fill("Deux rectangles " + kind)
        decoded(image, size)
        expect(image).to_have_attribute("alt", "Deux rectangles " + kind)

    damaged = bytearray(base64.b64decode(fixture(page, "png", 125).split(",")[1]))
    damaged[damaged.index(b"IDAT") + 4] ^= 255
    upload.set_input_files(dict(name="damaged.png", mimeType="image/png", buffer=bytes(damaged)))
    expect(page.locator(".modtoast")).to_contain_text("Import refusé")
    decoded(image, 127)
    upload.set_input_files(dict(name="bad.png", mimeType="image/png", buffer=b"not an image"))
    expect(page.locator(".modtoast")).to_contain_text("Import refusé")
    decoded(image, 127)
    # Delay the first decode. A later selection or edit must win.
    page.evaluate("""() => {
      const decode = HTMLImageElement.prototype.decode;
      window.hold = () => {
        HTMLImageElement.prototype.decode = function() {
          HTMLImageElement.prototype.decode = decode;
          return new Promise(resolve => {window.release = () => {
            delete window.release; resolve(decode.call(this));
          }});
        }
      };
    }""")
    for replace in (True, False):
        page.evaluate("hold()")
        choose("png", 130)
        page.wait_for_function("!!window.release")
        if replace:
            choose("jpeg", 131)
            expect(alt).to_have_value("")
            alt.fill("Deux rectangles")
        else:
            label.fill("Nouvelle légende")
        page.evaluate("release()")
        page.evaluate("() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        decoded(image, 131)
    expect(block.locator("h2")).to_have_text("Nouvelle légende")
    if width < 961:
        page.get_by_role("button", name="Fermer le panneau").click()
    page.screenshot(path=out / f"editor-{width}.png")
    page.reload()
    decoded(frame.locator("section.ui_image img.bpm-image"), 131)
    print(width, "Illustration, Core, PNG JPEG WebP, error recovery, races and reload OK", flush=True)


def exports(page, root, out):
    items = [dict(name="bpm.image", fields=dict(title="Format " + kind, image=fixture(page, kind, size),
                 alt="Une barre bleue et une barre orange", value="256"))
             for size, kind in enumerate(("png", "jpeg", "webp"), 125)]
    png = bytearray(base64.b64decode(items[0]["fields"]["image"].split(",")[1]))
    png[png.index(b"IDAT") + 4] ^= 255
    damaged = "data:image/png;base64," + base64.b64encode(png).decode()
    for target in ("site", "app", "desktop", "extension"):
        folder = root / target
        folder.mkdir(parents=True, exist_ok=True)
        plan = dict(title="Album de test", target=target, components=items)
        assert bpm.studio_check(plan)["valid"]
        for invalid in [dict(image=damaged), dict(alt=" "), dict(value="0"), dict(value="2000"), dict(image="data:image/png;base64,AAAA"),
                        dict(image="data:image/svg+xml;base64,PHN2Zy8+"), dict(image="https://example.invalid/a.png")]:
            try:
                bpm.studio_export(dict(plan, components=[dict(name="bpm.image", fields=items[0]["fields"] | invalid)]))
            except ValueError:
                continue
            raise AssertionError(invalid)
        (folder / "plan.json").write_text(json.dumps(plan, indent=2))
        (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
        with ZipFile(folder / "export.zip") as archive:
            assert archive.testzip() is None
            archive.extractall(folder)
        paths = [folder / "index.html"]
        if target == "site":
            single = root / "standalone" / "index.html"
            single.parent.mkdir(exist_ok=True)
            single.write_bytes(bpm.studio_export(plan))
            paths.append(single)
        for path in paths:
            for width in (320, 390, 1440):
                page.set_viewport_size(dict(width=width, height=844))
                page.goto(path.as_uri())
                images = page.locator('[data-core="bpm.image"] img.bpm-image')
                expect(images).to_have_count(3)
                for i, item in enumerate(items):
                    img = images.nth(i)
                    decoded(img, 125+i)
                    expect(img).to_have_attribute("alt", item["fields"]["alt"])
                    expect(img).to_have_attribute("src", item["fields"]["image"])
                    assert 0 < img.bounding_box()["width"] <= 256
                    expect(page.get_by_text(item["fields"]["title"], exact=True)).to_be_visible()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.screenshot(path=out / f"{path.parent.name}-{width}.png", full_page=True)
                print(path.parent.name, width, "3 images decoded", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("demo", type=Path)
    parser.add_argument("proofs", type=Path)
    parser.add_argument("--baseline", action="store_true")
    parser.add_argument("--public", type=Path, default=Path(__file__).resolve().parents[1] / "public")
    args = parser.parse_args()
    args.proofs.mkdir(parents=True, exist_ok=True)
    errors = []
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=args.public)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        host = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for width in (390, 1440, None):
            page = browser.new_page(offline=width is None, service_workers="block")
            page.set_default_timeout(6000)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: errors.append(r.url[:80]) if r.url.startswith("http") and
                    not r.url.startswith(host + "/") else None)
            if width:
                editor(page, host, width, args.proofs, args.baseline)
            elif not args.baseline:
                exports(page, args.demo.resolve(), args.proofs)
            page.close()
        browser.close()
        server.shutdown()
    assert not errors, errors
    print("OK")


if __name__ == "__main__":
    main()

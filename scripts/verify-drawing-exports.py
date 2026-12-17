"""Use only synthetic strokes on extracted drawing examples, offline in Chromium."""
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect


def exercise(page, width, path, out):
    en = "-en-" in path.name
    block = page.locator('[data-core="bpm.signaturePad"]')
    expect(block).to_contain_text("Nothing is saved or signed." if en else "Aucun enregistrement ni signature.")
    expect(block).to_contain_text("Draw a wave" if en else "Dessinez une vague")
    expect(block.locator("button")).to_have_count(1)
    clear = block.get_by_role("button", name="Clear" if en else "Effacer", exact=True)
    canvas = block.get_by_label("Drawing area" if en else "Zone de dessin")
    canvas.evaluate("c => c.scrollIntoView({block:'center', behavior:'instant'})")
    box = canvas.bounding_box()
    assert box["x"] >= 0 and box["x"] + box["width"] <= width + 1
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    canvas.evaluate("""c => {
        c.toDataURL = c.toBlob = () => { throw Error('unexpected serialization') }
    }""")

    def ink():
        return canvas.evaluate("""c => c.getContext("2d").getImageData(0,0,c.width,c.height)
          .data.reduce((n, v, i) => n + (i % 4 === 3 && v > 0 ? 1 : 0), 0)""")

    def draw():
        points = [(box["x"] + box["width"] * x, box["y"] + box["height"] * y)
                  for x, y in ((.1, .5), (.3, .25), (.5, .5), (.7, .75), (.9, .5))]
        if width < 900:
            session = page.context.new_cdp_session(page)
            for i, (x, y) in enumerate(points):
                session.send("Input.dispatchTouchEvent", dict(
                    type="touchMove" if i else "touchStart", touchPoints=[dict(x=x, y=y)]))
            session.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[]))
            session.detach()
        else:
            page.mouse.move(*points[0])
            page.mouse.down()
            for point in points[1:]:
                page.mouse.move(*point, steps=4)
            page.mouse.up()
        assert 100 < ink() < 10000, ink()

    assert ink() == 0
    draw()
    key = path.parent.name if path.name == "index.html" else path.stem
    page.screenshot(path=out / f"stroke-{key}-{width}.png", animations="disabled")
    clear.press("Enter")
    assert ink() == 0
    draw()
    page.reload()
    expect(canvas).to_be_visible()
    assert ink() == 0
    print(key, width, "touch" if width < 900 else "mouse", "ink, clear, redraw, reload OK", flush=True)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(exist_ok=True, parents=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for path in map(Path, sys.argv[2:]):
            for width in (320, 390, 1440):
                page = browser.new_page(viewport=dict(width=width, height=800),
                                        offline=True, has_touch=width < 900, service_workers="block")
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("request", lambda r: errors.append(r.url[:100])
                        if r.url.startswith(("http:", "https:")) else None)
                page.set_default_timeout(5000)
                page.goto(path.resolve().as_uri())
                exercise(page, width, path, out)
                page.close()
        browser.close()
    assert not errors, errors[:4]

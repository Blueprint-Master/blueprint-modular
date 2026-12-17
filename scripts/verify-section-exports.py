"""Check offline section controls in the exported book workshop examples."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright, expect


def exercise(page, path, width, screenshot):
    page.goto(path.resolve().as_uri())
    initial = page.url
    en = "-en-" in path.name
    nav = page.locator('[data-core="bpm.topNav"]')
    menu = page.locator('[data-core="bpm.contextMenu"]')
    current, paper = [el.get_by_role("status") for el in (nav, menu)]
    choices = nav.get_by_role("button")
    trigger = menu.get_by_role("button", name="Sections" if en else "Rubriques")
    popup = menu.get_by_role("menu")
    items = popup.get_by_role("menuitem")

    def initial_state():
        expect(current).to_contain_text("Fold the sections." if en else "Plier les cahiers.")
        expect(paper).to_contain_text("Smooth surface." if en else "Surface lisse.")
        expect(choices.first).to_have_attribute("aria-pressed", "true")
        expect(popup).to_have_count(0)

    initial_state()
    expect(choices).to_have_count(3)
    choices.nth(1).press("Space")
    expect(choices.first).to_have_attribute("aria-pressed", "false")
    expect(current).to_contain_text("Stitch with linen thread." if en else "Coudre au fil de lin.")
    choices.last.tap() if width < 900 else choices.last.click()
    expect(choices.last).to_have_attribute("aria-pressed", "true")
    expect(nav.locator('button[aria-pressed="true"]')).to_have_count(1)
    trigger.scroll_into_view_if_needed()
    trigger.press("ArrowDown")
    expect(items).to_have_count(3)
    expect(items.first).to_be_focused()
    page.keyboard.press("ArrowUp")
    expect(items.last).to_be_focused()
    page.keyboard.press("ArrowDown")
    expect(items.first).to_be_focused()
    page.keyboard.press("End")
    expect(items.last).to_be_focused()
    page.keyboard.press("Home")
    expect(items.first).to_be_focused()
    page.keyboard.press("Escape")
    expect(trigger).to_be_focused()
    expect(popup).to_have_count(0)
    trigger.press("Enter")
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    expect(trigger).to_be_focused()
    expect(paper).to_contain_text("Visible grain." if en else "Trame visible.")
    trigger.tap() if width < 900 else trigger.click()
    expect(popup).to_be_visible()
    assert popup.evaluate("""el => {
        const r = el.getBoundingClientRect()
        return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
    }""")
    if screenshot:
        page.screenshot(path=screenshot)
    items.last.tap() if width < 900 else items.last.click()
    expect(paper).to_contain_text("Long fibres." if en else "Fibres longues.")
    expect(current).to_contain_text("Apply the gold leaf." if en else "Poser la feuille d’or.")
    trigger.press("Shift+F10")
    expect(items.first).to_be_focused()
    page.keyboard.press("Tab")
    expect(popup).to_have_count(0)
    trigger.click()
    expect(items.first).to_be_focused()
    choices.first.click()
    expect(popup).to_have_count(0)
    expect(paper).to_contain_text("Long fibres." if en else "Fibres longues.")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for block in (nav, menu):
        assert block.evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    assert page.url == initial and len(page.context.pages) == 1
    page.reload()
    initial_state()
    print(path, width, "choice, focus, cancel, bounds, isolation, reset OK", flush=True)


def main():
    directory = Path(sys.argv[1])
    directory.mkdir(exist_ok=True, parents=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        print(browser.version)
        for file in map(Path, sys.argv[2:]):
            for width in (320, 390, 1440):
                page = browser.new_page(offline=True, viewport=dict(width=width, height=870),
                                        has_touch=width < 900, reduced_motion="reduce")
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("request", lambda r: errors.append(r.url[:100])
                        if r.url.startswith(("http:", "https:")) else None)
                page.set_default_timeout(5000)
                shot = directory / f"{file.stem}-{width}.png" if file.stem != "index" else None
                exercise(page, file, width, shot)
                page.close()
        browser.close()
    assert not errors, errors
    assert len(sys.argv) > 2


if __name__ == "__main__":
    main()

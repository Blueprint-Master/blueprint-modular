"""Verify the bookbinding fixture on disk, without granting any service access."""
from pathlib import Path
import os
import re
import sys
from playwright.sync_api import sync_playwright, expect


def exercise(page, path, width, screenshot):
    page.goto(path.resolve().as_uri())
    panel = page.locator('[data-core="bpm.alarmPanel"]')
    picker = page.locator('[data-core="bpm.modelSelector"]')
    expect(panel).to_be_visible()
    expect(picker).to_be_visible()
    text = panel.inner_text()
    assert text.index("CRIT-1") < text.index("MED-2") < text.index("INFO-3")
    buttons = panel.locator("button[aria-label]")
    expect(buttons).to_have_count(2)
    undo = panel.locator("button:not([aria-label])")
    expect(undo).to_be_disabled()
    for ident in ["CRIT-1", "INFO-3"]:
        panel.locator(f'button[aria-label$="{ident}"]').click()
    expect(buttons).to_have_count(0)
    expect(panel.get_by_role("status")).to_contain_text("2")
    undo.click()
    expect(buttons).to_have_count(1)
    expect(buttons).to_have_attribute("aria-label", re.compile("INFO-3$"))
    undo.click()
    expect(undo).to_be_disabled()
    expect(buttons).to_have_count(2)
    trigger = picker.locator("button[aria-expanded]")
    expect(trigger).to_contain_text("Orme 2")
    page.evaluate("document.fonts.ready")
    trigger.press("Enter")
    popup = page.locator("[data-bpm-popup]")
    expect(popup).to_be_visible()
    box = popup.bounding_box()
    assert box["x"] >= 0 and box["x"] + box["width"] <= width
    assert box["y"] >= 0 and box["y"] + box["height"] <= 870
    if screenshot:
        page.screenshot(path=screenshot)
    page.keyboard.press("Escape")
    expect(popup).to_have_count(0)
    trigger.click()
    popup.get_by_role("button", name="Brume 1 · Tilovo", exact=True).click()
    expect(trigger).to_be_focused()
    expect(trigger).to_contain_text("Brume 1")
    expect(picker.get_by_role("status")).to_have_text("Tilovo · Brume 1 · t1")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for block in (panel, picker):
        assert block.evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    buttons.first.click()
    page.reload()
    expect(buttons).to_have_count(2)
    expect(undo).to_be_disabled()
    expect(trigger).to_contain_text("Orme 2")
    print(path, width, "order, local acknowledgement, undo, choice, reset OK", flush=True)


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

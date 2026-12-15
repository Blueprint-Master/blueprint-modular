import os
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
errors, runs = [], []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
    for width in [320, 390, 1024, 1440]:
        p = browser.new_page(offline=True, viewport=dict(width=width, height=920))
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
        p.goto(Path("Reperes.html").resolve().as_uri())
        for unit in ["m", "s", "m"]:
            p.locator(f'button[aria-controls="{unit}"]').click()
            block = p.locator("section:visible")
            assert block.get_attribute("id") == unit
            counts = block.locator("article").evaluate_all(
                "els=>els.map(e=>e.querySelectorAll('[stroke-dasharray]').length)")
            assert counts == ([1, 1, 2, 1] if unit == "m" else [0, 0, 1, 0]), counts
            assert block.locator('[data-judgment="abstain"]').count() == (0 if unit == "m" else 3)
            assert block.locator("article").nth(2).locator("rect").first.evaluate(
                "el=>getComputedStyle(el).fill") == "rgb(255, 255, 255)"
            assert block.locator("article").nth(3).locator("polygon").last.evaluate(
                "el=>getComputedStyle(el).fill") == "rgba(37, 99, 235, 0.12)"
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
            p.screenshot(path=f"Reperes-{unit}-{width}.png", full_page=True)
            runs.append(dict(width=width, unit=unit, dashed=counts))
        p.close()
    browser.close()
assert not errors, errors
Path("targets.json").write_text(json.dumps(runs, indent=2))

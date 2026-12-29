"""Verify the settings layout checker against a browser fixture and two failures."""
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright
from viewport_geometry import horizontal_failures, measure_grid


def main():
    fixture = Path(__file__).with_name("fixtures") / "settings-viewport.html"
    statuses = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("MODULAR_TEST_CHROMIUM"))
        for width, columns in ((320, 1), (390, 1), (768, 1), (1440, 2)):
            with browser.new_page(viewport={"width": width, "height": 900}, offline=True) as page:
                page.goto(fixture.resolve().as_uri())
                grid = page.locator("[data-bpm-settings-grid]")
                layout = measure_grid(grid)
                assert len(layout["cards"]) == 3 and layout["columns"] == columns, layout
                assert not horizontal_failures(layout), layout
                statuses.append({"width": width, "columns": columns, "contained": True})
        with browser.new_page(viewport={"width": 390, "height": 900}, offline=True) as page:
            for fault, expected in (("card", "card 1"), ("control", "card 1, control 1")):
                page.goto(f"{fixture.resolve().as_uri()}?fault={fault}")
                result = horizontal_failures(measure_grid(page.locator("[data-bpm-settings-grid]")))
                assert expected in result, result
                statuses.append({"width": 390, "fault": fault, "caught": True})
        browser.close()
    print(json.dumps(statuses, indent=2))


if __name__ == "__main__":
    main()

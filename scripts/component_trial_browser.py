"""Public page -> isolated sample -> explicit project copy in the installed app."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect


def check_trial(origin):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ["MODULAR_TEST_CHROMIUM"])
        for width in (390, 1440):
            page = browser.new_page(viewport={"width": width, "height": 850})
            page.set_default_timeout(12000)
            page.route("**/*", lambda route: route.continue_()
                       if route.request.url.startswith(origin + "/") else route.abort())
            page.goto(origin + "/composants/metric")
            panel = page.locator(".bmTrial")
            expect(panel).to_be_visible(timeout=12000)
            frame = panel.frame_locator("iframe").frame_locator("iframe")
            expect(frame.locator("main > section.metric")).to_be_visible(timeout=12000)
            panel.locator("details summary").click()
            panel.locator("input").fill("bpm.lineChart")
            panel.locator(".btOptions button").first.click()
            expect(frame.locator("main > section.lineChart")).to_be_visible(timeout=12000)
            panel.locator('.btTools button[aria-label][aria-pressed]').click()
            expect(frame.locator("html")).to_have_attribute("data-theme", "dark")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
            query = urlsplit(panel.locator(".btFoot a").get_attribute("href")).query
            page.goto(origin + "/atelier/index.html?" + query)
            dialog = page.locator("dialog[open]")
            expect(dialog.locator(".modelFrame").frame_locator("iframe").locator("main > section")).to_have_count(2)
            dialog.locator(".modelActions .primary").click()
            expect(page.locator(".desk").frame_locator("iframe").locator("main > section")).to_have_count(2)
            page.close()
        browser.close()

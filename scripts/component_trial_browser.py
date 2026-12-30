"""Public page -> isolated sample -> explicit project copy in the installed app."""
import os
from urllib.parse import parse_qs, urlsplit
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

            def add(name):
                panel.locator("input").fill(name)
                panel.locator(".btOptions button").filter(
                    has=page.get_by_text(name, exact=True)).press("Enter")

            panel.locator("details summary").click()
            if width == 390:
                # The picker disappears at three blocks, even when no scenario is available.
                add("bpm.input")
                add("bpm.button")
                expect(panel.locator(".btSet")).to_be_focused()
                for _ in range(2):
                    panel.locator(".btSet button").first.press("Enter")
                    expect(panel.locator("details summary")).to_be_focused()
                panel.locator("details summary").press("Enter")
            add("bpm.lineChart")
            expect(frame.locator("main > section.lineChart")).to_be_visible(timeout=12000)
            add("bpm.table")
            expect(frame.locator("section.metric")).to_contain_text("296")
            current = panel.locator(".btWeek button[aria-pressed=true]")
            active_bg = current.evaluate("el => getComputedStyle(el).backgroundColor")
            shutdown = panel.get_by_role("button", name="Arrêt mercredi")
            shutdown.click()
            expect(shutdown).to_have_attribute("aria-pressed", "true")
            shutdown.hover()
            expect(shutdown).to_have_css("background-color", active_bg)
            expect(frame.locator("section.metric")).to_contain_text("244")
            expect(frame.locator("tbody tr").nth(2).locator("td").nth(1)).to_have_text("0")
            panel.locator('.btTools button[aria-label][aria-pressed]').click()
            expect(frame.locator("html")).to_have_attribute("data-theme", "dark")
            expect(panel.locator(".btSurface [role=status]")).to_have_count(0)
            expect(panel.locator(".btSurface [role=alert]")).to_have_count(0)
            expect(frame.locator("section.metric")).to_contain_text("244")
            frame.locator("thead th").nth(1).press("Enter")
            expect(frame.locator("tbody tr").first.locator("td").first).to_have_text("Mer")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
            query = urlsplit(panel.locator(".btFoot a").get_attribute("href")).query
            assert parse_qs(query) == {"model": ["trial:site:dark:~stop:metric:lineChart:table"], "lang": ["fr"]}
            page.goto(origin + "/atelier/index.html?" + query)
            dialog = page.locator("dialog[open]")
            expect(dialog.locator(".modelFrame").frame_locator("iframe").locator("main > section")).to_have_count(3)
            dialog.locator(".modelActions .primary").click()
            expect(page.locator(".desk").frame_locator("iframe").locator("main > section")).to_have_count(3)
            copy = page.locator(".desk").frame_locator("iframe")
            expect(copy.locator("section.metric")).to_contain_text("244")
            expect(copy.locator("tbody tr").nth(2).locator("td").nth(1)).to_have_text("0")
            page.goto(origin + "/atelier/index.html?showcase=trial:app:light:table")
            text_table = page.frame_locator("iframe").locator("tbody")
            expect(text_table.locator("tr").first.locator("td").nth(1)).to_have_text("2019")
            page.goto(origin + "/atelier/index.html?showcase=trial:app:light:metric:lineChart&lang=en")
            english = page.frame_locator("iframe")
            expect(english.locator("section.metric")).to_contain_text("vs reference")
            expect(english.locator("section.lineChart svg")).to_have_attribute("aria-label", "5 values, range 43 to 76")
            page.goto(origin + "/")
            hero = page.locator(".msHero")
            example = hero.frame_locator("iframe").frame_locator("iframe")
            expect(example.locator(".watch")).to_be_visible(timeout=12000)
            hero.get_by_role("button", name="Minuit", exact=True).click()
            expect(example.locator("html")).to_have_attribute("data-theme", "dark")
            edit = hero.locator(".msLaunch .msAction").get_attribute("href")
            assert parse_qs(urlsplit(edit).query) == {
                "model": ["site"], "lang": ["fr"], "palette": ["Minuit"]
            }
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
            hero.get_by_role("button", name="Paris", exact=True).click()
            expect(example.locator(".dialCaption")).to_contain_text("Paris")
            assert parse_qs(urlsplit(hero.locator(".msLaunch .msAction").get_attribute("href")).query)["variant"] == ["paris"]
            hero.locator(".msFormats").get_by_role("button", name="Logiciel").click()
            expect(example.locator(".metrics")).to_contain_text("296")
            hero.get_by_role("button", name="Arrêt mercredi").click()
            expect(example.locator(".metrics")).to_contain_text("244")
            expect(example.locator("tbody tr").nth(2).locator("td").nth(1)).to_have_text("0")
            for value in ("0", "76", "43"):
                example.locator("thead button").nth(1).click()
                expect(example.locator("tbody tr").first.locator("td").nth(1)).to_have_text(value)
            query = urlsplit(hero.locator(".msLaunch .msAction").get_attribute("href")).query
            assert parse_qs(query)["variant"] == ["stop"]
            page.goto(origin + "/atelier/index.html?" + query)
            page.locator(".modelActions .primary").click()
            expect(page.frame_locator(".desk iframe").locator(".metrics")).to_contain_text("244")
            page.goto(origin + "/")
            demo = page.locator(".msSheet")
            demo.locator(".dsScenario button").last.click()
            expect(demo.locator(".dsNumber")).to_have_text("-29 300 €")
            expect(demo.locator(".dsNote")).to_contain_text("05/01/2027")
            demo.locator(".dsParameter select").select_option("1")
            expect(demo.locator(".dsNumber")).to_have_text("-8 200 €")
            query = urlsplit(demo.locator(".msAction").get_attribute("href")).query
            assert parse_qs(query) == {"sheet": ["cash"], "lang": ["fr"]}
            page.goto(origin + "/atelier/index.html?" + query)
            starter = page.locator(".dsStart")
            starter.locator("textarea").first.fill("Date;Réalisé;Objectif\n2027-01-04;0;60\n2027-01-05;58;60")
            expect(starter.locator(".dsNumber")).to_have_text("62 kg")
            starter.locator("button.primary").click()
            frame = page.frame_locator(".desk iframe")
            expect(frame.locator(".dsNumber")).to_have_text("62 kg")
            frame.locator(".dsScenario button").last.click()
            expect(frame.locator(".dsNumber")).to_have_text("120 kg")
            page.reload()
            expect(frame.locator(".dsNumber")).to_have_text("62 kg")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.close()
        browser.close()

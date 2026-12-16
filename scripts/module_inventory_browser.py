"""Authenticated journeys on the disposable loopback installation only."""
from urllib.parse import urlsplit

from playwright.sync_api import expect


def check_inventory(browser, http, origin):
    assert urlsplit(origin).hostname == "127.0.0.1"
    articles = origin + "/api/newsletter/articles"
    title = "Brouillon Saphir"
    draft = http.post(articles, json={"title": title, "content": "Essai local"}, timeout=10)
    assert draft.status_code == 201 and draft.json()["publishedAt"] is None
    article_id = draft.json()["id"]

    def verify_state(archived):
        listing = http.get(articles, timeout=10)
        listing.raise_for_status()
        row, = [item for item in listing.json() if item["id"] == article_id]
        assert row["archived"] is archived and row["publishedAt"] is None

    for width in (390, 1440):
        with browser.new_context(locale="fr-FR", viewport={"width": width, "height": 900},
                                 service_workers="block") as context:
            context.add_cookies([{"name": c.name, "value": c.value, "url": origin} for c in http.cookies])
            page = context.new_page()
            page.set_default_timeout(12000)
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))

            # A layout can remount its page during session hydration. Keep the
            # outage active until the user can actually read the error.
            def outage(route):
                print("Simulated outage", urlsplit(route.request.url).path, width, flush=True)
                route.fulfill(status=503, json={})

            page.route(articles + "*", outage)
            page.goto(origin + "/modules/newsletter")
            panel = page.locator(".newsletter-page")
            expect(panel.get_by_text("Impossible de charger les articles.", exact=True)).to_be_visible()
            expect(panel.get_by_text("Aucun article", exact=True)).to_have_count(0)
            page.unroute(articles + "*", outage)
            panel.get_by_role("button", name="Réessayer", exact=True).click()
            row = panel.locator("tbody tr").filter(has_text=title)
            archive = row.get_by_role("button", name="Archiver", exact=True)
            restore = row.get_by_role("button", name="Désarchiver", exact=True)
            archive.click()
            expect(restore).to_be_visible()
            assert panel.locator(".bpm-table-wrapper").evaluate("el => el.scrollWidth <= el.clientWidth")
            verify_state(True)
            page.reload()
            restore.click()
            expect(archive).to_be_visible()
            verify_state(False)
            assert not errors, errors
            print("Inventory journey passed newsletter", width, "fr", flush=True)

            page.route(origin + "/api/asset-manager/config", outage)
            hub = origin + "/modules/asset-manager"
            page.goto(hub)
            expect(page.get_by_text("Impossible de charger la configuration du parc.", exact=True)).to_be_visible()
            page.unroute(origin + "/api/asset-manager/config", outage)
            page.get_by_role("button", name="Réessayer", exact=True).click()
            page.wait_for_url(hub + "/it")
            assets = "/modules/asset-manager/it/assets"
            page.locator(f'a[href="{assets}"]:visible').first.click()
            page.wait_for_url(origin + assets)
            expect(page.locator(f'a[href="{assets}/nouveau"]').first).to_be_visible()
            assert not errors, errors
            print("Inventory journey passed asset-manager", width, "fr", flush=True)

"""Additional journeys on the isolated installation, before discarding the QA DB."""
from urllib.parse import urlsplit

from playwright.sync_api import expect


def check_four(browser, http, origin, team):
    assert urlsplit(origin).hostname == "127.0.0.1"
    for width in (390, 1440):
        with browser.new_context(locale="fr-FR", viewport={"width": width, "height": 900},
                                 service_workers="block") as context:
            context.add_cookies([{"name": c.name, "value": c.value, "url": origin} for c in http.cookies])
            page = context.new_page()
            page.set_default_timeout(15000)
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.route("**/api/prompteur/**", lambda route: route.fulfill(status=503, json={}))

            def passed(slug):
                assert not errors, errors
                print("Combined journey passed", slug, width, "fr", flush=True)

            page.goto(origin + "/modules/tableau-blanc/atelier")
            note = f"Note Saphir {width}"
            field = page.get_by_label("Nouveau post-it", exact=True)
            expect(field).to_be_enabled(timeout=15000)
            field.fill(note)
            page.get_by_role("button", name="Ajouter", exact=True).click()
            page.get_by_text(note, exact=True).wait_for()
            page.reload()
            page.get_by_text(note, exact=True).wait_for()
            notes = http.get(origin + "/api/whiteboards/" + team["organization"] + "/retro", timeout=10)
            notes.raise_for_status()
            assert [n["content"] for n in notes.json()].count(note) == 1
            passed("tableau-blanc")

            requests = []

            def chat(route):
                payload = route.request.post_data_json
                assert payload["conversation_history"] == []
                requests.append(payload["message"])
                if len(requests) == 1:
                    route.fulfill(status=401, json={})
                else:
                    route.fulfill(content_type="text/event-stream; charset=utf-8", body=(
                        'data: {"type":"start"}\n\n'
                        'data: {"type":"chunk","t":"Réponse Saphir"}\n\n'
                        'data: {"type":"done","discussion_id":"demo"}\n\n'))

            page.route(origin + "/api/ai/chat", chat)
            page.goto(origin + "/modules/ia")
            panel = page.locator(".ia-page-full-height")
            field = panel.locator("textarea.bpm-ai-chat-input")
            field.fill("Question Saphir")
            field.press("Enter")
            panel.locator(".bpm-ai-message--error .bpm-ai-message-actions button").click()
            panel.get_by_text("Réponse Saphir", exact=True).first.wait_for()
            assert requests == ["Question Saphir"] * 2
            passed("ia")

            page.goto(origin + "/modules/monitor")
            pills = page.locator(".bpm-slide-pill")
            pills.nth(1).click()
            expect(pills.nth(1)).to_have_attribute("aria-pressed", "true")
            panel = page.locator("[data-monitor-panel]")
            panel.get_by_text("Résultats T2 — chiffre d'affaires", exact=True).first.wait_for()
            assert panel.evaluate("""e => {
                const b = e.getBoundingClientRect();
                return b.left >= 0 && b.right <= innerWidth;
            }""")
            pills.first.click()
            expect(pills.first).to_have_attribute("aria-pressed", "true")
            passed("monitor")

            page.goto(origin + "/modules/auth")
            sign_out = page.locator(".doc-page").get_by_role("button", name="Se déconnecter", exact=True)
            assert context.request.get(origin + "/api/auth/session").json().get("user")
            with page.expect_response(lambda r: r.url.endswith("/api/auth/signout") and r.request.method == "POST") as response:
                sign_out.click()
            assert response.value.ok
            assert not context.request.get(origin + "/api/auth/session").json().get("user")
            passed("auth")

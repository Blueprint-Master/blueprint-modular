"""Public module simulations only. Inspect local downloads without sending mail or saving an article."""
from email import policy
from email.parser import BytesParser
from pathlib import Path

from playwright.sync_api import expect


def templates(page, base, en=False, capture=None, *, inject_errors=True):
    page.goto(base + "/modules/templates/simulateur" + ("#en" if en else ""), wait_until="networkidle")
    panel = page.locator(".doc-page")
    submit = panel.get_by_role("button", name="Create from template" if en else "Créer à partir du modèle", exact=True)
    alert = panel.get_by_role("alert")
    downloads = []
    page.on("download", lambda item: downloads.append(item.suggested_filename))

    def select(label, title, *values):
        panel.locator('[role=button][aria-expanded]').first.click()
        page.get_by_role("option", name=label, exact=True).click()
        inputs = panel.locator("input,textarea")
        expect(inputs).to_have_count(4)
        for i, value in enumerate((title, *values)):
            inputs.nth(i).fill(value)
        return inputs.last

    def receive(filename):
        with page.expect_download() as result:
            submit.click()
        item = result.value
        assert item.suggested_filename == filename
        expect(panel.get_by_role("status").filter(has_text="Download started" if en else "Téléchargement lancé")).to_be_visible()
        data = Path(item.path()).read_bytes()
        if capture:
            capture(filename, data)
        return data

    amount = select("Monthly report" if en else "Rapport mensuel", "État", "Mars", "A & B <C>", "")
    submit.click()
    expect(alert).to_contain_text("Actual revenue" if en else "CA réalisé")
    amount.fill("-1250,50")
    failures = [
        (503, "text/plain", "Unavailable", {}),
        (200, "text/html", "<p>Login</p>", {}),
        (200, "text/html", "", {"Content-Disposition": "attachment; filename=empty.html"}),
        (200, "application/json", "{}", {"Content-Disposition": "attachment; filename=bad.html"}),
    ]
    for code, mime, body, headers in (failures if inject_errors else []):
        def fail(route):
            route.fulfill(status=code, content_type=mime, body=body, headers=headers)

        # The installed PWA forwards POST through its service worker. Page routes
        # miss those requests. Intercept the context and verify the actual response.
        page.context.route("**/api/templates", fail)
        try:
            with page.expect_response("**/api/templates") as response:
                submit.click()
            assert response.value.status == code
            assert response.value.body() == body.encode()
            expect(alert).to_contain_text("Retry" if en else "Réessaie")
            expect(submit).to_be_enabled()
            expect(amount).to_have_value("-1250,50")
            expect(panel.get_by_role("status").filter(has_text="Download started" if en else "Téléchargement lancé")).to_have_count(0)
        finally:
            page.context.unroute("**/api/templates", fail)
    assert not downloads
    report = receive("État.html").decode().replace("\u202f", " ").replace("\xa0", " ")
    assert "A &amp; B &lt;C&gt;" in report and "Mars" in report
    assert ("-€1,250.50" if en else "-1 250,50 €") in report
    deadline = select("Project sheet" if en else "Fiche projet", "Suivi", "Atlas", "Camille", "29/02/2027")
    submit.click()
    expect(alert).to_contain_text("Deadline" if en else "Date limite")
    deadline.fill("29/02/2028")
    sheet = receive("Suivi.html").decode()
    assert "Atlas" in sheet and "29/02/2028" in sheet and "Mars" not in sheet
    select("Email template" if en else "Email type", "Courrier", "qa@example.test", "Échéance", "Étape 1\nÉtape 2")
    draft = BytesParser(policy=policy.default).parsebytes(receive("Courrier.eml"))
    assert draft["X-Unsent"] == "1" and draft["To"] == "qa@example.test"
    assert draft["Subject"] == "Échéance"
    assert draft.get_content().splitlines() == ["Étape 1", "Étape 2"]
    assert downloads == ["État.html", "Suivi.html", "Courrier.eml"]
    print("Document journey passed templates" if inject_errors else "Live template downloads passed", page.viewport_size["width"], "en" if en else "fr", flush=True)


def wiki(page, base, en=False, capture=None):
    url = base + "/modules/wiki/simulateur" + ("#en" if en else "")
    page.goto(url, wait_until="networkidle")
    editor = page.locator(".doc-page textarea")
    preview = page.locator(".wiki-sandbox-preview")
    reset = page.get_by_role("button", name="Reset the content" if en else "Réinitialiser le contenu")
    transfer = page.get_by_role("button", name="Create an article from this content" if en else "Créer un article depuis ce contenu")
    original = editor.input_value()
    editor.fill("   ")
    expect(transfer).to_be_disabled()
    text = "# Chronologie\n\n**Étape 1**\n\nÉtape 2"
    editor.fill(text)
    page.once("dialog", lambda dialog: dialog.dismiss())
    reset.click()
    expect(editor).to_have_value(text)
    page.once("dialog", lambda dialog: dialog.accept())
    reset.click()
    expect(editor).to_have_value(original)
    editor.fill(text)
    expect(preview.locator("h1")).to_have_text("Chronologie")
    expect(preview.locator("strong")).to_have_text("Étape 1")
    for mode in ("quota", "ignored"):
        page.evaluate("""mode => {
          const real = Storage.prototype.setItem;
          Storage.prototype.setItem = function(key, value) {
            if (this === sessionStorage && key === "wiki-sandbox-content") {
              if (mode === "quota") throw new DOMException("Test", "QuotaExceededError");
              return;
            }
            return real.call(this, key, value);
          };
          window.restoreStorage = () => { Storage.prototype.setItem = real; };
        }""", mode)
        try:
            if mode == "ignored":
                editor.fill(text + " !")
                editor.fill(text)
                expect(page.locator(".doc-page [role=alert]")).to_have_count(0)
            transfer.click()
            expect(page.locator(".doc-page [role=alert]")).to_contain_text("Transfer failed" if en else "transfert a échoué")
            expect(editor).to_have_value(text)
            assert page.url == url
        finally:
            page.evaluate("window.restoreStorage()")
    transfer.click()
    target = page.locator("form").filter(has=page.locator("textarea"))
    expect(target.locator("textarea")).to_have_value(text)
    expect(target.locator("input").first).to_have_value("Chronologie")
    assert page.evaluate("sessionStorage.getItem('wiki-sandbox-content')") is None
    if capture:
        capture("article")
    print("Document journey passed wiki", page.viewport_size["width"], "en" if en else "fr", flush=True)


def check_documents(browser, origin):
    for width in (390, 1440):
        # Keep the real PWA path for all downloads. Isolate only the fault
        # injection pass so it also works on older Playwright service workers.
        for case, inject in ((templates, False), (templates, True), (wiki, False)):
            page = browser.new_page(
                locale="fr-FR", viewport={"width": width, "height": 900},
                service_workers="block" if inject else "allow",
            )
            try:
                page.set_default_timeout(10000)
                if case is templates:
                    templates(page, origin, inject_errors=inject)
                else:
                    wiki(page, origin)
            finally:
                page.close()

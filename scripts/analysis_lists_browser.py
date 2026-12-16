"""Read the installed analysis fixtures. Inject only the first failed GET on each screen."""
from playwright.sync_api import expect


def exercise(page, origin, doc_id, contract_id, en=False, capture=None):
    def visit(path, endpoint):
        pattern = origin + "/api/" + endpoint + "*"

        def fail(route):
            route.fulfill(status=503, json={"error": "unavailable"})

        page.route(pattern, fail)
        try:
            page.goto(origin + "/modules/" + path + ("#en" if en else ""))
            expect(page.locator(".doc-page [role=alert]")).to_contain_text(
                "Could not load" if en else "Impossible de charger"
            )
            expect(page.locator(".documents-empty, .contracts-stats, .contracts-page .empty-title")).to_have_count(0)
            if capture:
                capture(path.replace("/", "-") + "-error")
        finally:
            page.unroute(pattern, fail)
        page.locator(".doc-page").get_by_role("button", name="Retry" if en else "Réessayer", exact=True).click()

    def search(panel, filename):
        field = panel.locator('input[type="search"]').first
        expect(panel.get_by_text(filename, exact=True).first).to_be_visible()
        field.fill("missing-qa-451")
        expect(panel.get_by_text("No results" if en else "Aucun résultat", exact=True)).to_be_visible()
        expect(panel.get_by_text(filename, exact=True)).to_have_count(0)
        field.fill("sAPHir")
        expect(panel.get_by_text(filename, exact=True).first).to_be_visible()
        expect(panel.locator("[role=alert]")).to_have_count(0)

    width = page.viewport_size["width"]
    language = "en" if en else "fr"
    visit("documents", "documents")
    docs = page.locator(".documents-page")
    search(docs, "bordereau.pdf")
    if capture:
        capture("documents")
    docs.get_by_text("bordereau.pdf", exact=True).first.click()
    page.wait_for_url(origin + "/modules/documents/" + doc_id)
    expect(page.get_by_text("Bon de livraison Saphir.", exact=True).first).to_be_visible()
    print("Analysis journey passed documents", width, language, flush=True)

    visit("contracts", "contracts")
    panel = page.locator(".contracts-page")
    search(panel, "saphir.txt")
    panel.locator(".contracts-search").fill("")
    panel.locator(".contracts-filters [aria-expanded]").first.click()
    page.get_by_role("option", name="License / SaaS" if en else "Licence / SaaS", exact=True).click()
    expect(panel.get_by_text("No results" if en else "Aucun résultat", exact=True)).to_be_visible()
    expect(panel.locator('[data-stat="total"]')).to_have_text("0")
    panel.get_by_role("button", name="Import a contract" if en else "Importer un contrat", exact=True).click()
    options = page.locator(".import-modal-body select option")
    assert options.evaluate_all("opts => opts.map(opt => opt.value)") == ["supplier", "cgv", "other"]
    if capture:
        capture("import")
    page.locator(".import-modal-header button").click()
    panel.locator(".contracts-filters [aria-expanded]").first.click()
    page.get_by_role("option", name="All types" if en else "Tous les types", exact=True).click()
    expect(panel.get_by_text("saphir.txt", exact=True).first).to_be_visible()
    if capture:
        capture("contracts")

    visit("contracts/simulateur", "contracts")
    row = page.locator(".doc-page li").filter(has_text="saphir.txt")
    expect(row).to_have_count(1)
    if capture:
        capture("demo")
    row.get_by_role("button").click()
    page.wait_for_url(origin + "/modules/contracts/" + contract_id)
    expect(page.get_by_text("Livraison de capteurs.", exact=True).first).to_be_visible()
    print("Analysis journey passed contracts", width, language, flush=True)


def check_analysis_lists(browser, http, origin, doc_id, contract_id):
    for width in (390, 1440):
        page = browser.new_page(locale="fr-FR", viewport={"width": width, "height": 900}, service_workers="block")
        page.set_default_timeout(12000)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        try:
            page.context.add_cookies([{"name": c.name, "value": c.value, "url": origin} for c in http.cookies])
            exercise(page, origin, doc_id, contract_id)
            assert not errors, errors
        finally:
            page.close()

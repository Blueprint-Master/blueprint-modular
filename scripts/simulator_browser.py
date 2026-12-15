"""Exercise the local simulators. No service credentials or external endpoints."""
from playwright.sync_api import expect


def button(scope, name):
    return scope.get_by_role("button", name=name, exact=True)


def choose(page, value):
    page.locator(".doc-page [role=button][aria-expanded]").first.click()
    page.get_by_role("option").filter(has_text=value).click()


def calendrier(page, t, capture):
    def create(title, time, invalid_first=False):
        button(page, t("+ Nouvel événement", "+ New event")).click()
        form = page.get_by_role("dialog").locator("form")
        form.locator("input").first.fill(title)
        form.locator("#eventFrom").fill("2031-02-05")
        form.locator("#eventTime").fill(time)
        minutes = form.locator('input[type="number"]')
        submit = button(form, t("Créer", "Create"))
        if invalid_first:
            minutes.fill("0")
            submit.click()
            expect(form.get_by_role("alert")).to_be_visible()
            expect(event(title)).to_have_count(0)
        minutes.fill("45")
        submit.click()
        expect(form).to_have_count(0)
        expect(event(title)).to_be_visible()

    def event(title):
        return page.locator(".doc-page button").filter(has_text=title)

    def remove(title):
        event(title).click()
        detail = page.get_by_role("dialog")
        expect(detail).to_contain_text(title)
        expect(detail).to_contain_text("45 min")
        button(detail, t("Supprimer", "Delete")).click()
        expect(event(title)).to_have_count(0)

    create("QA Aube", "06:15", True)
    create("QA Relève", "06:20")
    capture("week", event("QA Aube"))
    remove("QA Aube")
    button(page, t("Jour", "Day")).click()
    expect(event("QA Relève")).to_be_visible()
    create("QA Nuit", "23:55")
    capture("late", event("QA Nuit"))
    remove("QA Nuit")
    remove("QA Relève")


def commentaires(page, t, capture):
    button(page, "Annotation").first.click()
    button(page, t("Blocage", "Blocker")).last.click()
    field = page.locator(".doc-page textarea")
    field.fill("   ")
    expect(button(page, t("Envoyer", "Send"))).to_be_disabled()
    field.fill("QA Chronologie")
    field.press("Control+Enter")
    row = page.locator(".doc-page [role=article]").filter(has_text="QA Chronologie")
    expect(row).to_have_count(1)
    expect(button(page, t("Tous", "All"))).to_have_attribute("aria-pressed", "true")
    edit = button(row, t("Modifier", "Edit"))
    expect(edit.locator("..")).to_have_css("opacity", "1")
    edit.press("Enter")
    # The paragraph is replaced by a textarea in edit mode.
    editor = page.locator(".doc-page [role=article]").filter(has=page.locator("textarea"))
    editor.locator("textarea").fill(" ")
    save = button(editor, t("Enregistrer", "Save"))
    expect(save).to_be_disabled()
    editor.locator("textarea").fill("QA Chronologie v2")
    save.click()
    expect(row).to_contain_text("QA Chronologie v2")
    resolve = button(row, t("Marquer résolu", "Mark resolved"))
    resolve.click()
    expect(row).to_contain_text(t("Résolu", "Resolved"))
    expect(resolve).to_have_count(0)
    capture("resolved", row)
    button(row, t("Supprimer", "Delete")).click()
    expect(row).to_have_count(0)


def skeleton(page, t, capture):
    preview = page.locator('.bpm-skeleton-container[aria-busy="true"]')
    sliders = page.locator(".doc-page input[type=range]")
    rows = preview.locator(":scope > div:nth-child(n+4)")
    choose(page, "bpm.skeleton_list")
    sliders.first.press("End")
    sliders.last.press("End")
    expect(rows).to_have_count(20)
    expect(rows.last.locator(".bpm-skeleton")).to_have_count(6)
    choose(page, "bpm.skeleton_dashboard")
    expect(sliders.last).to_have_value("5")
    expect(page.locator(".doc-page .bpm-slider-value").last).to_have_text("5")
    table = preview.locator(":scope > div:last-child > div:not(:first-child)")
    expect(table).to_have_count(5)
    sliders.last.press("End")
    expect(table).to_have_count(15)
    choose(page, "bpm.skeleton_list")
    expect(sliders.first).to_have_value("20")
    expect(rows).to_have_count(20)
    expect(rows.last.locator(".bpm-skeleton")).to_have_count(6)
    capture("list", preview)


def webhooks(page, t, capture):
    target = "HTTPS://example.test.:8443/events?case=one"
    choose(page, "commande.creee")
    field = page.get_by_placeholder(t("https://votre-app.fr/webhooks", "https://your-app.com/webhooks"))
    submit = button(page, t("Créer le webhook", "Create webhook"))
    tables = page.locator(".doc-page table")
    expect(tables).to_have_count(2)
    configured = tables.first.locator("tbody tr")
    history = tables.last.locator("tbody tr")
    before = [table.inner_text() for table in tables.all()]
    for url in ("http://example.test", "https://localhost/a.b", "https://example.test:99999",
                "https://ex ample.test", "https://demo@example.test", "https://-start.example/abc"):
        field.fill(url)
        submit.click()
        expect(page.locator(".doc-page [role=alert]")).to_be_visible()
        expect(field).to_have_value(url)
        assert before == [table.inner_text() for table in tables.all()]
    field.fill(target)
    submit.click()
    row = configured.filter(has_text=target)
    log = history.filter(has_text=target)
    expect(row).to_have_count(1)
    expect(log).to_have_count(1)
    button(row, t("Suspendre", "Suspend")).click()
    button(row, t("Activer", "Resume")).click()
    button(row, t("Tester", "Test")).click()
    expect(log).to_have_count(2)
    expect(page.locator(".doc-page [role=status]").filter(has_text="HTTP 200")).to_be_visible()
    expect(page.locator(".bpm-toast").filter(has_text=target)).to_have_count(0)
    capture("tested", row)
    delete = t("Supprimer", "Delete")
    button(row, delete).click()
    button(page.get_by_role("dialog"), delete).click()
    expect(row).to_have_count(0)
    expect(log).to_have_count(2)


SCENARIOS = (calendrier, commentaires, skeleton, webhooks)


def exercise(page, scenario, url, english=False, capture=lambda name, item: None):
    page.goto(url, wait_until="networkidle")
    scenario(page, lambda fr, en: en if english else fr, capture)
    print("Simulator passed", scenario.__name__, page.viewport_size["width"],
          "en" if english else "fr", flush=True)


def check_simulators(context, base):
    for width in (390, 1440):
        page = context.new_page()
        page.set_viewport_size({"width": width, "height": 900})
        page.set_default_timeout(10000)
        try:
            for scenario in SCENARIOS:
                exercise(page, scenario, f"{base}/modules/{scenario.__name__}/simulateur")
        finally:
            page.close()

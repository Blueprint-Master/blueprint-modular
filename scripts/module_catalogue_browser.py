"""Browser acceptance tests for the sample interactions provided in the installed catalogue."""
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright


def check_interactions(page, base):
    from booking_workflow_browser import check_journeys
    check_journeys(page.context, base)

    def visit(name, suffix='/simulateur'):
        page.goto(base + '/modules/' + name + suffix, wait_until='networkidle')

    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def choose(name):
        page.get_by_role('option', name=name, exact=True).click()

    def download(button):
        with page.expect_download() as result:
            button.click()
        return Path(result.value.path()).read_text(encoding='utf-8-sig')

    def reports():
        visit('rapports')
        button('Choisir un modèle').click()
        choose("Chiffre d'affaires mensuel")
        button('Générer').click()
        text = download(button('Télécharger CSV').first)
        assert len(text.splitlines()) >= 12 and '2025' in text

    def references():
        visit('referentiels')
        page.get_by_placeholder('EUR', exact=True).fill('QAT')
        page.get_by_placeholder('Libellé affiché dans les formulaires').fill('Unité de recette')
        page.get_by_placeholder('€', exact=True).fill('Q')
        page.get_by_placeholder('2', exact=True).fill('2')
        button("Ajouter l'entrée").click()
        page.get_by_placeholder('ex. EUR, Euro…').fill('QAT')
        expect(page.get_by_role('row').filter(has_text='Unité de recette')).to_be_visible()
        assert 'QAT' in download(button('Exporter en CSV'))

    def dashboard():
        visit('tableaux-de-bord')
        button('Personnaliser').click()
        initial_count = button('Masquer').count()
        button('Masquer').first.click()
        page.reload(wait_until='networkidle')
        button('Personnaliser').click()
        expect(button('Masquer')).to_have_count(initial_count - 1)

    def watch_source():
        visit('veille', '')
        page.get_by_role('tab', name='Simulateur').click()
        page.get_by_placeholder('Ex. Veille concurrentielle — secteur X').fill('Veille recette')
        button('Ajouter').click()
        expect(page.get_by_role('row').filter(has_text='Veille recette')).to_be_visible()

    def audit():
        visit('audit-log')
        page.get_by_placeholder('Acteur, entité, détail…').fill('xyz-nonexistent-test')
        expect(page.get_by_role('button', name=re.compile('Exporter en CSV'))).to_be_disabled()
        page.get_by_placeholder('Acteur, entité, détail…').fill('')
        assert len(download(page.get_by_role('button', name=re.compile('Exporter en CSV'))).splitlines()) == 33

    def targeted_notifications():
        visit('notifications-ciblees')
        initial_count = button('Activer').count()
        button('Dupliquer').first.click()
        expect(button('Activer')).to_have_count(initial_count + 1)
        button('Activer').first.click()
        expect(button('Activer')).to_have_count(initial_count)

    def tasks():
        visit('taches')
        button('Démarrer').first.click()
        expect(button('En cours (4)')).to_be_visible()
        button('Terminer').first.click()
        expect(button('Terminé (2)')).to_be_visible()

    def connectors():
        visit('connecteurs')
        row = page.get_by_role('row').filter(has=button('Corriger'))
        expect(row).to_have_count(1)
        row.get_by_role('button', name='Corriger').click()
        page.get_by_placeholder('ex. bpm_reader_v2').fill('svc-recette')
        button("Enregistrer l'identifiant").click()
        expect(button('Corriger')).to_have_count(0)

    def languages():
        visit('multi-langue')
        button('EN — English').click()
        expect(button('Confirm order')).to_be_visible()

    def themes():
        visit('themes')
        page.get_by_role('button', name=re.compile('^ACME Corp')).click()
        theme_config = json.loads(download(button('Exporter JSON')))
        assert '#e11d48' in json.dumps(theme_config)

    def products():
        visit('catalogue-produits')
        button('Nouveau produit').click()
        page.get_by_placeholder('Ex. : Fauteuil Bergen').fill('Chaise recette')
        page.get_by_placeholder('Ex. : 129.90').fill('12')
        page.get_by_placeholder('Ex. : 10').fill('2')
        button('Créer le produit').click()
        row = page.get_by_role('row').filter(has_text='Chaise recette')
        expect(row).to_be_visible()
        row.get_by_role('button', name='Fiche').click()
        button('+1 stock').click()
        expect(button('−1 stock')).to_be_enabled()

    def quotes():
        visit('devis-facturation')
        button('Nouveau devis').click()
        page.get_by_placeholder('Ex. Initech SARL').fill('Atelier Modular')
        button('Créer le devis').click()
        page.get_by_placeholder('Ex. Atelier de cadrage (jour)').fill('Prestation QA')
        page.get_by_placeholder('0,00').fill('100')
        button('Ajouter la ligne').click()
        expect(page.get_by_role('row').filter(has_text='Prestation QA')).to_be_visible()
        button('Envoyer au client').click()
        button('Marquer payé').click()
        expect(button('Ajouter la ligne')).to_be_disabled()

    def forms():
        visit('formulaire-dynamique')
        button('Choisir le type de demande').click()
        choose('Achat de matériel')
        button('Choisir une catégorie').click()
        choose('Mobilier')
        page.get_by_placeholder('0', exact=True).fill('1300')
        page.get_by_placeholder('Matériel demandé, quantité, usage prévu…').fill('Deux bureaux')
        button('Soumettre la demande').click()
        assert page.get_by_text(re.compile('Validation directeur')).count() >= 1
    from module_local_browser import verify_local_modules
    verify_local_modules(page.context.browser, base)

    scenarios = (
        reports, references, dashboard, watch_source, audit, targeted_notifications,
        tasks, connectors, languages, themes, products, quotes, forms,
    )
    def run_samples():
        for scenario in scenarios:
            scenario()
            print(f"Browser interaction passed: {scenario.__name__} {page.viewport_size['width']}", flush=True)

    run_samples()
    original = page
    # Keep browser storage isolated between repetitions of the same scenarios.
    for width in (390, 1440):
        with original.context.browser.new_context(
            locale="fr-FR", timezone_id="Europe/Paris", viewport={"width": width, "height": 900}
        ) as samples:
            page = samples.new_page()
            page.set_default_timeout(10000)
            run_samples()
    page = original
    from simulator_browser import check_simulators
    check_simulators(page.context, base)


def verify(origin):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ["MODULAR_TEST_CHROMIUM"])
        try:
            from document_browser import check_documents
            check_documents(browser, origin)

            context = browser.new_context(locale="fr-FR", timezone_id="Europe/Paris")
            page = context.new_page()
            page.set_default_timeout(10000)
            check_interactions(page, origin)
            for width in (390, 1440):
                tab = context.new_page()
                tab.set_viewport_size({"width": width, "height": 900})
                tab.set_default_timeout(10000)
                check_scheduled_exports(tab, origin + "/modules/export-planifie/simulateur")
                tab.close()
        finally:
            browser.close()


def check_scheduled_exports(page, url, english=False, capture=None):
    """Simulation only. Fix the device clock in the Europe/Paris browser context."""
    from datetime import datetime

    def clock(value):
        page.clock.set_fixed_time(datetime.fromisoformat(value + "+02:00"))

    def t(fr, en):
        return en if english else fr

    def action(label, scope=page):
        scope.get_by_role("button", name=label, exact=True).click()

    def schedule(address):
        return page.locator("tbody tr, ul[aria-label] > li").filter(has_text=address)

    def due(row, value):
        expect(row.locator("time")).to_have_attribute("datetime", value + "Z")

    clock("2026-06-01T07:30:00")
    page.goto(url, wait_until="networkidle")
    due(schedule("dir.commerciale@acme.fr"), "2026-06-01T06:00:00.000")
    due(schedule("daf@acme.fr"), "2026-06-02T04:30:00.000")
    expect(schedule("rh@acme.fr").locator("time")).to_have_count(0)
    action(t("Choisir un rapport", "Choose a report"))
    page.get_by_role("option", name=t("Qualité — non-conformités", "Quality — non-conformities")).click()
    field = page.get_by_placeholder("daf@acme.fr, direction@acme.fr")
    field.fill("invalid")
    create = t("Planifier l'export", "Schedule export")
    action(create)
    expect(page.get_by_role("alert").filter(has_text="invalid")).to_be_visible()
    expect(schedule("invalid")).to_have_count(0)
    field.fill("qa@example.test")
    action(create)
    row = schedule("qa@example.test")
    due(row, "2026-06-01T06:00:00.000")
    if capture:
        capture("created", row)
    pause, resume = t("Suspendre", "Pause"), t("Reprendre", "Resume")
    clock("2026-06-01T07:31:00")
    action(pause, row)
    expect(row.locator("time")).to_have_count(0)
    clock("2026-06-05T19:00:00")
    action(resume, row)
    due(row, "2026-06-08T06:00:00.000")
    due(schedule("daf@acme.fr"), "2026-06-08T04:30:00.000")
    clock("2026-06-05T19:01:00")
    action(t("Envoyer", "Send"), row)
    expect(row).to_contain_text(t("à l'instant", "just now"))
    due(row, "2026-06-08T06:00:00.000")
    delete = t("Supprimer", "Delete")
    action(delete, row)
    dialog = page.get_by_role("dialog")
    action(t("Annuler", "Cancel"), dialog)
    expect(dialog).to_have_count(0)
    due(row, "2026-06-08T06:00:00.000")
    clock("2026-06-05T19:02:00")
    action(delete, row)
    action(delete, dialog)
    expect(row).to_have_count(0)
    clock("2026-06-05T19:03:00")
    hr = schedule("rh@acme.fr")
    action(resume, hr)
    due(hr, "2026-07-01T06:00:00.000")
    if capture:
        capture("resumed", hr)
    print("Scheduled export simulation passed", page.viewport_size, "en" if english else "fr", flush=True)

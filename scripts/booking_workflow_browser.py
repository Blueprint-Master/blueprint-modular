"""Acceptance checks on local sample data only. No bookings or remote actions."""
import re
from datetime import datetime, timezone

from playwright.sync_api import expect


def check_booking(page, url, english=False, capture=None, fixed=True):
    def tr(fr, en):
        return en if english else fr

    def button(name, scope=page):
        return scope.get_by_role("button", name=name, exact=True)

    def choose(old, new):
        button(old).click()
        page.get_by_role("option", name=new, exact=True).click()

    def room(old, new):
        picker = page.get_by_role("combobox", name=tr("Ressource", "Resource"), exact=True)
        expect(picker.locator("option:checked")).to_have_text(old)
        picker.select_option(label=new)
        expect(picker.locator("option:checked")).to_have_text(new)

    if fixed:
        page.clock.set_fixed_time(datetime(2026, 6, 15, 8, tzinfo=timezone.utc))
    page.goto(url, wait_until="networkidle")
    dialog = page.get_by_role("dialog")
    metrics = page.locator(".bpm-metric")
    expect(metrics).to_have_count(3)
    hugo = tr("Salle Hugo", "Hugo Room")
    colette = tr("Salle Colette", "Colette Room")
    tie = tr("Ex æquo", "Tie")
    start = tr("Réserver le créneau ", "Book the ")
    monday = tr("Lundi 15", "Monday 15")
    tuesday = tr("Mardi 16", "Tuesday 16")
    one = tr("1 heure", "1 hour")
    two = tr("2 heures", "2 hours")
    confirm = tr("Confirmer la réservation", "Confirm booking")
    cancel = tr("Annuler la réservation", "Cancel booking")
    keep = tr("Conserver", "Keep")

    def book(day, hour):
        picker = page.get_by_role("combobox", name=tr("Jour", "Day"), exact=True)
        if picker.is_visible():
            picker.select_option(label=day)
        slot = button(f"{start}{day} {hour}:00 – {hour+1}:00" + (" slot" if english else ""))
        slot.click()
        expect(dialog).to_be_visible()

    def detail(title):
        return page.get_by_role("button", name=re.compile(
            "^" + tr("Détail de la réservation ", "Booking details for ") + title))

    def state(key, count, rate, leader):
        if capture:
            capture(key, metrics)
        expect(metrics.nth(0).get_by_text(str(count), exact=True)).to_be_visible()
        expect(metrics.nth(1).get_by_text(str(rate) + tr(" %", "%"), exact=True)).to_be_visible()
        expect(metrics.nth(2).get_by_text(leader, exact=True)).to_be_visible()
        if page.viewport_size["width"] <= 390:
            expect(page.get_by_role("combobox", name=tr("Jour", "Day"), exact=True)).to_be_visible()
            assert metrics.evaluate_all("ms => ms.every(m => m.getBoundingClientRect().right <= innerWidth)")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    def cancel_request(title, accept):
        detail(title).last.click()
        button(cancel, dialog).click()
        expect(button(keep, dialog)).to_be_visible()
        button(cancel if accept else keep, dialog).click()
        expect(dialog).to_have_count(0)

    def slots():
        return page.get_by_role("button", name=re.compile(
            "^(Book the |Booking details for |Réserver le créneau |Détail de la réservation )"))

    state("A", 11, 11, tie)
    picker = page.get_by_role("combobox", name=tr("Jour", "Day"), exact=True)
    if picker.is_visible():
        for day in (1, 2, 3, 4, 0):
            picker.select_option(value=str(day))
            expect(slots()).to_have_count(9)
            assert slots().evaluate_all("bs => bs.every(b => b.getBoundingClientRect().right <= innerWidth)")
    else:
        expect(slots()).to_have_count(45)
    detail(tr("Comité de direction", "Executive committee")).last.click()
    expect(dialog).to_contain_text(tr("consultation seule", "read only"))
    expect(button(cancel, dialog)).to_have_count(0)
    page.keyboard.press("Escape")
    expect(dialog).to_have_count(0)
    title = dialog.locator("input").first
    for hour, error in [(13, tr("déjà occupé", "already booked")), (17, tr("en dehors", "outside"))]:
        book(tuesday, hour)
        title.fill("Correction")
        choose(one, two)
        button(confirm, dialog).click()
        expect(dialog.get_by_role("alert")).to_contain_text(error)
        choose(two, one)
        expect(title).to_have_value("Correction")
        expect(dialog.get_by_role("alert")).to_have_count(0)
        button(tr("Annuler", "Cancel"), dialog).click()
        expect(metrics.first).to_contain_text("11")

    book(monday, 11)
    title.fill("  ")
    button(confirm, dialog).click()
    expect(dialog.get_by_role("alert")).to_contain_text(tr("requis", "required"))
    title.fill("Alpha")
    button(confirm, dialog).click()
    expect(detail("Alpha")).to_have_count(1)
    state("B", 12, 13, hugo)
    room(hugo, colette)
    book(monday, 12)
    title.fill("Bravo")
    choose(one, two)
    button(confirm, dialog).click()
    expect(detail("Bravo")).to_have_count(2)
    state("C", 13, 16, tie)
    room(colette, hugo)
    cancel_request("Alpha", False)
    expect(detail("Alpha")).to_have_count(1)
    expect(metrics.first).to_contain_text("13")
    cancel_request("Alpha", True)
    expect(detail("Alpha")).to_have_count(0)
    room(hugo, colette)
    state("D", 12, 16, colette)
    expect(detail("Bravo")).to_have_count(2)
    cancel_request("Bravo", True)
    expect(detail("Bravo")).to_have_count(0)
    state("E", 11, 11, tie)
    print("Room booking passed", page.viewport_size, "en" if english else "fr", fixed, flush=True)


def check_workflow(page, url, english=False):
    page.goto(url, wait_until="networkidle")
    actions = ("Validate", "Archive", "Reset (demo)") if english else ("Valider", "Archiver", "Réinitialiser (démo)")
    statuses = ("Draft", "Validated", "Archived") if english else ("Brouillon", "Validé", "Archivé")
    entries = page.get_by_role("listitem").filter(has_text="→")
    for step, (index, length) in enumerate([(1, 1), (2, 2), (0, 0), (1, 1), (2, 2)]):
        for i, label in enumerate(actions):
            expect(page.get_by_role("button", name=label, exact=True)).to_have_count(int(index == i))
        expect(page.get_by_text(statuses[index], exact=True).first).to_be_visible()
        expect(entries).to_have_count(length)
        if length:
            expect(entries.last).to_contain_text(statuses[index-1].lower() + " → " + statuses[index].lower())
            expect(entries.last).to_contain_text("Alice" if step == 0 else ("You" if english else "Vous"))
        if step < 4:
            page.get_by_role("button", name=actions[index], exact=True).click()
    print("Workflow history passed", page.viewport_size, "en" if english else "fr", flush=True)


def check_journeys(context, origin):
    for width in (390, 1440):
        for scenario, slug in ((check_booking, "reservation-creneaux"), (check_workflow, "workflow")):
            tab = context.new_page()
            try:
                tab.set_viewport_size({"width": width, "height": 900})
                tab.set_default_timeout(10000)
                scenario(tab, origin + "/modules/" + slug + "/simulateur")
            finally:
                tab.close()

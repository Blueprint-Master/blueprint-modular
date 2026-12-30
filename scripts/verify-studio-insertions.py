"""Use the built editor over loopback. Select actual library entries and edit their titles."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def measure_assistant_format(browser, host, capture=None):
    results = []
    for width in (245, 320, 390, 1440):
        page = browser.new_page(viewport={"width": width, "height": 900})
        try:
            page.goto(host + "/atelier/?assistant=1")
            page.evaluate("document.fonts.ready")
            dialog = page.get_by_role("dialog", name="Composer avec une IA")
            field = dialog.get_by_role("combobox", name="Format du plan")
            field.wait_for()
            targets = field.locator("option").evaluate_all("options => options.map(o => o.value)")
            assert targets == ["site", "app", "desktop", "extension"], targets
            for target in targets:
                field.select_option(target)
                spacing = field.evaluate("""select => {
                    const css = getComputedStyle(select);
                    const canvas = document.createElement('canvas').getContext('2d');
                    canvas.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
                    canvas.letterSpacing = css.letterSpacing === 'normal' ? '0px' : css.letterSpacing;
                    const box = select.getBoundingClientRect();
                    const arrow = select.parentElement.querySelector('svg').getBoundingClientRect();
                    const label = select.selectedOptions[0].textContent;
                    const right = box.left + parseFloat(css.borderLeftWidth) +
                        parseFloat(css.paddingLeft) + canvas.measureText(label).width;
                    return { label, chevronGap: arrow.left - right, height: box.height,
                             viewport: box.left >= 0 && box.right <= innerWidth,
                             noPageOverflow: document.documentElement.scrollWidth <= innerWidth };
                }""")
                results.append(dict(width=width, target=target, **spacing))
                if capture:
                    capture(page, width, target)
            field.focus()
            field.press("Home")
            assert field.input_value() == "site", (width, "Home")
            field.press("End")
            assert field.input_value() == "extension", (width, "End")
            dialog.get_by_role("button", name="Essayer un exemple").click()
            plan = json.loads(dialog.get_by_label("Plan JSON de l’assistant").input_value())
            assert plan["target"] == "extension", (width, plan["target"])
        finally:
            page.close()
    return results


def verify_palette(options, names, width):
    labels = options.locator("small").all_text_contents()
    refs = [label for label in labels if label.startswith("bpm.")]
    assert sorted(refs) == sorted(names), (width, refs)
    # The 39 Studio-only tools are counted separately from the Core catalogue.
    assert len(labels) == options.count() == len(names) + 39
    icons = options.evaluate_all("buttons => buttons.map(b => b.querySelector('svg')?.innerHTML)")
    assert all(icons) and len(set(icons)) == len(labels), (width, "missing or repeated icon")


def verify_model_handoff(browser, host):
    """Use actual nested documents, not the editor's size or colour labels."""
    context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(10000)
    try:
        # Stand in for the site, served separately from this static build.
        page.goto(host + "/atelier/index.html?showcase=site")
        page.set_content('<iframe src="/atelier/index.html?showcase=site" width="360" height="420"></iframe>')
        outer = page.frame_locator("iframe")
        product = outer.frame_locator("iframe")
        product.locator(".watch").wait_for()
        assert product.locator(".watch").evaluate("""el => {
            const rect = el.getBoundingClientRect();
            return rect.y >= 0 && rect.bottom <= el.ownerDocument.defaultView.innerHeight;
        }""")
        page.evaluate("""() => document.querySelector("iframe").contentWindow.postMessage(
            {type:"modular:palette",name:"Minuit"}, location.origin)""")
        product.locator('html[data-theme="dark"]').wait_for()
        product.get_by_role("button", name="Ouvrir le cadran").click()
        product.locator('.focus .watch').wait_for()
        assert product.locator("html").get_attribute("data-theme") == "dark"
        page.goto(host + "/atelier/index.html?model=site&palette=Minuit")
        page.get_by_role("button", name="Créer une copie").click()
        frame = page.locator(".desk iframe")
        page.frame_locator(".desk iframe").locator('html[data-theme="dark"]').wait_for()
        page.get_by_label("Tablette", exact=True).click()
        page.get_by_text("Taille réelle", exact=True).wait_for()
        assert frame.evaluate("el => el.contentWindow.innerWidth") == 768
        assert frame.evaluate("el => el.getBoundingClientRect().width <= innerWidth")
        page.get_by_text("Taille réelle", exact=True).click()
        assert frame.evaluate("el => el.getBoundingClientRect().width") == 768
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.get_by_text("Ajuster", exact=True).click()
        assert frame.evaluate("el => el.contentWindow.innerWidth") == 768
        # Both entry points must restore focus even when Escape comes from
        # the product's document and the toolbar buttons are recreated.
        for trigger in (".bar .try", ".toolbar .expandPreview"):
            page.locator(trigger).press("Enter")
            page.locator(".closePreview:focus").wait_for()
            page.frame_locator(".desk iframe").locator(".word").press("Escape")
            page.locator(trigger + ":focus").wait_for()
        page.reload()
        page.frame_locator(".desk iframe").locator('html[data-theme="dark"]').wait_for()
        assert not page.locator("dialog").count()
        projects = page.evaluate("JSON.parse(localStorage.getItem('modular-ateliers-v2'))")
        assert len(projects) == 2 and projects[0]["id"] != projects[1]["id"]
        assert projects[0]["colors"][1] == "#0e2036" and projects[1]["colors"][1] == "#faf8f3"
        picker = page.locator(".screenPicker > button")
        screens = page.locator("dialog.screenList")
        # The preview is an iframe: a tap on it must close the list too.
        picker.click()
        screens.locator("[aria-current]:focus").wait_for()
        size = page.viewport_size
        page.mouse.click(size["width"] - 20, size["height"] // 2)
        screens.wait_for(state="detached")
        assert picker.locator("small").inner_text().startswith("1/")
        # The counter used to sit under the focus ring.
        assert picker.evaluate("""el => {
            const box = el.getBoundingClientRect();
            return [...el.children].every(child => {
                const r = child.getBoundingClientRect();
                return r.top >= box.top + 3 && r.bottom <= box.bottom - 3 && r.right <= box.right;
            });
        }""")
        picker.click()
        screens.locator("button").nth(1).click()
        page.frame_locator(".desk iframe").locator(".focus .watch").wait_for()
        page.reload()
        page.frame_locator(".desk iframe").locator(".focus .watch").wait_for()
        assert picker.locator("small").inner_text().startswith("2/")
        bottom = page.locator(".mobile").bounding_box()
        assert round(bottom["y"] + bottom["height"]) == page.viewport_size["height"]
        # Another tab writes a different valid snapshot while this editor is idle.
        other = page.context.new_page()
        other.goto(host + "/atelier/index.html?showcase=site")
        other.evaluate("""() => {
            const key = 'modular-ateliers-v2';
            const copy = JSON.parse(localStorage.getItem(key));
            copy[0].name = 'Autre onglet';
            localStorage.setItem(key, JSON.stringify(copy));
        }""")
        page.locator(".storageNotice").wait_for()
        with page.expect_download() as exported:
            page.locator(".storageNotice button").click()
        assert json.loads(exported.value.path().read_text(encoding="utf-8")) == projects
        other.close()
    finally:
        context.close()


def verify(browser, host, names):
    changed = {"bpm." + name for name in (
        "button", "title", "modal", "confirmModal", "drawer", "column", "grid",
        "masterDetail", "filterPanel", "codeEditor", "jsonEditor",
        "markdown", "transition", "nfcBadge", "free", "streamingText", "theme", "fab", "toast",
        "addressInput", "notificationCenter", "filePreview",
        "commandPalette", "predictiveChart", "invoiceTemplate",
        "page", "pageLayout", "tour", "galaxyView", "orbitalSystem", "solarSystem",
        "container", "treeview", "scrollContainer",
        "dataExplorer", "pivotTable",
        "decisionTree", "wizardForm", "approvalFlow", "gantt", "seatMap", "airportBoard", "exportButton",
        "signaturePad", "offlineIndicator", "topNav", "contextMenu", "commentThread", "promptInput", "alarmPanel", "modelSelector", "printLayout", "reportPage", "aircraftMarker", "flightInstruments", "audio", "video", "flightProfile", "image", "fileUploader", "relationGraph", "moonPhase", "celestialBody", "celestialScene",
        "empty", "splitView", "flowDiagram", "stateMachine",
        "orgChart", "drillDown", "machineStatus", "sensorGrid", "mapLegend", "treemap",
        "chatInterface", "aiQueryBar", "assistantPanel", "mapView", "cartographicMap", "geofence",
    )}
    assert changed <= set(names)
    errors, results = [], []
    for width in (390, 1440):
        # Chromium crashed after repeated reloads in a constrained environment.
        # Start each insertion with isolated storage and release its renderer.
        for i, name in enumerate(names):
            page = browser.new_page(viewport=dict(width=width, height=844))
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: errors.append(r.url[:100]) if
                    r.url.startswith("http") and not r.url.startswith(host + "/") else None)
            page.set_default_timeout(5000)
            page.goto(host + "/atelier/")
            if not i:
                active = page.locator('.devices button[aria-pressed="true"]')
                for hover in (False, True):
                    if hover:
                        active.hover()
                    # Wait for any CSS transitions, then compare actual rendered colours.
                    ratio = active.evaluate("""async button => {
                        await new Promise(resolve => requestAnimationFrame(resolve));
                        await Promise.all(button.getAnimations().map(anim => anim.finished));
                        const luminance = color => color.match(/[0-9.]+/g).slice(0,3)
                            .map(v => v/255)
                            .map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
                            .reduce((sum,v,i) => sum + v*[.2126,.7152,.0722][i],0);
                        const a = luminance(getComputedStyle(button.querySelector('svg')).color);
                        const b = luminance(getComputedStyle(button).backgroundColor);
                        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
                    }""")
                    assert ratio >= 3, (width, hover, ratio)
                assert page.locator('.proofBar').evaluate("""bar => {
                    const center = el => {const r = el.getBoundingClientRect(); return r.y + r.height / 2};
                    return Math.abs(center(bar.querySelector('input')) - center(bar.querySelector('button'))) <= 1;
                }""")
            if not i and width == 390:
                slider = page.locator('.proofBar input[type="range"]')
                frame = page.locator('.desk iframe')
                slider.press("Home")
                page.wait_for_function("() => document.querySelector('.desk iframe').clientWidth === 320")
                page.get_by_role("button", name="Ajuster", exact=True).click()
                page.wait_for_function("() => document.querySelector('.desk iframe').clientWidth > 320")
                assert frame.evaluate("el => el.clientWidth") == int(slider.input_value())
            page.get_by_role("button", name="Ajouter" if width == 390 else "Bibliothèque", exact=True).first.click()
            options = page.locator(".catalog button")
            if not i:
                verify_palette(options, names, width)
            options.filter(has=page.get_by_text(name, exact=True)).click()
            page.locator("code").and_(page.get_by_text(name, exact=True)).first.wait_for()
            preview = page.frame_locator('iframe[title="Produit interactif"]')
            # Portable blocks use their own key, Essentials use ui_ and metricRow uses metrics.
            key = "metrics" if name == "bpm.metricRow" else name.removeprefix("bpm.")
            block = preview.locator(f"main > section.selected:is(.{key}, .ui_{key})")
            block.wait_for()
            assert block.evaluate("e=>e.childElementCount>0 && e.offsetHeight>0"), name
            component = block.locator(f'[data-core="{name}"]')
            if "ui_" + key in block.get_attribute("class").split():
                assert component.count() == 1, (width, name)
            if name in changed:
                value = "essai-file-preview.md" if key == "filePreview" else "Essai " + name
                if key == "filePreview":
                    # The catalogue gives the filename its own explicit field;
                    # do not accidentally fill another visible control.
                    page.get_by_label("Nom du fichier", exact=True).fill(value)
                    block.get_by_role("status").filter(has_text=value).wait_for()
                else:
                    title_input = page.locator(
                        'aside.side.right input:is(:not([type]), [type="text"]):visible'
                    ).first
                    title_input.fill(value)
                    # Some bounded adapters render their configurable heading
                    # in the local wrapper rather than the Core component.
                    # AssistantPanel keeps the supplied title inside its closed
                    # drawer. Check the edited control now and the visible
                    # dialog title after the user opens it below.
                    if key == "assistantPanel":
                        assert title_input.input_value() == value
                    else:
                        block.get_by_text(value, exact=False).first.wait_for()
            if key in ("orgChart", "drillDown"):
                lines = ("Base | Pilotage | —\nCuivre | Découpe | Base" if key == "orgChart"
                         else "Centre | Quai | 7 km\nSud | Rue | 1 km")
                page.locator("textarea:visible").first.fill(lines)
                expected = "Cuivre" if key == "orgChart" else "Centre"
                component.get_by_text(expected, exact=True).first.wait_for()
            if key == "transition":
                # Editing opens the settings drawer above the preview. Close it
                # before exercising the exported component as an actual user.
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                block.get_by_role("button", name="Suivant", exact=True).click()
                block.get_by_role("status").filter(has_text="2 / 2").wait_for()
                page.wait_for_timeout(320)
                assert component.locator('[aria-busy="false"]').count() == 1
            if key == "streamingText":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                block.get_by_role("button", name="Afficher la suite", exact=True).click()
                block.get_by_role("status").filter(has_text="2 / 3").wait_for()
            if key == "theme":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                theme = component.get_by_role("combobox", name="Choisir le thème")
                theme.select_option("dark")
                assert theme.input_value() == "dark"
                assert preview.locator("html").evaluate(
                    "e => e.ownerDocument.defaultView.localStorage.getItem('bpm-theme')") == "dark"
            if key == "fab":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_role("button", name=value, exact=True).click()
                block.get_by_role("status").filter(has_text="· 1").wait_for()
            if key == "toast":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                close = component.get_by_role("button", name="Fermer")
                close.focus()
                close.press("Enter")
                block.get_by_role("status").filter(has_text="Message fermé").wait_for()
                block.get_by_role("button", name="Afficher le message").click()
                component.get_by_role("button", name="Fermer").wait_for()
            if key == "addressInput":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_role("textbox", name="Ligne 1").fill("24 rue Neuve")
                block.get_by_role("status").filter(has_text="24 rue Neuve").wait_for()
            if key == "notificationCenter":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                unread = component.locator("li").filter(has_text="Épreuve prête")
                unread.get_by_role("button", name="Marquer comme lu").click()
                block.get_by_role("status").filter(has_text="Non lues · 0 / 2").wait_for()
            if key == "filePreview":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.locator("code").filter(has_text="Ce texte est embarqué dans le projet.").wait_for()
                assert component.get_by_role("link", name="Télécharger").count() == 0
            if key == "commandPalette":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                block.get_by_role("button", name="Ouvrir la palette", exact=False).click()
                dialog = preview.get_by_role("dialog", name="Palette de commandes")
                dialog.get_by_role("option", name="Afficher le résumé", exact=False).click()
                block.get_by_role("status").filter(has_text="Commande choisie · Afficher le résumé").wait_for()
            if key == "predictiveChart":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                chart = component.locator('svg[aria-label="Prévision"]')
                chart.wait_for()
                assert chart.get_attribute("data-judgment") is None
                assert chart.locator('path[stroke-dasharray="6 4"]').count() == 1
            if key == "invoiceTemplate":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_text("Total TTC", exact=True).wait_for()
                component.get_by_text("378.00", exact=True).wait_for()
            if key == "page":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_text(value, exact=False).first.wait_for()
                component.get_by_text("aucune publication", exact=False).wait_for()
            if key == "pageLayout":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_role("button", name="Notes", exact=True).click()
                block.get_by_role("status").filter(has_text="notes").wait_for()
            if key == "tour":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_role("button", name=value, exact=True).click()
                component.get_by_role("button", name="Suiv.", exact=True).click()
                component.get_by_role("button", name="Fermer", exact=True).click()
                block.get_by_role("status").filter(has_text="Visite fermée").wait_for()
            if key == "chatInterface":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_role("textbox").fill("Message local vérifié")
                component.get_by_role("button", name="Envoyer", exact=True).click()
                component.get_by_text("Message local vérifié", exact=True).wait_for()
                block.get_by_role("status").filter(has_text="Messages locaux · 3").wait_for()
            if key == "aiQueryBar":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_role("button", name="Quel est le statut ?", exact=True).click()
                component.get_by_role("button", name="Envoyer", exact=True).click()
                component.get_by_role("status").filter(has_text="Prêt pour relecture locale.").wait_for()
            if key == "assistantPanel":
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.get_by_role("button", name="Ouvrir l'assistant Production", exact=True).click()
                dialog = component.get_by_role("dialog")
                dialog.get_by_text(value, exact=True).wait_for()
                dialog.get_by_role("button", name="Pourquoi mon TRS est-il en baisse cette semaine ?", exact=True).click()
                dialog.get_by_text("Le contexte fourni ne permet pas d’attribuer une cause.", exact=True).wait_for()
                dialog.get_by_role("button", name="Fermer", exact=True).click()
            if key in ("mapView", "cartographicMap", "geofence"):
                settings = page.locator("aside.side.right.opened")
                if settings.count():
                    settings.locator('[aria-label="Fermer le panneau"]').evaluate("button => button.click()")
                component.locator(".leaflet-container").wait_for()
                assert component.locator(".leaflet-tile-pane img").count() == 0
                assert component.locator('img[src^="http"]').count() == 0
                if key == "geofence":
                    zones = component.get_by_role("combobox", name="Zone à modifier")
                    zones.select_option("zone-b")
                    assert zones.input_value() == "zone-b"
                if key == "cartographicMap":
                    component.get_by_role("button", name="Déplacer la carte", exact=True).click()
                    assert component.get_by_role("button", name="Navigation activée", exact=True).count() == 1
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            results.append(dict(width=width, component=name, block=block.get_attribute("class").split()[0],
                                edited=name in changed))
            assert page.frame_locator('iframe[title="Produit interactif"]').locator(".blockFailure").count() == 0, name
            if width == 390:
                # The public example is a fresh, isolated document, not the editor.
                page.set_viewport_size({"width": 320, "height": 700})
                page.goto(host + "/atelier/index.html?showcase=trial:app:dark:" + name[4:])
                frame = page.frame_locator('iframe[title="Produit interactif"]')
                piece = frame.locator("main.app > section")
                piece.wait_for()
                assert piece.count() == 1 and results[-1]["block"] in piece.get_attribute("class").split(), name
                assert piece.locator(".blockFailure").count() == 0, name
                assert piece.evaluate("el => el.offsetHeight > 0 && el.childElementCount > 0"), name
                assert frame.locator("html").get_attribute("data-theme") == "dark"
            page.close()
    assert not errors, errors[:5]
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    public = (
        Path(sys.argv[1]).resolve()
        if len(sys.argv) > 1
        else Path(__file__).resolve().parents[1] / "public"
    )
    catalog = json.loads((public / "atelier/catalogue.json").read_text())
    names = [c["name"] for c in catalog["components"] if c["insertable"]]
    release = json.loads((public / "atelier/release.json").read_text())
    assert len(set(names)) == len(names) == release["insertable"] >= 179
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(public))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
                host = f"http://127.0.0.1:{server.server_port}"
                for case in measure_assistant_format(browser, host):
                    assert case["chevronGap"] >= 4 and case["height"] >= 40, case
                    assert case["viewport"] and case["noPageOverflow"], case
                verify_model_handoff(browser, host)
                verify(browser, host, names)
                browser.close()
        finally:
            server.shutdown()

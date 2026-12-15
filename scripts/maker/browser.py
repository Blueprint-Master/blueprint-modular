"""Use an isolated offline context. No clipboard access or real credentials."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).parent.resolve()
results=[];errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MODULAR_TEST_CHROMIUM'))
    for width in [320,390,1024,1440]:
        p=browser.new_page(offline=True,viewport=dict(width=width,height=864))
        p.on("pageerror",lambda e: errors.append(str(e)))
        p.on("request",lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
        p.set_default_timeout(3000)
        p.add_init_script('Object.defineProperty(navigator,"clipboard",{value:{writeText:async()=>{throw Error("denied")}}})')
        p.goto((root/"Lisbonne.html").as_uri())
        def button(name):
            return p.get_by_role('button',name=name,exact=True)
        def fit():
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"),width
        p.locator("main").wait_for()
        fit()
        p.screenshot(path=str(root/f'Lisbonne-{width}.png'),full_page=True)
        p.get_by_text("Dimanche",exact=True).click()
        button("Augmenter Voyageurs").click()
        assert "Dimanche · 3 voyageurs" in p.locator("article").inner_text()
        p.locator("input[type=search]").fill("mus")
        assert p.locator("#matches").inner_text()=="Musée"
        tag=p.get_by_label("Thèmes",exact=True)
        tag.fill("Fado");tag.press("Enter")
        tag.fill("fado");tag.press("Enter")
        expect(p.get_by_text("Étiquette déjà ajoutée")).to_be_visible()
        button("Retirer Fado").click()
        p.get_by_text("Prendre les billets").click()
        assert "1 / 2" in p.locator(".bpm-checklist").inner_text()
        button("Ajouter une pause").click()
        button("Ajouter au circuit").click()
        expect(p.get_by_text("Pause ajoutée",exact=True)).to_be_visible()
        button("Annuler").click()
        expect(button("Ajouter une pause")).to_be_visible()
        button("Voir la réponse").click()
        expect(p.get_by_text("Bom dia")).to_be_visible()
        fit()
        button("Retenu").click()
        expect(p.get_by_text("Acquis")).to_be_visible()
        times=p.locator(".bpm-worldclock").inner_text()
        assert "12:00" in times and "13:00" in times,times
        p.get_by_text("Argile",exact=True).click()
        assert p.locator("article").evaluate("e=>getComputedStyle(e).backgroundColor")=="rgb(147, 70, 33)"
        assert "Belém" in p.locator("figure").inner_text()
        button("Copier").click()
        expect(p.get_by_text("Sélectionnez le texte",exact=False)).to_be_visible()
        expect(p.get_by_text("Sur cet appareil",exact=True)).to_be_visible()
        assert button("Confirmer").is_disabled()
        p.get_by_text("Les deux",exact=True).click()
        button("Confirmer").click()
        assert p.locator("#choice").inner_text()=="Musée et jardin"
        field=p.locator("#test input")
        field.fill("DEMO")
        button("Afficher").click()
        assert field.get_attribute("type")=="text"
        button("Revenir au champ d’essai").click()
        expect(field).to_be_focused()
        assert field.get_attribute("type")=="password"
        fit()
        results.append(dict(width=width,times=times,copy="denied",components=16))
        print(width,"OK",flush=True)
        p.close()
    browser.close()
assert not errors,errors
(root/"browser.json").write_text(json.dumps(results,indent=2,ensure_ascii=False))

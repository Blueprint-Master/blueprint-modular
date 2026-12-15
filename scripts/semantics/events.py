"""Exploratory paired diagnostic on two installed packages. No external writes."""
import re
import os
import sys
import json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

def exercise(browser, path, width):
    p=browser.new_page(offline=True, viewport=dict(width=width,height=920))
    p.set_default_timeout(3000)
    p.goto(Path(path).resolve().as_uri())
    click=lambda text:p.get_by_role("button",name=text,exact=True).click()
    expect(p.get_by_role("status")).to_be_empty()
    assert p.evaluate("events")==[]
    p.evaluate("mode='reject'")
    click("Copier")
    expect(p.get_by_role("status")).to_contain_text("manuellement")
    p.evaluate("mode='allow'")
    click("Copier")
    expect(p.get_by_role("status")).to_have_text("Copié")
    click("Voir la réponse")
    expect(p.get_by_text("Réponse 90")).to_be_visible()
    for code in ["91","90"]:
        p.evaluate("code=>render(code)",code)
        expect(p.locator("code")).to_have_text(code)
    stale=p.get_by_role("status").inner_text()=="Copié"
    revealed=p.get_by_text("Réponse 90").is_visible()
    if not revealed:
        click("Voir la réponse")
    click("Retenu")
    p.evaluate("mode='missing'")
    click("Copier")
    expect(p.get_by_role("status")).to_have_text(re.compile("Copié|manuellement"))
    unconfirmed=p.get_by_role("status").inner_text()=="Copié"
    assert p.evaluate("events")==["90","90",True,"90"]
    p.close()
    return dict(width=width,staleCopy=stale,staleAnswer=revealed,missingAdapterConfirmed=unconfirmed)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
    results={name:[exercise(browser,path,w) for w in [320,390,1024,1440]]
             for name,path in zip(["previous","candidate"],sys.argv[1:])}
    browser.close()
assert all(not any(list(r.values())[1:]) for r in results["candidate"])
print(json.dumps(results,indent=2))

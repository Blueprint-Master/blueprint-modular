"""Run alongside Mesures.html with the local wheel installed, outside the source tree."""
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import time
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

root = Path.cwd()
widths = [320, 390, 1024, 1440]
results = []
errors = []


def bar_geometry(page):
    track=page.locator(".bpm-progress-track").first.bounding_box()
    fill=page.locator(".bpm-progress-fill").first.bounding_box()
    assert track and fill and fill["height"] >= 6 and abs(fill["width"]/track["width"]-1/3)<0.002


def offline(browser):
    for width in widths:
        page = browser.new_page(offline=True, viewport=dict(width=width, height=920))
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
        page.add_init_script("""window.writes=[];window.allowed=false;
          Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
            writes.push(text); if(!window.allowed) throw Error('denied')
          }}})""")
        page.goto((root/"Mesures.html").as_uri())
        page.set_default_timeout(4000)
        def click(text):
            page.get_by_role("button", name=text, exact=True).click()

        def verdict(status):
            for box in ["#station", "#chart"]:
                expect(page.locator(box+" [data-judgment]")).to_have_attribute("data-judgment", status)
            expect(page.locator("#chart line")).to_have_count(int(status=="favorable"))
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

        verdict("favorable")
        page.screenshot(path=str(root/f"Mesures-{width}.png"), full_page=True)
        for label in ["Unité différente", "Autre heure", "Source incertaine"]:
            click(label)
            verdict("abstain")
            expect(page.locator("#station")).to_contain_text("Comparaison indisponible")
            expect(page.locator("#station")).not_to_contain_text("vs repère")
        page.screenshot(path=str(root/f"Refus-{width}.png"), full_page=True)
        click("Même base")
        verdict("favorable")
        expect(page.get_by_role("progressbar")).to_have_attribute("aria-valuenow","1")
        expect(page.locator("#tasks")).to_contain_text("33 %")
        bar_geometry(page)
        assert page.evaluate("writes")==[]
        click("Copier")
        expect(page.locator("#tasks")).to_contain_text("manuellement")
        expect(page.locator("#tasks")).not_to_contain_text("Copié")
        page.evaluate("window.allowed=true")
        click("Copier")
        expect(page.locator("#tasks")).to_contain_text("Copié")
        assert page.evaluate("writes")==["90","90"]
        expect(page.locator("output")).to_be_empty()
        expect(page.get_by_text("Retenu",exact=True)).to_have_count(0)
        for label, result in [("À revoir","À reprendre"),("Retenu","Acquis")]:
            click("Voir la réponse")
            expect(page.locator("#review")).to_contain_text("graduations")
            click(label)
            expect(page.locator("output")).to_have_text(result)
            expect(page.locator("#review")).not_to_contain_text("graduations")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        results.append(dict(width=width, copy=["denied","resolved"], flow=["again","recalled"],
                            comparisons=["valid","unit","period","quality","valid"]))
        page.close()
        print("offline",width,flush=True)


def wheel(browser):
    app=root/"instruments.py"
    app.write_text('''import bpm
c=dict(reference=5,direction="higher_is_better")
a=dict(unit="°C",source="fixture",period="18 h",quality="verified")
bpm.metric("Température",6,context=c)
bpm.line_chart([dict(x=i,y=y) for i,y in enumerate([3,5,8,9,6])],context=c)
bpm.progress(1,max=3,label="Étape",show_value=True,context=dict(c,reference=3))
for change in [dict(unit="°F"),dict(period="12 h"),dict(quality="unverified")]:
    ctx=dict(c,measures=dict(observed=a,target=dict(a,**change)))
    bpm.metric("Relevé",6,context=ctx)
    bpm.line_chart([dict(x=i,y=y) for i,y in enumerate([3,5,8,9,6])],context=ctx)
bpm.progress(1,max=3,label="Sans orientation",context=dict(reference=3))
bpm.metric("Décimales",0.31,context=c)
''',encoding="utf-8")
    with socket.socket() as test:
        test.bind(("127.0.0.1",0))
        port=test.getsockname()[1]
    origin=f"http://127.0.0.1:{port}"
    env=dict(os.environ,BROWSER="/bin/true")
    env.pop("BPM_SERVER_URL",None)
    child=subprocess.Popen([shutil.which("bpm"),"run",str(app),"--port",str(port)],env=env)
    try:
        for _ in range(80):
            try:
                with urlopen(origin+"/api/nodes",timeout=1) as response:
                    nodes=json.load(response)["nodes"]
                    assert len(nodes)==11,nodes
                    break
            except OSError:
                time.sleep(.1)
        else:
            raise TimeoutError("runtime")
        for width in widths:
            page=browser.new_page(viewport=dict(width=width,height=920))
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.on("request",lambda r: errors.append(r.url[:100]) if r.url.startswith("http") and not r.url.startswith(origin+"/") else None)
            page.goto(origin)
            expect(page.locator("[data-judgment]")).to_have_count(11)
            got=page.locator("[data-judgment]").evaluate_all("els=>els.map(e=>e.dataset.judgment)")
            assert got==["favorable","favorable","unfavorable"]+["abstain"]*7+["unfavorable"],got
            bar_geometry(page)
            expect(page.locator("body")).to_contain_text("0,31")
            expect(page.locator("body")).to_contain_text("33 %")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.screenshot(path=str(root/f"Python-{width}.png"),full_page=True)
            page.close()
            results.append(dict(width=width,wheel=got))
            print("wheel",width,flush=True)
    finally:
        child.terminate()
        child.wait(timeout=10)


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
    offline(browser)
    wheel(browser)
    browser.close()
assert not errors,errors
(root/"browser.json").write_text(json.dumps(results,indent=2))

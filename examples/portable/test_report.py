from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=['--headless='+os.getenv('HEADLESS_MODE','new'),'--disable-gpu','--no-sandbox'])
    p=browser.new_page()
    p.set_default_timeout(3000)
    p.on("pageerror",lambda e: print(str(e)[:160]))
    p.on("console",lambda e: print(e.text[:140]) if e.type=='error' else None)
    for width in (320,1280):
        p.set_viewport_size(dict(width=width,height=850))
        p.goto(Path("Modular-0.4.3.html").resolve().as_uri())
        p.click("#open")
        assert p.locator('#catalogue details:visible').count()==188
        p.select_option('#scope','bench')
        assert p.locator('#catalogue details:visible').count()==16
        p.fill('#find','creationmenu')
        assert p.locator('#catalogue details:visible').count()==1
        p.click('#catalogue details:visible summary')
        assert p.evaluate("document.getElementById('catalogue').scrollWidth<=document.getElementById('catalogue').clientWidth+1")
        p.keyboard.press("Escape")
        p.click('.bpm-create-action')
        assert p.locator('dialog[open]').count()==1
        p.keyboard.press('Escape')
        p.click('#theme')
        assert p.locator('main').get_attribute('data-theme')=='dark'
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        print("PASS",width)
    browser.close()

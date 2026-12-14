"""Run from this directory after node build.mjs. Requires Playwright, Pillow and Chrome for Testing."""
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import io, json, os, tempfile, threading
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

root = Path.cwd()
out = root/'evidence'
out.mkdir(exist_ok=True)
for path in ('site','desktop','extension','android/assets'):
    for k,h in json.loads(Path('manifest.sha256.json').read_text()).items():
        if sha256((root/path/k).read_bytes()).hexdigest()!=h:
            raise RuntimeError(f'Drift: {path}/{k}')
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root/'site')))
threading.Thread(target=server.serve_forever,daemon=True).start()
ext=str(root/'extension')
identifier=''.join('abcdefghijklmnop'[int(h,16)] for h in sha256(ext.encode()).hexdigest()[:32])
urls={'web':f'http://127.0.0.1:{server.server_port}/index.html',
      'local':(root/'desktop/index.html').as_uri(),
      'extension':f'chrome-extension://{identifier}/index.html'}
# Opt-in fallback checks the exact popup under its script policy, without claiming installation.
fixture=os.getenv("POPUP_FIXTURE")=="1"
if fixture:
    manifest=json.loads((root/'extension/manifest.json').read_text())
    assert manifest["manifest_version"]==3 and not manifest.get('permissions')
    urls["popup-fixture"]=(root/'extension'/manifest["action"]["default_popup"]).as_uri()
    del urls["extension"]
with sync_playwright() as pw, tempfile.TemporaryDirectory() as profile:
    ctx=pw.chromium.launch_persistent_context(profile,executable_path=os.environ.get('CHROME'),
        ignore_default_args=['--disable-extensions'],headless=True,
        args=['--no-sandbox','--disable-gpu','--headless='+os.getenv('HEADLESS_MODE','new'),'--disable-extensions-except='+ext,'--load-extension='+ext])
    page=ctx.pages[0]
    page.on('pageerror',lambda e: print('ERROR',str(e)[:160]))
    page.on('console',lambda e: print(e.text[:140]) if e.text.startswith('MODULAR_QA') or e.type=='error' else None)
    print(page.evaluate("navigator.userAgent"))
    results=[]
    for host,url in urls.items():
        for width in (384,320,768,1280):
            page.set_viewport_size(dict(width=width,height=768))
            page.goto(url)
            page.wait_for_selector('h1',timeout=4000)
            if host=='extension': assert page.evaluate('chrome.runtime.getManifest().manifest_version')==3
            page.evaluate("document.fonts.ready")
            for mode in ('fr','en-dark'):
                if mode=='en-dark':
                    page.click('#theme')
                    page.click('#lang')
                page.mouse.move(0,0)
                page.evaluate('document.fonts.ready')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                image=Image.open(io.BytesIO(page.screenshot(full_page=True))).convert('RGB')
                ref=out/f'{width}-{mode}.png'
                if host=='web': image.save(ref)
                with Image.open(ref) as expected:
                    assert image.size==expected.size,(host,width,mode,image.size,expected.size)
                    assert not ImageChops.difference(image,expected).getbbox(),(host,width,mode,'pixel drift')
            page.click('.bpm-create-action')
            page.keyboard.press('Escape')
            page.wait_for_function('!document.querySelector("dialog").open',timeout=1800)
            assert page.evaluate('document.activeElement.classList.contains("bpm-create-action")')
            page.goto(url+'?check=1')
            for _ in range(90):
                if page.title().startswith(('PASS','FAIL')): break
                page.wait_for_timeout(100)
            assert page.title()=='PASS 24', (host,width,page.title())
            results.append([host,width,page.title()])
    ctx.close()
    (out/'results.json').write_text(json.dumps(results,indent=2))
    print("PASS",len(results),"scenarios, 16 full-page image comparisons")
server.shutdown()

"""Verify actual PWA exports on loopback, then without the network."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from threading import Thread


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def verify_pwa(browser, root, target=None):
    results = []
    issues = []
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        context = browser.new_context()
        try:
            base = f"http://127.0.0.1:{server.server_port}"
            page = context.new_page()
            page.on("pageerror", lambda e: issues.append(str(e)))
            for product in json.loads((root / "index.json").read_text()):
                if product["target"] not in ("app", "desktop"):
                    continue
                if target is not None and product["target"] != target:
                    continue
                route = f'/{product["target"]}/{product["offset"]}/'
                url = base + route
                page.goto(url)
                page.locator("main").wait_for(timeout=5000)
                assert page.evaluate("""() => Promise.race([
                    navigator.serviceWorker.ready.then(r=>r.scope),
                    new Promise(resolve=>setTimeout(()=>resolve(null),5000))
                ])""") == url
                manifest = page.evaluate("""async () => {
                    const m = await fetch('./app.webmanifest').then(r=>r.json());
                    return { display:m.display, start:m.start_url, icons:await Promise.all(m.icons.map(async icon=>{
                        const img=new Image(); img.src=icon.src; await img.decode();
                        return [img.naturalWidth,img.naturalHeight];
                    })) };
                }""")
                assert manifest == dict(display="standalone",start="./",icons=[[192,192],[512,512]])
                context.set_offline(True)
                for suffix in ("index.html", ""):
                    res = page.goto(url + suffix)
                    assert res and res.ok and res.from_service_worker
                    page.locator("main").wait_for(timeout=5000)
                    assert page.evaluate("navigator.serviceWorker.controller.scriptURL") == url + "sw.js"
                    assert page.evaluate("types=>types.every(t=>document.querySelector('main .'+CSS.escape(t)))",product["types"])
                context.set_offline(False)
                results.append(dict(path=route,manifest=manifest,offline=["index.html","./"]))
            broken = context.new_page()
            broken.on("pageerror", lambda e: issues.append(str(e)))
            registration_failure = """Object.defineProperty(navigator, 'serviceWorker', {value:{
                register: () => Promise.reject(new Error("blocked"))
            }})"""
            broken.add_init_script(registration_failure)
            broken.goto(base + results[0]["path"])
            broken.get_by_text("Accès hors ligne indisponible", exact=False).wait_for(timeout=3000)
            broken.locator("main").wait_for(timeout=3000)
            assert results and not issues, issues
            print(f"{len(results)} {target or 'PWA'} PWA exports available offline at both URLs")
        finally:
            context.close()
            server.shutdown()
    return results

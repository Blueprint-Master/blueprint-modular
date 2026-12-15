"""Real Chromium localStorage test for Studio's project persistence module."""
import http.server
import json
import os
from pathlib import Path
import shutil
import threading
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
source = (root / "studio/src/projectStore.js").read_bytes()


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/projectStore.js":
            content, mime = source, "text/javascript"
        elif self.path == "/":
            content, mime = b"<!doctype html><meta charset=utf-8><title>Persistence probe</title>", "text/html"
        else:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, *_):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
url = f"http://127.0.0.1:{server.server_port}/"
setup = """async () => {
  const store = await import('/projectStore.js');
  const key = "modular-ateliers-v2";
  const validate = p => {
    if (!p || typeof p.id !== "string" || typeof p.name !== "string") throw Error("invalid");
    return p;
  };
  window.one = {id:"p1",name:"One"};
  window.two = {id:"p2",name:"Two"};
  window.raw = () => localStorage.getItem(key);
  window.write = value => localStorage.setItem(key, value);
  window.restore = () => {
    window.restored = store.restoreProjects(raw, validate, () => ({id:"sample",name:"Example"}));
    return restored;
  };
  window.persist = projects => {
    const result = store.persistProjects(raw, write, restored.snapshot, projects, JSON.stringify, restored.issue);
    if (result.status === "saved") restored.snapshot = result.snapshot;
    return result;
  };
  window.recover = projects => store.recoverProjects(raw, write, value => {
    localStorage.setItem(key+"-recovery", value);
    if (localStorage.getItem(key+"-recovery") !== value) throw Error("backup verification failed");
  }, restored.snapshot, projects, JSON.stringify);
  window.backup = () => localStorage.getItem(key+"-recovery");
}"""
results = []

try:
    chromium = os.getenv("MODULAR_TEST_CHROMIUM") or shutil.which("google-chrome") or shutil.which("chromium")
    with sync_playwright() as p:
        args = ["--no-sandbox", "--disable-dev-shm-usage"]
        # The restricted build executor needs these switches; CI need not use them.
        if os.getenv("MODULAR_TEST_SINGLE_PROCESS") == "1":
            args += ["--single-process", "--no-zygote"]
        launch = dict(headless=True, args=args)
        if chromium:
            launch["executable_path"] = chromium
        browser = p.chromium.launch(**launch)
        context = browser.new_context()
        a = context.new_page()
        b = context.new_page()
        for page in [a, b]:
            page.goto(url)
            page.evaluate(setup)
        assert a.evaluate("""() => {
          write(JSON.stringify([one,{},two])); const r=restore(); const original=raw();
          const saved=persist([two]);
          return r.issue==="invalid" && r.projects.length===2 &&
            saved.status==="invalid" && raw()===original;
        }""")
        results.append("partial-invalid collection preserved; two valid projects restored")
        assert a.evaluate("""() => {
          const original=raw(); const r=recover([one,two]);
          return r.status==="saved" && backup()===original && raw()===JSON.stringify([one,two]);
        }""")
        results.append("explicit recovery verifies exact backup before replacement")
        a.reload()
        a.evaluate(setup)
        assert a.evaluate("() => restore().projects.length===2 && restored.issue===null")
        assert a.evaluate("() => persist([two]).status==='saved'")
        a.reload()
        a.evaluate(setup)
        assert a.evaluate("() => restore().projects[0].id==='p2' && restored.projects.length===1")
        results.append("real localStorage write survives reload")
        b.reload()
        b.evaluate(setup)
        assert b.evaluate("() => restore().projects[0].id==='p2'")
        assert a.evaluate("() => persist([one]).status==='saved'")
        assert b.evaluate("() => persist([two,one]).status==='conflict'")
        assert a.evaluate("() => raw()===JSON.stringify([one])")
        results.append("stale second tab cannot overwrite completed first-tab edit")
        assert a.evaluate("""() => {
          const before=raw();
          const result=persist([{id:'huge',name:'x'.repeat(7*1024*1024)}]);
          return result.status==='unavailable' && raw()===before;
        }""")
        results.append("Chromium real quota failure preserves exact prior value")
        browser.close()
    print(json.dumps({"passed": len(results), "tests": results}, ensure_ascii=False))
finally:
    server.shutdown()
    server.server_close()

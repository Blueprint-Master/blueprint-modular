"""Test the browser signal on extracted exports or standalone Field notebook examples."""
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect


def exercise(browser, path, width, directory):
    en = "-en-" in path.name
    errors = []
    context = browser.new_context(offline=True, viewport=dict(width=width, height=800),
                                  has_touch=width < 900, service_workers="block")
    # Keep the browser's online hint separate from actual service availability.
    context.route("http://**/*", lambda route: route.abort())
    context.route("https://**/*", lambda route: route.abort())
    context.on("request", lambda r: errors.append(r.url[:100])
               if r.url.startswith(("http:", "https:")) else None)
    context.add_init_script("""
      window.queueReads = 0;
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function(...args) {
        window.queueReads++;
        return open.apply(this, args);
      };
    """)
    page = context.new_page()
    page.set_default_timeout(5000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(path.resolve().as_uri())
    block = page.locator('[data-core="bpm.offlineIndicator"]')
    status = block.get_by_role("status")
    advice = "Keep a local copy of the notebook." if en else "Gardez une copie locale du carnet."
    labels = {
        "offline": "Browser · Offline" if en else "Navigateur · Hors ligne",
        "online": "Browser · Online" if en else "Navigateur · En ligne",
        "unknown": "Browser · Unknown status" if en else "Navigateur · État inconnu",
    }

    def check(value):
        expect(status).to_have_attribute("data-network", value)
        expect(status).to_be_visible()
        expect(status).to_contain_text(labels[value])
        expect(status).to_contain_text("Service access not verified." if en else "Accès au service non vérifié.")
        expect(block).to_contain_text(advice)
        expect(block.get_by_role("button")).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth && !queueReads")
        assert block.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        if path.stem != "index":
            page.screenshot(path=directory / f"{path.stem}-{width}-{value}.png")

    check("offline")
    assert not page.evaluate("navigator.onLine")
    page.evaluate("window.dispatchEvent(new Event('online'))")
    check("offline")
    context.set_offline(False)
    check("online")
    assert page.evaluate("navigator.onLine")
    page.evaluate("""() => {
      Object.defineProperty(navigator, 'onLine', {configurable:true, value:'false'});
      window.dispatchEvent(new Event('pageshow'));
    }""")
    check("unknown")
    page.evaluate("""() => {
      delete navigator.onLine;
      window.dispatchEvent(new Event('pageshow'));
    }""")
    check("online")
    context.set_offline(True)
    check("offline")
    page.reload()
    check("offline")
    context.close()
    assert not errors, errors
    print(path, width, "offline, contradicting event, online, unknown, restore, offline reload OK", flush=True)


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    directory.mkdir(exist_ok=True, parents=True)
    assert len(sys.argv) > 2
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        print(browser.version)
        for file in map(Path, sys.argv[2:]):
            for width in (320, 390, 1440):
                exercise(browser, file, width, directory)
        browser.close()

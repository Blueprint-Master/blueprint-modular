"""Exercise the actual exported products on loopback with isolated browser profiles."""
import json
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def check(context, url, target, width, out):
    page = context.new_page()
    other = context.new_page()
    errors = []
    for tab in (page, other):
        tab.on("pageerror", lambda exc: errors.append(str(exc)))
        tab.set_default_timeout(5000)
        tab.goto(url)
        tab.locator(".notes textarea").wait_for()
    key = "modular-local-" + target + "-"
    notes = page.locator(".notes")
    draft = notes.locator("textarea")
    save = notes.locator("form button")

    def get(kind):
        return page.evaluate("k => localStorage.getItem(k)", key + kind)

    def put(kind, value):
        page.evaluate("([key,value]) => localStorage.setItem(key,value)", [key + kind, value])

    other.locator(".notes textarea").fill("First")
    other.locator(".notes form button").click()
    original = get("notes")
    assert json.loads(original)[0]["label"] == "First"
    draft.fill("Second")
    save.click()
    expect(notes.get_by_role("alert")).to_be_visible()
    expect(draft).to_have_value("Second")
    expect(save).to_be_disabled()
    assert get("notes") == original
    if out:
        page.screenshot(path=out / f"{target}-{width}-conflict.png", full_page=True)
    other.close()
    page.reload()
    expect(notes.locator(".entry span")).to_have_text("First")
    draft.fill("Second")
    save.click()
    expect(draft).to_have_value("")
    expect(notes.locator(".entry span")).to_have_text(["Second", "First"])

    page.locator(".ledger input[name=val]").fill("Test")
    page.locator(".ledger input[name=amount]").fill("-12.50")
    page.locator(".ledger form button").click()
    assert json.loads(get("ledger")) == [{"label": "Test", "n": -12.5}]
    for item, text in zip(page.locator(".form input[name=val]").all(), ("Agenda", "B")):
        item.fill(text)
    page.locator(".form form button").click()
    assert "Agenda" in json.loads(get("form"))[0]["label"]
    put("tasks", '[{"label":"A","done":false,"extra":{"x":[null,2]}}]')
    put("prefs", '{"zoom":false,"custom":{"contrast":"libre"}}')
    page.reload()
    page.locator(".tasks input[type=checkbox]").check()
    page.locator(".settings input").first.check()
    assert json.loads(get("tasks")) == [{"label": "A", "done": True, "extra": {"x": [None, 2]}}]
    assert json.loads(get("prefs")) == {"zoom": True, "custom": {"contrast": "libre"}}
    page.reload()
    expect(page.locator("main.large")).to_be_visible()
    expect(page.locator(".tasks input[type=checkbox]")).to_be_checked()

    invalid = '[{"label":"X","n":"12"}]'
    put("ledger", invalid)
    page.reload()
    expect(page.locator(".ledger [role=alert]")).to_be_visible()
    expect(page.locator(".ledger time, .ledger form")).to_have_count(0)
    expect(notes.locator(".entry span")).to_have_text(["Second", "First"])
    notes.locator(".entry button").first.click()
    assert json.loads(get("notes"))[0]["label"] == "First"
    assert get("ledger") == invalid
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if out:
        page.screenshot(path=out / f"{target}-{width}-isolated.png", full_page=True)

    original = get("notes")
    page.evaluate("Storage.prototype.setItem = () => { throw Error('quota') }; void 0")
    draft.fill("Retain")
    save.click()
    expect(notes.get_by_role("alert")).to_be_visible()
    expect(draft).to_have_value("Retain")
    expect(notes.locator(".entry span")).to_have_text("First")
    assert get("notes") == original
    page.add_init_script("""const read = Storage.prototype.getItem;
      Storage.prototype.getItem = function(k) {
        if (k.endsWith('-notes')) throw Error('denied');
        return read.call(this,k);
      };""")
    page.reload()
    expect(notes.get_by_role("alert")).to_be_visible()
    expect(notes.locator("form")).to_have_count(0)
    expect(page.locator(".tasks input[type=checkbox]")).to_be_checked()
    assert not errors, errors
    print(target, width, "conflict, retry, ledger, form, metadata, isolation, quota and denial OK", flush=True)


def main():
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else None
    if out:
        out.mkdir(exist_ok=True, parents=True)
    handler = partial(Quiet, directory=sys.argv[1])
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for target in ("site", "app", "desktop", "extension"):
            for width in (320, 390, 1440):
                context = browser.new_context(viewport={"width": width, "height": 844}, service_workers="block")
                check(context, f"http://127.0.0.1:{server.server_port}/{target}/", target, width, out)
                context.close()
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()

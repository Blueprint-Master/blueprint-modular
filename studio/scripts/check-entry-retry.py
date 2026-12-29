"""Reproduce transient and unconfirmed writes on actual Studio exports."""

import argparse
from contextlib import closing
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def fail_once(page, key, phase):
    page.evaluate("""([slot, phase]) => {
      const storage = Storage.prototype;
      const write = storage.setItem, read = storage.getItem;
      let first = true, failReadback = false;
      window.attempts = 0;
      storage.setItem = function(key, bytes) {
        if (key !== slot) return write.call(this, key, bytes);
        window.attempts++;
        if (first) {
          first = false;
          if (phase !== "after") throw new DOMException("Test", "QuotaExceededError");
          failReadback = true;
        }
        return write.call(this, key, bytes);
      };
      storage.getItem = function(key) {
        if (key === slot && failReadback) {
          failReadback = false;
          throw new DOMException("Test", "SecurityError");
        }
        return read.call(this, key);
      };
    }""", [key, phase])


def exercise(context, url, key, phase, reference, capture=None):
    page = context.new_page()
    page.goto(url)
    notes = page.locator("section.notes")
    draft, save = notes.locator("textarea"), notes.locator("form button")
    conflict = page.context.new_page() if phase == "conflict" else None
    if conflict:
        conflict.goto(url)
        conflict.locator("section.notes textarea").wait_for()

    fail_once(page, key, phase)
    draft.fill("Marché de démonstration")
    save.click()
    expect(notes.get_by_role("alert")).to_be_visible()
    expect(draft).to_have_value("Marché de démonstration")
    expect(notes.locator(".entry")).to_have_count(0)
    stored = lambda: page.evaluate("k => localStorage.getItem(k)", key)
    before_retry = stored()
    before = json.loads(before_retry) if before_retry else []
    assert [r["label"] for r in before] == (["Marché de démonstration"] if phase == "after" else [])

    if conflict:
        conflict.locator("section.notes textarea").fill("Autre onglet")
        conflict.locator("section.notes form button").click()
        competing = stored()

    if reference:
        expect(save).to_be_disabled()
        assert page.evaluate("window.attempts") == 1
        if conflict:
            assert stored() == competing
        return False

    expect(save).to_be_enabled()
    if capture:
        page.screenshot(path=capture, full_page=True)
    save.click()
    if conflict:
        expect(notes.get_by_role("alert")).to_contain_text(
            "Data changed" if "desktop" in key else "Les données ont changé"
        )
        expect(save).to_be_disabled()
        expect(draft).to_have_value("Marché de démonstration")
        assert stored() == competing and page.evaluate("window.attempts") == 1
        expect(conflict.locator("section.notes .entry span")).to_have_text("Autre onglet")
        return True
    expect(notes.get_by_role("alert")).to_have_count(0)
    expect(draft).to_have_value("")
    expect(notes.locator(".entry span")).to_have_text(["Marché de démonstration"])
    assert [r["label"] for r in json.loads(stored())] == ["Marché de démonstration"]
    assert page.evaluate("window.attempts") == (1 if phase == "after" else 2)
    if phase == "after":
        assert stored() == before_retry
    page.reload()
    expect(notes.locator(".entry span")).to_have_text(["Marché de démonstration"])
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("exports", type=Path)
    parser.add_argument("proofs", type=Path)
    parser.add_argument("--reference", action="store_true")
    args = parser.parse_args()
    args.proofs.mkdir(parents=True, exist_ok=True)
    handler = partial(Quiet, directory=str(args.exports.resolve()))
    reports, errors = [], []
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        host = f"http://127.0.0.1:{server.server_port}"
        with closing(pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))) as browser:
            print(browser.version, flush=True)
            for target in ("site", "app", "desktop", "extension"):
                for file in ("index.html", "standalone.html"):
                    for width in (390, 1440):
                        for phase in ("before", "after", "conflict"):
                            with closing(browser.new_context(viewport={"width": width, "height": 844}, service_workers="block")) as context:
                                context.on("request", lambda r: errors.append(r.url) if
                                           r.url.startswith("http") and not r.url.startswith(host + "/") else None)
                                context.on("page", lambda page: page.on("pageerror", lambda exc: errors.append(str(exc))))
                                capture = args.proofs / f"{target}-{width}.png" if (
                                    not args.reference and file == "standalone.html" and phase == "before"
                                ) else None
                                result = exercise(context, f"{host}/{target}/{file}", f"modular-local-{target}-notes",
                                                  phase, args.reference, capture)
                                reports.append(dict(target=target, file=file, width=width, phase=phase, recovered=result))
                        print(target, file, width, "OK", flush=True)
        server.shutdown()
    assert not errors, errors[:5]
    (args.proofs / "report.json").write_text(json.dumps(reports, indent=2) + "\n")
    print(sum(r["recovered"] for r in reports), "/", len(reports), "cases with a verified retry", flush=True)


if __name__ == "__main__":
    main()

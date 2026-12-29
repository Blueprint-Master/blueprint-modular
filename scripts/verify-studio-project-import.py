"""Playwright recipe for project imports on an installed Studio build."""
import argparse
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


DELAY_FILE = """() => {
  const text = File.prototype.text;
  const pending = new Map();
  window.pendingProjectReads = pending;
  File.prototype.text = function () {
    if (!this.name.startsWith("delayed-")) return text.call(this);
    return new Promise((resolve, reject) => {
      pending.set(this.name, () => {
        pending.delete(this.name);
        return text.call(this).then(resolve, reject);
      });
    });
  };
}"""


def projects(page):
    page.locator(".atelier .bar .logo").click()
    dialog = page.get_by_role("dialog", name="Mes projets")
    expect(dialog).to_be_visible()
    return dialog


def select(dialog, name, contents):
    dialog.locator('input[type="file"]').set_input_files({
        "name": name, "mimeType": "application/json", "buffer": contents,
    })


def data(page):
    return page.evaluate("JSON.parse(localStorage.getItem('modular-ateliers-v2'))")


def names(page):
    return [project["name"] for project in data(page)]


def release(page, filename):
    page.evaluate("""async name => {
      await window.pendingProjectReads.get(name)();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }""", filename)


def wait_selection(page, filename):
    page.wait_for_function("name => window.pendingProjectReads.has(name)", arg=filename)


def entry(sample, name, project_id):
    return json.dumps({**sample, "name": name, "id": project_id}).encode()


def check_case(browser, url, width, case, evidence):
    with browser.new_context(viewport={"width": width, "height": 900}) as context:
        context.add_init_script(script=f"({DELAY_FILE})()")
        page = context.new_page()
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        page.wait_for_function("!!localStorage.getItem('modular-ateliers-v2')")
        original = data(page)[0]
        older = entry(original, "Ancienne sélection", "transfer-old")
        recent = entry(original, "Sélection récente", "transfer-new")
        dialog = projects(page)
        if case == "inversion":
            select(dialog, "delayed-old.json", b"[" + older + b"]")
            wait_selection(page, "delayed-old.json")
            select(dialog, "recent.json", recent)
            expect(dialog).to_have_count(0)
            assert names(page) == ["Sélection récente", original["name"]]
            release(page, "delayed-old.json")
            expected = ["Sélection récente", original["name"]]
        elif case == "fermeture":
            select(dialog, "delayed-old.json", older)
            wait_selection(page, "delayed-old.json")
            dialog.get_by_role("button", name="Fermer", exact=True).click()
            expect(dialog).to_have_count(0)
            # Replace the active project through the same dialog's regular UI.
            projects(page).get_by_role("button", name="Page vide", exact=True).click()
            expect(dialog).to_have_count(0)
            expected = names(page)
            assert len(expected) == 2 and expected[1] == original["name"]
            release(page, "delayed-old.json")
        elif case == "refus-et-reprise":
            select(dialog, "delayed-old.json", older)
            wait_selection(page, "delayed-old.json")
            select(dialog, "retry.json", b"{")
            expect(page.get_by_text("Import refusé", exact=False)).to_be_visible()
            empty_after_error = dialog.locator('input[type="file"]').input_value() == ""
            release(page, "delayed-old.json")
            assert dialog.is_visible() and names(page) == [original["name"]], names(page)
            assert empty_after_error, "Le sélecteur conserve le fichier après refus."
            select(dialog, "retry.json", recent)
            expect(dialog).to_have_count(0)
            expected = ["Sélection récente", original["name"]]
        else:
            assert case == "transfert"
            # Reuse an ID in a backup and preserve the original project and all its data.
            imported = json.loads(entry(original, "Copie transférée", original["id"]))
            select(dialog, "backup.json", json.dumps([imported]).encode())
            expect(dialog).to_have_count(0)
            stored = data(page)
            incoming, preserved = stored
            assert preserved == original and incoming["id"] != original["id"]
            assert {**incoming, "id": original["id"]} == imported
            page.reload()
            page.wait_for_function("JSON.parse(localStorage.getItem('modular-ateliers-v2')).length === 2")
            assert data(page) == stored
            expected = ["Copie transférée", original["name"]]
        assert names(page) == expected, {"expected": expected, "actual": names(page)}
        assert not errors, errors
        if evidence:
            page.screenshot(path=evidence / f"{case}-{width}.png")
        return {"case": case, "width": width, "passed": True, "projects": expected}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("public", type=Path)
    parser.add_argument("--evidence", type=Path)
    args = parser.parse_args()
    if args.evidence:
        args.evidence.mkdir(parents=True, exist_ok=True)
    results = []
    handler = partial(Quiet, directory=args.public.resolve())
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/atelier/"
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        try:
            for width in (390, 1440):
                for case in ("inversion", "fermeture", "refus-et-reprise", "transfert"):
                    try:
                        results.append(check_case(browser, url, width, case, args.evidence))
                    except Exception as exc:
                        results.append({"case": case, "width": width, "passed": False, "error": str(exc)})
        finally:
            browser.close()
            server.shutdown()
    print(json.dumps(results, ensure_ascii=False, indent=2))
    if not all(row["passed"] for row in results):
        raise SystemExit(1)


if __name__ == "__main__":
    main()

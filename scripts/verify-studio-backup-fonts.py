"""Check portability of named fonts absent from this Studio edition."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from importlib import util
import json
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

spec = util.spec_from_file_location("project_import", Path(__file__).with_name("verify-studio-project-import.py"))
assert spec and spec.loader
recipe = util.module_from_spec(spec)
spec.loader.exec_module(recipe)

Quiet, data, projects, select = recipe.Quiet, recipe.data, recipe.projects, recipe.select


def check_case(browser, url, width, case, evidence):
    with browser.new_context(viewport={"width": width, "height": 900}) as context:
        page = context.new_page()
        page.set_default_timeout(5000)
        events, errors = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        page.wait_for_function("!!localStorage.getItem('modular-ateliers-v2')")
        original = data(page)[0]
        first = {**original, "name": "Reprise de la charte",
                 "font": "Mojinobi", "body": "Georgia", "numbers": "Selene"}
        second = {**original, "name": "Autre projet", "id": "second-fixture",
                  "font": original["font"], "body": "Mojinobi", "numbers": "Cadran"}
        invalid = {**first, "pages": []}
        unknown = {**first, "font": "Famille inexistante"}
        single = case.startswith("single")
        should_confirm = case in ("collection-accept", "collection-cancel", "single-accept")
        accepted = case in ("collection-accept", "single-accept")
        source = {
            "collection-accept": [first, second],
            "collection-cancel": [first, second],
            "collection-invalid": [first, invalid],
            "single-accept": first,
            "single-invalid": invalid,
            "single-unknown": unknown,
        }[case]
        before = json.dumps(source, ensure_ascii=False).encode()

        def respond(box):
            events.append(box.message)
            (box.accept if accepted else box.dismiss)()

        page.on("dialog", respond)
        dialog = projects(page)
        select(dialog, "projets.json", before)

        if accepted:
            expect(dialog).to_have_count(0)
            stored = data(page)
            assert stored[-1] == original
            assert len(stored) == (2 if single else 3)
            assert stored[0]["id"] != original["id"]
            expected = {**first, "id": stored[0]["id"], "font": "DM Sans", "numbers": "DM Sans"}
            assert stored[0] == expected
            if not single:
                assert stored[1] == {**second, "body": "DM Sans", "numbers": "DM Sans"}
            page.reload()
            page.wait_for_function("!!localStorage.getItem('modular-ateliers-v2')")
            assert data(page) == stored
        elif should_confirm:
            # Wait for the confirmation or a rejection, then require the confirmation.
            try:
                expect(page.get_by_text("Import refusé", exact=False)).to_be_visible(timeout=500)
            except AssertionError:
                pass
            expect(dialog).to_be_visible()
            assert data(page) == [original]
        else:
            expect(page.get_by_text("Import refusé", exact=False)).to_be_visible()
            assert data(page) == [original]

        assert len(events) == int(should_confirm), events
        if should_confirm:
            assert all(events[0].count(name) == 1 for name in ("Mojinobi", "Selene")), events
            assert ("Cadran" in events[0]) != single, events
        assert not errors, errors
        if evidence:
            page.screenshot(path=evidence / f"{case}-{width}.png")
        return {"case": case, "width": width, "passed": True, "confirmations": len(events)}


def check_obsolete_collection(browser, url, width, evidence):
    """The latest file owns the workshop, even if an old one needs consent."""
    with browser.new_context(viewport={"width": width, "height": 900}) as context:
        context.add_init_script(script=f"({recipe.DELAY_FILE})()")
        page = context.new_page()
        page.set_default_timeout(5000)
        events, errors = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))

        def reject_confirmation(box):
            events.append(box.message)
            box.dismiss()

        page.on("dialog", reject_confirmation)
        page.goto(url)
        page.wait_for_function("!!localStorage.getItem('modular-ateliers-v2')")
        original = data(page)[0]
        old = {**original, "name": "Ancienne sauvegarde", "font": "Mojinobi"}
        current = {**original, "name": "Reprise choisie", "id": "reprise-choisie"}
        dialog = projects(page)
        filename = "delayed-ancienne-sauvegarde.json"
        select(dialog, filename, json.dumps([old]).encode())
        recipe.wait_selection(page, filename)
        select(dialog, "reprise.json", json.dumps(current).encode())
        expect(dialog).to_have_count(0)
        page.wait_for_function("""() =>
            JSON.parse(localStorage.getItem('modular-ateliers-v2'))[0].id === 'reprise-choisie'
        """)
        recipe.release(page, filename)
        if evidence:
            page.screenshot(path=evidence / f"obsolete-collection-{width}.png")
        assert events == [], events
        assert data(page) == [current, original]
        assert not errors, errors
        return {"case": "obsolete-collection", "width": width, "passed": True, "confirmations": 0}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("public", type=Path)
    parser.add_argument("--evidence", type=Path)
    args = parser.parse_args()
    if args.evidence:
        args.evidence.mkdir(exist_ok=True, parents=True)
    results = []
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=args.public.resolve())) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/atelier/"
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        try:
            for width in (390, 1440):
                for case in ("collection-accept", "collection-cancel", "collection-invalid",
                             "single-accept", "single-invalid", "single-unknown"):
                    try:
                        results.append(check_case(browser, url, width, case, args.evidence))
                    except Exception as exc:
                        results.append({"case": case, "width": width, "passed": False, "error": str(exc)})
                try:
                    results.append(check_obsolete_collection(browser, url, width, args.evidence))
                except Exception as exc:
                    results.append({"case": "obsolete-collection", "width": width, "passed": False, "error": str(exc)})
        finally:
            browser.close()
            server.shutdown()
    print(json.dumps(results, ensure_ascii=False, indent=2))
    if not all(row["passed"] for row in results):
        raise SystemExit(1)


if __name__ == "__main__":
    main()

"""Reproduce out-of-order local font decoding with actual public font bytes."""
import argparse
from base64 import b64encode
from functools import partial
from http.server import ThreadingHTTPServer
import importlib.util
import json
import os
import re
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

spec = importlib.util.spec_from_file_location("project_import", Path(__file__).with_name("verify-studio-project-import.py"))
assert spec and spec.loader
recipe = importlib.util.module_from_spec(spec)
spec.loader.exec_module(recipe)

HOLD = """(() => {
    const load = FontFace.prototype.load;
    window.fontChecks = [];
    FontFace.prototype.load = function () {
        if (this.family !== 'Verification' || !window.holdFontCheck) return load.apply(this, arguments);
        window.holdFontCheck = false;
        return new Promise((resolve, reject) => {
            window.fontChecks.push(() => load.call(this).then(resolve, reject));
        });
    };
})()"""


def font_input(page, width):
    if width == 390:
        page.get_by_role("button", name="Réglages", exact=True).click()
    selector = page.locator('input[accept=".woff2,.ttf,.otf,.woff"]')
    expect(selector).to_have_count(1)
    return selector


def select(page, field, contents, held=False):
    if held:
        count = page.evaluate("window.fontChecks.length")
        page.evaluate("window.holdFontCheck = true")
    field.set_input_files({"name": "temoin.woff2", "mimeType": "font/woff2", "buffer": contents})
    if held:
        page.wait_for_function("count => window.fontChecks.length === count + 1", arg=count)


def release(page, index):
    page.evaluate("""async index => {
        await window.fontChecks[index]();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }""", index)


def data_uri(contents):
    return "data:font/woff2;base64," + b64encode(contents).decode()


def check_case(browser, url, width, case, fonts, evidence):
    with browser.new_context(viewport={"width": width, "height": 900}) as context:
        context.add_init_script(HOLD)
        page = context.new_page()
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        page.wait_for_function("!!localStorage.getItem('modular-ateliers-v2')")
        original = recipe.data(page)[0]
        field = font_input(page, width)
        first, second = fonts
        if case in ("project-switched", "obsolete-error"):
            select(page, field, first if case == "project-switched" else b"invalid", held=True)
            if width == 390:
                page.get_by_role("button", name="Fermer le panneau", exact=True).click()
            dialog = recipe.projects(page)
            dialog.get_by_role("button", name="Page vide", exact=True).click()
            expect(dialog).to_have_count(0)
            preserved = recipe.data(page)
            assert len(preserved) == 2 and preserved[1] == original
            release(page, 0)
            assert recipe.data(page) == preserved, "Le projet ouvert a changé après le décodage."
            expect(page.get_by_text("Import refusé", exact=False)).to_have_count(0)
        elif case == "style-choice":
            select(page, field, first, held=True)
            titles = page.locator("label").filter(has_text=re.compile(r"^Titres")).locator("select")
            choice = "Système" if original["font"] == "Georgia" else "Georgia"
            titles.select_option(choice)
            page.wait_for_function("expected => JSON.parse(localStorage.getItem('modular-ateliers-v2'))[0].font === expected", arg=choice)
            preserved = recipe.data(page)
            release(page, 0)
            assert recipe.data(page) == preserved, "Le décodage a annulé le choix de famille."
        elif case == "last-selection":
            select(page, field, first, held=True)
            select(page, field, second, held=True)
            release(page, 1)
            assert recipe.data(page)[0]["custom"] == data_uri(second)
            release(page, 0)
            assert recipe.data(page)[0]["custom"] == data_uri(second), "La sélection antérieure a remplacé la plus récente."
        else:
            assert case in ("invalid-retry", "saved-after-reload")
            if case == "invalid-retry":
                select(page, field, b"invalid")
                expect(page.get_by_text("Import refusé", exact=False)).to_be_visible()
                assert field.input_value() == "", "Le fichier rejeté occupe toujours le sélecteur."
                assert recipe.data(page) == [original]
            select(page, field, first)
            page.wait_for_function("() => JSON.parse(localStorage.getItem('modular-ateliers-v2'))[0].font === 'Import'")
            preserved = [{**original, "font": "Import", "custom": data_uri(first)}]
            assert recipe.data(page) == preserved
            page.reload()
            page.wait_for_function("!!localStorage.getItem('modular-ateliers-v2')")
            assert recipe.data(page) == preserved
        assert not errors, errors
        if evidence:
            page.screenshot(path=evidence / f"{case}-{width}.png")
        return {"case": case, "width": width, "passed": True}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("public", type=Path)
    parser.add_argument("--evidence", type=Path)
    args = parser.parse_args()
    if args.evidence:
        args.evidence.mkdir(exist_ok=True, parents=True)
    atelier = args.public / "atelier"
    extended, = (atelier / "assets").glob("dm-sans-latin-ext-*.woff2")
    fonts = (atelier / "dm-sans.woff2").read_bytes(), extended.read_bytes()
    assert fonts[0] != fonts[1]
    results = []
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(recipe.Quiet, directory=args.public.resolve())) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/atelier/"
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        try:
            for width in (390, 1440):
                for case in ("project-switched", "obsolete-error", "style-choice", "last-selection",
                             "invalid-retry", "saved-after-reload"):
                    try:
                        results.append(check_case(browser, url, width, case, fonts, args.evidence))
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

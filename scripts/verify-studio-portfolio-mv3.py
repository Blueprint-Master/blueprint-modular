"""Verify an installed Studio export with a supplied map, PDF, chat and itinerary."""

import argparse
from base64 import b64decode
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
from subprocess import DEVNULL, PIPE, Popen, TimeoutExpired, check_output, run
from tempfile import TemporaryDirectory
from time import monotonic, sleep
from zipfile import ZipFile

import bpm
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, expect, sync_playwright


TITLE = "Atelier local de recette"
PLAN = {
    "target": "extension",
    "title": TITLE,
    "components": [
        *({"name": name} for name in ("bpm.pdfViewer", "bpm.map", "bpm.chat")),
        {"name": "bpm.routePlanner", "fields": {
            "title": "Parcours local de recette", "value": "420",
            "lines": (
                "depart | Arrêt A | 48.8566 | 2.3522\n"
                "relais | Arrêt B | 48.8662 | 2.3338\n"
                "fin | Arrêt C | 48.8451 | 2.3742"
            ),
        }},
    ],
}
ANSWER = "Prêt pour relecture locale."
ABSTENTION = "Je ne peux pas répondre : aucune réponse fournie ne correspond à cette question."
CHAT = '[data-chat-mode="demo"]'
MAP = '[data-base-layer="none"]'
PDF = ".ui_pdfViewer iframe"
LINK = ".ui_pdfViewer a.local-pdf-open"
ROUTE = ".ui_routePlanner"


def export_from_wheel(output):
    report = bpm.studio_check(PLAN)
    assert report["valid"] and report["target"] == "extension", report
    assert [r["name"] for r in report["items"]] == [c["name"] for c in PLAN["components"]]
    archive = bpm.studio_export(PLAN, format="zip")
    (output / "atelier-local.zip").write_bytes(archive)
    html = output / "atelier-local.html"
    html.write_bytes(bpm.studio_export(PLAN))
    (output / "plan.json").write_text(json.dumps(PLAN, ensure_ascii=False, indent=2) + "\n")
    unpacked = output / "extension"
    with ZipFile(io.BytesIO(archive)) as files:
        assert files.testzip() is None
        assert all(not PurePosixPath(n).is_absolute() and ".." not in PurePosixPath(n).parts for n in files.namelist())
        files.extractall(unpacked)
    manifest = json.loads((unpacked / "manifest.json").read_text())
    assert manifest["manifest_version"] == 3 and manifest["name"] == TITLE, manifest
    assert manifest["action"]["default_popup"] == "index.html"
    assert (unpacked / "index.html").is_file()
    assert not manifest.get("permissions") and not manifest.get("host_permissions")
    assert "web_accessible_resources" not in manifest
    project = json.loads((unpacked / "project.json").read_text())
    block, = (b for p in project["pages"] for b in p["blocks"] if b["type"] == "ui_pdfViewer")
    assert "packagedPdf" not in block
    uri = block["media"]
    assert uri.startswith("data:application/pdf;base64,")
    embedded = b64decode(uri.split(",", 1)[1], validate=True)
    package_pdf, = (unpacked / "documents").glob("*.pdf")
    assert package_pdf.read_bytes() == embedded
    invalid = {"target": "extension", "title": TITLE, "components": [
        {"name": "bpm.pdfViewer", "fields": {
            "title": block["title"], "value": block["value"], "media": "data:application/pdf;base64,JVBERi0=",
        }},
    ]}
    try:
        bpm.studio_export(invalid, format="zip")
    except ValueError as exc:
        assert "PDF" in str(exc), str(exc)
    else:
        raise AssertionError("The export accepted the truncated PDF.")
    return html, unpacked, manifest, hashlib.sha256(archive).hexdigest(), package_pdf.relative_to(unpacked).as_posix()


def exercise_document(page, pdf_path=None):
    expect(page.locator(MAP)).to_be_visible()
    if pdf_path:
        link = page.locator(LINK)
        expect(link).to_be_visible()
        expect(link).to_have_attribute("href", pdf_path)
        expect(link).to_have_attribute("rel", "noopener noreferrer")
        expect(page.locator(PDF)).to_have_count(0)
    else:
        frame = page.locator(PDF)
        expect(frame).to_have_attribute("sandbox", "")
        assert frame.get_attribute("src").startswith("data:application/pdf;base64,")
    chat = page.locator(CHAT)
    field = chat.get_by_role("textbox")
    for question, reply in [
        ("Quel est le statut ?", ANSWER),
        ("Quelle est la prochaine livraison ?", ABSTENTION),
    ]:
        field.fill(question)
        field.press("Enter")
        expect(chat.get_by_text(reply, exact=True)).to_be_visible()
    route = page.locator(ROUTE)
    expect(route.get_by_text("5.49 km", exact=True)).to_be_visible()
    route.get_by_role("button", name="Descendre", exact=True).first.click()
    expect(route.get_by_text("3.77 km", exact=True)).to_be_visible()


def verify_popup(page, location, pdf_path):
    assert page.evaluate("chrome.extension.getViews({type: 'popup'}).length") == 0
    page.evaluate("() => chrome.action.openPopup()")
    page.wait_for_function(
        """({url, map, pdf, chat, route}) => {
            const [view] = chrome.extension.getViews({type: 'popup'});
            const doc = view?.document;
            return view?.location.href === url && doc.querySelector(map) &&
                doc.querySelector(pdf) && doc.querySelector(chat) &&
                doc.querySelector(route)?.textContent.includes("5.49 km");
        }""",
        arg={"url": location, "map": MAP, "pdf": LINK, "chat": CHAT, "route": ROUTE},
    )
    # Chromium sizes the toolbar popup after the React document mounts.
    # Require the content to fit its scrollable viewport after the layout settles.
    try:
        page.wait_for_function(
            """async () => {
                const [view] = chrome.extension.getViews({type: 'popup'});
                await view.document.fonts.ready;
                const root = view.document.documentElement;
                const width = root.clientWidth;
                await new Promise(resolve => view.requestAnimationFrame(
                    () => view.requestAnimationFrame(resolve),
                ));
                return width === root.clientWidth && width > 0 && root.scrollWidth <= width;
            }""",
            timeout=5000,
        )
    except PlaywrightTimeoutError:
        pass  # The geometry below reports the measured viewport and overflow.
    result = page.evaluate(
        """({chat, pdf, answer, abstention}) => {
            const views = chrome.extension.getViews({type: 'popup'});
            const [view] = views;
            const doc = view.document;
            const link = doc.querySelector(pdf);
            const text = doc.querySelector(chat).textContent;
            return {
                views: views.length, separateDocument: doc !== document,
                width: view.innerWidth, clientWidth: doc.documentElement.clientWidth,
                scrollWidth: doc.documentElement.scrollWidth,
                bodyWidth: doc.body.getBoundingClientRect().width,
                localPdf: link.getAttribute('href'),
                linkWidth: link.getBoundingClientRect().width,
                isolatedTab: link.target === '_blank' && link.relList.contains('noopener'),
                startsWithNoReplies: !text.includes(answer) && !text.includes(abstention),
            };
        }""",
        {"chat": CHAT, "pdf": LINK, "answer": ANSWER, "abstention": ABSTENTION},
    )
    assert result["views"] == 1 and result["separateDocument"], result
    assert 0 < result["clientWidth"] <= result["width"] <= 800, result
    assert result["scrollWidth"] <= result["clientWidth"], result
    assert result["localPdf"] == pdf_path and result["isolatedTab"] and result["startsWithNoReplies"], result
    assert 0 < result["linkWidth"] <= result["clientWidth"], result
    page.evaluate("() => chrome.extension.getViews({type: 'popup'})[0].close()")
    page.wait_for_function("() => chrome.extension.getViews({type: 'popup'}).length === 0")
    return {**result, "closed": True}


def rendered_phrase(window, screenshot, phrase, until):
    while monotonic() < until:
        run(["import", "-window", window, str(screenshot)], check=True, timeout=5)
        image = check_output(["convert", str(screenshot), "-resize", "200%", "png:-"], timeout=5)
        rows = run(["tesseract", "stdin", "stdout", "--psm", "11", "tsv"],
                   check=True, input=image, stdout=PIPE, stderr=DEVNULL, timeout=8).stdout.decode()
        lines = {}
        for row in rows.splitlines()[1:]:
            cell = row.split("\t", 11)
            if len(cell) == 12 and cell[11].strip():
                lines.setdefault(tuple(cell[1:5]), []).append(cell)
        for words in lines.values():
            if phrase in " ".join(cell[11].lower() for cell in words):
                x, y, w, h = map(int, words[0][6:10])
                return str((x + w // 2) // 2), str((y + h // 2) // 2)
        sleep(0.35)
    raise AssertionError(f"Fixture text did not appear in {screenshot.name}")


def navigate_with_keyboard(url):
    run(["xdotool", "key", "ctrl+l"], check=True, timeout=5)
    run(["xdotool", "type", "--clearmodifiers", url], check=True, timeout=6)
    run(["xdotool", "key", "Return"], check=True, timeout=5)


def verify_open_pdf(executable, location, pdf_path, unpacked, output):
    # The PDF viewer is a separate Chromium target. Use the actual window
    # rather than attaching Playwright to the viewer process.
    for name, url in [
        ("direct", (unpacked / pdf_path).as_uri()),
        ("extension", "about:blank"),
    ]:
        print(f"Native Chromium window: {name}", flush=True)
        with TemporaryDirectory(prefix="studio-pdf-") as profile:
            log = output / f"pdf-{name}.log"
            with log.open("wb") as stream, Popen([
                # Match the sandbox setting of Playwright on the isolated Linux
                # CI runner. Only the repository's synthetic fixture is loaded.
                executable, f"--user-data-dir={profile}", "--no-first-run", "--no-sandbox",
                "--no-default-browser-check", "--disable-search-engine-choice-screen",
                "--disable-background-networking", "--no-proxy-server",
                "--host-resolver-rules=MAP * ~NOTFOUND",
                f"--disable-extensions-except={unpacked}", f"--load-extension={unpacked}",
                "--window-position=0,0", "--window-size=970,670", url,
            ], stdout=stream, stderr=stream) as browser:
                try:
                    window = check_output([
                        "xdotool", "search", "--sync", "--onlyvisible", "--class", "chromium",
                    ], text=True, timeout=12).splitlines()[-1]
                    run(["xdotool", "windowfocus", window], check=True, timeout=5)
                    if name == "extension":
                        # Allow the unpacked extension to register before navigating.
                        navigate_with_keyboard("chrome://extensions/")
                        sleep(1)
                        run(["import", "-window", window, str(output / "pdf-extension-loaded.png")],
                            check=True, timeout=5)
                        navigate_with_keyboard(location)
                        position = rendered_phrase(window, output / "pdf-control.png", "pdf local", monotonic() + 14)
                        run(["xdotool", "mousemove", "--window", window, *position, "click", "1"], check=True, timeout=5)
                    rendered_phrase(window, output / f"pdf-{name}.png", "blueprint modular", monotonic() + 18)
                finally:
                    browser.terminate()
                    try:
                        browser.wait(timeout=5)
                    except TimeoutExpired:
                        browser.kill()
                        browser.wait(timeout=5)
    return {"directFileFixtureTextVisible": True, "extensionFixtureTextVisible": True}


def verify(output, document_only):
    html, unpacked, manifest, digest, pdf_path = export_from_wheel(output)
    failures = []
    with sync_playwright() as pw:
        if document_only:
            owner = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
            context = owner.new_context(offline=True, viewport={"width": 390, "height": 844})
        else:
            profile = TemporaryDirectory(prefix="studio-portfolio-mv3-")
            owner = context = pw.chromium.launch_persistent_context(
                profile.name, channel="chromium", headless=False, offline=True,
                args=[f"--disable-extensions-except={unpacked}", f"--load-extension={unpacked}"],
                viewport={"width": 390, "height": 844},
            )
        try:
            page = context.pages[0] if context.pages else context.new_page()
            page.set_default_timeout(12000)
            location = html.as_uri()
            if not document_only:
                page.goto("chrome://extensions/")
                card = page.locator("extensions-item").filter(has=page.get_by_text(TITLE, exact=True))
                card.wait_for()
                extension_id = card.get_attribute("id")
                assert extension_id and len(extension_id) == 32
                location = f"chrome-extension://{extension_id}/{manifest['action']['default_popup']}"
            context.on("request", lambda r: failures.append(r.url) if r.url.startswith(("http://", "https://")) else None)
            page.on("pageerror", lambda e: failures.append(str(e)))
            page.goto(location)
            exercise_document(page, None if document_only else pdf_path)
            page.screenshot(path=output / "document.png", full_page=True, animations="disabled")
            popup = pdf_reader = None
            if not document_only:
                assert page.evaluate("chrome.runtime.id") == extension_id
                assert page.evaluate("chrome.action.getPopup({})") == location
                runtime_manifest = page.evaluate("chrome.runtime.getManifest()")
                for key in ("manifest_version", "name", "version", "action"):
                    assert runtime_manifest[key] == manifest[key], runtime_manifest
                assert not runtime_manifest.get("permissions") and not runtime_manifest.get("host_permissions")
                print("Checking the native popup before reading the PDF.", flush=True)
                popup = verify_popup(page, location, pdf_path)
            page.reload()
            expect(page.locator(CHAT).get_by_text(ANSWER, exact=True)).to_have_count(0)
            expect(page.locator(CHAT).get_by_text(ABSTENTION, exact=True)).to_have_count(0)
            expect(page.locator(ROUTE).get_by_text("5.49 km", exact=True)).to_be_visible()
            assert not failures, failures
            record = {
                "wheel": bpm.__version__, "archiveSha256": digest,
                "browser": page.evaluate("navigator.userAgent"),
                "manifestVersion": manifest["manifest_version"],
                "knownAnswer": True, "unknownAbstention": True, "reloadReset": True,
                "routeReorderedKm": 3.77, "routeInitialAfterReloadKm": 5.49,
                "httpRequests": 0, "nativePopup": popup, "nativePdf": pdf_reader,
            }
        finally:
            owner.close()
            if not document_only:
                profile.cleanup()
        if not document_only:
            pdf_reader = verify_open_pdf(pw.chromium.executable_path, location, pdf_path, unpacked, output)
            record["nativePdf"] = pdf_reader
        (output / "result.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
        print(json.dumps(record, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--document-only", action="store_true")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=False)
    verify(args.output.resolve(), args.document_only)

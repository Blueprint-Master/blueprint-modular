"""Qualify local continuity of a Studio ZIP under its installed extension origin."""

import argparse
import hashlib
import json
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


TITLE = "Carnet de projet"
NOTE = "Relevé de recette"
VIEWPORT = {"width": 390, "height": 844}


def launch(browser, profile, folders):
    paths = ",".join(str(folder) for folder in folders)
    return browser.launch_persistent_context(
        profile,
        channel="chromium",
        args=[f"--disable-extensions-except={paths}", f"--load-extension={paths}"],
        viewport=VIEWPORT,
        offline=True,
    )


def ids(page, count):
    page.goto("chrome://extensions/")
    cards = page.locator("extensions-item").filter(has=page.get_by_text(TITLE, exact=True))
    expect(cards).to_have_count(count)
    entries = {item.get_attribute("id") for item in cards.all()}
    assert len(entries) == count and all(len(entry) == 32 for entry in entries), entries
    return entries


def load_popup(page, extension_id, manifest):
    location = f'chrome-extension://{extension_id}/{manifest["action"]["default_popup"]}'
    page.goto(location)
    runtime = page.evaluate("""async () => ({
      id: chrome.runtime.id, popup: await chrome.action.getPopup({}),
      manifest: chrome.runtime.getManifest(),
    })""")
    assert runtime["id"] == extension_id and runtime["popup"] == location, runtime
    assert runtime["manifest"]["manifest_version"] == 3
    assert not runtime["manifest"].get("permissions") and not runtime["manifest"].get("host_permissions")
    expect(page.get_by_role("heading", level=1, name=TITLE)).to_be_visible()
    metric = page.locator("section.metric")
    expect(metric.get_by_text("36,25", exact=True)).to_be_visible()
    expect(metric.get_by_text("Repère décimal requis", exact=True)).to_be_visible()
    expect(metric.locator("[data-judgment=abstain]")).to_have_count(1)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def observe(page, errors):
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: errors.append(request.url) if request.url.startswith(("http://", "https://")) else None)


def verify(archive, output):
    output.mkdir(parents=True, exist_ok=True)
    errors = []
    with TemporaryDirectory(prefix="studio-local-continuity-") as work, sync_playwright() as pw:
        root = Path(work)
        primary, copy, profile = (root / name for name in ("source", "duplicate", "profile"))
        with ZipFile(archive) as bundle:
            assert bundle.testzip() is None
            bundle.extractall(primary)
        copytree(primary, copy)
        manifest = json.loads((primary / "manifest.json").read_text())
        assert manifest["name"] == TITLE
        assert manifest["action"]["default_popup"] == "index.html"
        assert not manifest.get("key")
        key = "modular-" + json.loads((primary / "project.json").read_text())["id"] + "-notes"

        with launch(pw.chromium, profile, [primary]) as context:
            page = context.pages[0]
            extension_id = ids(page, 1).pop()
            observe(page, errors)
            load_popup(page, extension_id, manifest)
            page.get_by_role("textbox", name="Nouvelle note").fill(NOTE)
            page.locator(".notes form button").click()
            expect(page.locator(".notes .entry span")).to_have_text(NOTE)
            notes = page.evaluate("key => localStorage.getItem(key)", key)
            assert json.loads(notes)[0]["label"] == NOTE
            page.close()
            page = context.new_page()
            observe(page, errors)
            load_popup(page, extension_id, manifest)
            expect(page.locator(".notes .entry span")).to_have_text(NOTE)

        with launch(pw.chromium, profile, [primary, copy]) as context:
            page = context.pages[0]
            active = ids(page, 2)
            assert extension_id in active, active
            duplicate_id = (active - {extension_id}).pop()
            observe(page, errors)
            load_popup(page, extension_id, manifest)
            expect(page.locator(".notes .entry span")).to_have_text(NOTE)
            assert page.evaluate("key => localStorage.getItem(key)", key) == notes
            page.screenshot(path=output / "reprise.png", full_page=True)
            user_agent = page.evaluate("navigator.userAgent")

            load_popup(page, duplicate_id, manifest)
            expect(page.locator(".notes .entry span")).to_have_count(0)
            assert page.evaluate("key => localStorage.getItem(key)", key) is None
            page.screenshot(path=output / "copie-isolee.png", full_page=True)

            load_popup(page, extension_id, manifest)
            damaged = '{"label":'
            page.evaluate("([key,value]) => localStorage.setItem(key,value)", [key, damaged])
            page.reload()
            expect(page.locator(".notes").get_by_role("alert")).to_contain_text("Données locales illisibles")
            expect(page.locator(".notes form")).to_have_count(0)
            assert page.evaluate("key => localStorage.getItem(key)", key) == damaged
            expect(page.locator("section.metric").get_by_text("36,25", exact=True)).to_be_visible()
            page.screenshot(path=output / "donnees-illisibles.png", full_page=True)

        assert not errors, errors
    return {
        "zipSha256": hashlib.sha256(archive.read_bytes()).hexdigest(),
        "browserUserAgent": user_agent,
        "offline": True,
        "persistedAfterDocumentClose": True,
        "persistedAfterBrowserRestart": True,
        "identicalZipSeparateInstallationIsolated": True,
        "unreadableNotesPreservedAndEditingBlocked": True,
        "metricAbstentionAndReadingVisible": True,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    result = json.dumps(verify(args.archive, args.output), indent=2) + "\n"
    (args.output / "result.json").write_text(result)
    print(result, end="")

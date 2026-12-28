"""Exercise the calendar ZIP in Chromium's native extension action popup."""

from hashlib import file_digest
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright


def exercise_popup(driver, location):
    def in_popup(expression, arg=None):
        return driver.evaluate(f"""arg => {{
            const [view] = chrome.extension.getViews({{type: "popup"}});
            return ({expression})(view.document, arg);
        }}""", arg)

    def toggle(field):
        in_popup("(doc, field) => doc.querySelectorAll('.bpm-date-input-container [role=button], .bpm-date-range-picker [role=button]')[field].click()", field)
        driver.wait_for_function("""() => chrome.extension.getViews({type: 'popup'})[0]
            ?.document.querySelector('.bpm-date-picker-popover')""")

    def next_month():
        in_popup("""doc => doc.querySelector(
            '.bpm-date-picker-popover button[aria-label]:last-of-type').click()""")

    def select(day):
        in_popup("""(doc, day) => {
            const button = [...doc.querySelectorAll('.bpm-date-picker-popover button')]
                .find(button => button.textContent === String(day));
            if (!button || button.disabled) throw new Error('Expected enabled day ' + day);
            button.click();
        }""", day)
        driver.wait_for_function("""() => !chrome.extension.getViews({type: 'popup'})[0]
            ?.document.querySelector('.bpm-date-picker-popover')""")

    def disabled(day):
        return in_popup("""(doc, day) => [...doc.querySelectorAll('.bpm-date-picker-popover button')]
            .find(button => button.textContent === String(day))?.disabled === true""", day)

    assert driver.evaluate("() => chrome.extension.getViews({type: 'popup'}).length") == 0
    driver.evaluate("() => chrome.action.openPopup()")
    driver.wait_for_function("""location => {
        const [view] = chrome.extension.getViews({type: 'popup'});
        return view?.location.href === location &&
            view.document.querySelectorAll(
                '.bpm-date-input-container [role=button], .bpm-date-range-picker [role=button]'
            ).length === 3;
    }""", arg=location)
    initial = driver.evaluate("""() => {
        const views = chrome.extension.getViews({type: 'popup'});
        return {count: views.length, distinctDocument: views[0].document !== document};
    }""")
    assert initial == {"count": 1, "distinctDocument": True}, initial

    # Scope the role query to the three calendar controls, regardless of other export UI.
    read_dates = """doc => [...doc.querySelectorAll(
        '.bpm-date-input-container [role=button], .bpm-date-range-picker [role=button]'
    )].map(button => button.textContent.trim())"""
    placeholders = in_popup(read_dates)
    toggle(0)
    next_month()
    select(1)
    toggle(1)
    next_month()
    select(12)
    toggle(2)
    next_month()
    assert disabled(11), "End date must be on or after the selected start date"
    select(18)

    values = in_popup(read_dates)
    month = in_popup("""doc => {
        const now = new doc.defaultView.Date();
        now.setDate(1);
        now.setMonth(now.getMonth() + 1);
        return `${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
    }""")
    assert values == [f"01/{month}", f"12/{month}", f"18/{month}"], values
    assert placeholders != values, values

    toggle(1)
    assert disabled(19), "Start date must be on or before the selected end date"
    driver.wait_for_function("""() => {
        const [view] = chrome.extension.getViews({type: 'popup'});
        if (!view) return false;
        const rect = view.document.querySelector('.bpm-date-picker-popover')?.getBoundingClientRect();
        return rect && rect.width > 0 && rect.height > 0 &&
            rect.left >= -1 && rect.top >= -1 && rect.right <= view.innerWidth + 1 &&
            rect.bottom <= view.innerHeight + 1;
    }""")
    result = in_popup("""doc => {
        const view = doc.defaultView;
        const rect = doc.querySelector('.bpm-date-picker-popover').getBoundingClientRect();
        return {
            viewport: {width: view.innerWidth, height: view.innerHeight},
            calendar: {x: rect.x, y: rect.y, width: rect.width, height: rect.height},
            scrollWidth: doc.documentElement.scrollWidth,
            loadedExternalResources: view.performance.getEntriesByType('resource')
                .filter(resource => /^https?:/.test(resource.name)).map(resource => resource.name)
        };
    }""")
    assert 0 < result["viewport"]["width"] <= 800, result
    assert result["scrollWidth"] <= result["viewport"]["width"], result
    assert not result["loadedExternalResources"], result
    driver.evaluate("() => chrome.extension.getViews({type: 'popup'})[0].close()")
    driver.wait_for_function("() => chrome.extension.getViews({type: 'popup'}).length === 0")
    return {**result, **initial, "initialFields": placeholders, "dates": values,
            "boundsVerified": True, "closed": True}


def main(output):
    archive = output / "Calendrier-extension.zip"
    with archive.open("rb") as stream:
        digest = file_digest(stream, "sha256").hexdigest()
    with TemporaryDirectory() as temporary, sync_playwright() as runtime:
        unpacked = Path(temporary) / "extension"
        with ZipFile(archive) as zipped:
            assert zipped.testzip() is None
            zipped.extractall(unpacked)
        manifest = json.loads((unpacked / "manifest.json").read_text())
        popup = manifest["action"]["default_popup"]
        assert manifest["manifest_version"] == 3 and popup == "index.html", manifest
        assert not manifest.get("permissions") and not manifest.get("host_permissions"), manifest

        context = runtime.chromium.launch_persistent_context(
            Path(temporary) / "profile",
            channel="chromium",
            executable_path=os.getenv("MODULAR_TEST_MV3_CHROMIUM"),
            args=[f"--disable-extensions-except={unpacked}", f"--load-extension={unpacked}"],
            offline=True,
            headless=False,
        )
        try:
            driver = context.pages[0]
            driver.set_default_timeout(10_000)
            driver.goto("chrome://extensions/")
            card = driver.locator("extensions-item").filter(
                has=driver.get_by_text(manifest["name"], exact=True)
            )
            card.wait_for()
            extension_id = card.get_attribute("id")
            assert extension_id and len(extension_id) == 32, extension_id
            location = f"chrome-extension://{extension_id}/{popup}"
            driver.goto(location)
            active = driver.evaluate("""async () => ({
                id: chrome.runtime.id, popup: await chrome.action.getPopup({}),
                manifest: chrome.runtime.getManifest()
            })""")
            assert active["id"] == extension_id and active["popup"] == location, active
            for key in ("manifest_version", "name", "version", "action"):
                assert active["manifest"][key] == manifest[key], active
            assert not active["manifest"].get("permissions")
            assert not active["manifest"].get("host_permissions")

            browser_session = context.new_cdp_session(driver)
            version = browser_session.send("Browser.getVersion")["product"]
            runs = [exercise_popup(driver, location) for _ in range(2)]
            assert runs[0]["initialFields"] == runs[1]["initialFields"], runs
        finally:
            context.close()
    report = {"browser": version, "extensionId": extension_id, "archiveSha256": digest,
              "nativePopup": popup, "offline": True, "runs": runs}
    (output / "Calendrier-extension-MV3.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"{version}: calendar popup of installed MV3 extension verified twice")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())

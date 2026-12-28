"""Exercise the calendar ZIP in Chromium's native extension action popup."""

from contextlib import nullcontext
from hashlib import file_digest
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright


FIELDS = '.bpm-date-input-container [role=button], .bpm-date-range-picker [role=button]'
DAYS = '.bpm-date-picker-popover button'
NEXT = '.bpm-date-picker-popover button[aria-label]:last-of-type'


def exercise_popup(driver, location, pointer=None, capture=None):
    clicks = []
    def in_popup(expression, arg=None):
        return driver.evaluate(f"""arg => {{
            const [view] = chrome.extension.getViews({{type: "popup"}});
            return ({expression})(view.document, arg);
        }}""", arg)

    def activate(selector, *, index=0, label=None):
        if pointer:
            driver.wait_for_function("""({selector, index, label}) => {
                const [view] = chrome.extension.getViews({type: 'popup'});
                if (!view) return false;
                const elements = [...view.document.querySelectorAll(selector)];
                const control = label === null ? elements[index]
                    : elements.find(element => element.textContent.trim() === label);
                const rect = control?.getBoundingClientRect();
                if (!rect || rect.width <= 0 || rect.height <= 0) return false;
                const x = Math.floor(rect.left + rect.width / 2);
                const y = Math.floor(rect.top + rect.height / 2);
                return control.contains(view.document.elementFromPoint(x, y));
            }""", arg={"selector": selector, "index": index, "label": label}, polling=50)
        target = in_popup("""(doc, {selector, index, label, pointer}) => {
            const elements = [...doc.querySelectorAll(selector)];
            const control = label === null ? elements[index]
                : elements.find(element => element.textContent.trim() === label);
            if (!control || control.disabled) throw new Error('Expected enabled control ' + (label ?? index));
            if (!pointer) {
                control.click();
                return null;
            }
            const view = doc.defaultView;
            const rect = control.getBoundingClientRect();
            const x = Math.floor(rect.left + rect.width / 2);
            const y = Math.floor(rect.top + rect.height / 2);
            const element = doc.elementFromPoint(x, y);
            if (!control.contains(element)) {
                throw new Error(JSON.stringify({selector, index, label, x, y,
                    hit: element?.outerHTML.slice(0, 100), width: view.innerWidth, height: view.innerHeight}));
            }
            view.__calendarPointerHit = null;
            doc.addEventListener('click', event => {
                view.__calendarPointerHit = {
                    trusted: event.isTrusted, hit: control.contains(event.target),
                    screenX: event.screenX, screenY: event.screenY,
                };
            }, {capture: true, once: true});
            return {x: view.screenX + x, y: view.screenY + y, width: rect.width, height: rect.height,
                    scale: view.devicePixelRatio};
        }""", {"selector": selector, "index": index, "label": label, "pointer": pointer is not None})
        if pointer is None:
            return

        assert target["scale"] == 1, target
        pointer.click(target["x"], target["y"])
        try:
            driver.wait_for_function("""() => chrome.extension.getViews({type: 'popup'})[0]
                ?.__calendarPointerHit != null""", timeout=2500)
        except Exception as error:
            raise AssertionError(f"Native pointer click did not reach {selector} {label}: {target}") from error
        event = in_popup("doc => doc.defaultView.__calendarPointerHit")
        assert event["trusted"] and event["hit"], (target, event)
        assert (event["screenX"], event["screenY"]) == (target["x"], target["y"]), (target, event)
        clicks.append({"selector": selector, "label": label, "index": index, **target, **event})

    def toggle(field):
        activate(FIELDS, index=field)
        driver.wait_for_function("""() => chrome.extension.getViews({type: 'popup'})[0]
            ?.document.querySelector('.bpm-date-picker-popover')""")

    def next_month():
        activate(NEXT)

    def select(day):
        activate(DAYS, label=str(day))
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
    if capture:
        from studio_calendar_pointer import capture_popup

        screen = in_popup("""doc => {
            const view = doc.defaultView;
            return {x: view.screenX, y: view.screenY, width: view.innerWidth, height: view.innerHeight};
        }""")
        capture_popup(screen, capture)
        result["screenshot"] = capture.name
    driver.evaluate("() => chrome.extension.getViews({type: 'popup'})[0].close()")
    driver.wait_for_function("() => chrome.extension.getViews({type: 'popup'}).length === 0")
    return {**result, **initial, "initialFields": placeholders, "dates": values,
            "boundsVerified": True, "closed": True, "pointerClicks": clicks}


def main(output, use_pointer=False):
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
            args=[f"--disable-extensions-except={unpacked}", f"--load-extension={unpacked}",
                  "--force-device-scale-factor=1"],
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
            pointer_context = nullcontext()
            if use_pointer:
                from studio_calendar_pointer import X11Pointer

                pointer_context = X11Pointer()
            with pointer_context as pointer:
                runs = [
                    exercise_popup(driver, location, pointer,
                                   output / f"Calendrier-MV3-Pointeur-{index}.png" if pointer else None)
                    for index in (1, 2)
                ]
            if use_pointer:
                assert all(len(run["pointerClicks"]) == 10 for run in runs), runs
            assert runs[0]["initialFields"] == runs[1]["initialFields"], runs
        finally:
            context.close()
    report = {"browser": version, "extensionId": extension_id, "archiveSha256": digest,
              "nativePopup": popup, "offline": True, "runs": runs}
    report["input"] = "X11 pointer" if use_pointer else "DOM click"
    name = "Calendrier-extension-MV3-Pointeur.json" if use_pointer else "Calendrier-extension-MV3.json"
    (output / name).write_text(json.dumps(report, indent=2) + "\n")
    print(f"{version}: calendar popup of installed MV3 extension verified twice ({report['input']})")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve(), use_pointer="--pointer" in sys.argv[2:])

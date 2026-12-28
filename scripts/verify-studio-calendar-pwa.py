"""Install the Studio app and desktop calendar ZIPs in Chrome and relaunch offline."""

from contextlib import contextmanager
from datetime import datetime, timezone
from functools import partial
from hashlib import file_digest
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
from subprocess import Popen
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from time import monotonic, sleep
from urllib.error import URLError
from urllib.request import urlopen
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def local_server(directory):
    handler = partial(QuietHandler, directory=directory)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


@contextmanager
def chrome_profile(runtime, directory, output):
    profile = directory / "profile"
    env = dict(os.environ, XDG_DATA_HOME=str(directory / "data"),
               XDG_CONFIG_HOME=str(directory / "config"))
    binary = os.environ["MODULAR_TEST_CHROMIUM"]
    with (output / "Calendrier-PWA-Chrome.log").open("wb") as log, Popen([
        binary, f"--user-data-dir={profile}", "--remote-debugging-port=0",
        "--no-first-run", "--no-default-browser-check", "--disable-background-networking",
        "--enable-devtools-pwa-handler",
        "--no-sandbox", "--window-size=1024,840", "about:blank",
    ], env=env, stdout=log, stderr=log) as process:
        port_file = profile / "DevToolsActivePort"
        deadline = monotonic() + 15
        try:
            while not port_file.exists():
                if process.poll() is not None or monotonic() >= deadline:
                    raise RuntimeError("Chrome did not start. See Calendrier-PWA-Chrome.log")
                sleep(0.05)
            port = int(port_file.read_text().splitlines()[0])
            browser = runtime.chromium.connect_over_cdp(f"http://127.0.0.1:{port}")
            try:
                yield browser
            finally:
                browser.close()
        finally:
            if process.poll() is None:
                process.terminate()


def install(browser, command, scope):
    context = browser.contexts[0]
    page = context.new_page()
    page.goto(scope)
    ready = page.evaluate("""async () => {
        const deadline = performance.now() + 12000;
        while (performance.now() < deadline) {
            const registration = await navigator.serviceWorker.getRegistration();
            if (registration?.active?.state === "activated") {
                return {scope: registration.scope, state: registration.active.state};
            }
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        throw new Error("The generated service worker did not finish precaching");
    }""")
    assert ready == {"scope": scope, "state": "activated"}, ready
    page.reload()
    page.wait_for_function("() => navigator.serviceWorker.controller !== null")
    pilot = context.new_cdp_session(page)
    source = pilot.send("Target.getTargetInfo")["targetInfo"]["targetId"]
    window = command.send("Browser.getWindowForTarget", {"targetId": source})["windowId"]
    pilot.send("PWA.install", {"manifestId": scope, "installUrlOrBundleUrl": scope})
    state = pilot.send("PWA.getOsAppState", {"manifestId": scope})
    assert "fileHandlers" in state, state
    return page, source, window


def select_calendar(page):
    page.clock.set_fixed_time(datetime(2024, 2, 20, 12, tzinfo=timezone.utc))
    single = page.locator(".bpm-date-input-container").get_by_role("button")
    period = page.locator(".bpm-date-range-picker").get_by_role("button")
    calendar = page.get_by_role("dialog")

    def enter_march(field):
        field.click()
        calendar.get_by_role("button", name=re.compile("Mois suivant|Next month")).click()
        expect(calendar.get_by_text(re.compile("Mars 2024|March 2024"))).to_be_visible()

    def day(value):
        return calendar.get_by_role("button", name=str(value), exact=True)

    enter_march(single)
    day(1).first.click()
    enter_march(period.first)
    day(12).click()
    enter_march(period.last)
    expect(day(11)).to_be_disabled()
    day(18).click()
    expected = ["01/03/2024", "12/03/2024", "18/03/2024"]
    for field, value in zip([single, period.first, period.last], expected, strict=True):
        expect(field).to_contain_text(value)
    period.first.click()
    expect(day(19)).to_be_disabled()
    expect(calendar).to_be_in_viewport(ratio=0.98)
    page.keyboard.press("Escape")
    expect(calendar).to_have_count(0)
    return expected


def launch_offline(browser, command, launcher, scope, source, pilot_window, screenshot):
    context = browser.contexts[0]
    with context.expect_page() as requested:
        launch = launcher.send("PWA.launch", {"manifestId": scope})
    app = requested.value
    try:
        session = context.new_cdp_session(app)
        target = session.send("Target.getTargetInfo")["targetInfo"]["targetId"]
        window = command.send("Browser.getWindowForTarget", {"targetId": target})["windowId"]
        assert target == launch["targetId"] and target != source, (target, launch, source)
        assert window != pilot_window, (window, pilot_window)
        app.wait_for_url(scope)
        assert app.evaluate("matchMedia('(display-mode: standalone)').matches")
        response = app.reload()
        assert response and response.ok and response.from_service_worker, response
        assert app.evaluate("navigator.serviceWorker.controller?.scriptURL") == f"{scope}sw.js"
        dates = select_calendar(app)
        assert app.evaluate("document.documentElement.scrollWidth <= innerWidth")
        app.screenshot(path=screenshot)
        return {"manifestId": scope, "installed": True, "separateWindow": True,
                "standalone": True, "serverStopped": True, "navigationFromServiceWorker": True,
                "dates": dates, "boundsVerified": True, "viewport": app.evaluate(
                    "() => ({width: innerWidth, height: innerHeight})")}
    finally:
        app.close()


def main(output):
    results = {}
    with TemporaryDirectory() as work, sync_playwright() as runtime:
        directory = Path(work)
        products = directory / "products"
        targets = ("app", "desktop")
        for target in targets:
            path = output / f"Calendrier-{target}.zip"
            with ZipFile(path) as archive:
                manifest = json.loads(archive.read("app.webmanifest"))
                assert manifest["id"] == manifest["start_url"] == "./", manifest
                assert manifest["display"] == "standalone", manifest
                archive.extractall(products / target)
            with path.open("rb") as stream:
                results[target] = {"zipSha256": file_digest(stream, "sha256").hexdigest()}

        with chrome_profile(runtime, directory, output) as browser:
            command = browser.new_browser_cdp_session()
            context = browser.contexts[0]
            launcher = context.new_cdp_session(context.pages[0])
            installations = {}
            with local_server(products) as origin:
                for target in targets:
                    scope = f"{origin}{target}/"
                    pilot, source, window = install(browser, command, scope)
                    pilot.close()
                    installations[target] = (scope, source, window)

            for target, (scope, source, window) in installations.items():
                try:
                    urlopen(scope, timeout=1).close()
                except URLError as error:
                    assert isinstance(error.reason, ConnectionRefusedError), error
                else:
                    raise AssertionError(f"Local server still responds at {scope}")
                results[target].update(launch_offline(
                    browser, command, launcher, scope, source, window, output / f"Calendrier-PWA-{target}.png"
                ))
                print(f"{target}: installed standalone, calendar verified after stopping HTTP", flush=True)
            version = browser.version

    (output / "Recette-PWA-Installee.json").write_text(json.dumps({
        "revision": os.getenv("GITHUB_SHA"), "browser": version, "targets": results,
    }, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())

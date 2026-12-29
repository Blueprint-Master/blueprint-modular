"""Install the Studio app and desktop calendar ZIPs in Chrome and relaunch offline."""

from contextlib import ExitStack, contextmanager
from datetime import datetime, timezone
from functools import partial
from hashlib import file_digest
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
from shutil import copytree
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.error import URLError
from urllib.request import urlopen
from zipfile import ZipFile

from bpm.studio import studio_export
from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def end_headers(self):
        if self.path.endswith("/sw.js"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()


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


def chrome_profile(runtime, directory):
    env = dict(os.environ, XDG_DATA_HOME=str(directory / "data"),
               XDG_CONFIG_HOME=str(directory / "config"))
    binary = os.environ.get("MODULAR_TEST_CHROMIUM")
    return runtime.chromium.launch_persistent_context(
        directory / "profile", executable_path=binary, headless=False,
        no_viewport=True, env=env,
        args=["--enable-devtools-pwa-handler", "--window-size=1024,840"],
    )


def install(context, scope, manifest_id=None):
    manifest_id = manifest_id or scope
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
    window = pilot.send("Browser.getWindowForTarget", {"targetId": source})["windowId"]
    assert pilot.send("Page.getAppId")["appId"] == manifest_id
    pilot.send("PWA.install", {"manifestId": manifest_id, "installUrlOrBundleUrl": scope})
    state = pilot.send("PWA.getOsAppState", {"manifestId": manifest_id})
    assert "fileHandlers" in state, state
    # Installing from a URL through CDP initially uses Chrome's browser-tab preference.
    pilot.send("PWA.changeAppUserSettings", {"manifestId": manifest_id, "displayMode": "standalone"})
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


def check_shared_origin_identity(context, products, targets):
    """Observe the identity overlap without installing either subpath."""
    identities = {}
    with local_server(products) as origin:
        for target in targets:
            scope = f"{origin}{target}/"
            page = context.new_page()
            try:
                page.goto(scope)
                session = context.new_cdp_session(page)
                identity = session.send("Page.getAppId")
                identities[target] = {"start": scope, "id": identity["appId"]}
            finally:
                page.close()
        assert {entry["id"] for entry in identities.values()} == {origin}, identities
    return identities


@contextmanager
def installed_window(context, launcher, scope, source, pilot_window, manifest_id=None):
    with context.expect_page() as requested:
        launch = launcher.send("PWA.launch", {"manifestId": manifest_id or scope})
    app = requested.value
    try:
        session = context.new_cdp_session(app)
        target = session.send("Target.getTargetInfo")["targetInfo"]
        window = session.send("Browser.getWindowForTarget", {"targetId": target["targetId"]})["windowId"]
        launched = launcher.send("Target.getTargetInfo", {"targetId": launch["targetId"]})["targetInfo"]
        launched_window = launcher.send("Browser.getWindowForTarget", {
            "targetId": launched["targetId"],
        })["windowId"]
        # PWA.launch returns the tab target. Playwright attaches to its page target.
        assert launched["type"] == "tab" and target["type"] == "page", (launched, target)
        assert window == launched_window and window != pilot_window, (window, launched_window, pilot_window)
        assert target["targetId"] != source
        app.wait_for_url(scope)
        assert app.evaluate("matchMedia('(display-mode: standalone)').matches")
        yield app, launched["type"]
    finally:
        app.close()


def offline_reload(app, scope):
    response = app.reload()
    assert response and response.ok and response.from_service_worker, response
    assert app.evaluate("navigator.serviceWorker.controller?.scriptURL") == f"{scope}sw.js"


def launch_offline(context, launcher, scope, source, pilot_window, screenshot):
    with installed_window(context, launcher, scope, source, pilot_window) as (app, target_type):
        offline_reload(app, scope)
        dates = select_calendar(app)
        assert app.evaluate("document.documentElement.scrollWidth <= innerWidth")
        app.screenshot(path=screenshot)
        return {"manifestId": scope, "installed": True, "separateWindow": True,
                "standalone": True, "serverStopped": True, "navigationFromServiceWorker": True,
                "launchTargetType": target_type, "chromeDisplayPreference": "standalone",
                "dates": dates, "boundsVerified": True, "viewport": app.evaluate(
                    "() => ({width: innerWidth, height: innerHeight})")}



def update_state(page, scope):
    return page.evaluate("""async scope => {
        const registration = await navigator.serviceWorker.getRegistration(scope);
        if (!registration || registration.scope !== scope) throw new Error("Missing test registration");
        const workerFound = new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error("No replacement worker")), 12000);
            registration.addEventListener("updatefound", () => {
                clearTimeout(timer);
                resolve(registration.installing);
            }, {once: true});
        });
        const [worker] = await Promise.all([workerFound, registration.update()]);
        if (!worker) throw new Error("Missing replacement worker in updatefound");
        return await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error("Replacement worker did not settle")), 12000);
            const observe = () => {
                if (!["installed", "activated", "redundant"].includes(worker.state)) return;
                clearTimeout(timer);
                worker.removeEventListener("statechange", observe);
                resolve(worker.state);
            };
            worker.addEventListener("statechange", observe);
            observe();
        });
    }""", scope)


def installed_update(context, launcher, directory, output):
    initial = output / "Calendrier-app.zip"
    title = "Calendrier révisé"
    revised = output / "Calendrier-PWA-Mise-a-jour.zip"
    revised.write_bytes(studio_export({
        "target": "app", "title": title, "components": [
            {"name": "bpm.dateInput", "fields": {"title": "Date de visite"}},
            {"name": "bpm.dateRangePicker", "fields": {"title": "Période de collecte"}},
        ],
    }, format="zip"))
    candidate = directory / "candidate"
    document_root = directory / "update"
    active = document_root / "calendar"
    with ZipFile(initial) as archive:
        archive.extractall(active)
    with ZipFile(revised) as archive:
        archive.extractall(candidate)
    old_manifest = json.loads((active / "app.webmanifest").read_text())
    new_manifest = json.loads((candidate / "app.webmanifest").read_text())
    assert old_manifest["id"] == new_manifest["id"] == "./"
    assert old_manifest["start_url"] == new_manifest["start_url"] == "./"
    assert old_manifest["name"] != new_manifest["name"]
    assert (active / "sw.js").read_bytes() != (candidate / "sw.js").read_bytes()
    (document_root / "observer.html").write_text("<title>Observateur de test</title>")
    with local_server(document_root) as origin:
        scope = origin + "calendar/"
        pilot, source, window = install(context, scope, origin)
        pilot.close()
        observer = context.new_page()
        observer.goto(origin + "observer.html")
        assert observer.evaluate("navigator.serviceWorker.controller === null")
        try:
            with installed_window(context, launcher, scope, source, window, origin) as (app, _):
                expect(app.get_by_role("heading", name=old_manifest["name"])).to_be_visible()
                copytree(candidate, active, dirs_exist_ok=True)
                icon = active / "icon-512.png"
                icon.unlink()
                bad = update_state(app, scope)
                assert bad == "redundant", bad

                context.set_offline(True)
                try:
                    offline_reload(app, scope)
                    expect(app.get_by_role("heading", name=old_manifest["name"])).to_be_visible()
                    old_dates = select_calendar(app)
                    app.screenshot(path=output / "Calendrier-PWA-Update-Reference.png")
                finally:
                    context.set_offline(False)

                icon.write_bytes((candidate / icon.name).read_bytes())
                good = update_state(app, scope)
                assert good == "installed", good
                assert app.evaluate("""async scope =>
                    (await navigator.serviceWorker.getRegistration(scope))?.waiting?.state
                """, scope) == "installed"
                expect(app.get_by_role("heading", name=old_manifest["name"])).to_be_visible()

            observer.wait_for_function("""scope => {
                const state = window.__upgradeState;
                navigator.serviceWorker.getRegistration(scope).then(registration => {
                    window.__upgradeState = Boolean(registration && !registration.waiting
                        && registration.active?.state === "activated");
                });
                return state === true;
            }""", arg=scope, polling=100, timeout=15000)
        finally:
            observer.close()

    with installed_window(context, launcher, scope, source, window, origin) as (app, _):
        offline_reload(app, scope)
        expect(app.get_by_role("heading", name=title)).to_be_visible()
        new_dates = select_calendar(app)
        app.screenshot(path=output / "Calendrier-PWA-Update-Active.png")

    return {"manifestId": origin, "scope": scope, "failedUpdate": bad,
            "waitingWithWindowOpen": good, "activatedAfterWindowClose": True,
            "lastLaunchAfterServerStop": True, "oldDates": old_dates, "newDates": new_dates,
            "oldTitle": old_manifest["name"], "newTitle": title,
            "oldArchiveSha256": file_digest_path(initial), "newArchiveSha256": file_digest_path(revised)}


def file_digest_path(path):
    with path.open("rb") as stream:
        return file_digest(stream, "sha256").hexdigest()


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

        context = chrome_profile(runtime, directory)
        try:
            launcher = context.new_cdp_session(context.pages[0])
            shared_origin = check_shared_origin_identity(context, products, targets)
            installations = {}
            with ExitStack() as servers:
                for target in targets:
                    scope = servers.enter_context(local_server(products / target))
                    pilot, source, window = install(context, scope)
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
                    context, launcher, scope, source, window, output / f"Calendrier-PWA-{target}.png"
                ))
                print(f"{target}: installed standalone, calendar verified after stopping HTTP", flush=True)
            version = launcher.send("Browser.getVersion")["product"]
            upgrade = installed_update(context, launcher, directory, output)
            print("installed calendar: failed update retained original, repaired update opened offline", flush=True)
        finally:
            context.close()

    (output / "Recette-PWA-Installee.json").write_text(json.dumps({
        "revision": os.getenv("GITHUB_SHA"), "browser": version, "targets": results,
        "sharedOriginIdentityOverlap": shared_origin,
        "installedUpdate": upgrade,
    }, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())

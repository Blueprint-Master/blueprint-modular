"""Exercise the installed Studio compiler's calendar exports in Chromium."""

from datetime import datetime, timezone
from functools import partial
from hashlib import file_digest
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile

from bpm.studio import studio_check, studio_export
from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def visit(browser, url, base, width, zone, offline, capture):
    context = browser.new_context(
        viewport={"width": width, "height": 900}, timezone_id=zone, offline=offline
    )
    try:
        page = context.new_page()
        page.set_default_timeout(10_000)
        errors, external = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: external.append(request.url)
                if request.url.startswith(("http://", "https://")) and not request.url.startswith(base) else None)
        page.clock.set_fixed_time(datetime(2024, 2, 20, 12, tzinfo=timezone.utc))
        page.goto(url)
        assert page.evaluate("Intl.DateTimeFormat().resolvedOptions().timeZone") == zone

        single = page.locator(".bpm-date-input-container").get_by_role("button")
        period = page.locator(".bpm-date-range-picker").get_by_role("button")
        start, end = period.first, period.last

        def day(label):
            return page.get_by_role("dialog").get_by_role("button", name=label, exact=True)

        def open_march(field):
            field.click()
            calendar = page.get_by_role("dialog")
            calendar.get_by_role("button", name=re.compile("Next month|Mois suivant")).click()
            expect(calendar.get_by_text(re.compile("March 2024|Mars 2024"))).to_be_visible()
            expect(calendar).to_be_in_viewport(ratio=0.98)

        open_march(single)
        day("1").first.click()
        expect(single).to_contain_text("01/03/2024")
        open_march(start)
        day("12").click()
        open_march(end)
        expect(day("11")).to_be_disabled()
        day("18").click()
        expect(start).to_contain_text("12/03/2024")
        expect(end).to_contain_text("18/03/2024")

        start.click()
        expect(day("19")).to_be_disabled()
        expect(page.get_by_role("dialog")).to_be_in_viewport(ratio=0.98)
        if capture:
            page.screenshot(path=capture)
        page.keyboard.press("Escape")
        expect(page.get_by_role("dialog")).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors and not external, (errors, external)
        return {
            "date": "01/03/2024", "start": "12/03/2024", "end": "18/03/2024",
            "blockedBeforeStart": True, "blockedAfterEnd": True,
            "calendarInViewport": True, "noHorizontalOverflow": True, "externalRequests": 0,
        }
    finally:
        context.close()


def main(output):
    output.mkdir(parents=True, exist_ok=True)
    reports, export_hashes = [], {}
    components = [
        {"name": "bpm.dateInput", "fields": {"title": "Date de visite"}},
        {"name": "bpm.dateRangePicker", "fields": {"title": "Période de collecte"}},
    ]
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(executable_path=os.environ["MODULAR_TEST_CHROMIUM"])
        for target in ("site", "app", "desktop", "extension"):
            plan = {"target": target, "title": "Calendrier de démonstration", "components": components}
            check = studio_check(plan)
            assert check["valid"] and check["target"] == target
            assert [item["name"] for item in check["items"]] == [item["name"] for item in components]
            assert all(not item["defaults"] for item in check["items"])
            html, archive = (output / f"Calendrier-{target}.{extension}" for extension in ("html", "zip"))
            html.write_bytes(studio_export(plan))
            archive.write_bytes(studio_export(plan, format="zip"))
            for exported in (html, archive):
                with exported.open("rb") as stream:
                    export_hashes[exported.name] = file_digest(stream, "sha256").hexdigest()
            with TemporaryDirectory() as temp:
                with ZipFile(archive) as zipped:
                    assert zipped.testzip() is None
                    assert ("app.webmanifest" in zipped.namelist()) == (target in {"app", "desktop"})
                    assert ("manifest.json" in zipped.namelist()) == (target == "extension")
                    zipped.extractall(temp)
                handler = partial(QuietHandler, directory=temp)
                with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
                    thread = Thread(target=server.serve_forever)
                    thread.start()
                    base = f"http://127.0.0.1:{server.server_port}/"
                    try:
                        for width, zone in ((390, "America/Los_Angeles"), (1440, "Asia/Tokyo")):
                            for offline in (True, False):
                                mode = "autonome" if offline else "zip"
                                capture = None if offline else output / f"{target}-{width}.png"
                                result = visit(browser, html.resolve().as_uri() if offline else base,
                                               base, width, zone, offline, capture)
                                reports.append({"target": target, "width": width, "mode": mode,
                                                "zone": zone, **result})
                                print(f"{target} {width}px {mode} {zone}: calendar verified", flush=True)
                    finally:
                        server.shutdown()
                        thread.join()
        version = browser.version
        browser.close()
    assert len(reports) == 16
    (output / "Recette-Chromium.json").write_text(json.dumps({
        "revision": os.environ.get("GITHUB_SHA"),
        "browser": version,
        "exports": export_hashes,
        "runs": reports,
    }, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())

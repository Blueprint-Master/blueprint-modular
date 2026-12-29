"""Qualify the local itinerary in an MV3 tab and the installed action popup."""

import argparse
from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


TITLE = "Itinéraire local de recette"
PLAN = {
    "target": "extension",
    "title": TITLE,
    "components": [{
        "name": "bpm.routePlanner",
        "fields": {
            "title": "Parcours local de recette",
            "value": "420",
            "lines": (
                "depart | Arrêt A | 48.8566 | 2.3522\n"
                "relais | Arrêt B | 48.8662 | 2.3338\n"
                "fin | Arrêt C | 48.8451 | 2.3742"
            ),
        },
    }],
}
BEFORE = ["Arrêt A", "Arrêt B", "Arrêt C"]
AFTER = ["Arrêt B", "Arrêt A", "Arrêt C"]

# Run the same measurement in the extension tab and the popup document.
SNAPSHOT = """doc => {
    const moves = [...doc.querySelectorAll('li > button[aria-label="Descendre"]')];
    const labels = moves.map(button => button.parentElement.children[1].textContent);
    const controls = moves[0]?.closest("ul")?.parentElement?.getBoundingClientRect();
    const map = doc.querySelector(".leaflet-container");
    const icons = [...(map?.querySelectorAll(".leaflet-marker-icon") ?? [])];
    const box = map?.getBoundingClientRect();
    const visible = icons.filter(icon => {
        const marker = icon.getBoundingClientRect();
        return marker.width > 0 && marker.height > 0 && marker.left >= box.left &&
            marker.right <= box.right && marker.top >= box.top && marker.bottom <= box.bottom;
    }).length;
    const distance = doc.body.innerText.match(/Distance \\(orthodromique\\) :\\s*([0-9.]+) km/)?.[1];
    return {labels, markers: icons.length, visible, distance,
        mapWidth: box?.width ?? 0, mapBelowControls: !!box && !!controls && box.top >= controls.bottom,
        viewportWidth: doc.documentElement.clientWidth,
        scrollWidth: doc.documentElement.scrollWidth};
}"""


def export_fixture(output):
    report = bpm.studio_check(PLAN)
    assert report["valid"] and report["target"] == "extension", report
    assert report["items"][0]["name"] == "bpm.routePlanner" and not report["items"][0]["sampleOnly"]
    (output / "plan.json").write_text(json.dumps(PLAN, ensure_ascii=False, indent=2) + "\n")
    (output / "qualification.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    html = output / "route-planner.html"
    html.write_bytes(bpm.studio_export(PLAN))
    package = output / "route-planner.zip"
    package.write_bytes(bpm.studio_export(PLAN, format="zip"))
    unpacked = output / "extension"
    with ZipFile(package) as archive:
        assert archive.testzip() is None
        assert all(not PurePosixPath(name).is_absolute() and ".." not in PurePosixPath(name).parts
                   for name in archive.namelist())
        archive.extractall(unpacked)
    manifest = json.loads((unpacked / "manifest.json").read_text())
    assert manifest["manifest_version"] == 3 and manifest["name"] == TITLE, manifest
    assert manifest["action"]["default_popup"] == "index.html"
    assert not any(manifest.get(key) for key in ("permissions", "host_permissions", "web_accessible_resources")), manifest
    return html, package, unpacked, manifest


def assert_route(result, labels, distance):
    assert result["labels"] == labels and result["distance"] == distance, result
    assert result["markers"] == result["visible"] == 3 and result["mapWidth"] > 0, result


def exercise_document(page, output, screenshot):
    page.get_by_text("5.49 km", exact=True).wait_for()
    page.wait_for_function(f"() => ({SNAPSHOT})(document).visible === 3")
    initial = page.evaluate(f"() => ({SNAPSHOT})(document)")
    assert_route(initial, BEFORE, "5.49")
    page.get_by_role("button", name="Descendre", exact=True).first.click()
    page.get_by_text("3.77 km", exact=True).wait_for()
    reordered = page.evaluate(f"() => ({SNAPSHOT})(document)")
    assert_route(reordered, AFTER, "3.77")
    page.screenshot(path=output / screenshot, full_page=True, animations="disabled")
    return {"initial": initial, "reordered": reordered}


def assert_popup_fits(result):
    assert 0 < result["viewportWidth"] and result["scrollWidth"] <= result["viewportWidth"], result


def exercise_popup(page, location, output):
    views = "chrome.extension.getViews({type: 'popup'})"
    document = f"{views}[0].document"
    measure = f"() => ({SNAPSHOT})({document})"
    assert page.evaluate(f"{views}.length") == 0
    page.evaluate("() => chrome.action.openPopup()")
    page.wait_for_function(
        f"""url => {{
            const [view] = {views};
            return view?.location.href === url && ({SNAPSHOT})(view.document).visible === 3;
        }}""", arg=location,
    )
    assert page.evaluate(f"() => {document} !== document")
    initial = page.evaluate(measure)
    assert_route(initial, BEFORE, "5.49")
    assert_popup_fits(initial)
    page.evaluate(f"""() => {document}
        .querySelector('button[aria-label="Descendre"]').click()""")
    page.wait_for_function(f"() => ({SNAPSHOT})({document}).distance === '3.77'")
    reordered = page.evaluate(measure)
    assert_route(reordered, AFTER, "3.77")
    assert_popup_fits(reordered)
    # Chrome animates the popup surface independently of its document.
    page.evaluate(f"() => new Promise(resolve => {views}[0].setTimeout(resolve, 300))")
    run(["import", "-window", "root", str(output / "popup-order.png")], check=True, timeout=8)
    page.evaluate(f"""() => {document}.querySelector(".leaflet-container")
        .scrollIntoView({{block: "end", behavior: "instant"}})""")
    page.wait_for_function(f"""() => {{
        const [view] = {views};
        const markers = [...view.document.querySelectorAll(".leaflet-marker-icon")];
        return markers.length === 3 && markers.every(marker => {{
            const box = marker.getBoundingClientRect();
            return box.left >= 0 && box.right <= view.document.documentElement.clientWidth &&
                box.top >= 0 && box.bottom <= view.document.documentElement.clientHeight;
        }});
    }}""")
    after_scroll = page.evaluate(measure)
    assert_route(after_scroll, AFTER, "3.77")
    assert_popup_fits(after_scroll)
    run(["import", "-window", "root", str(output / "popup-native.png")], check=True, timeout=8)
    page.evaluate(f"() => {views}[0].close()")
    page.wait_for_function(f"() => {views}.length === 0")
    return {"separateDocument": True, "initial": initial, "reordered": reordered,
            "afterScroll": after_scroll, "allMarkersInViewportAfterScroll": True, "closed": True}


def verify(output, document_only):
    html, package, unpacked, manifest = export_fixture(output)
    errors, http_requests = [], []
    with TemporaryDirectory(prefix="studio-route-mv3-") as profile, sync_playwright() as runtime:
        if document_only:
            executable = os.getenv("MODULAR_TEST_CHROMIUM")
            owner = runtime.chromium.launch(executable_path=executable, channel=None if executable else "chromium")
            context = owner.new_context(offline=True, viewport={"width": 390, "height": 844})
        else:
            owner = context = runtime.chromium.launch_persistent_context(
                profile, channel="chromium", headless=False, offline=True,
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
            context.on("request", lambda r: http_requests.append(r.url) if r.url.startswith(("http://", "https://")) else None)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(location)
            document = exercise_document(page, output, "document.png")
            width_checks = {}
            if document_only:
                for width in (245, 280, 320, 390, 600, 1440):
                    page.set_viewport_size({"width": width, "height": 844})
                    page.reload()
                    sample = exercise_document(page, output, f"document-{width}.png")
                    for result in sample.values():
                        assert result["scrollWidth"] <= result["viewportWidth"], result
                        assert result["mapWidth"] >= 175, result
                        assert result["mapBelowControls"] == (width <= 390), result
                    width_checks[str(width)] = sample
            popup = None
            if not document_only:
                assert page.evaluate("chrome.runtime.id") == extension_id
                assert page.evaluate("chrome.action.getPopup({})") == location
                installed_manifest = page.evaluate("chrome.runtime.getManifest()")
                for key in ("manifest_version", "name", "version", "action"):
                    assert installed_manifest[key] == manifest[key], installed_manifest
                assert not any(installed_manifest.get(key) for key in (
                    "permissions", "host_permissions", "web_accessible_resources"
                )), installed_manifest
                popup = exercise_popup(page, location, output)
            page.reload()
            page.get_by_text("5.49 km", exact=True).wait_for()
            page.wait_for_function(f"() => ({SNAPSHOT})(document).visible === 3")
            assert_route(page.evaluate(f"() => ({SNAPSHOT})(document)"), BEFORE, "5.49")
            assert not http_requests and not errors, (http_requests, errors)
            record = {
                "wheel": bpm.__version__, "archiveSha256": sha256(package.read_bytes()).hexdigest(),
                "browser": page.evaluate("navigator.userAgent"), "manifest": manifest,
                "mode": "offline HTML" if document_only else "installed MV3",
                "document": document, "widthChecks": width_checks, "popup": popup,
                "originalOrderAfterReload": True,
                "httpRequestsObserved": len(http_requests), "documentErrors": len(errors),
            }
            (output / "result.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
            print(json.dumps(record, ensure_ascii=False))
        finally:
            owner.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--document-only", action="store_true")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=False)
    verify(args.output.resolve(), args.document_only)

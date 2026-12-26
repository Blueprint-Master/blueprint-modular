"""Exercise an unpacked Studio export in a disposable Chromium profile."""

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


TITLE = "Coordonnées équatoriales"
PLAN = {
    "target": "extension",
    "title": TITLE,
    "components": [{"name": "bpm.skyMap", "fields": {
        "title": "Observations relevées",
        "body": "hours",
        "value": "380",
        "lines": "sirius | Sirius | 6.7525 | -16.7161\nvega | Véga | 18.6156 | 38.7837",
    }}],
}


def build(output):
    extension = output / "unpacked"
    extension.mkdir(parents=True, exist_ok=False)
    (output / "plan.json").write_text(json.dumps(PLAN, ensure_ascii=False, indent=2))
    (output / "autonome.html").write_bytes(bpm.studio_export(PLAN))
    payload = bpm.studio_export(PLAN, format="zip")
    (output / "extension.zip").write_bytes(payload)
    with ZipFile(io.BytesIO(payload)) as archive:
        assert archive.testzip() is None
        archive.extractall(extension)
    manifest = json.loads((extension / "manifest.json").read_text())
    assert manifest["manifest_version"] == 3 and manifest["name"] == TITLE
    popup = manifest["action"]["default_popup"]
    assert popup == "index.html" and (extension / popup).is_file()
    assert not manifest.get("permissions") and not manifest.get("host_permissions")
    return extension, manifest, hashlib.sha256(payload).hexdigest()


def verify(extension, manifest, output):
    with TemporaryDirectory(prefix="bpm-extension-profile-") as profile, sync_playwright() as pw:
        context = pw.chromium.launch_persistent_context(
            profile,
            channel="chromium",
            executable_path=os.getenv("MODULAR_TEST_CHROMIUM"),
            args=[f"--disable-extensions-except={extension}", f"--load-extension={extension}"],
            viewport={"width": 1440, "height": 900},
            offline=True,
        )
        try:
            page = context.pages[0]
            page.goto("chrome://extensions/")
            card = page.locator("extensions-item").filter(has=page.get_by_text(TITLE, exact=True))
            card.wait_for(timeout=10000)
            extension_id = card.get_attribute("id")
            assert extension_id and len(extension_id) == 32, extension_id
            page.screenshot(path=output / "extension-chargee.png")

            location = f'chrome-extension://{extension_id}/{manifest["action"]["default_popup"]}'
            failures = []
            page.on("pageerror", lambda error: failures.append(str(error)))
            page.on("request", lambda request: failures.append(request.url) if request.url.startswith("http") else None)
            page.goto(location)
            installed = page.evaluate("""async () => ({
              id: chrome.runtime.id,
              manifest: chrome.runtime.getManifest(),
              popup: await chrome.action.getPopup({})
            })""")
            assert installed["id"] == extension_id and installed["popup"] == location, installed
            active_manifest = installed["manifest"]
            assert active_manifest["manifest_version"] == manifest["manifest_version"]
            assert active_manifest["action"]["default_popup"] == manifest["action"]["default_popup"]
            assert not active_manifest.get("permissions") and not active_manifest.get("host_permissions")
            heading = page.get_by_role("heading", level=1, name=TITLE)
            heading.wait_for()
            page.evaluate("document.fonts.ready")
            geometry = heading.evaluate(r"""heading => {
              const text = heading.firstChild;
              const range = document.createRange();
              const cuts = [...text.data.matchAll(/\S+/g)].filter(word => {
                range.setStart(text, word.index);
                range.setEnd(text, word.index + word[0].length);
                return range.getClientRects().length > 1;
              }).map(word => word[0]);
              return {
                font: parseFloat(getComputedStyle(heading).fontSize),
                parentFont: parseFloat(getComputedStyle(heading.parentElement).fontSize),
                width: heading.closest('main').getBoundingClientRect().width,
                cuts
              };
            }""")
            assert geometry["width"] == 370 and not geometry["cuts"], geometry
            assert abs(geometry["font"] - 2.15 * geometry["parentFont"]) < 0.1, geometry
            star = page.get_by_role("button", name="Sirius", exact=False)
            star.press("Enter")
            assert star.get_attribute("aria-pressed") == "true"
            heading.locator("xpath=ancestor::main").screenshot(path=output / "document-popup.png")
            page.reload()
            assert star.get_attribute("aria-pressed") == "false"
            assert not failures, failures
            return {"browserUserAgent": page.evaluate("navigator.userAgent"), "geometry": geometry,
                    "installed": True, "keyboardSelection": True, "reloadReset": True}
        finally:
            context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--prepare-only", action="store_true")
    args = parser.parse_args()
    output = args.output.resolve()
    extension, manifest, checksum = build(output)
    result = {"sha256": checksum, "fixturePrepared": True}
    if not args.prepare_only:
        result.update(verify(extension, manifest, output))
    (output / "result.json").write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps(result))

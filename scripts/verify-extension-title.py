"""Reproduce the extension title wrap on exported pages in local Chromium."""

import argparse
import io
import json
import os
from pathlib import Path
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


TARGETS = ("site", "app", "desktop", "extension")
WIDTHS = (320, 390, 768, 1440)
TITLE = "Coordonnées équatoriales"

GEOMETRY = r"""heading => {
  const text = heading.firstChild;
  const line = document.createRange();
  const broken = [...text.data.matchAll(/\S+/g)].filter(word => {
    line.setStart(text, word.index);
    line.setEnd(text, word.index + word[0].length);
    return line.getClientRects().length > 1;
  }).map(word => word[0]);
  return {
    font: parseFloat(getComputedStyle(heading).fontSize),
    height: heading.getBoundingClientRect().height,
    surface: heading.closest('main').getBoundingClientRect().width,
    overflows: document.documentElement.scrollWidth > innerWidth,
    broken
  };
}"""


def build(directory, target):
    spec = {
        "target": target,
        "title": TITLE,
        "components": [{"name": "bpm.skyMap", "fields": {
            "title": "Observations relevées",
            "body": "hours",
            "value": "380",
            "lines": "sirius | Sirius | 6.7525 | -16.7161\nvega | Véga | 18.6156 | 38.7837",
        }}],
    }
    directory.mkdir(parents=True, exist_ok=True)
    (directory / "plan.json").write_text(json.dumps(spec, ensure_ascii=False, indent=2))
    (directory / "autonome.html").write_bytes(bpm.studio_export(spec))
    zipped = bpm.studio_export(spec, format="zip")
    (directory / "export.zip").write_bytes(zipped)
    with ZipFile(io.BytesIO(zipped)) as archive:
        assert archive.testzip() is None
        archive.extractall(directory)
    if target == "extension":
        manifest = json.loads((directory / "manifest.json").read_text())
        assert manifest["manifest_version"] == 3
        assert manifest["action"]["default_popup"] == "index.html"
        assert not manifest.get("permissions") and not manifest.get("host_permissions")


def capture(output):
    observations = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        print(f"Chromium {browser.version}")
        page = browser.new_page(offline=True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: errors.append(request.url) if request.url.startswith("http") else None)
        for target in TARGETS:
            folder = output / target
            build(folder, target)
            for entry in ("index.html", "autonome.html"):
                document = folder / entry
                for width in WIDTHS:
                    page.set_viewport_size({"width": width, "height": 900})
                    page.goto(document.resolve().as_uri())
                    heading = page.get_by_role("heading", level=1, name=TITLE)
                    heading.wait_for()
                    page.evaluate("document.fonts.ready")
                    measure = heading.evaluate(GEOMETRY)
                    star = page.get_by_role("button", name="Sirius", exact=False)
                    star.press("Enter")
                    assert star.get_attribute("aria-pressed") == "true"
                    observations.append(dict(target=target, entry=entry, width=width, **measure))
                    if width in (390, 1440):
                        page.screenshot(path=folder / f"{document.stem}-{width}.png", full_page=True)
        browser.close()
        assert not errors, errors
    (output / "geometry.json").write_text(json.dumps(observations, ensure_ascii=False, indent=2))
    return observations


def verify(observations, baseline):
    for row, before in zip(observations, baseline, strict=True):
        assert (row["target"], row["entry"], row["width"]) == (
            before["target"], before["entry"], before["width"]
        )
        if row["target"] != "extension":
            assert row == before, (row, before)
            continue
        assert row["surface"] == before["surface"], (row, before)
        assert not row["overflows"] and not row["broken"], row
    popup = [r for r in observations if r["target"] == "extension" and r["entry"] == "index.html"]
    assert len({r["font"] for r in popup}) == 1, popup


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--baseline", type=Path)
    args = parser.parse_args()
    observations = capture(args.output)
    if args.baseline:
        verify(observations, json.loads(args.baseline.read_text()))
    print(f"{len(observations)} rendus et sélections clavier")

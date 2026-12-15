"""Regression test. Run with an installed wheel, Node and local Chromium."""
import json
import os
from pathlib import Path
import sys
import time
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


def verify(out, historical):
    cases = json.loads((Path(__file__).resolve().parents[1] / "studio/tests/readings.json").read_text())
    out.mkdir(parents=True, exist_ok=True)
    results = []
    start = time.perf_counter()
    for target in ("site", "app", "desktop", "extension"):
        for key, field, value, expected in cases:
            plan = dict(title="Repères", target=target, components=[
                dict(name="bpm."+key, fields={field:value})])
            try:
                accepted = bpm.studio_check(plan)["valid"]
            except ValueError:
                accepted = False
            results.append(dict(plan=plan, expected=expected, accepted=accepted,
                                nonempty=bool(value.strip())))
    (out/"checks.json").write_text(json.dumps(results, ensure_ascii=False, indent=2))
    print(len(results), "plans in seconds", round(time.perf_counter()-start, 2))
    for mode in ("nonempty","accepted"):
        print(mode, "false positives", sum(r[mode] and not r["expected"] for r in results),
              "false negatives", sum(not r[mode] and r["expected"] for r in results))
    if historical:
        return
    assert all(r["accepted"] == r["expected"] for r in results)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for target in ("site", "app", "desktop", "extension"):
            folder = out/target
            folder.mkdir(exist_ok=True)
            plan = dict(title="Repères", target=target, components=[
                dict(name="bpm.machineStatus", fields=dict(title="Presse",body="unknown")),
                dict(name="bpm.sensorGrid", fields=dict(title="Chambres",lines="Sud | -1,5 | °C | warning\nNord | — | °C | offline")),
                dict(name="bpm.mapLegend", fields=dict(title="Circuit",lines=cases[12][2])),
                dict(name="bpm.treemap",fields=dict(title="Trajets",lines="Pont | 2\nParc | 3\nBois | 5"))])
            (folder/"plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
            (folder/"export.zip").write_bytes(bpm.studio_export(plan,format="zip"))
            with ZipFile(folder/"export.zip") as z:
                assert not z.testzip()
                z.extractall(folder)
            for width in (320,390,1024,1440):
                page = browser.new_page(offline=True, viewport=dict(width=width,height=850))
                page.set_default_timeout(5000)
                page.on("pageerror",lambda e: errors.append(str(e)))
                page.on("request",lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
                page.goto((folder/"index.html").as_uri())
                def root(key):
                    return page.locator('[data-core="bpm.'+key+'"]')
                root("machineStatus").get_by_text("Inconnu",exact=True).wait_for()
                sensor = root("sensorGrid").inner_text().lower()
                assert "-1,5" in sensor and "hors ligne" in sensor and "avertissement" in sensor and "—" in sensor, sensor
                assert not page.locator("[data-judgment]").count()
                legend = root("mapLegend").get_by_role("region",name="Circuit")
                assert "Piste" in legend.inner_text()
                assert legend.locator("span[aria-hidden]").evaluate_all("els=>els.map(e=>e.style.background)") == [
                    "rgb(18, 52, 86)", "rgb(90, 103, 139)", "rgb(136, 204, 0)"]
                tree = root("treemap")
                rects = tree.locator("svg rect").evaluate_all("els=>els.map(e=>(e.width.baseVal.value+2)*(e.height.baseVal.value+2))")
                assert len(rects)==3 and all(abs(v/sum(rects)-w)<0.001 for v,w in zip(rects,[.2,.3,.5])), rects
                assert all(word in tree.inner_text() for word in ("Pont","Parc","Bois"))
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.screenshot(path=str(folder/f"{width}.png"),full_page=True)
                page.close()
        browser.close()
    assert not errors, errors[:5]
    print("16 offline layouts verified")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), sys.argv[2:] == ["--historical"])

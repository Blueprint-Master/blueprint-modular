"""Compare the exported editor against frozen expectations and a native JS baseline."""
import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import sync_playwright


def verify(out, historical=False):
    cases = json.loads((Path(__file__).resolve().parents[1] / "docs/json-editor/cases.json").read_text())
    rows, errors = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        for target in ("site", "app", "desktop", "extension"):
            path = out / target
            path.mkdir(parents=True, exist_ok=True)
            plan = dict(title="Validation", target=target, components=[
                dict(name="bpm.jsonEditor", fields=dict(title="Données", body='{"trajets":2}'))
            ])
            archive = path / "export.zip"
            archive.write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(archive) as z:
                assert z.testzip() is None
                z.extractall(path)
            for width in (390, 1440):
                page = browser.new_page(offline=True, viewport=dict(width=width, height=844))
                page.set_default_timeout(5000)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
                page.goto((path / "index.html").as_uri())
                root = page.locator('[data-core="bpm.jsonEditor"]')
                field = root.locator("textarea")
                for name, value, valid, *pretty in cases:
                    baseline = page.evaluate("""s => {
                        try { return [true, JSON.stringify(JSON.parse(s), null, 2)] }
                        catch { return [false, s] }
                    }""", value)
                    field.fill(value)
                    before = root.get_by_text("JSON valide", exact=True).is_visible()
                    field.blur()
                    after = root.get_by_text("JSON valide", exact=True).is_visible()
                    actual = field.input_value()
                    wanted = pretty[0] if pretty else value
                    rows.append(dict(target=target, width=width, case=name, expected=valid,
                                     before=before, after=after, actual=actual, wanted=wanted,
                                     baseline=baseline, aria=field.get_attribute("aria-invalid")))
                    if name in ("spaces", "unfinished", "correction"):
                        page.screenshot(path=str(path / f"{width}-{name}.png"), full_page=True)
                    if not historical:
                        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.close()
        browser.close()
    (out / "results.json").write_text(json.dumps(rows, indent=2, ensure_ascii=False))
    assert len(rows) == 8 * len(cases) and not errors, errors[:5]
    for label in ("baseline", "editor"):
        flags = [(r["baseline"] if label == "baseline" else [r["after"], r["actual"]]) for r in rows]
        print(label, len(rows), "false positives", sum(v and not r["expected"] for (v, _), r in zip(flags, rows)),
              "false negatives", sum(not v and r["expected"] for (v, _), r in zip(flags, rows)),
              "text mismatches", sum(t != r["wanted"] for (_, t), r in zip(flags, rows)))
    if not historical:
        for r in rows:
            assert r["before"] == r["after"] == r["expected"], r
            assert r["actual"] == r["wanted"], r
            assert r["aria"] == str(not r["expected"]).lower(), r


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), sys.argv[2:] == ["--historical"])

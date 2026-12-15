"""Run from a Studio build directory. Requires Playwright and local Chromium."""
import json
import os
from pathlib import Path
import subprocess
import tempfile

from playwright.sync_api import sync_playwright
from verify_pwa import verify_pwa


def verify(root):
    subprocess.run(["node", "scripts/check-exports.mjs", str(root)], check=True)
    batches = json.loads((root / "index.json").read_text())
    issues, renders, blocks = [], 0, 0
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        page = browser.new_page(offline=True)
        page.on("pageerror", lambda error: issues.append(str(error)))
        page.on("request", lambda r: issues.append(r.url[:120]) if r.url.startswith("http") else None)
        for batch in batches:
            artifact = root / batch["target"] / str(batch["offset"]) / "index.html"
            for width in (320, 390, 1024, 1440):
                page.set_viewport_size(dict(width=width, height=844))
                page.goto(artifact.as_uri())
                page.locator("main").wait_for(timeout=5000)
                page.evaluate("document.fonts.ready")
                result = page.evaluate(r"""types => {
                    const missing = types.filter(type => {
                        const el = document.querySelector("main ." + CSS.escape(type));
                        return !el || !el.childElementCount || el.getBoundingClientRect().height <= 0;
                    });
                    return {
                        missing,
                        overflow: document.documentElement.scrollWidth > innerWidth,
                        invalid: /\bNaN\b|\bundefined\b/.test(document.body.innerText)
                    };
                }""", batch["types"])
                if any(result.values()):
                    issues.append((batch["target"], batch["offset"], width, result))
                renders += 1
                blocks += len(batch["types"])
        page.goto((root / "prefs.html").as_uri())
        page.locator(".settings input").first.check()
        page.reload()
        page.locator("main.large").wait_for(timeout=4000)
        page.evaluate("() => { Storage.prototype.setItem = () => { throw new Error('quota'); }; }")
        page.locator(".settings input").last.check()
        page.locator("main.strong [role=alert]").wait_for(timeout=3000)
        verify_pwa(browser, root)
        browser.close()
    if issues:
        raise RuntimeError(issues)
    print(f"{len(batches)} exports, {renders} renders, {blocks} block checks passed")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        verify(Path(tmp) / "products")

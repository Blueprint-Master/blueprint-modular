"""Installed Python -> editable file input -> four offline exports, no external traffic."""
import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

import bpm
from playwright.sync_api import expect, sync_playwright


def exercise(page, path, width, screenshots):
    page.set_viewport_size(dict(width=width, height=844))
    page.goto(path.as_uri())
    block = page.locator('[data-core="bpm.fileUploader"]')
    status = block.get_by_role("status")
    output = block.locator("pre")
    picker = block.locator('input[type="file"]')
    expect(picker).to_have_attribute("accept", ".txt")
    expect(output).to_have_count(0)
    clear = block.get_by_role("button", name="Effacer")

    def choose(content, name="Note.TXT"):
        picker.set_input_files(dict(name=name, mimeType="text/plain", buffer=content))

    text = "Épreuve\n<img src='https://example.invalid'>\n" + "é" * 280
    with page.expect_file_chooser() as chooser:
        block.get_by_role("button", name="Choisir un fichier").click()
    chooser.value.set_files(dict(name="Note.TXT", mimeType="text/plain", buffer=text.encode()))
    expect(output).to_have_text(text)
    assert not block.locator("img").count()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    block.screenshot(path=screenshots / f"{path.parent.name}-{width}.png")
    clear.click()
    expect(output).to_have_count(0)
    choose(text.encode())
    expect(output).to_have_text(text)
    for content, name, reason in [
        (b"example", "a.txt.html", "Extension"),
        (b"", "a.txt", "vide"),
        (b"x\x00y", "a.txt", "binaire"),
        (b"\xff", "a.txt", "UTF-8"),
        ("é".encode() * 513, "a.txt", "volumineux"),
    ]:
        choose(content, name)
        expect(status).to_contain_text(reason)
        expect(output).to_have_count(0)
        choose("é".encode() * 512)
        expect(status).to_have_text("1024 octets")
        expect(output).to_have_text("é" * 512)

    # Hold a read until the user clears or replaces it.
    page.evaluate("""() => {
      const read = File.prototype.arrayBuffer;
      File.prototype.arrayBuffer = function() {
        if (this.name !== 'slow.txt') return read.call(this);
        return new Promise(resolve => { window.release = () => resolve(read.call(this)); });
      };
    }""")
    for replace in (False, True):
        choose(b"obsolete", "slow.txt")
        expect(status).to_contain_text("Lecture")
        if replace:
            choose(b"recent")
            expect(output).to_have_text("recent")
        else:
            clear.click()
        page.evaluate("async () => { window.release(); await new Promise(r=>setTimeout(r,80)); }")
        if replace:
            expect(output).to_have_text("recent")
        else:
            expect(output).to_have_count(0)
    page.reload()
    expect(picker).to_have_count(1)
    expect(output).to_have_count(0)
    print(path.parent.name, width, "OK", flush=True)


def verify(out, screenshots):
    screenshots.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        page = browser.new_page(offline=True)
        page.set_default_timeout(5000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
        print(browser.version, bpm.__file__)
        for target in ("site", "app", "desktop", "extension"):
            folder = out / target
            folder.mkdir(parents=True, exist_ok=True)
            fields = dict(title="Note", body="txt", value="1")
            item = dict(name="bpm.fileUploader", fields=fields)
            plan = dict(title="Lecture locale", target=target, components=[item])
            assert bpm.studio_check(plan)["valid"]
            for invalid in [dict(body="html"), dict(value="0"), dict(value="65"), dict(value="1.5")]:
                try:
                    bpm.studio_export(dict(plan, components=[dict(item, fields=fields | invalid)]))
                except ValueError:
                    continue
                raise AssertionError(invalid)
            (folder / "plan.json").write_text(json.dumps(plan, indent=2))
            (folder / "export.zip").write_bytes(bpm.studio_export(plan, format="zip"))
            with ZipFile(folder / "export.zip") as archive:
                assert archive.testzip() is None
                block = json.loads(archive.read("project.json"))["pages"][0]["blocks"][-1]
                assert block["type"] == "ui_fileUploader" and fields.items() <= block.items()
                archive.extractall(folder)
            for width in (320, 390, 1440):
                exercise(page, folder / "index.html", width, screenshots)
            if target == "site":
                single = out / "standalone" / "index.html"
                single.parent.mkdir(exist_ok=True)
                single.write_bytes(bpm.studio_export(plan))
                for width in (320, 390, 1440):
                    exercise(page, single, width, screenshots)
        browser.close()
    assert not errors, errors[:4]
    print("16 invalid plans refused, no HTTP requests or page errors")


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

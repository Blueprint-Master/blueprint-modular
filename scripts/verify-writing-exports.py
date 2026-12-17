"""Offline behavior of the two writing blocks with the FR and EN workshop examples."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright, expect


def exercise(page, path, width, screenshot):
    page.goto(path.resolve().as_uri())
    en = "-en-" in path.name
    thread = page.locator('[data-core="bpm.commentThread"]')
    prompt = page.locator('[data-core="bpm.promptInput"]')
    expect(thread).to_contain_text("Quill" if en else "Plume")
    expect(prompt).to_be_visible()
    for word in ("Connecté", "Logged in", "Envoyer", "Send", "Publier", "Post", "tokens"):
        assert word not in thread.inner_text() + prompt.inner_text(), word
    def button(block, fr, eng):
        return block.get_by_role("button", name=eng if en else fr, exact=True)

    def send():
        return button(thread, "Ajouter", "Add")

    root = thread.get_by_role("textbox", name="New comment" if en else "Nouveau commentaire")
    reply = button(thread, "Répondre", "Reply")
    expect(send()).to_be_disabled()
    root.fill("   ")
    expect(send()).to_be_disabled()
    root.fill("Couverture <b>avant</b>")
    send().click()
    expect(root).to_have_value("")
    expect(thread).to_contain_text("<b>avant</b>")
    expect(thread.locator("b")).to_have_count(0)
    reply.click()
    response = thread.locator("textarea").first
    response.fill("Annulé")
    button(thread, "Annuler", "Cancel").click()
    reply.click()
    expect(response).to_have_value("")
    response.fill("Couleur" if not en else "Colour")
    send().first.click()
    expect(reply).to_have_count(1)
    expect(thread).to_contain_text("Colour" if en else "Couleur")
    draft = prompt.get_by_role("textbox")
    preview = button(prompt, "Aperçu", "Preview")
    status = prompt.get_by_role("status")
    expect(preview).to_be_disabled()
    draft.fill("A" * 81)
    expect(draft).to_have_value("A" * 80)
    preview.click()
    expect(status).to_have_text("A" * 80)
    draft.press("Escape")
    expect(draft).to_have_value("")
    expect(status).to_be_empty()
    draft.fill("Check" if en else "Relire")
    draft.press("Enter")
    draft.press_sequentially("<i>2026</i>")
    expect(status).to_be_empty()
    draft.press("Control+Enter")
    assert status.inner_text() == draft.input_value() and "\n" in status.inner_text()
    expect(status.locator("i")).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for block in (thread, prompt):
        assert block.evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    if screenshot:
        page.screenshot(path=screenshot, full_page=True)
    button(prompt, "Effacer la consigne", "Clear prompt").click()
    expect(draft).to_have_value("")
    expect(reply).to_have_count(1)
    button(thread, "Effacer les commentaires", "Clear comments").click()
    expect(reply).to_have_count(0)
    root.fill("Reset 44")
    send().click()
    draft.fill("Reset 44")
    preview.click()
    page.reload()
    expect(root).to_have_value("")
    expect(reply).to_have_count(0)
    expect(draft).to_have_value("")
    expect(status).to_be_empty()
    print(path, width, "root, cancel, reply, limit, multiline, preview, clear, reset OK", flush=True)


def main():
    directory = Path(sys.argv[1])
    directory.mkdir(exist_ok=True, parents=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
        print(browser.version)
        for file in map(Path, sys.argv[2:]):
            for width in (320, 390, 1440):
                page = browser.new_page(offline=True, viewport=dict(width=width, height=870),
                                        has_touch=width < 900, reduced_motion="reduce")
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("request", lambda r: errors.append(r.url[:100])
                        if r.url.startswith(("http:", "https:")) else None)
                page.set_default_timeout(5000)
                shot = directory / f"{file.stem}-{width}.png" if file.stem != "index" else None
                exercise(page, file, width, shot)
                page.close()
        browser.close()
    assert not errors, errors
    assert len(sys.argv) > 2


if __name__ == "__main__":
    main()

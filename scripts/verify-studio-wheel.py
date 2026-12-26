"""Run against the installed wheel, with Node and Playwright. No web service required."""
import argparse
import io
import json
import os
from collections import Counter
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import time
from urllib.request import urlopen
import zipfile

import bpm
from playwright.sync_api import sync_playwright


def exercise(page):
    field = page.locator('[data-core="bpm.autocomplete"] input')
    field.fill("Lil")
    field.press("Enter")
    assert field.input_value() == "Lille"
    control = page.locator('[data-core="bpm.pagination"]')
    control.locator("button").last.click()
    assert "Cologne" in control.inner_text()
    return field



def verify_page_layout(product, target, width):
    layout = product.locator('[data-core="bpm.pageLayout"]')
    metrics = layout.evaluate("""layout => {
      const main = layout.querySelector('main');
      const heading = main.querySelector('h2');
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext('2d');
      function luminance(color) {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const channels = [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
        return channels.map(value => value / 255)
          .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
          .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
      }
      const colors = [luminance(getComputedStyle(heading).color),
        luminance(getComputedStyle(main).backgroundColor)];
      return { titleWidth: heading.clientWidth,
        contrast: (Math.max(...colors) + .05) / (Math.min(...colors) + .05),
        container: layout.firstElementChild.clientWidth,
        sidebar: layout.querySelector('aside').getBoundingClientRect().width };
    }""")
    assert metrics["titleWidth"] >= 112 and metrics["contrast"] >= 4.5, (target, width, metrics)
    if metrics["container"] > 460:
        assert metrics["sidebar"] == 220, (target, width, metrics)
    layout.get_by_role("button", name="Notes", exact=True).click()
    assert layout.get_by_role("status").inner_text().endswith("· notes")


def page_layout_plan(target):
    return dict(target=target, title="Navigation hors ligne", components=[dict(
        name="bpm.pageLayout", fields=dict(title="Carnet", body="overview", lines=(
            "overview | Vue | dashboard | Vue de départ\n"
            "notes | Notes | description | Contenu des notes\n"
            "review | Relecture | fact_check | Détail de relecture\n"
            "stock | Stock | inventory_2 | Archive de stock\n"
            "other | Autre | non_catalogued_symbol | Détail autre"
        )),
    )])


def verify_page_layout_icons(browser, work, targets):
    """Use one saved project per target, with touch and no network."""
    results = []
    for target in targets:
        plan = page_layout_plan(target)
        html = work / f"page-layout-icons-{target}.html"
        html.write_bytes(bpm.studio_export(plan))
        for width in (390, 1440):
            page = browser.new_page(offline=True, has_touch=width == 390,
                                    viewport=dict(width=width, height=844))
            attempts = []
            errors = []
            page.on("request", lambda r: attempts.append(r.url) if r.url.startswith("http") else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            try:
                page.goto(html.as_uri())
                layout = page.locator('[data-core="bpm.pageLayout"]')
                entries = layout.get_by_role("navigation").get_by_role("button")
                entries.last.wait_for()
                icons = entries.evaluate_all("""buttons => buttons.map(button => {
                  const svg = button.querySelector('svg[aria-hidden="true"]');
                  return svg && svg.getBoundingClientRect().width === 20
                    && svg.getBBox().width > 0 ? svg.innerHTML : null;
                })""")
                assert len(icons) == 5 and all(icons) and len(set(icons)) == 5, (target, width, icons)
                contract = entries.evaluate_all("""buttons => buttons.map(button => button.textContent)""")
                assert contract == ["Vue", "Notes", "Relecture", "Stock", "Autre"], contract
                collapse = layout.get_by_role("button", name="Réduire le menu", exact=True)
                reopen = layout.get_by_role("button", name="Ouvrir le menu", exact=True)
                if width == 390:
                    collapse.tap()
                else:
                    collapse.press("Enter")
                assert reopen.get_attribute("aria-expanded") == "false"
                assert float(reopen.evaluate("el => getComputedStyle(el).opacity")) == 1
                other = layout.get_by_role("button", name="Autre", exact=True)
                if width == 390:
                    other.tap()
                else:
                    other.press("Enter")
                assert layout.get_by_role("status").inner_text().endswith("· other")
                if width == 390:
                    reopen.tap()
                else:
                    reopen.press("Enter")
                assert collapse.get_attribute("aria-expanded") == "true"
                assert not attempts and not errors, (attempts, errors)
                page.screenshot(path=str(work / f"page-layout-icons-{target}-{width}.png"))
                results.append(dict(target=target, width=width, icons=5, requests=len(attempts)))
            finally:
                page.close()
    print(f"PageLayout pictograms, fallback and collapsed navigation · {len(results)} offline runs")
    (work / "page-layout-icons.json").write_text(json.dumps(results, indent=2) + "\n")


def verify_native_page_layout_popup(page, location):
    """Ask the Chromium action to open its own popup and inspect that view."""
    assert page.evaluate("() => chrome.extension.getViews({type: 'popup'}).length") == 0
    page.evaluate("() => chrome.action.openPopup()")
    page.wait_for_function("""location => {
        const [view] = chrome.extension.getViews({type: "popup"});
        return view?.location.href === location &&
            view.document.querySelector('[data-core="bpm.pageLayout"] nav button');
    }""", arg=location)
    result = page.evaluate("""() => {
        const views = chrome.extension.getViews({type: "popup"});
        const [view] = views;
        const layout = view.document.querySelector('[data-core="bpm.pageLayout"]');
        const icons = [...layout.querySelectorAll('nav button svg[aria-hidden="true"]')];
        return { count: views.length, distinctDocument: view.document !== document,
            url: view.location.href, width: view.innerWidth,
            hasOverflow: view.document.documentElement.scrollWidth > view.innerWidth,
            status: layout.querySelector('[role="status"]').textContent,
            icons: icons.map(icon => ({
                drawing: icon.innerHTML, width: icon.getBoundingClientRect().width
            })) };
    }""")
    assert result["count"] == 1 and result["distinctDocument"], result
    assert result["url"] == location and not result["hasOverflow"], result
    assert result["status"].endswith("· overview"), result
    assert 0 < result["width"] <= 800, result
    assert len(result["icons"]) == 5 and all(icon["width"] == 20 for icon in result["icons"]), result
    assert len({icon["drawing"] for icon in result["icons"]}) == 5, result
    page.evaluate("""() => {
        const [view] = chrome.extension.getViews({type: "popup"});
        view.close();
    }""")
    page.wait_for_function("() => chrome.extension.getViews({type: 'popup'}).length === 0")
    result["closed"] = True
    result["icons"] = len(result["icons"])
    return result


def verify_installed_page_layout(pw, work, native_popup=False):
    """Use the declared popup document of the actual unpacked MV3 export."""
    plan = page_layout_plan("extension")
    work.mkdir(parents=True, exist_ok=True)
    (work / "page-layout-mv3-plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n")
    (work / "page-layout-mv3.html").write_bytes(bpm.studio_export(plan))
    archive_path = work / "page-layout-mv3.zip"
    payload = bpm.studio_export(plan, format="zip")
    archive_path.write_bytes(payload)
    unpacked = work / "page-layout-mv3"
    unpacked.mkdir()
    with zipfile.ZipFile(io.BytesIO(payload)) as archive:
        assert archive.testzip() is None
        archive.extractall(unpacked)
    manifest = json.loads((unpacked / "manifest.json").read_text())
    assert manifest["manifest_version"] == 3 and manifest["name"] == plan["title"]
    popup = manifest["action"]["default_popup"]
    assert popup == "index.html" and (unpacked / popup).is_file()
    assert not manifest.get("permissions") and not manifest.get("host_permissions")

    with tempfile.TemporaryDirectory(prefix="bpm-page-layout-profile-") as profile:
        context = pw.chromium.launch_persistent_context(
            profile, channel="chromium", executable_path=os.getenv("MODULAR_TEST_MV3_CHROMIUM"),
            args=[f"--disable-extensions-except={unpacked}", f"--load-extension={unpacked}"],
            viewport={"width": 390, "height": 844}, offline=True, headless=not native_popup,
        )
        try:
            page = context.pages[0]
            page.set_default_timeout(10000)
            page.goto("chrome://extensions/")
            card = page.locator("extensions-item").filter(
                has=page.get_by_text(plan["title"], exact=True)
            )
            card.wait_for()
            extension_id = card.get_attribute("id")
            assert extension_id and len(extension_id) == 32, extension_id
            page.screenshot(path=work / "page-layout-mv3-loaded.png")
            location = f"chrome-extension://{extension_id}/{popup}"
            failures = []
            page.on("pageerror", lambda error: failures.append(str(error)))
            page.on("request", lambda request: failures.append(request.url)
                    if request.url.startswith("http") else None)
            page.goto(location)
            active = page.evaluate("""async () => ({
              id: chrome.runtime.id, manifest: chrome.runtime.getManifest(),
              popup: await chrome.action.getPopup({})
            })""")
            assert active["id"] == extension_id and active["popup"] == location, active
            for key in ("manifest_version", "name", "version", "action"):
                assert active["manifest"][key] == manifest[key], active
            assert not active["manifest"].get("permissions")
            assert not active["manifest"].get("host_permissions")

            layout = page.locator('[data-core="bpm.pageLayout"]')
            entries = layout.get_by_role("navigation").get_by_role("button")
            entries.last.wait_for()
            symbols = entries.evaluate_all("""buttons => buttons.map(button => {
              const svg = button.querySelector('svg[aria-hidden="true"]');
              return svg && svg.getBoundingClientRect().width === 20
                && svg.getBBox().width > 0 ? svg.innerHTML : null;
            })""")
            assert len(symbols) == 5 and all(symbols) and len(set(symbols)) == 5, symbols

            sidebar = layout.locator("aside").element_handle()
            collapse = layout.get_by_role("button", name="Réduire le menu", exact=True)
            reopen = layout.get_by_role("button", name="Ouvrir le menu", exact=True)
            expanded = sidebar.evaluate("el => el.getBoundingClientRect().width")
            assert expanded > 100, expanded
            collapse.press("Enter")
            page.wait_for_function("el => el.getBoundingClientRect().width <= 70", arg=sidebar)
            assert reopen.get_attribute("aria-expanded") == "false"
            assert reopen.evaluate("el => getComputedStyle(el).opacity") == "1"
            layout.get_by_role("button", name="Autre", exact=True).press("Enter")
            status = layout.get_by_role("status")
            assert status.inner_text().endswith("· other")
            collapsed = sidebar.evaluate("el => el.getBoundingClientRect().width")
            page.screenshot(path=work / "page-layout-mv3-collapsed.png")
            reopen.press("Enter")
            page.wait_for_function(
                "([el, width]) => el.getBoundingClientRect().width >= width - 1",
                arg=[sidebar, expanded],
            )
            assert collapse.get_attribute("aria-expanded") == "true"
            assert status.inner_text().endswith("· other")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.screenshot(path=work / "page-layout-mv3-reopened.png")
            page.reload()
            assert status.inner_text().endswith("· overview")
            assert collapse.get_attribute("aria-expanded") == "true"
            assert not failures, failures
            result = dict(manifestVersion=manifest["manifest_version"], popup=popup,
                          browserUserAgent=page.evaluate("navigator.userAgent"), symbols=len(symbols),
                          sidebarExpanded=expanded, sidebarCollapsed=collapsed,
                          offline=True, httpRequests=0, reloadReset=True)
            if native_popup:
                result["nativeAction"] = verify_native_page_layout_popup(page, location)
                print("Chromium action opened and closed a distinct PageLayout popup", flush=True)
            (work / "page-layout-mv3.json").write_text(json.dumps(result, indent=2) + "\n")
            print("Installed MV3 PageLayout · five pictograms · collapse, reopen and reload",
                  flush=True)
        finally:
            context.close()


def verify(work, installed_extension=False, native_popup=False):
    catalog = bpm.studio_catalogue()
    controls = [c for c in catalog["components"] if c["insertable"]]
    routes = Counter(c["mode"] for c in controls)
    assert routes == {"essentials": 167, "portable": 16, "artifact": 5}, routes
    assert len({c["name"] for c in controls}) == len(catalog["components"]) == 188
    assert sorted(catalog["targets"]) == ["app", "desktop", "extension", "site"]
    for component in catalog["components"]:
        assert component["entry"] == f"@blueprint-modular/core/{component['mode']}"
        assert component["type"]
    # The catalogue is now complete. Keep an actually unknown canonical-looking
    # reference as the refusal witness instead of relying on an unfinished row.
    missing = "bpm.unknown"
    plan = dict(target="app", title="Les étapes", components=[
        dict(name="bpm.autocomplete", fields=dict(lines="Lille\nParis\nLyon", title="Départ")),
        dict(name="bpm.pagination"), dict(name="bpm.spinner"),
        dict(name="bpm.text", fields=dict(body="Un exemple <em>en texte</em>")),
    ])
    report = bpm.studio_check(plan)
    assert report["valid"] and report["items"][2]["sampleOnly"]
    assert report["items"][0]["defaults"] == []
    assert "lines" in report["items"][1]["defaults"]
    for entry in [dict(name=missing),
                  dict(name="bpm.text", fields=dict(unknown="0")),
                  dict(name="bpm.pagination", fields=dict(value="0"))]:
        try:
            bpm.studio_export(dict(plan, components=[entry]))
        except ValueError as exc:
            assert str(exc)
        else:
            raise AssertionError(entry)
    html = work / "studio.html"
    html.write_bytes(bpm.studio_export(plan))
    errors = []
    with sync_playwright() as pw:
        if installed_extension:
            extension_evidence = Path(os.getenv("MODULAR_MV3_PROOFS", work)).resolve()
            verify_installed_page_layout(pw, extension_evidence, native_popup)
        # Bound renderer lifetime on small CI machines. Keep the error list
        # across processes and preserve each scenario's session.
        def start_browser():
            browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
            page = browser.new_page(offline=True)
            page.set_default_timeout(5000)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
            return browser, page

        browser, page = start_browser()
        verify_page_layout_icons(browser, work, catalog["targets"])
        page.goto(html.as_uri())
        exercise(page)
        assert page.locator("header:visible").count() == 0
        assert page.get_by_text("Un exemple <em>en texte</em>", exact=True).count() == 1
        renders = blocks = 0
        for target in catalog["targets"]:
            browser.close()
            browser, page = start_browser()
            for start in range(0, len(controls), 15):
                expected = controls[start:start + 15]
                names = [c["name"] for c in expected]
                batch = dict(plan, target=target, components=[dict(name=n) for n in names])
                data = bpm.studio_export(batch, format="zip")
                folder = work / target / str(start)
                folder.mkdir(parents=True, exist_ok=True)
                (folder / "export.zip").write_bytes(data)
                with zipfile.ZipFile(io.BytesIO(data)) as archive:
                    assert archive.testzip() is None
                    project = json.loads(archive.read("project.json"))
                    assert project["target"] == target
                    types = [b["type"] for b in project["pages"][0]["blocks"][2:]]
                    assert types == [c["type"] for c in expected], (target, names, types)
                    if target == "extension":
                        assert json.loads(archive.read("manifest.json"))["manifest_version"] == 3
                    if target in ("app", "desktop"):
                        assert "sw.js" in archive.namelist() and "app.webmanifest" in archive.namelist()
                    archive.extractall(folder)
                for width in (320, 390, 1024, 1440):
                    page.set_viewport_size(dict(width=width, height=844))
                    page.goto((folder / "index.html").as_uri())
                    product = page.locator("#product > main")
                    product.wait_for()
                    page.evaluate("document.fonts.ready")
                    assert product.evaluate("""(main, expected) => {
                      const rendered = [...main.querySelectorAll(':scope > section')].slice(2);
                      return rendered.length === expected.length && rendered.every((el, i) => {
                        const {type, mode, name} = expected[i];
                        return el.classList.contains(type) && el.childElementCount && el.offsetHeight > 0 &&
                          (mode !== 'essentials' || el.querySelector(':scope > [data-core]')?.dataset.core === name);
                      }) &&
                        document.documentElement.scrollWidth <= innerWidth &&
                        !/\\b(NaN|undefined)\\b/.test(document.body.innerText)
                    }""", expected), (target, start, width, names)
                    if "bpm.pageLayout" in names:
                        verify_page_layout(product, target, width)
                    renders += 1
                    blocks += len(names)
        print(f"{len(controls)} controls · {renders} renders · {blocks} blocks", flush=True)
        browser.close()
        browser, page = start_browser()
        verify_server(browser, work, plan, missing, errors)
        browser.close()
    assert not errors, errors


def verify_server(browser, work, plan, missing, errors):
    app = work / "app.py"
    invalid = dict(plan, title="Incomplet", components=[{"name": missing}])
    app.write_text(
        "import bpm\nbpm.write('<em>Brut</em>')\nbpm.markdown('**Repère**')\n"
        f"bpm.studio_screen({plan!r})\nbpm.studio_screen({invalid!r})\n",
        encoding="utf-8",
    )
    with socket.socket() as test:
        test.bind(("127.0.0.1", 0))
        port = test.getsockname()[1]
    origin = f"http://127.0.0.1:{port}"
    env = dict(os.environ, BROWSER="true")
    env.pop("BPM_SERVER_URL", None)
    proc = subprocess.Popen([shutil.which("bpm"), "run", str(app), "--port", str(port)], cwd=work, env=env)
    try:
        for _ in range(60):
            try:
                with urlopen(origin + "/api/nodes", timeout=1) as response:
                    assert json.load(response)["nodes"][-1]["type"] == "studio_screen"
                    break
            except OSError:
                time.sleep(.1)
        else:
            raise AssertionError("Installed bpm run did not serve its nodes")
        page = browser.new_page()
        page.set_default_timeout(6000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") and not r.url.startswith(origin + "/") else None)
        for width in (390, 1440):
            page.set_viewport_size(dict(width=width, height=844))
            page.goto(origin)
            page.get_by_text("<em>Brut</em>", exact=True).wait_for()
            page.locator("strong", has_text="Repère").wait_for()
            page.get_by_role("alert").filter(has_text="Nom bpm.* canonique requis.").wait_for()
            page.get_by_text("Démonstration locale", exact=False).wait_for()
            frame = page.frame_locator(f'iframe[title="{plan["title"]}"]')
            field = exercise(frame)
            with page.expect_response(origin + "/api/nodes"):
                pass
            assert field.input_value() == "Lille"
            assert "Cologne" in frame.locator('[data-core="bpm.pagination"]').inner_text()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.screenshot(path=str(work / f"python-{width}.png"), full_page=True)
        print("Installed bpm run · two widths · local state, refusal and Markdown passed")
    finally:
        proc.terminate()
        proc.wait(timeout=10)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--installed-extension", action="store_true")
    parser.add_argument("--native-popup", action="store_true")
    args = parser.parse_args()
    if args.native_popup and not args.installed_extension:
        parser.error("--native-popup requires --installed-extension")
    with tempfile.TemporaryDirectory() as tmp:
        verify(Path(os.getenv("MODULAR_PROOFS", tmp)).resolve(), args.installed_extension, args.native_popup)

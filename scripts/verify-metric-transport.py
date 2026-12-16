"""Exercise grouped Python metrics on loopback and in the standalone CLI fallback."""
import json
import os
from pathlib import Path
import runpy
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from urllib.request import urlopen

import bpm
from bpm.cli import _nodes_to_html
from playwright.sync_api import sync_playwright


def verify(out, previous):
    out.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory() as tmp, socket.socket() as test:
        app = Path(tmp) / "app.py"
        app.write_text("""import bpm
bpm.title("Mesures locales")
bpm.metric_row([
    bpm.metric("Absente", None, 7),
    bpm.metric("Non finie", float("nan"), 7),
    bpm.metric("Borne haute", float("inf"), "+7 %"),
    bpm.metric("Borne basse", -float("inf"), -7),
    bpm.metric("Vide", "  ", 7),
    bpm.metric("Booléen", True, 7),
    bpm.metric("Écart manquant", 14, float("nan")),
    bpm.metric("Écart infini", 15, -float("inf")),
    bpm.metric("Identifiant", 9007199254740993),
    bpm.metric("Zéro", 0, 0),
    bpm.metric("Durée", "3 heures", "-1 h"),
    bpm.metric("Solde", 25, -2),
])
""", encoding="utf-8")
        runpy.run_path(str(app))
        html = out / "mesures.html"
        html.write_text(_nodes_to_html(bpm.get_current_nodes()), encoding="utf-8")
        test.bind(("127.0.0.1", 0))
        port = test.getsockname()[1]
        test.close()
        origin = f"http://127.0.0.1:{port}"
        env = dict(os.environ, BROWSER="true")
        env.pop("BPM_SERVER_URL", None)
        proc = subprocess.Popen([shutil.which("bpm"), "run", str(app), "--port", str(port)],
                                cwd=tmp, env=env)
        try:
            for _ in range(60):
                try:
                    with urlopen(origin + "/api/nodes", timeout=1) as response:
                        raw = response.read()
                        break
                except OSError:
                    time.sleep(.1)
            else:
                raise RuntimeError("Server unavailable")
            print("API bytes", len(raw), "wheel", bpm.__file__)
            if not previous:
                assert len(json.loads(raw, parse_constant=reject)["nodes"][1]["props"]["metrics"]) == 12
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("MODULAR_TEST_CHROMIUM"))
                errors = []
                for standalone in (False, True):
                    for width in (390, 1440):
                        page = browser.new_page(viewport=dict(width=width, height=844), offline=standalone)
                        page.on("pageerror", lambda e: errors.append(str(e)))
                        page.on("request", lambda r: errors.append(r.url[:100]) if
                                r.url.startswith("http") and not r.url.startswith(origin + "/") else None)
                        page.set_default_timeout(6000)
                        page.goto(html.as_uri() if standalone else origin)
                        cards = page.locator(".bpm-metric" if standalone else ".bpm-metric-card")
                        if previous and not standalone:
                            page.locator(".bpm-error").wait_for()
                            assert not cards.count()
                        else:
                            cards.last.wait_for()
                            assert cards.count() == 12
                            if previous:
                                assert "NaN" in cards.nth(1).inner_text()
                                assert "9007199254740992" in cards.nth(8).inner_text()
                            else:
                                delta = ".delta" if standalone else ".bpm-metric-delta"
                                for i in range(8):
                                    card = cards.nth(i)
                                    assert not card.locator(delta).count()
                                    if i < 6:
                                        assert card.get_attribute("data-judgment") == "abstain"
                                        assert "Valeur indisponible" in card.inner_text()
                                    else:
                                        assert "Variation indisponible" in card.inner_text()
                                        assert str(i + 8) in card.inner_text()
                                assert "9007199254740993" in cards.nth(8).inner_text()
                                assert cards.nth(9).locator(delta).inner_text() == "0"
                                assert cards.nth(10).locator(delta).inner_text() == "-1 h"
                                assert "2" in cards.nth(11).locator(delta).inner_text()
                                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                                if not standalone:
                                    with page.expect_response(origin + "/api/nodes"):
                                        pass
                                    assert cards.count() == 12
                        name = "html" if standalone else "server"
                        print(name, width, cards.count(), flush=True)
                        page.screenshot(path=out / f"{name}-{width}.png", full_page=True)
                        page.close()
                browser.close()
                assert not errors, errors[:4]
        finally:
            proc.terminate()
            proc.wait(timeout=10)


def reject(token):
    raise ValueError(token)


if __name__ == "__main__":
    verify(Path(sys.argv[1]).resolve(), "--previous" in sys.argv)

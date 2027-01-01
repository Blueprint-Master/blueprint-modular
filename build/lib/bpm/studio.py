"""Render a Studio plan in bpm run, or compile it offline with local Node."""
import json
from pathlib import Path
import shutil
import subprocess

_ASSETS = Path(__file__).resolve().parent / "static" / "assets"


def _asset(name):
    path = _ASSETS / name
    if not path.is_file():
        raise RuntimeError("Runtime Studio absent. Reconstruire avec scripts/build-python-runtime.sh.")
    return path


def studio_catalogue() -> dict:
    """Return a fresh copy of the Studio catalogue bundled in this wheel."""
    return json.loads(_asset("studio.json").read_text(encoding="utf-8"))


def _encode(plan):
    if not isinstance(plan, dict):
        raise ValueError("Un plan Studio doit être un dictionnaire.")
    raw = json.dumps(plan, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    if len(raw.encode("utf-16-le")) > 1000000:
        raise ValueError("Plan limité à 500 000 caractères.")
    return raw


def studio_screen(plan: dict) -> None:
    """Show an isolated React preview in bpm run. Validation happens in the browser."""
    from . import _node
    _asset("studio.mjs")
    _node("studio_screen", plan=_encode(plan))


def _compile(plan, mode):
    source = _encode(plan).encode("utf-8")
    engine = _asset("studio.mjs")
    node = shutil.which("node")
    if not node:
        raise RuntimeError("Node.js ≥ 22.12 est requis pour compiler un plan hors navigateur.")
    # Only the constant driver is code. Plan data always travels over stdin.
    driver = """
import {readFileSync} from "node:fs";
import {compile} from "./studio.mjs";
try {
  const mode = process.argv[1];
  const output = compile(JSON.parse(readFileSync(0, "utf8")), mode);
  process.stdout.write(mode === "check" ? JSON.stringify(output) : output);
} catch (error) {
  process.stderr.write(String(error.message));
  process.exitCode = 2;
}
"""
    try:
        job = subprocess.run(
            [node, "--input-type=module", "-e", driver, mode],
            cwd=engine.parent, input=source, capture_output=True, timeout=30,
        )
    except subprocess.TimeoutExpired as exc:
        raise RuntimeError("Délai de compilation Studio dépassé.") from exc
    if job.returncode == 2:
        raise ValueError(job.stderr.decode("utf-8", "replace"))
    if job.returncode:
        raise RuntimeError("Échec du moteur Studio. Vérifier la version de Node et la wheel.")
    return job.stdout


def studio_check(plan: dict) -> dict:
    """Validate with Studio and return defaults, constraints and simulation flags."""
    return json.loads(_compile(plan, "check"))


def studio_export(plan: dict, *, format: str = "html") -> bytes:
    """Compile to standalone HTML bytes or the ZIP of the target named by the plan."""
    if format not in ("html", "zip"):
        raise ValueError("Formats disponibles : html, zip.")
    return _compile(plan, format)

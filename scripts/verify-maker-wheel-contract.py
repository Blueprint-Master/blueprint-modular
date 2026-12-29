"""Compare the consumer contract for the source and installed Studio catalogues."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
VERIFIER = ROOT / "scripts" / "verify-maker-contract.mjs"

# Ignore cwd and PYTHONPATH when reading the installed wheel, even when the
# verifier is launched from the repository containing the Python sources.
sources = {
    "source": [
        "node", "--input-type=module", "-e",
        'import { catalogue } from "./studio/src/bridge.js"; console.log(JSON.stringify(catalogue()));',
    ],
    "wheel": [
        sys.executable, "-I", "-c",
        "import bpm, json; print(json.dumps(bpm.studio_catalogue()))",
    ],
}

reports = {}
with TemporaryDirectory(prefix="modular-maker-contract-") as directory:
    for label, command in sources.items():
        catalogue = Path(directory) / f"{label}.json"
        catalogue.write_bytes(subprocess.check_output(command, cwd=ROOT))
        reports[label] = json.loads(subprocess.check_output(
            ["node", str(VERIFIER), str(catalogue)], cwd=ROOT,
        ))

if reports["source"] != reports["wheel"]:
    raise SystemExit(
        "Maker consumer contracts differ: "
        f"source {reports['source']['contractSha256']}, "
        f"installed wheel {reports['wheel']['contractSha256']}"
    )
print(json.dumps(reports["wheel"], indent=2))

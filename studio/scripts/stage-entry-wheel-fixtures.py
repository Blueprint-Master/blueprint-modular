"""Mount the same synthetic Studio projects in the installed Python renderer."""

from io import BytesIO
import json
from pathlib import Path
import re
import sys
from zipfile import ZipFile

import bpm


def with_project(html, project):
    marker = re.compile(rb'(<script type="application/json" id="spec">).*?(</script>)', re.DOTALL)
    payload = json.dumps(project, ensure_ascii=False).replace("<", r"\u003c").encode()
    html, count = marker.subn(lambda match: match[1] + payload + match[2], html)
    assert count == 1
    return html


source, output = (Path(arg) for arg in sys.argv[1:3])
for target in ("site", "app", "desktop", "extension"):
    path = output / target
    path.mkdir(parents=True, exist_ok=True)
    project = json.loads((source / target / "project.json").read_text())
    plan = dict(target=target, title=project["name"], components=[
        dict(name="bpm.rating", fields=dict(title="Témoin du moteur", value="2")),
    ])
    with ZipFile(BytesIO(bpm.studio_export(plan, format="zip"))) as archive:
        archive.extractall(path)
    (path / "bridge-plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
    (path / "index.html").write_bytes(with_project((path / "index.html").read_bytes(), project))
    (path / "standalone.html").write_bytes(with_project(bpm.studio_export(plan), project))

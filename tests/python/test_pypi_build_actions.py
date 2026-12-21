import json
import re
from pathlib import Path

import pytest


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "workflow.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "pypi-build-actions-79.json"


def _protocol() -> dict:
    return json.loads(FIXTURE.read_text(encoding="utf-8"))


def _build_job() -> str:
    workflow = WORKFLOW.read_text(encoding="utf-8")
    return workflow.split("\n  pypi-publish:", 1)[0]


def test_protocol_is_frozen_and_records_official_evidence() -> None:
    protocol = _protocol()
    assert protocol["frozenBeforeImplementation"] is True
    assert len(protocol["actions"]) == 3
    for action in protocol["actions"]:
        assert re.fullmatch(r"[0-9a-f]{40}", action["commit"])
        assert re.fullmatch(r"[0-9a-f]{40}", action["actionBlob"])
        assert action["commitUrl"].endswith(f"/commit/{action['commit']}")


@pytest.mark.parametrize("action", _protocol()["actions"], ids=lambda item: item["name"])
def test_build_action_is_pinned_to_reviewed_commit(action: dict) -> None:
    build = _build_job()
    assert f"uses: {action['name']}@{action['commit']}" in build
    assert f"{action['name']}@{action['previousRef']}" not in build


def test_build_runtime_inputs_are_unchanged() -> None:
    build = _build_job()
    preserved = _protocol()["preservedInputs"]
    assert f"python-version: '{preserved['python-version']}'" in build
    assert f"node-version: '{preserved['node-version']}'" in build


def test_build_steps_and_publisher_boundary_are_preserved() -> None:
    workflow = WORKFLOW.read_text(encoding="utf-8")
    build = _build_job()
    assert "run: python scripts/verify-pypi-release-ref.py \"$GITHUB_REF\"" in build
    assert "run: bash scripts/build-python-runtime.sh" in build
    assert "run: python scripts/package-python-wheel.py dist --release --check-reproducible" in build
    assert "permissions:\n      id-token: write" in workflow
    assert "pypa/gh-action-pypi-publish@7245906fb61fa33a13554f9d5fb856fe61758086" in workflow

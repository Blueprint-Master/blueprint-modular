import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
FIXTURE = json.loads((ROOT / "tests/fixtures/wiki-installed-actions-88.json").read_text())
WORKFLOW = ROOT / FIXTURE["workflow"]


def workflow_text() -> str:
    return WORKFLOW.read_text()


def test_wiki_installed_runs_against_master_without_losing_its_historical_target():
    text = workflow_text()
    branch_line = re.search(r"branches:\s*\[([^]]+)]", text)
    assert branch_line
    branches = {value.strip() for value in branch_line.group(1).split(",")}
    assert branches == {"master", FIXTURE["legacyBranch"]}


def test_wiki_installed_actions_are_immutable_with_the_same_cardinality():
    text = workflow_text()
    actions = FIXTURE["actions"]
    assert not re.search(r"uses:\s+actions/[^@\s]+@v\d", text)
    assert text.count(f"uses: actions/checkout@{actions['checkout']}") == 2
    assert text.count(f"uses: actions/setup-node@{actions['setupNode']}") == 1
    assert text.count(f"uses: actions/upload-artifact@{actions['uploadArtifact']}") == 2


def test_historical_read_failure_oracle_is_exact_and_not_applied_to_master():
    text = workflow_text()
    assert "BASELINE_SHA:" in text
    assert "HISTORICAL_BASES:" in text
    assert FIXTURE["historicalBase"] in text
    assert '" $HISTORICAL_BASES " == *" $BASELINE_SHA "*' in text
    assert re.search(
        r'expectation=candidate.*?matrix\.mode.*?baseline.*?HISTORICAL_BASES.*?'
        r'expectation=baseline.*?verify-wiki-list\.py.*?"\$expectation"',
        text,
        re.DOTALL,
    )


def test_installed_archive_mobile_desktop_audiences_and_recovery_evidence_stay_in_place():
    text = workflow_text()
    assert re.search(r"permissions:\s*\n\s+contents:\s+read", text)
    assert re.search(r"mode:\s*\[baseline, candidate]", text)
    for marker in (
        "build-modules-bundle.py",
        "BUILD-REVISION",
        "verify-wiki-list.py",
        "google-chrome",
        "wiki-list-${{ env.MODULAR_EXPECTED_SHA }}",
        "wiki-standalone-${{ env.MODULAR_EXPECTED_SHA }}",
    ):
        assert marker in text

    script = (ROOT / "scripts/verify-wiki-list.py").read_text()
    for marker in (
        "for audience in ['guest','member']",
        "for width in (1280,390)",
        "statuses=['empty','populated','503','nonlist','network']",
        "Réessayer",
        "verify_guest_without_database",
    ):
        assert marker in script


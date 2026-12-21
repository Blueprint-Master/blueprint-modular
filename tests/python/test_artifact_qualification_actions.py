import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
FIXTURE = json.loads(
    (ROOT / "tests/fixtures/artifact-qualification-actions-86.json").read_text()
)


def workflow_text(entry: dict) -> str:
    return (ROOT / entry["path"]).read_text()


def test_legacy_qualifications_run_against_master_without_losing_their_old_targets():
    for entry in FIXTURE["workflows"]:
        text = workflow_text(entry)
        branch_line = re.search(r"branches:\s*\[([^]]+)]", text)
        assert branch_line, entry["path"]
        branches = {value.strip() for value in branch_line.group(1).split(",")}
        assert "master" in branches, entry["path"]
        assert entry["legacyBranch"] in branches, entry["path"]


def test_all_third_party_actions_are_immutable_and_cardinalities_are_preserved():
    actions = FIXTURE["actions"]
    for entry in FIXTURE["workflows"]:
        text = workflow_text(entry)
        assert not re.search(r"uses:\s+actions/[^@\s]+@v\d", text), entry["path"]
        assert text.count(f"uses: actions/checkout@{actions['checkout']}") == 1, entry["path"]
        assert text.count(f"uses: actions/setup-node@{actions['setupNode']}") == 1, entry["path"]
        assert (
            text.count(f"uses: actions/upload-artifact@{actions['uploadArtifact']}")
            == entry["uploadCount"]
        ), entry["path"]


def test_historical_red_oracles_are_explicit_and_never_applied_to_current_master():
    for entry in FIXTURE["workflows"]:
        text = workflow_text(entry)
        assert "HISTORICAL_BASES:" in text, entry["path"]
        assert '" $HISTORICAL_BASES " == *" $BASELINE "*' in text, entry["path"]
        for revision in entry["historicalBases"]:
            assert revision in text, (entry["path"], revision)


def test_permissions_matrix_and_real_browser_judges_stay_in_place():
    for entry in FIXTURE["workflows"]:
        text = workflow_text(entry)
        assert re.search(r"permissions:\s*\n\s+contents:\s+read", text), entry["path"]
        assert re.search(r"revision:\s*\[baseline, candidate]", text), entry["path"]
        assert "google-chrome" in text, entry["path"]
        for marker in entry["evidence"]:
            assert marker in text, (entry["path"], marker)


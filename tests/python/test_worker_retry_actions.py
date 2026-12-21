import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
FIXTURE = json.loads((ROOT / "tests/fixtures/worker-retry-actions-87.json").read_text())
WORKFLOW = ROOT / FIXTURE["workflow"]


def workflow_text() -> str:
    return WORKFLOW.read_text()


def test_worker_retry_runs_against_master_without_losing_its_historical_target():
    text = workflow_text()
    branch_line = re.search(r"branches:\s*\[([^]]+)]", text)
    assert branch_line
    branches = {value.strip() for value in branch_line.group(1).split(",")}
    assert branches == {"master", FIXTURE["legacyBranch"]}


def test_worker_retry_actions_are_immutable_with_the_same_cardinality():
    text = workflow_text()
    actions = FIXTURE["actions"]
    assert not re.search(r"uses:\s+actions/[^@\s]+@v\d", text)
    assert text.count(f"uses: actions/checkout@{actions['checkout']}") == 2
    assert text.count(f"uses: actions/setup-node@{actions['setupNode']}") == 1
    assert text.count(f"uses: actions/upload-artifact@{actions['uploadArtifact']}") == 2


def test_historical_duplicate_effect_oracle_is_exact_and_not_applied_to_master():
    text = workflow_text()
    assert "HISTORICAL_BASES:" in text
    assert FIXTURE["historicalBase"] in text
    assert '" $HISTORICAL_BASES " == *" $BASELINE_SHA "*' in text
    assert re.search(
        r'elif \[\[ " \$HISTORICAL_BASES " == \*" \$BASELINE_SHA "\* \]\]; then.*?'
        r"The baseline unexpectedly passed\..*?Duplicate effects after reload.*?else\s+"
        r'"\$\{recipe\[@\]\}"',
        text,
        re.DOTALL,
    )


def test_permissions_matrix_postgres_and_effect_evidence_stay_in_place():
    text = workflow_text()
    assert re.search(r"permissions:\s*\n\s+contents:\s+read", text)
    assert re.search(r"candidate:\s*\[false, true]", text)
    for marker in (
        "tests/fixtures/worker-console-identity.sql",
        "verify-worker-console.py",
        "google-chrome",
        "Intent replay: add=2, send=2, fresh_add=1, fresh_send=1",
        "Duplicate effects after reload",
    ):
        assert marker in text


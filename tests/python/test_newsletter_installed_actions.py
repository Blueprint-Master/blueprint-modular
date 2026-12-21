import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
FIXTURE = json.loads((ROOT / "tests/fixtures/newsletter-installed-actions-89.json").read_text())
WORKFLOW = ROOT / FIXTURE["workflow"]


def workflow_text() -> str:
    return WORKFLOW.read_text()


def test_newsletter_installed_runs_against_master_without_losing_historical_target():
    text = workflow_text()
    branch_line = re.search(r"branches:\s*\[([^]]+)]", text)
    assert branch_line
    branches = {value.strip() for value in branch_line.group(1).split(",")}
    assert branches == {"master", FIXTURE["legacyBranch"]}


def test_newsletter_installed_actions_are_immutable_with_same_cardinality():
    text = workflow_text()
    actions = FIXTURE["actions"]
    assert not re.search(r"uses:\s+actions/[^@\s]+@v\d", text)
    assert text.count(f"uses: actions/checkout@{actions['checkout']}") == 2
    assert text.count(f"uses: actions/setup-node@{actions['setupNode']}") == 1
    assert text.count(f"uses: actions/upload-artifact@{actions['uploadArtifact']}") == 1


def test_historical_substituted_date_oracle_is_exact_and_not_applied_to_master():
    text = workflow_text()
    assert "BASELINE_SHA:" in text
    assert "HISTORICAL_BASES:" in text
    assert FIXTURE["historicalBase"] in text
    assert '" $HISTORICAL_BASES " == *" $BASELINE_SHA "*' in text
    assert re.search(
        r'CANDIDATE.*?false.*?HISTORICAL_BASES.*?red\.log.*?'
        r'AssertionError: 01/11/2026.*?--baseline.*?else.*?"\$\{cmd\[@\]\}"',
        text,
        re.DOTALL,
    )


def test_installed_archive_bilingual_surfaces_and_date_evidence_stay_in_place():
    text = workflow_text()
    assert re.search(r"permissions:\s*\n\s+contents:\s+read", text)
    assert re.search(r"candidate:\s*\[false, true]", text)
    for marker in (
        "build-modules-bundle.py",
        "BUILD-REVISION",
        "verify-newsletter-publication.py",
        "google-chrome",
        "newsletter-${{ env.EXPECTED_SHA }}",
        "AssertionError: 01/11/2026",
    ):
        assert marker in text

    oracle = (ROOT / "scripts/verify-newsletter-publication.py").read_text()
    for marker in (
        '("fr", "Date de publication non renseignée", "Archivé")',
        '("en", "Publication date not specified", "Archived")',
        'results.append((locale, "list", item["id"], shown))',
        'results.append((locale, "detail", item["id"], shown))',
        'assert len(results) == 8',
        'hostname == "127.0.0.1"',
    ):
        assert marker in oracle


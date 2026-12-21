import json
import os
import re
import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = Path(os.environ.get("BPM_MANUAL_DEPLOY_WORKFLOW", ROOT / ".github/workflows/manual-deploy.yml"))
DEPLOY_SCRIPT = Path(os.environ.get("BPM_DEPLOY_SCRIPT", ROOT / "deploy/deploy-from-git.sh"))
FIXTURE = ROOT / "tests/fixtures/manual-deploy-safety-90.json"


class ManualDeploySafetyContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workflow = WORKFLOW.read_text(encoding="utf-8")
        cls.deploy_script = DEPLOY_SCRIPT.read_text(encoding="utf-8")
        cls.fixture = json.loads(FIXTURE.read_text(encoding="utf-8"))

    def test_protocol_is_preregistered_for_the_expected_base(self):
        self.assertTrue(self.fixture["registeredBeforeCandidate"])
        self.assertRegex(self.fixture["baseCommit"], r"^[0-9a-f]{40}$")
        self.assertEqual(len(self.fixture["controls"]), 8)

    def test_dispatch_requires_exact_commit_and_boolean_confirmation(self):
        self.assertRegex(self.workflow, r"workflow_dispatch:\s*\n\s+inputs:")
        self.assertRegex(self.workflow, r"commit_sha:\s*\n(?:\s+.*\n)*?\s+required:\s*true")
        self.assertRegex(self.workflow, r"confirm:\s*\n(?:\s+.*\n)*?\s+type:\s*boolean")
        self.assertRegex(self.workflow, r"confirm:\s*\n(?:\s+.*\n)*?\s+required:\s*true")

    def test_job_is_read_only_serialized_and_bounded(self):
        self.assertRegex(self.workflow, r"permissions:\s*\n\s+contents:\s*read")
        self.assertIn("group: manual-deploy-bpm-prod", self.workflow)
        self.assertIn("cancel-in-progress: false", self.workflow)
        self.assertRegex(self.workflow, r"timeout-minutes:\s*[1-9][0-9]*")

    def test_runner_is_local_and_no_remote_transport_is_added(self):
        self.assertIn("runs-on: [self-hosted, bpm-prod]", self.workflow)
        forbidden = ("appleboy/", "tailscale/", "SSH_PRIVATE_KEY", "SSH_HOST", "ssh-action")
        for token in forbidden:
            self.assertNotIn(token, self.workflow)
        self.assertNotRegex(self.workflow, r"(?m)^\s*-\s+uses:")

    def test_confirmation_and_sha_are_validated_before_mutation(self):
        confirm = self.workflow.index('CONFIRM_DEPLOY" != "true"')
        sha_validation = self.workflow.index('^[0-9a-f]{40}$')
        reset = self.workflow.index('git reset --hard "$DEPLOY_SHA"')
        self.assertLess(confirm, reset)
        self.assertLess(sha_validation, reset)

    def test_candidate_is_bound_to_current_remote_master(self):
        self.assertIn("git fetch origin master", self.workflow)
        self.assertIn("git rev-parse refs/remotes/origin/master", self.workflow)
        self.assertIn('"$DEPLOY_SHA" != "$REMOTE_MASTER_SHA"', self.workflow)
        self.assertIn('git cat-file -e "${DEPLOY_SHA}^{commit}"', self.workflow)
        self.assertIn('git reset --hard "$DEPLOY_SHA"', self.workflow)
        self.assertNotIn("git reset --hard origin/master", self.workflow)

    def test_verified_backup_precedes_exact_deploy(self):
        backup = self.workflow.index("./deploy/sauvegarde-avant-migration.sh")
        deploy = self.workflow.index('BPM_DEPLOY_EXACT_SHA="$DEPLOY_SHA" ./deploy/deploy-from-git.sh')
        self.assertLess(backup, deploy)

    def test_deploy_script_preserves_the_prevalidated_revision(self):
        self.assertIn('if [ -n "${BPM_DEPLOY_EXACT_SHA:-}" ]; then', self.deploy_script)
        self.assertIn('ACTUAL_SHA=$(git rev-parse HEAD)', self.deploy_script)
        self.assertIn('"$ACTUAL_SHA" != "$BPM_DEPLOY_EXACT_SHA"', self.deploy_script)
        exact_block = re.search(
            r'if \[ -n "\$\{BPM_DEPLOY_EXACT_SHA:-\}" \]; then(?P<body>.*?)\n\s*else',
            self.deploy_script,
            re.DOTALL,
        )
        self.assertIsNotNone(exact_block)
        self.assertNotIn("git pull", exact_block.group("body"))

    def test_legacy_local_invocation_keeps_pull_fallback(self):
        self.assertIsNotNone(
            re.search(
                r'if \[ -n "\$\{BPM_DEPLOY_EXACT_SHA:-\}" \]; then.*?\n\s*else\s*\n\s*git pull\s*\n\s*fi',
                self.deploy_script,
                re.DOTALL,
            )
        )

    def test_exact_revision_path_does_not_pull_at_runtime(self):
        expected = "a" * 40
        with tempfile.TemporaryDirectory() as raw_tmp:
            tmp = Path(raw_tmp)
            repo = tmp / "repo"
            fake_bin = tmp / "bin"
            repo.joinpath(".git").mkdir(parents=True)
            fake_bin.mkdir()
            log = tmp / "git.log"
            fake_git = fake_bin / "git"
            fake_git.write_text(
                "#!/bin/sh\n"
                "printf '%s\\n' \"$*\" >> \"$BPM_TEST_GIT_LOG\"\n"
                "if [ \"$1 $2\" = \"rev-parse HEAD\" ]; then printf '%s\\n' \"$BPM_TEST_SHA\"; fi\n",
                encoding="utf-8",
            )
            fake_git.chmod(0o755)
            env = os.environ.copy()
            env.update(
                {
                    "BPM_DEPLOY_EXACT_SHA": expected,
                    "BPM_TEST_GIT_LOG": str(log),
                    "BPM_TEST_SHA": expected,
                    "PATH": f"{fake_bin}:{env['PATH']}",
                    "REPO_DIR": str(repo),
                }
            )
            run = subprocess.run(
                ["bash", str(DEPLOY_SCRIPT)],
                env=env,
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(run.returncode, 0)  # structure applicative absente du bac à sable
            self.assertIn(f"Révision exacte validée : {expected}", run.stdout)
            self.assertNotIn("pull", log.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()


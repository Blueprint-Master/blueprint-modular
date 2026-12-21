import json
import os
from pathlib import Path
import stat
import subprocess
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "check-studio-android.mjs"
WORKFLOW = ROOT / ".github" / "workflows" / "android-twa.yml"
FIXTURE = ROOT / "tests" / "fixtures" / "android-apk-contract-91.json"
CERT = "767613c9eafef7b893f730e5a11f2363c4327acaf3878dade049a7773acbab54"


def executable(path: Path, source: str) -> None:
    path.write_text(source, encoding="utf-8")
    path.chmod(path.stat().st_mode | stat.S_IXUSR)


class AndroidApkContractTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.temp = Path(self.tmp.name)
        self.tools = self.temp / "tools"
        self.tools.mkdir()
        self.apk = self.temp / "fixture.apk"
        self.apk.write_bytes(b"modular-apk-fixture")
        executable(self.tools / "apksigner", f"""#!/usr/bin/env bash
if [ "${{FAKE_SIGNED:-0}}" = 1 ]; then
  echo "Signer #1 certificate SHA-256 digest: ${{FAKE_CERT:-{CERT}}}"
  exit 0
fi
echo 'DOES NOT VERIFY' >&2
exit 1
""")
        executable(self.tools / "aapt", """#!/usr/bin/env bash
if [ "$2" = badging ]; then
  package=com.blueprintmodular.app
  [ "${FAKE_BAD_IDENTITY:-0}" = 1 ] && package=com.example.wrong
  echo "package: name='$package' versionCode='5' versionName='1.0.4'"
  exit 0
fi
launch=https://blueprint-modular.com/dashboard
[ "${FAKE_BAD_LAUNCH:-0}" = 1 ] && launch=https://blueprint-modular.com/wrong
printf 'resource 0x7f100001 com.blueprintmodular.app:string/launchUrl: t=0x03 d=0x0000\\n  (string8) "%s"\\n' "$launch"
[ "${FAKE_MISSING_ORIGIN:-0}" = 1 ] || echo '  (string8) "https://app.blueprint-modular.com"'
""")

    def tearDown(self):
        self.tmp.cleanup()

    def run_check(self, *args: str, **extra_env: str) -> subprocess.CompletedProcess:
        env = os.environ.copy()
        env.update({"ANDROID_BUILD_TOOLS": str(self.tools), **extra_env})
        return subprocess.run(
            ["node", str(SCRIPT), str(self.apk), *args],
            cwd=ROOT,
            env=env,
            text=True,
            capture_output=True,
        )

    def test_protocol_is_pre_registered_and_bounded(self):
        protocol = json.loads(FIXTURE.read_text(encoding="utf-8"))
        self.assertTrue(protocol["registeredBeforeCorrection"])
        self.assertEqual(protocol["baselineCommit"], "79b1d0281cd6f5dec54d5e7311bafe332be5314a")
        self.assertIn("sans signature", protocol["scope"])
        self.assertEqual(len(protocol["negativeCases"]), 5)

    def test_historical_baseline_and_candidate_scores(self):
        baseline_workflow = (ROOT / "baseline" / ".github" / "workflows" / "android-twa.yml").read_text(encoding="utf-8")
        baseline_script = (ROOT / "baseline" / "scripts" / "check-studio-android.mjs").read_text(encoding="utf-8")
        candidate_workflow = WORKFLOW.read_text(encoding="utf-8")
        candidate_script = SCRIPT.read_text(encoding="utf-8")
        baseline_called = "node scripts/check-studio-android.mjs" in baseline_workflow
        baseline = [
            baseline_called,
            baseline_called and "identity?.slice(1)" in baseline_script,
            baseline_called and "additionalTrustedOrigins" in baseline_script,
            baseline_called and "sha256_cert_fingerprints.some" in baseline_script,
            baseline_called and "--allow-unsigned" in baseline_script,
            "deviceTest: false" in baseline_script and "productionVerified: false" in baseline_script,
        ]
        candidate_called = "node scripts/check-studio-android.mjs" in candidate_workflow
        candidate = [
            candidate_called,
            candidate_called and "identity?.slice(1)" in candidate_script,
            candidate_called and "for (const origin of additionalTrustedOrigins" in candidate_script,
            candidate_called and "sha256_cert_fingerprints.some" in candidate_script,
            candidate_called and "--allow-unsigned" in candidate_workflow and "allowUnsigned" in candidate_script,
            "deviceTest: false" in candidate_script and "productionVerified: false" in candidate_script,
        ]
        self.assertEqual(sum(baseline), 1)
        self.assertEqual(sum(candidate), 6)

    def test_workflow_executes_the_contract_for_every_apk(self):
        workflow = WORKFLOW.read_text(encoding="utf-8")
        self.assertIn('for apk in "$RUNNER_TEMP"/apk/*.apk', workflow)
        self.assertIn('node scripts/check-studio-android.mjs "$apk" --allow-unsigned', workflow)
        self.assertIn('"$BUILD_TOOLS/zipalign" -c', workflow)
        self.assertNotIn('|| echo "(APK non signe', workflow)

    def test_unsigned_artifact_requires_explicit_qualification_mode(self):
        denied = self.run_check()
        self.assertNotEqual(denied.returncode, 0)
        self.assertIn("APK non signe", denied.stderr)
        allowed = self.run_check("--allow-unsigned")
        self.assertEqual(allowed.returncode, 0, allowed.stderr)
        result = json.loads(allowed.stdout)
        self.assertFalse(result["signed"])
        self.assertFalse(result["deviceTest"])
        self.assertFalse(result["productionVerified"])

    def test_signed_artifact_requires_the_reviewed_certificate(self):
        accepted = self.run_check(FAKE_SIGNED="1")
        self.assertEqual(accepted.returncode, 0, accepted.stderr)
        self.assertTrue(json.loads(accepted.stdout)["signed"])
        rejected = self.run_check(FAKE_SIGNED="1", FAKE_CERT="00" * 32)
        self.assertNotEqual(rejected.returncode, 0)
        self.assertIn("Certificat different", rejected.stderr)

    def test_identity_launch_and_trusted_origin_divergences_fail(self):
        for flag, expected in (
            ("FAKE_BAD_IDENTITY", "deepStrictEqual"),
            ("FAKE_BAD_LAUNCH", "strictEqual"),
            ("FAKE_MISSING_ORIGIN", "Origine de confiance absente"),
        ):
            with self.subTest(flag=flag):
                result = self.run_check("--allow-unsigned", **{flag: "1"})
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(expected, result.stderr)


if __name__ == "__main__":
    unittest.main()

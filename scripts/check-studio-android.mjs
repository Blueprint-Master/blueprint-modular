// Qualification locale d'un APK Studio. Ce script ne construit, ne signe et
// n'installe rien. Il compare l'identite embarquee a la configuration revue.
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const allowUnsigned = args.includes("--allow-unsigned");
const apkArgument = args.find((arg) => !arg.startsWith("--"));
if (!apkArgument || !process.env.ANDROID_BUILD_TOOLS) {
  throw Error("Fournir le chemin de l'APK et ANDROID_BUILD_TOOLS.");
}

const file = resolve(apkArgument);
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const readJSON = (path) => JSON.parse(read(path, "utf8"));
const {
  packageId,
  host,
  startUrl,
  appVersion,
  appVersionCode,
  additionalTrustedOrigins,
} = readJSON("android/twa-manifest.json");
const link = readJSON("public/.well-known/assetlinks.json").find(
  (candidate) =>
    candidate.target.package_name === packageId &&
    candidate.relation.includes("delegate_permission/common.handle_all_urls"),
);
assert.ok(link, `Aucune declaration Asset Links pour ${packageId}`);

const runTool = (name, toolArgs, { allowFailure = false } = {}) => {
  const result = spawnSync(join(process.env.ANDROID_BUILD_TOOLS, name), [...toolArgs, file], {
    encoding: "utf8",
    maxBuffer: 12_000_000,
  });
  if (result.error) throw result.error;
  if (result.status !== 0 && !allowFailure) {
    throw Error(`${name} a echoue (${result.status}): ${result.stderr || result.stdout}`);
  }
  return result;
};

const signature = runTool("apksigner", ["verify", "--print-certs"], { allowFailure: true });
const cert = signature.status === 0
  ? signature.stdout.match(/Signer #1 certificate SHA-256 digest: ([a-f0-9]+)/i)?.[1]
  : undefined;
const signed = signature.status === 0 && Boolean(cert);
if (!signed && !allowUnsigned) {
  throw Error("APK non signe : utiliser --allow-unsigned uniquement pour qualifier un artefact CI non livrable");
}
if (signature.status === 0 && !cert) {
  throw Error("APK annonce signe mais empreinte SHA-256 du certificat introuvable");
}
if (signed) {
  assert.ok(
    link.target.sha256_cert_fingerprints.some(
      (fingerprint) => fingerprint.replaceAll(":", "").toLowerCase() === cert.toLowerCase(),
    ),
    "Certificat different du fichier Asset Links",
  );
}

const identityOutput = runTool("aapt", ["dump", "badging"]).stdout;
const identity = identityOutput.match(
  /package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/,
);
assert.deepEqual(identity?.slice(1), [packageId, String(appVersionCode), appVersion]);

const resources = runTool("aapt", ["dump", "--values", "resources"]).stdout;
const launch = resources.match(
  /resource 0x[a-f0-9]+ [^ ]+:string\/launchUrl: t=[^\n]+\n\s*\(string8?\) "([^"]+)"/i,
)?.[1];
assert.equal(launch, `https://${host}${startUrl}`);
for (const origin of additionalTrustedOrigins ?? []) {
  assert.ok(resources.includes(`"https://${origin}"`), `Origine de confiance absente de l'APK : ${origin}`);
}

console.log(JSON.stringify({
  packageId,
  appVersion,
  appVersionCode,
  launch,
  signed,
  certificateSha256: cert ?? null,
  sha256: createHash("sha256").update(read(file)).digest("hex"),
  deviceTest: false,
  productionVerified: false,
}, null, 2));


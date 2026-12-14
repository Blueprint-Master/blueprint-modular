// Local, read-only inspection. Neither builds nor signs an Android package.
import { execFileSync } from "node:child_process";
import { readFileSync as read } from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
if (!process.argv[2] || !process.env.ANDROID_BUILD_TOOLS)
  throw Error("Fournir le chemin de l’APK et ANDROID_BUILD_TOOLS.");
const file = resolve(process.argv[2]);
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
  (a) =>
    a.target.package_name === packageId &&
    a.relation.includes("delegate_permission/common.handle_all_urls"),
);
const tool = (name, ...args) =>
  execFileSync(join(process.env.ANDROID_BUILD_TOOLS, name), [...args, file], {
    encoding: "utf8",
    maxBuffer: 12_000_000,
  });
const cert = tool("apksigner", "verify", "--print-certs").match(
  /Signer #1 certificate SHA-256 digest: ([a-f0-9]+)/i,
)?.[1];
assert.ok(
  cert &&
    link.target.sha256_cert_fingerprints.some(
      (s) => s.replaceAll(":", "").toLowerCase() === cert.toLowerCase(),
    ),
  "Certificat différent du fichier Asset Links",
);
const identity = tool("aapt", "dump", "badging").match(
  /package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/,
);
assert.deepEqual(identity?.slice(1), [
  packageId,
  String(appVersionCode),
  appVersion,
]);
const resources = tool("aapt", "dump", "--values", "resources");
const launch = resources.match(
  /resource 0x[a-f0-9]+ [^ ]+:string\/launchUrl: t=[^\n]+\n\s*\(string8?\) "([^"]+)"/i,
)?.[1];
assert.equal(launch, "https://" + host + startUrl);
assert.ok(additionalTrustedOrigins.includes("app.blueprint-modular.com"));
assert.ok(resources.includes('"https://app.blueprint-modular.com"'));
console.log(
  JSON.stringify(
    {
      packageId,
      appVersion,
      appVersionCode,
      launch,
      cert,
      sha256: createHash("sha256").update(read(file)).digest("hex"),
      deviceTest: false,
      productionVerified: false,
    },
    null,
    2,
  ),
);

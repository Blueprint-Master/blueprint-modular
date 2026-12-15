// Read-only after deployment, or use one local origin for isolated integration tests.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync as read } from "node:fs";
const local = process.argv[2];
if (local && !/^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/.test(local))
  throw Error("Origine locale attendue.");
const app = local || "https://app.blueprint-modular.com";
const site = local || "https://blueprint-modular.com";
const mcp = local || "https://mcp.blueprint-modular.com";
async function http(url, options = {}) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    ...options,
  });
  assert.equal(response.status, 200, url);
  return response.text();
}
const release = JSON.parse(await http(app + "/atelier/release.json"));
assert.equal(
  release.studio,
  JSON.parse(read(new URL("../studio/package.json", import.meta.url))).version,
);
assert.equal(
  release.core,
  JSON.parse(read(new URL("../packages/core/package.json", import.meta.url)))
    .version,
);
const digest = (b) => createHash("sha256").update(b).digest("hex");
const catalog = await http(site + "/atelier/catalogue.json");
assert.equal(digest(catalog), release.catalogueSha256);
assert.equal(
  digest(await http(app + "/atelier/catalogue.json")),
  release.catalogueSha256,
);
const cases = await http(site + "/atelier/examples.json");
assert.equal(digest(cases), release.examplesSha256);
assert.equal(digest(await http(app + "/atelier/examples.json")), release.examplesSha256);
const { examples } = JSON.parse(cases);
assert.equal(examples.length, release.examples);
assert.equal(new Set(examples.map((e) => e.id)).size, 35);
for (const item of examples) {
  assert.match(item.id, /^exercise-\d{2}$/);
  assert.equal(item.name, item.fr);
  assert.equal(item.plan.title, item.fr);
  assert.deepEqual(Object.keys(item.plan).sort(), ["components", "target", "title"]);
}
assert.match(await http(site + "/"), /msHero/);
assert.match(await http(site + "/galerie"), /msCases/);
const records = JSON.parse(catalog).components;
assert.equal(records.length, release.total);
assert.equal(records.filter((d) => d.insertable).length, release.insertable);
assert.match(
  await http(app + "/studio?assistant=1"),
  /\/atelier\/assets\/index-/,
);
assert.match(await http(site + "/mcp"), /prepare_screen/);
assert.match(await http(site + "/dashboard"), /studio\?assistant=1/);
if (!local) {
  for (const host of [site, app]) {
    const links = JSON.parse(await http(host + "/.well-known/assetlinks.json"));
    const ref = JSON.parse(
      read(new URL("../public/.well-known/assetlinks.json", import.meta.url)),
    )[0];
    assert.ok(
      links.some(
        (l) =>
          l.target.package_name === ref.target.package_name &&
          l.relation.includes(ref.relation[0]) &&
          l.target.sha256_cert_fingerprints.includes(
            ref.target.sha256_cert_fingerprints[0],
          ),
      ),
    );
  }
}
async function rpc(method, params) {
  const raw = await http(mcp + "/api/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const res = JSON.parse(
    raw
      .split("\n")
      .find((x) => x.startsWith("data:"))
      ?.slice(5) || raw,
  );
  assert.ok(res.result && !res.result.isError, method);
  return res.result;
}
const tools = (await rpc("tools/list", {})).tools.map((t) => t.name);
for (const name of [
  "prepare_screen",
  "check_screen",
  "list_components",
  "get_component",
  "suggest_composition",
  "search_components",
])
  assert.ok(tools.includes(name), name);
async function call(name, args) {
  return JSON.parse(
    (await rpc("tools/call", { name, arguments: args })).content[0].text,
  );
}
const r = await call("prepare_screen", {
  target: "app",
  intents: ["Question avant la réponse", "Liste à cocher"],
});
assert.equal(r.core, release.core);
assert.equal(r.controls.length, 2);
assert.deepEqual(
  r.example.components.map((c) => c.name),
  ["bpm.reviewCard", "bpm.checklist"],
);
const check = await call("check_screen", { plan: r.example });
assert.ok(
  check.valid && check.studio === release.studio && check.core === release.core,
);
console.log(
  JSON.stringify({ local: !!local, release, tools, deviceTest: false }),
);

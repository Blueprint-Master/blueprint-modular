/** Run from an isolated installation, with the path to Studio catalogue.json. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { inspectCore, linkPlans, generatorInput } from "./maker-contract.mjs";

const studio = JSON.parse(readFileSync(process.argv[2], "utf8"));
const contract = await inspectCore(process.cwd());
function linkCurrentCatalogue(source) {
  const linked = linkPlans(contract, source);
  assert.equal(linked.length, 188);
  assert.equal(linked.filter((c) => c.studio.insertable).length, 188);
  assert.equal(linked.filter((c) => c.studio.configurable).length, 188);
  return linked;
}

contract.components = linkCurrentCatalogue(studio);
const compact = generatorInput(contract);
const names = compact.components.map((c) => c.name);
assert.equal(names.length, 188);
const byName = (key) => compact.components.find((c) => c.name === "bpm." + key);
const props = (key, required = false) =>
  byName(key)
    .props.filter((p) => !required || p.required)
    .map((p) => p.name);
assert.deepEqual(props("table", true).sort(), ["columns", "data"]);
assert.deepEqual(props("page", true), ["children"]);
assert.ok(props("tabs").includes("tabs") && !props("tabs").includes("length"));
assert.ok(
  !props("title1").includes("level") && props("titleBpm").includes("level"),
);
assert.ok(byName("spinner").signature.includes("arg?"));
assert.ok(props("checklist", true).includes("onChange"));
const column = compact.subTypes.TableColumn.fields.map((p) => p.name);
assert.ok(column.includes("render") && !column.includes("renderCell"));
assert.ok(
  compact.subTypes.DataExplorerAnalyticsProps.fields.some(
    (p) => p.name === "columns" && p.required,
  ),
);
assert.ok(!props("dataExplorer", true).includes("columns"));
for (const c of compact.components) {
  assert.ok(
    c.props.length && !c.props.some((p) => ["props", "arg"].includes(p.name)),
    c.name,
  );
  assert.equal(
    new Set(c.props.map((p) => p.name)).size,
    c.props.length,
    c.name,
  );
}
for (const kind of ["audio", "video"]) {
  const link = byName(kind).studio;
  assert.ok(link.insertable && link.configurable && !link.sampleOnly);
  assert.deepEqual(link.fields, ["title", "media", "alt"]);
  assert.deepEqual(props(kind, true), ["src"]);
}
for (const kind of ["aircraftMarker", "flightInstruments"]) {
  const link = byName(kind).studio;
  assert.ok(link.insertable && link.configurable && !link.sampleOnly);
  assert.deepEqual(link.fields, ["title", "body", kind === "aircraftMarker" ? "value" : "lines"]);
  assert.ok(props(kind).includes("heading"));
}
for (const kind of ["printLayout", "reportPage"]) {
  const link = byName(kind).studio;
  assert.ok(link.insertable && link.configurable && !link.sampleOnly);
  assert.deepEqual(link.fields, kind === "printLayout"
    ? ["title", "body", "lines", "alt"] : ["title", "body", "lines"]);
  assert.ok(props(kind).includes(kind === "printLayout" ? "orientation" : "sections"));
}
assert.deepEqual(byName("skyMap").studio, {
  insertable: true,
  sampleOnly: false,
  configurable: true,
  fields: ["title", "body", "value", "lines"],
});
assert.ok(props("skyMap", true).includes("points"));
assert.ok(props("skyMap").includes("raUnit"));
assert.equal(byName("flightProfile").studio.insertable, true);
assert.equal(byName("flightProfile").studio.sampleOnly, false);
assert.deepEqual(byName("flightProfile").studio.fields, ["title", "lines"]);
assert.ok(props("flightProfile").includes("onPointSelect"));
assert.equal(byName("syncStatus").studio.sampleOnly, true);
assert.equal(byName("syncStatus").studio.configurable, true);
assert.deepEqual(byName("syncStatus").studio.fields, ["state"]);
assert.equal(
  byName("syncStatus").props.find((p) => p.name === "state").required,
  true,
);
assert.deepEqual(byName("title").studio.fields, ["title"]);
const malformedCatalogues = [
  (s) => (s.core = "0.0.0"),
  (s) => s.schema++,
  (s) => s.targets.pop(),
  (s) => s.components.pop(),
  (s) => (s.components[1] = s.components[0]),
  (s) => (s.components[0].name = "bpm.unknown"),
  (s) => (s.components[0].insertable = false),
  (s) => (s.components.find((c) => c.insertable && !c.sampleOnly).fields = []),
  (s) => (s.components.find((c) => c.insertable).fields = ["title", "title"]),
  (s) => (s.components.find((c) => c.insertable).fields = [" "]),
  (s) => (s.components.find((c) => c.insertable).sampleOnly = "false"),
];
for (const mutate of malformedCatalogues) {
  const broken = structuredClone(studio);
  mutate(broken);
  assert.throws(() => linkPlans(contract, broken), assert.AssertionError);
}
// Older partial catalogues remain readable by linkPlans. They are not valid
// evidence for the current release, even with no residual fields on that row.
const partial = structuredClone(studio);
const unavailable = partial.components.find((c) => c.name === "bpm.skyMap");
unavailable.insertable = false;
delete unavailable.fields;
assert.deepEqual(
  linkPlans(contract, partial).find((c) => c.name === unavailable.name).studio,
  { insertable: false },
);
assert.throws(() => linkCurrentCatalogue(partial), assert.AssertionError);
const linked = compact.components.filter((c) => c.studio.insertable);
for (const kind of ["alarmPanel", "modelSelector"]) {
  const link = byName(kind).studio;
  assert.ok(link.insertable && link.configurable && !link.sampleOnly);
  assert.deepEqual(link.fields, kind === "alarmPanel" ? ["title", "lines"] : ["title", "body", "lines"]);
  assert.ok(props(kind).includes(kind === "alarmPanel" ? "alarms" : "models"));
}
for (const kind of ["commentThread", "promptInput"]) {
  const link = byName(kind).studio;
  assert.ok(link.insertable && link.configurable && !link.sampleOnly);
  assert.deepEqual(link.fields, ["title", "body", "value"]);
  assert.ok(props(kind, true).includes(kind === "commentThread" ? "onPost" : "onSubmit"));
  assert.ok(props(kind).includes("localLabels"));
}
for (const kind of ["topNav", "contextMenu"]) {
  const link = byName(kind).studio;
  assert.ok(link.insertable && link.configurable && !link.sampleOnly);
  assert.deepEqual(link.fields, ["title", "lines"]);
  assert.ok(props(kind).includes("items"));
}
{
  const link = byName("offlineIndicator").studio;
  assert.ok(props("offlineIndicator").includes("signal"));
  assert.ok(link.insertable && link.configurable && !link.sampleOnly);
  assert.deepEqual(link.fields, ["title", "body"]);
}
{
  const link = byName("signaturePad").studio;
  assert.ok(props("signaturePad").includes("practice"));
  assert.ok(link.insertable && link.configurable && !link.sampleOnly);
  assert.deepEqual(link.fields, ["title", "body"]);
}

console.log(JSON.stringify({
  version: contract.version,
  components: names.length,
  fullFields: contract.components.reduce((n, c) => n + c.props.length, 0),
  compactFields: compact.components.reduce((n, c) => n + c.props.length, 0),
  insertable: linked.length,
  withFields: linked.filter((c) => c.studio.configurable).length,
  sampleOnly: linked.filter((c) => c.studio.sampleOnly).length,
  noFields: linked.filter((c) => !c.studio.configurable).map((c) => c.name),
  rejectedCatalogues: malformedCatalogues.length + 1,
  contractSha256: createHash("sha256")
    .update(JSON.stringify(contract, null, 2) + "\n")
    .digest("hex"),
}, null, 2));

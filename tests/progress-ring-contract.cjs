const assert = require("node:assert/strict");
const test = require("node:test");
const { buildSync } = require("esbuild");
const { createElement, version } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const path = require("node:path");

// Compile the same source that Core wraps, with the application's React instance.
const dir = mkdtempSync(path.join(__dirname, "ring-contract-"));
let ring;
try {
  const bundle = buildSync({
    stdin: {
      contents: 'export {ProgressRing} from "./components/bpm/ProgressRing";',
      resolveDir: path.resolve(__dirname, ".."),
    },
    bundle: true,
    format: "cjs",
    platform: "node",
    external: ["react"],
    write: false,
  });
  const file = path.join(dir, "ring.cjs");
  writeFileSync(file, bundle.outputFiles[0].contents);
  ring = require(file).ProgressRing;
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const render = (props) => renderToStaticMarkup(createElement(ring, props));
const latest = [
  { t: Date.UTC(2025, 2, 11), v: 3 },
  { t: Date.UTC(2025, 2, 10), v: 1 },
];
const comparison = { reference: 2, direction: "higher_is_better" };
const measurementAbsent = (html) =>
  /^<span[^>]*role="status"[^>]*data-judgment="abstain"[^>]*>/.test(html);
const foregroundHidden = (html) =>
  !html.includes("stroke-dasharray=") || /opacity="0"|visibility="hidden"/.test(html);

console.log(`React ${version}`);
for (const [name, props] of [
  ["zero diameter", { size: 0 }],
  ["zero stroke", { strokeWidth: 0 }],
  ["negative stroke", { strokeWidth: -2 }],
  ["stroke equal to diameter", { size: 12, strokeWidth: 12 }],
  ["stroke exceeds diameter", { size: 12, strokeWidth: 13 }],
  ["nonfinite diameter", { size: Infinity }],
  ["nonfinite stroke", { strokeWidth: NaN }],
  ["circumference overflows", { size: Number.MAX_VALUE }],
]) {
  test(name, () => {
    const html = render({ value: 3, max: 8, ...props });
    assert.ok(measurementAbsent(html));
    assert.doesNotMatch(html, /<svg|aria-valuenow|NaN|Infinity/);
  });
}

test("true zero exposes its range and track with no painted foreground", () => {
  const html = render({ value: 0, max: 8 });
  assert.match(html, /aria-valuenow="0"/);
  assert.match(html, /aria-valuemax="8"/);
  assert.match(html, /stroke="var\(--bpm-border\)"/);
  assert.ok(foregroundHidden(html));
});

test("valid default name and explicit labels identify the progressbar", () => {
  assert.match(render({ value: 3 }), /aria-label="Progression"/);
  assert.match(render({ value: 3, label: "Lots contrôlés" }), /aria-label="Lots contrôlés"/);
});

test("measured range and comparison have separate accessible fields", () => {
  const html = render({ value: latest, max: 4, label: "Lots contrôlés", context: comparison });
  assert.match(html, /aria-valuenow="3"/);
  assert.match(html, /aria-label="Lots contrôlés"/);
  assert.match(html, /aria-description="[^"]+"/);
  assert.match(html, /data-judgment="favorable"/);
});

const observed = { unit: "lots", period: "day", source: "fixture", quality: "verified" };
for (const [name, context] of [
  ["nonfinite target", { ...comparison, reference: NaN }],
  ["interval target", { ...comparison, reference: [2, 4] }],
  ["unit mismatch", { ...comparison, measures: { observed, target: { ...observed, unit: "pieces" } } }],
  ["period mismatch", { ...comparison, measures: { observed, target: { ...observed, period: "week" } } }],
  ["unverified quality", { ...comparison, measures: { observed: { ...observed, quality: "unverified" }, target: observed } }],
]) {
  test(`comparison abstains independently: ${name}`, () => {
    const html = render({ value: latest, max: 4, label: "Lots contrôlés", context });
    assert.match(html, /aria-valuenow="3"/);
    assert.match(html, /aria-label="Lots contrôlés"/);
    assert.match(html, /aria-description="Comparaison indisponible"/);
    assert.match(html, /data-judgment="abstain"/);
  });
}

test("partial fractional progress keeps the original arc calculation", () => {
  const html = render({ value: 2.5, max: 8, size: 72, strokeWidth: 8 });
  const offset = Number(html.match(/stroke-dashoffset="([^"]+)"/)[1]);
  assert.ok(Math.abs(offset - 2 * Math.PI * 32 * (1 - 2.5 / 8)) < 1e-10);
  assert.ok(!foregroundHidden(html));
});

test("full progress keeps the foreground and bounds", () => {
  const html = render({ value: 8, max: 8 });
  assert.match(html, /aria-valuenow="8"/);
  assert.match(html, /stroke-dashoffset="0"/);
  assert.ok(!foregroundHidden(html));
});

for (const [name, value, max] of [
  ["overrun", 9, 8],
  ["negative", -1, 8],
  ["empty history", [], 8],
  ["null sample", [null], 8],
  ["invalid date", [{ t: new Date(NaN), v: 3 }], 8],
  ["duplicate times", [{ t: 1, v: 3 }, { t: 1, v: 2 }], 8],
  ["undefined ceiling", 2, Infinity],
]) {
  test(`unavailable measurement: ${name}`, () => {
    assert.ok(measurementAbsent(render({ value, max })));
  });
}

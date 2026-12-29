const assert = require("node:assert/strict");
const test = require("node:test");
const { buildSync } = require("esbuild");
const { createElement, version } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const path = require("node:path");

// Compile the same source that Core wraps, with the application's React instance.
const dir = mkdtempSync(path.join(__dirname, "gauge-contract-"));
let gauge;
try {
  const bundle = buildSync({
    stdin: {
      contents: 'export {LiveGauge} from "./components/bpm/LiveGauge";',
      resolveDir: path.resolve(__dirname, ".."),
    },
    bundle: true,
    format: "cjs",
    platform: "node",
    external: ["react"],
    write: false,
  });
  const file = path.join(dir, "gauge.cjs");
  writeFileSync(file, bundle.outputFiles[0].contents);
  gauge = require(file).LiveGauge;
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const render = (props) => renderToStaticMarkup(createElement(gauge, props));
const history = [{t: 20, v: 42}, {t: 10, v: 35}];
const context = { reference: 50, direction: "higher_is_better" };
const bounds = { min: 0, max: 80 };
const color = /--bpm-(success|warning|error)/;
const visibleValue = (html, value) => html.includes(`>${value}</span>`);

for (const [mode, value] of [["below", -0.5], ["above", 81], ["above", 1e307]]) {
  test(`out-of-range ${value} keeps the observation with no boundary needle`, () => {
    const html = render({ ...bounds, value });
    assert.ok(visibleValue(html, String(value).replace(".", ",")));
    assert.match(html, new RegExp(`data-scale="${mode}"`));
    assert.match(html, /Hors échelle/);
    assert.doesNotMatch(html, /<line/);
  });
}

for (const [label, policy] of [
  ["reversed", { warningAbove: 70, criticalAbove: 50 }],
  ["identical", { warningAbove: 50, criticalAbove: 50 }],
  ["out of bounds", { warningAbove: -1, criticalAbove: 90 }],
  ["not finite", { warningAbove: 20, criticalAbove: Infinity }],
  ["untyped threshold", { warningAbove: "20", criticalAbove: 60 }],
]) {
  test(`bad threshold pair ${label} keeps the needle and declines colors`, () => {
    const html = render({ ...bounds, value: 42, ...policy });
    assert.ok(visibleValue(html, 42));
    assert.match(html, /<line/);
    assert.match(html, /Seuils indisponibles/);
    assert.doesNotMatch(html, color);
  });
}

test("unusable width fails visibly instead of throwing", () => {
  const html = render({ ...bounds, value: 42, size: "other" });
  assert.match(html, /Mesure indisponible/);
  assert.doesNotMatch(html, /<svg/);
});

for (const bad of [{reference: NaN}, {reference: [30, 50]}, {direction:"other"}]) {
  test(`observation survives abstention for ${JSON.stringify(bad)}`, () => {
    const html = render({ ...bounds, value: history, context: { ...context, ...bad } });
    assert.ok(visibleValue(html, 42));
    assert.match(html, /Comparaison indisponible/);
    assert.match(html, /<line/);
  });
}

for (const [label,value] of [
  ["zero", 0], ["inside", 24], ["at upper boundary", 80],
]) {
  test(`correct in-range needle: ${label}`, () => {
    const html = render({ ...bounds, value });
    assert.ok(visibleValue(html, value));
    assert.match(html, /<line/);
    assert.doesNotMatch(html, /Hors échelle|Seuils indisponibles/);
  });
}
test("ordered thresholds retain the original three zones", () => {
  const html = render({ ...bounds, value: 42, warningAbove: 32, criticalAbove: 65 });
  for (const token of ["success","warning","error"]) assert.ok(html.includes(`--bpm-${token}`));
});
test("a single optional threshold retains uncolored gauge behavior", () => {
  const html = render({ ...bounds, value: 42, warningAbove: 32 });
  assert.ok(visibleValue(html, 42));
  assert.doesNotMatch(html, color);
});

for (const props of [
  {value: NaN}, {value: []}, {value: [null]}, {value: [{t: 0, v: 1},{t: 0,v: 2}]},
  {value: 42,max: 0}, {value: 42,min: -1e308,max: 1e308},
  {value: 42,min: null}, {value: 42,max: "80"},
]) {
  test(`invalid observation or scale abstains: ${JSON.stringify(props)}`, () => {
    const html = render({ ...bounds, ...props });
    assert.match(html, /Mesure indisponible/);
    assert.doesNotMatch(html, /<svg/);
  });
}

test("number bounds reject JavaScript symbols and big integers before subtraction", () => {
  for (const props of [{ min: Symbol("celsius") }, { max: 80n }]) {
    const html = render({ ...bounds, value: 42, ...props });
    assert.match(html, /Mesure indisponible/);
    assert.doesNotMatch(html, /<svg/);
  }
});

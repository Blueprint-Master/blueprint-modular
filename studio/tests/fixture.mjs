// Isolate engine regression cases from the owner's editable application.
const palette = {
  text: "#111111",
  muted: "#555555",
  surface: "#ffffff",
  paper: "#eeeeee",
  border: "#cccccc",
  accent: "#863811",
  tint: "#ffddcc",
  onAccent: "#ffffff",
};
const theme = {
  mode: "light",
  unit: 4,
  light: palette,
  dark: { ...palette, text: "#ffffff", surface: "#111111", accent: "#ffaa77" },
};
const roles = {
  scalar: ["bpm.metric", "bpm.labelValue"],
  trend: ["bpm.areaChart", "bpm.lineChart"],
  records: ["bpm.table", "bpm.grid"],
  narrative: ["bpm.text", "bpm.markdown"],
};
function screen(id, family) {
  const blocks = ["scalar", "scalar", "scalar", "trend", "records"].map(
    (role, index) => ({
      id: "b" + index,
      role,
      component: roles[role][0],
      label: role,
      span: [2, 2, 2, 6, 5][index],
      focal: index === 3,
      operation: "last",
    }),
  );
  if (family === "workflow") blocks.unshift(blocks.pop());
  return {
    id,
    family,
    name: id,
    logic: id,
    columns: 6,
    gap: 14,
    padding: 16,
    density: "compact",
    band: [11, 17],
    rowLimit: 10,
    ink: "text",
    blocks,
  };
}
function data(id, terms, family) {
  return {
    id,
    terms,
    family,
    title: id,
    periodKey: "period",
    valueKey: "value",
    fields: [
      { key: "period", label: "Période", type: "string" },
      { key: "value", label: "Mesure", type: "number" },
    ],
    unit: "",
    digits: 1,
    rows: [],
    kind: "template",
    source: "Fixture de test",
    sourceUrl: "",
  };
}
const scenarios = [
  data("fx", ["euro/dollar"], "series"),
  data("cash", ["tresorerie"], "cashflow"),
  data("operations", ["interventions"], "workflow"),
  data("generic", [], "series"),
];
scenarios[0].rows = Array.from({ length: 13 }, (_, i) => ({
  period: "S" + (i + 1),
  value: i,
}));
export const fixture = {
  schemaVersion: 1,
  revision: 1,
  start: "studio",
  intent: "Fixture",
  activeData: "fx",
  activeScreen: "analyse",
  theme,
  roles,
  data: scenarios,
  screens: ["series", "cashflow", "workflow"].flatMap((f) =>
    ["analyse", "comite", "mobile"].map((id) =>
      screen(f === "series" ? id : f + "-" + id, f),
    ),
  ),
  policy: {
    focusPenalty: 45,
    textContrast: 4.5,
    chartContrast: 3,
    densityFactors: { compact: 1.25, normal: 1, airy: 0.8 },
    readCost: { scalar: 1, trend: 2, records: 1, narrative: 1 },
  },
  doctrine: Object.keys({
    focus: 1,
    density: 1,
    grid: 1,
    rhythm: 1,
    contrast: 1,
    meaning: 1,
  }).map((k) => [k, k]),
  shell: {
    brand: "Studio",
    product: "BPM",
    title: "Test",
    intro: "",
    views: [{ id: "main", label: "Atelier", sections: ["workspace"] }],
  },
};

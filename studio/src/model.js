export const dataset = (spec) =>
  spec.data.find((data) => data.id === spec.activeData);
export const visibleScreens = (spec) =>
  spec.screens.filter((screen) => screen.family === dataset(spec).family);
export const currentScreen = (spec) =>
  spec.screens.find((screen) => screen.id === spec.activeScreen);
export const format = (data, value) =>
  Number.isFinite(value)
    ? new Intl.NumberFormat("fr-FR", {
        minimumFractionDigits: data.digits,
        maximumFractionDigits: data.digits,
      }).format(value) + (data.unit ? " " + data.unit : "")
    : "À renseigner";

export function summary(data, operation) {
  const values = data.rows.map((row) => row[data.valueKey]);
  const observed = values.filter(Number.isFinite);
  if (!observed.length) return null;
  if (operation === "min") return Math.min(...observed);
  if (operation === "max") return Math.max(...observed);
  return operation === "first" ? values[0] : values.at(-1);
}

const normalize = (str) =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, " ");
export function compose(spec, intent) {
  const prompt = intent.trim();
  if (!prompt) throw Error("Décrivez le besoin avant de composer.");
  const next = structuredClone(spec);
  const normalized = normalize(prompt);
  const target =
    next.data.find((data) =>
      data.terms.some((term) => normalized.includes(normalize(term))),
    ) ??
    next.data.find((data) => data.id === "generic") ??
    dataset(next);
  const horizon = normalized.match(
    /\b(\d{1,4})\s*(semaine|mois|jour|trimestre|annee)s?\b/,
  );
  const count = horizon ? Number(horizon[1]) : 0;
  if (horizon && (count < 1 || count > 520))
    throw Error("Choisissez un horizon entre 1 et 520 périodes.");
  next.intent = prompt;
  const oldIndex = visibleScreens(spec).findIndex(
    (s) => s.id === spec.activeScreen,
  );
  next.activeData = target.id;
  next.activeScreen = (
    visibleScreens(next)[oldIndex] ?? visibleScreens(next)[0]
  ).id;
  if (target.kind === "observed") {
    if (horizon && (horizon[2] !== "semaine" || count !== target.rows.length))
      throw Error(
        "Le jeu BCE documenté couvre 13 semaines. Adaptez les données pour un autre horizon.",
      );
  } else {
    if (prompt !== spec.intent && target.kind === "entered") {
      target.rows = [];
      target.kind = "template";
      target.source = "Données à renseigner.";
      target.sourceUrl = "";
    }
    if (target.id === "generic") {
      target.title = prompt;
      target.fields.find((field) => field.key === target.valueKey).label =
        prompt;
    }
    if (horizon) {
      const labels = {
        semaine: "Semaine",
        mois: "Mois",
        jour: "Jour",
        trimestre: "Trimestre",
        annee: "Année",
      };
      const old = new Map(
        (prompt === spec.intent ? target.rows : []).map((row) => [
          row[target.periodKey],
          row,
        ]),
      );
      target.rows = Array.from({ length: count }, (_, index) => {
        const label = labels[horizon[2]] + " " + (index + 1);
        return (
          old.get(label) ?? {
            [target.periodKey]: label,
            [target.valueKey]: null,
          }
        );
      });
    }
  }
  return next;
}

export function reorder(screen, from, to) {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= screen.blocks.length ||
    to >= screen.blocks.length
  )
    return;
  screen.blocks.splice(to, 0, screen.blocks.splice(from, 1)[0]);
}

export function contrast(a, b) {
  function luminance(hex) {
    const channels = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  }
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function gridRows(screen) {
  const rows = [];
  let row = [],
    used = 0;
  for (const block of screen.blocks) {
    const span = Math.min(block.span, screen.columns);
    if (used + span > screen.columns) {
      rows.push(row);
      row = [];
      used = 0;
    }
    row.push(block);
    used += span;
  }
  if (row.length) rows.push(row);
  return rows;
}
export function loadUnits(screen, data, policy) {
  // The measured unit is a fact to scan, weighted by actual on-screen spacing.
  const raw = screen.blocks.reduce(
    (n, block) =>
      n +
      (block.component === "bpm.table" || block.role === "records"
        ? policy.readCost.records + Math.min(screen.rowLimit, data.rows.length)
        : policy.readCost[block.role]),
    0,
  );
  return Math.round(raw * policy.densityFactors[screen.density] * 10) / 10;
}

export function audit(spec, screen) {
  const blocks = screen.blocks,
    n = blocks.length;
  const result = [];
  function rule(id, score, detail) {
    result.push({
      id,
      label: spec.doctrine[result.length][0],
      score: Math.max(0, Math.round(score)),
      detail,
    });
  }
  const focal = blocks.filter((b) => b.focal).length;
  rule(
    "focus",
    100 - Math.abs(1 - focal) * spec.policy.focusPenalty,
    focal + " bloc(s) accentué(s). Cible de lecture : 1.",
  );
  const load = loadUnits(screen, dataset(spec), spec.policy),
    [low, high] = screen.band;
  const distance = Math.max(0, low - load, load - high);
  rule(
    "density",
    100 - (100 * distance) / (load < low ? low : high),
    load +
      " unités de lecture. Fourchette de cette composition : " +
      low +
      "–" +
      high +
      ".",
  );
  const rows = gridRows(screen);
  const good = rows.filter(
    (row) => row.reduce((sum, b) => sum + b.span, 0) === screen.columns,
  ).length;
  rule(
    "grid",
    (100 * good) / rows.length,
    good +
      " rangée(s) pleine(s) sur " +
      rows.length +
      " · grille de " +
      screen.columns +
      " colonne(s).",
  );
  const steps = [screen.gap, screen.padding],
    unit = spec.theme.unit;
  const aligned = steps.filter((x) => x > 0 && x % unit === 0).length;
  rule(
    "rhythm",
    50 * aligned,
    "Écart " +
      screen.gap +
      " px et marge " +
      screen.padding +
      " px. Pas attendu : " +
      unit +
      " px.",
  );
  const ratios = ["light", "dark"].map((k) => {
    const theme = spec.theme[k];
    return {
      k,
      text: contrast(theme[screen.ink], theme.surface),
      trace: contrast(theme.accent, theme.surface),
    };
  });
  const ratio = Math.min(
    1,
    ...ratios.flatMap((r) => [
      r.text / spec.policy.textContrast,
      r.trace / spec.policy.chartContrast,
    ]),
  );
  rule(
    "contrast",
    100 * ratio,
    ratios
      .map(
        (r) =>
          (r.k === "light" ? "Clair" : "Sombre") +
          " " +
          r.text.toFixed(2) +
          " / " +
          r.trace.toFixed(2),
      )
      .join(" · ") +
      ". Seuils texte / tracé : " +
      spec.policy.textContrast +
      " / " +
      spec.policy.chartContrast +
      ".",
  );
  const goodRoles = blocks.filter((b) =>
    spec.roles[b.role].includes(b.component),
  ).length;
  rule(
    "meaning",
    (100 * goodRoles) / n,
    goodRoles +
      " bloc(s) sur " +
      n +
      " associent le rôle demandé à un composant compatible.",
  );
  return result;
}
export const grade = (rules) =>
  Math.round(rules.reduce((total, r) => total + r.score, 0) / rules.length);
export function critique(original, screenId) {
  let after = structuredClone(original);
  const fixes = [];
  const initial = audit(
    original,
    original.screens.find((s) => s.id === screenId),
  );
  for (const issue of [...initial].sort((a, b) => a.score - b.score)) {
    if (issue.score === 100 || fixes.length === 3) break;
    const next = structuredClone(after),
      s = next.screens.find((s) => s.id === screenId);
    const before = audit(after, s).find((r) => r.id === issue.id);
    if (issue.id === "focus") {
      const first =
        s.blocks.find((b) => b.focal) ??
        s.blocks.find((b) => b.role === "trend") ??
        s.blocks[0];
      s.blocks.forEach((b) => {
        b.focal = b.id === first.id;
      });
    }
    if (issue.id === "grid")
      for (const row of gridRows(s)) {
        row.forEach((b) => {
          b.span = Math.min(s.columns, b.span);
        });
        row.at(-1).span += s.columns - row.reduce((sum, b) => sum + b.span, 0);
      }
    if (issue.id === "rhythm")
      for (const key of ["gap", "padding"])
        s[key] = Math.max(
          next.theme.unit,
          Math.round(s[key] / next.theme.unit) * next.theme.unit,
        );
    if (issue.id === "meaning")
      s.blocks.forEach((b) => {
        if (!next.roles[b.role].includes(b.component)) {
          b.component = next.roles[b.role][0];
          delete b.node;
        }
      });
    if (issue.id === "density") {
      let best = {
        score: before.score,
        density: s.density,
        rowLimit: s.rowLimit,
      };
      const nearby = Array.from({ length: 100 }, (_, i) => i + 1).sort(
        (a, b) => Math.abs(a - s.rowLimit) - Math.abs(b - s.rowLimit),
      );
      for (const density of [s.density, "normal", "compact", "airy"])
        for (const rowLimit of nearby) {
          const candidate = { ...s, density, rowLimit };
          const sc = audit(next, candidate).find(
            (r) => r.id === "density",
          ).score;
          if (sc > best.score) best = { score: sc, density, rowLimit };
        }
      Object.assign(s, { density: best.density, rowLimit: best.rowLimit });
    }
    if (issue.id === "contrast") {
      s.ink = "text";
      for (const mode of ["light", "dark"]) {
        const theme = next.theme[mode];
        const best =
          contrast("#ffffff", theme.surface) >
          contrast("#000000", theme.surface)
            ? "#ffffff"
            : "#000000";
        if (contrast(theme.text, theme.surface) < next.policy.textContrast)
          theme.text = best;
        if (contrast(theme.accent, theme.surface) < next.policy.chartContrast)
          theme.accent = best;
      }
    }
    const updated = audit(next, s).find((r) => r.id === issue.id);
    if (updated.score > before.score) {
      after = next;
      fixes.push({ id: issue.id, label: issue.label, before, after: updated });
    }
  }
  return { before: original, after, fixes };
}

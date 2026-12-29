import { names, version } from "@blueprint-modular/core/selection";
import { info, plan, ROUTE_SERVICE_UNAVAILABLE } from "./planner.js";
import { comparisonBasisLabels, isLineComparisonField, isProgressComparisonField, lineChartComparisonBasis, metricComparisonBasis, progressComparisonBasis, targets } from "./engine.js";
import { brief, readPlan } from "./assistant.js";

export const release = Object.freeze({
  core: version,
  studio: "2.5.0",
  schema: 1,
});
const routeGuidance = Object.freeze({
  title: "Service de routage indisponible",
  recovery: "Pour rester en local, demandez uniquement un ordre d’arrêts et une distance à vol d’oiseau à partir de coordonnées fournies.",
});
const unresolvedTask = "Traite les étapes non résolues avant de composer. Demande un choix pour review. Signale les services manquants pour unmatched, le code requis pour integrate et le raccordement des exemples pour sample. Ne substitue aucune autre brique.";
const guidedTask = "Traite les étapes non résolues avant de composer. Si une étape fournit guidance, explique sa limite et propose la correction indiquée. Sans guidance, demande un choix pour review et signale les besoins non couverts ou les raccordements requis. Ne substitue aucune autre brique.";

export function prepare(target, intents) {
  if (
    !Object.hasOwn(targets, target) ||
    typeof target !== "string" ||
    !Array.isArray(intents) ||
    !intents.length ||
    intents.length > 12 ||
    intents.some((i) => typeof i !== "string" || !i.trim() || i.length > 240)
  )
    throw Error(
      "Indiquez un format et 1 à 12 besoins de 240 caractères au plus.",
    );
  const result = plan(
    intents.map((i) => i.trim()),
    target,
  );
  const steps = result.steps.map(({ action, candidates, reason, limitation }, i) => ({
    position: i + 1,
    action,
    ...(reason === ROUTE_SERVICE_UNAVAILABLE && { reason, guidance: routeGuidance }),
    ...(limitation ? { limitation } : {}),
    options: candidates
      .slice(0, action === "review" ? 3 : 1)
      .map(({ name, meaning, studio, review }) => ({
        name,
        meaning,
        available: studio.insertable,
        review,
      })),
  }));
  // Never send a user's search text, project data, or sample values from the editor.
  const wanted = new Set(
    steps.filter((s) => s.action === "ready").map((s) => s.options[0].name),
  );
  const { product, core, task, rules, controls } = brief(target, wanted);
  const example = result.components
    ? { target, title: "Mon écran", components: result.components }
    : null;
  return {
    product,
    core,
    target,
    task: example
      ? task
      : steps.some((s) => s.guidance)
        ? guidedTask
        : unresolvedTask,
    rules,
    steps,
    example,
    controls,
  };
}
export function check(data) {
  const { entries, project } = readPlan(JSON.stringify(data));
  const blocks = project.pages[0].blocks.slice(-entries.length);
  return {
    ...release,
    valid: true,
    target: project.target,
    items: entries.map((item, i) => {
      const b = item.studio;
      return {
        position: i + 1,
        name: item.name,
        sampleOnly: b.sampleOnly,
        review: item.review,
        ...(b.type === "metric" ? {
          comparisonBasis: metricComparisonBasis(blocks[i]),
        } : b.type === "lineChart" ? {
          comparisonBasis: lineChartComparisonBasis(blocks[i]),
        } : b.type === "ui_progress" ? {
          comparisonBasis: progressComparisonBasis(blocks[i]),
        } : {}),
        defaults: Object.keys(b.fields).filter(
          (k) => !(b.type === "lineChart" && (k === "axis" || isLineComparisonField(k))) &&
            !(b.type === "metric" && Object.hasOwn(comparisonBasisLabels, k)) &&
            !(b.type === "ui_progress" && isProgressComparisonField(k)) &&
            !Object.hasOwn(data.components[i].fields || {}, k),
        ),
        limits: item.constraints || undefined,
      };
    }),
  };
}
export function catalogue() {
  return {
    ...release,
    targets: Object.keys(targets),
    components: names.map((name) => {
      const d = info(name),
        b = d.studio;
      return {
        name,
        usage: d.meaning,
        review: d.review,
        insertable: b.insertable,
        sampleOnly: b.sampleOnly,
        mode: b.mode,
        type: b.type,
        entry: b.entry,
        fields: b.insertable ? Object.keys(b.fields) : undefined,
      };
    }),
  };
}

import { names, version } from "@blueprint-modular/core/selection";
import { info, compose } from "./planner.js";
import { recipes } from "./recipes.js";
export const samplePlan = (target) => ({
  target,
  title: recipes[0].title,
  components: recipes[0].components,
});
export function brief(target, selected) {
  const controlNames = selected ? names.filter((name) => selected.has(name)) : names;
  const controls = controlNames
    .map(info)
    .filter((d) => d.studio.insertable)
    .map((d) => ({
      name: d.name,
      usage: d.meaning,
      avoid: d.avoid,
      limits: d.constraints,
      review: d.review,
      // Attach clips in the editor. Do not copy binary samples into prompts.
      fields: d.studio.fields.media
        ? { title: d.studio.fields.title, alt: d.studio.fields.alt }
        : d.studio.fields,
      fieldLabels: d.studio.fieldLabels,
      format: d.studio.guidance,
      sampleOnly: d.studio.sampleOnly,
    }));
  return {
    product: ".modular Studio 2.5",
    core: version,
    target,
    task: "Compose une page de Studio selon la demande. Rends un objet JSON seul, sans Markdown, de la forme illustrée dans example. Remplace le contenu d’exemple. Si des services ou contrôles indispensables sont absents, explique ce qui manque avant de proposer un exemple réduit.",
    rules: [
      "Champs racine autorisés : target, title et components. Titre de 1 à 60 caractères, de 1 à 58 composants.",
      "Utilise uniquement les name exacts du catalogue. Chaque entrée contient name et éventuellement fields avec les seules clés indiquées et des valeurs texte, y compris les nombres. Ni code exécutable ni propriété de rappel.",
      "Une valeur de lines contient un saut de ligne entre les enregistrements et | entre colonnes. Par défaut les valeurs omises reprennent les exemples, sauf si format impose un plan complet. Explicite toutes les données spécifiques demandées.",
      "Respecte avoid et limits, les fiches à arbitrer et sampleOnly. Les saisies sont locales à la vue. Ne promets ni service de compte ni enregistrement distant ni connexion entre blocs.",
      "Utilise des données fictives et ne demande jamais de secret.",
    ],
    example: samplePlan(target),
    controls,
  };
}
export function readPlan(raw) {
  if (typeof raw !== "string" || raw.length > 500000)
    throw Error("Plan limité à 500 000 caractères.");
  let data;
  try {
    data = JSON.parse(
      raw.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, "$1"),
    );
  } catch {
    throw Error(
      "JSON illisible. Collez uniquement le plan, avec ses accolades.",
    );
  }
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    Object.keys(data).some(
      (k) => !["target", "title", "components"].includes(k),
    )
  )
    throw Error(
      "Le plan doit contenir uniquement target, title et components.",
    );
  const project = compose(data);
  const entries = data.components.map(({ name }) => info(name));
  return { project, entries };
}

// A resolved plan already carries the ordered names in example and all the
// definitions in controls. Keep the full diagnostic for anything uncertain.
export function compactBrief(job) {
  if (
    !job.example || !job.steps?.length ||
    job.steps.length !== job.example.components.length ||
    job.steps.some((step, i) => {
      // If the resolver gains diagnostic fields, keep them by default.
      const option = step.options?.[0];
      const control = job.controls.find(c => c.name === option?.name);
      return (
        Object.keys(step).some(k => !["position", "action", "options"].includes(k)) ||
        step.position !== i + 1 || step.action !== "ready" ||
        step.options?.length !== 1 || !option || !control ||
        Object.keys(option).some(k => !["name", "meaning", "available", "review"].includes(k)) ||
        option.available !== true || option.meaning !== control.usage ||
        option.review !== control.review || option.name !== job.example.components[i]?.name
      );
    })
  ) return job;
  const { steps, ...rest } = job;
  return {
    ...rest,
    rules: [...job.rules, "Garde exactement les composants de example, dans cet ordre."],
  };
}

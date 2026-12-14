import Ajv from "ajv";
import schema from "../app.schema.json" with { type: "json" };
const validate = new Ajv({
  allErrors: true,
  allowUnionTypes: true,
  ownProperties: true,
}).compile(schema);
export function check(spec) {
  if (!validate(spec))
    throw Error(
      validate.errors.map((e) => e.instancePath + " " + e.message).join(" · "),
    );
  function unique(items, key) {
    if (new Set(items.map((i) => i[key])).size !== items.length)
      throw Error("Identifiant dupliqué : " + key);
  }
  unique(spec.screens, "id");
  unique(spec.data, "id");
  unique(spec.shell.views, "id");
  if (
    !spec.screens.some((s) => s.id === spec.activeScreen) ||
    !spec.data.some((d) => d.id === spec.activeData)
  )
    throw Error("Référence active introuvable.");
  for (const s of spec.screens) {
    unique(s.blocks, "id");
    for (const block of s.blocks) {
      if (block.node && block.node.component !== block.component)
        throw Error("Le composant du bloc et celui du nœud doivent coïncider.");
      if (
        !block.node &&
        ![
          "metric",
          "labelValue",
          "table",
          "grid",
          "text",
          "markdown",
          "lineChart",
          "areaChart",
        ].includes(block.component.slice(4))
      )
        throw Error("Déclarez les props du bloc dans node.");
    }
    if (s.band[0] > s.band[1]) throw Error("Fourchette de densité inversée.");
  }
  if (
    spec.screens.find((s) => s.id === spec.activeScreen).family !==
    spec.data.find((d) => d.id === spec.activeData).family
  )
    throw Error("Écran actif incompatible avec le jeu de données.");
  for (const d of spec.data) {
    if (!spec.screens.some((s) => s.family === d.family))
      throw Error("Famille de compositions inconnue.");
    unique(d.fields, "key");
    if (
      !d.fields.some((f) => f.key === d.valueKey && f.type === "number") ||
      !d.fields.some((f) => f.key === d.periodKey && f.type === "string")
    )
      throw Error("Les champs de période et de valeur doivent être déclarés.");
    for (const row of d.rows) {
      for (const [k, v] of Object.entries(row)) {
        const field = d.fields.find((f) => f.key === k);
        if (!field || (v !== null && typeof v !== field.type))
          throw Error("Champ de donnée invalide : " + k);
      }
      if (typeof row[d.periodKey] !== "string" || !row[d.periodKey].trim())
        throw Error("Chaque ligne demande une période.");
    }
  }
  return spec;
}

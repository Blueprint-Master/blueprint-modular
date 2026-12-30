const piece = (name, fields = {}) => ({ name: "bpm." + name, fields });
const recipe = (id, title, summary, components) => ({
  id,
  title,
  summary,
  components,
});
export const recipes = [
  recipe(
    "recall",
    "Révision active",
    "Révéler la réponse et choisir les notions à retravailler.",
    [
      piece("reviewCard", {
        title: "Pourquoi le ciel est-il rouge au couchant ?",
        body: "La lumière traverse davantage d’atmosphère. Une grande partie du bleu a déjà été diffusée quand les rayons directs arrivent jusqu’à nous.",
      }),
      piece("checklist", {
        title: "À expliquer avec mes mots",
        lines: "Le trajet de la lumière\nLa diffusion du bleu",
      }),
      piece("textarea", {
        title: "Ma reformulation",
        body: "Une phrase pour retenir le mécanisme…",
      }),
    ],
  ),
  recipe(
    "tasting",
    "Carnet de dégustation",
    "Identifier une bouteille, la noter et décrire ses arômes.",
    [
      piece("input", { title: "Cuvée", body: "Nom de la bouteille" }),
      piece("dateInput", { title: "Date de dégustation" }),
      piece("rating", { title: "Mon appréciation", value: "0" }),
      piece("textarea"),
      piece("tagEditor", { title: "Arômes", lines: "Fruits rouges\nÉpices" }),
    ],
  ),
  recipe(
    "time",
    "Heures du monde",
    "Consulter trois fuseaux et préparer un rendez-vous.",
    [
      piece("worldClock"),
      piece("timeInput", { title: "Heure souhaitée à Paris" }),
      piece("dateInput", { title: "Jour du rendez-vous" }),
      piece("caption", {
        body: "Les horloges indiquent l’heure actuelle. L’horaire saisi reste une note locale.",
      }),
    ],
  ),
  recipe(
    "bridge",
    "Écart au budget",
    "Lire les écarts et vérifier les chiffres de l’exemple en milliers d’euros.",
    [
      piece("metric", {
        title: "EBITDA réalisé · T1 2026",
        unit: "k€",
        value: "110",
        reference: "100",
        referenceUnit: "k€",
        observedPeriod: "T1 2026",
        referencePeriod: "T1 2026",
        direction: "higher_is_better",
      }),
      piece("waterfall", {
        title: "Du budget au réalisé · k€",
        lines: "Budget | 100\nVentes | 25\nCharges | -15",
      }),
      piece("comparison", {
        title: "Budget et réalisé · T1 2026 · k€",
        lines:
          "Version | Ventes | Charges | EBITDA\nBudget | 600 | 500 | 100\nRéalisé | 625 | 515 | 110",
      }),
      piece("caption", {
        body: "T1 2026 · Données fictives. Une hausse des charges réduit l’EBITDA. Chaque bloc se modifie séparément.",
      }),
    ],
  ),
  recipe(
    "type",
    "Épreuve typographique",
    "Comparer les formes des lettres et choisir une encre.",
    [
      piece("fontSpecimen", { body: "L’éclat d’une étoile à l’aube." }),
      piece("swatchPicker", {
        title: "Encres à retenir",
        lines: "Encre | #143955\nSauge | #436452\nCuivre | #a25b35",
      }),
      piece("textarea", {
        title: "Observations",
        body: "Rythme, contrastes et lisibilité des chiffres…",
      }),
    ],
  ),
  recipe(
    "assembly",
    "Carnet de montage",
    "Documenter un montage et préparer un contrôle.",
    [
      piece("copyField", { title: "Référence de l’atelier", body: "RC-001-A" }),
      piece("timeline"),
      piece("checklist", {
        title: "Relecture",
        lines:
          "Vérifier les références\nPhotographier les étapes\nCompléter le carnet",
      }),
      piece("accordion", {
        lines:
          "Que conserver ? | Une vue complète et un détail de chaque assemblage.\nQue noter ? | La date et la référence de la pièce.",
      }),
    ],
  ),
];

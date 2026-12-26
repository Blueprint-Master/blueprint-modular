import {
  compileIdentity,
  inspectIdentity,
  foregroundOn,
} from "@blueprint-modular/core/foundations";
import { contrast } from "./model.js";
import { civilChartRows, number, observationValue, rows } from "./observations.js";
export { number, observationValue as metricValue, rows };
import fonts from "./fonts.json" with { type: "json" };
export const families = [...Object.keys(fonts), "Georgia", "Système"];
export const metricDirections = Object.freeze({
  none: "Sans jugement",
  higher_is_better: "Une valeur plus élevée est préférable",
  lower_is_better: "Une valeur plus basse est préférable",
});
export const lineChartAxes = Object.freeze({
  legacy: "Libellés existants",
  date: "Dates civiles (AAAA-MM-JJ)",
});
export const lineChartHint =
  "axe legacy : Libellé | Nombre décimal, ordre de saisie. axe date : AAAA-MM-JJ | Nombre décimal, dates valides et uniques, tracé dans l’ordre chronologique. Les jours sont espacés selon leur écart. Comparaison facultative : direction, reference décimale, referenceUnit, observedPeriod et referencePeriod. Un axe catégoriel, un repère invalide ou des bases manquantes ou divergentes entraînent une abstention.";
export const comparisonBasisLabels = Object.freeze({
  referenceUnit: "Unité du repère",
  observedPeriod: "Période du relevé",
  referencePeriod: "Période du repère",
});
const metricDefaults = { title: "Production", value: "123", reference: "100", unit: "kg", direction: "none" };
const emptyComparisonBasis = Object.fromEntries(Object.keys(comparisonBasisLabels).map(k => [k, ""]));
const lineChartComparisonFields = { direction: "none", reference: "", ...emptyComparisonBasis };
export const isLineComparisonField = k => Object.hasOwn(lineChartComparisonFields, k);
const progressComparisonFields = { direction: "none", comparisonTarget: "", unit: "", ...emptyComparisonBasis };
export const isProgressComparisonField = k => Object.hasOwn(progressComparisonFields, k);
export function progressComparisonBasis(x) {
  if (!x.direction || x.direction === "none") return { status: "disabled" };
  const target = number(x.comparisonTarget);
  if (!Number.isFinite(target) || target < 0) return { status: "abstain", reason: "reference" };
  if (!x.unit?.trim()) return { status: "abstain", reason: "incomplete" };
  return comparisonBasis(x, false);
}
function comparisonBasis(x, legacy) {
  if (!x.direction || x.direction === "none") return { status: "disabled" };
  const keys = Object.keys(comparisonBasisLabels);
  if (legacy && !keys.some(k => Object.hasOwn(x, k))) return { status: "legacy" };
  if (keys.some(k => !x[k]?.trim())) return { status: "abstain", reason: "incomplete" };
  if (x.referenceUnit.trim() !== x.unit.trim()) return { status: "abstain", reason: "unit" };
  if (x.observedPeriod.trim() !== x.referencePeriod.trim()) return { status: "abstain", reason: "period" };
  return { status: "comparable" };
}
export const metricComparisonBasis = x => comparisonBasis(x, true);
export function lineChartComparisonBasis(x) {
  if (!x.direction || x.direction === "none") return { status: "disabled" };
  if (x.axis !== "date") return { status: "abstain", reason: "axis" };
  if (!Number.isFinite(number(x.reference))) return { status: "abstain", reason: "reference" };
  return comparisonBasis(x, false);
}
export const comparisonExplanation = (reason, t) => ({
  incomplete: t("Bases de comparaison incomplètes", "Incomplete comparison basis"),
  unit: t("Unités différentes", "Different units"),
  period: t("Périodes différentes", "Different periods"),
  axis: t("Dates civiles requises", "Civil dates required"),
  reference: t("Repère décimal requis", "A numeric reference is required"),
})[reason];

export const metricHint =
  "Valeur décimale ou relevés « millisecondes Unix | nombre décimal », un par ligne. direction = none (sans jugement), higher_is_better ou lower_is_better. Pour comparer, préciser title, value, reference et unit. Pour déclarer les bases, saisir referenceUnit, observedPeriod et referencePeriod : mêmes libellés attendus, sans conversion. Une base partielle ou différente produit une abstention. Sans ces champs, comparaison historique sans contrôle des bases.";
export function metricProblem(x) {
  // Existing projects did not store a direction. Do not infer one from the label.
  if (Object.hasOwn(x, "direction") &&
      (typeof x.direction !== "string" || !Object.hasOwn(metricDirections, x.direction)))
    return "Choisir un sens de comparaison valide.";
  if (!x.title.trim() || !x.unit.trim()) return "Titre et unité requis.";
  if (observationValue(x.value) === null)
    return "Valeur décimale ou relevés datés valides, sans dates en double.";
  if (!Number.isFinite(number(x.reference))) return "Repère décimal requis.";
  return "";
}
export const targets = {
  site: "Site web",
  app: "Application",
  desktop: "Logiciel",
  extension: "Extension",
};
export const palettes = {
  Encre: ["#153758", "#faf8f3", "#142c43", "#b37e3e"],
  Épicéa: ["#205548", "#f4f6ed", "#173631", "#a46c32"],
  Argile: ["#993c26", "#fff8ef", "#412c29", "#bb7438"],
  Azur: ["#224eae", "#f5f8fe", "#182845", "#527cb9"],
  Minuit: ["#f5c97b", "#0e2036", "#f3f5fc", "#89b9e0"],
  Obsidienne: ["#a2dbd4", "#192727", "#f3faf5", "#b49465"],
};
const words = [
  "Titre",
  "Texte",
  "Libellé",
  "Destination",
  "Surtitre",
  "Lignes",
  "Fuseau",
  "Valeur",
  "Repère",
  "Unité",
  "Image",
  "Alternative",
];
export const labels = Object.fromEntries(
  [
    "title",
    "body",
    "action",
    "to",
    "over",
    "lines",
    "zone",
    "value",
    "reference",
    "unit",
    "image",
    "alt",
  ].map((k, i) => [k, words[i]]),
);
const intro = {
  title: "Un instant à soi",
  body: "Prenez le temps de régler votre montre.",
};
const forward = { action: "Découvrir", to: "" };
const data = {
  title: "Production",
  unit: "kg",
  lines: "Lun | 43\nMar | 56\nMer | 52\nJeu | 69\nVen | 76",
};
const lineChartDefaults = { ...data, axis: "legacy" };
export const groups = [
  "Structure",
  "Édition",
  "Instruments",
  "Interactions",
  "Données",
];
import { portableKit, syncStates, syncHint } from "./portableKit.js";
import { addedCore, addedKit, problem } from "./essentials.js";
export const kit = {
  ...portableKit,
  ...addedKit,
  ui_progress: [addedKit.ui_progress[0], addedKit.ui_progress[1], {
    ...addedKit.ui_progress[2], ...progressComparisonFields,
  }],
  cover: [
    "Bannière",
    1,
    { ...intro, over: "", ...forward, image: "", alt: "" },
  ],
  empty: [
    "État vide",
    3,
    {
      title: "Aucun favori",
      body: "Ajoutez une sélection depuis le catalogue.",
      ...forward,
    },
  ],
  dialog: ["Fenêtre modale", 3, { ...intro, action: "En savoir plus" }],
  steps: [
    "Étapes",
    3,
    {
      title: "Prise en main",
      lines: "Choix | Sélectionner une famille.\nEssai | Lire le spécimen.",
    },
  ],
  flash: [
    "Carte de révision",
    3,
    {
      title: "Typographie",
      lines:
        "Qu’est-ce que le crénage ? | L’ajustement de l’espace entre deux caractères.\nEt la chasse ? | L’espace horizontal réservé à un caractère.",
      action: "Voir la réponse",
    },
  ],
  directory: [
    "Répertoire",
    3,
    {
      title: "Lexique",
      lines: "Corps | Taille du caractère\nApproche | Blanc latéral",
    },
  ],
  timeline: [
    "Frise",
    1,
    { title: "Les temps forts", lines: "Matin | Ouverture\nSoir | Clôture" },
  ],
  date: ["Date", 3, { title: "Jour du rendez-vous" }],
  rating: ["Notation", 3, { title: "Votre appréciation" }],
  radio: [
    "Boutons radio",
    3,
    { title: "Format", lines: "Petit\nMoyen\nGrand" },
  ],
  counter: ["Compteur", 2, { title: "Quantité", unit: "lots" }],
  copy: ["Texte à copier", 3, { body: "Référence 001", action: "Copier" }],
  mast: ["En-tête", 0, {}],
  nav: ["Navigation basse", 0, {}],
  footer: ["Pied de page", 0, { body: "Tous droits réservés" }],
  rule: ["Séparateur", 0, {}],
  hero: [
    "Couverture",
    1,
    {
      over: "Horlogerie",
      title: "Le temps,\nen mouvement.",
      body: "Une horloge de précision pour régler vos montres et suivre l’heure du monde.",
      action: "Ouvrir le cadran",
      to: "",
      zone: "Asia/Tokyo",
    },
  ],
  heading: ["Titre", 1, { over: "Carnet", title: "Au fil des jours" }],
  text: ["Paragraphe", 1, { body: intro.body }],
  quote: [
    "Citation",
    1,
    { body: "Les heures passent, le geste reste.", title: "Carnet de voyage" },
  ],
  picture: ["Illustration", 1, { image: "", alt: "", body: "" }],
  cards: [
    "Colonnes",
    1,
    {
      lines:
        "01 | Dessiner les formes\n02 | Choisir le rythme\n03 | Ajuster la lumière",
    },
  ],
  faq: [
    "Accordéon",
    1,
    {
      lines:
        "Où sont stockées les données ? | Dans votre navigateur, sur cet appareil.\nComment revenir au début ? | Choisissez le premier écran.",
    },
  ],
  badge: ["Étiquette", 1, { title: "Édition locale" }],
  notice: ["Encadré", 1, intro],
  dial: ["Cadran", 2, { title: "Tokyo", zone: "Asia/Tokyo" }],
  clocks: [
    "Heures du monde",
    2,
    {
      title: "Heure mondiale",
      lines:
        "Paris | Europe/Paris\nTokyo | Asia/Tokyo\nNew York | America/New_York",
    },
  ],
  timer: ["Chronomètre", 2, { title: "Chronomètre" }],
  progress: [
    "Progression",
    2,
    { title: "Avancement", value: "72", reference: "100", unit: "lots" },
  ],
  action: ["Bouton", 3, forward],
  external: [
    "Lien externe",
    3,
    { action: "Blueprint", body: "https://blueprint-modular.com" },
  ],
  notes: ["Carnet local", 3, { title: "Mes notes", action: "Ajouter" }],
  tasks: [
    "Liste de tâches",
    3,
    { title: "À préparer", lines: "Contrôler le contenu\nVérifier sur mobile" },
  ],
  settings: ["Préférences", 3, { title: "Affichage" }],
  form: [
    "Formulaire local",
    3,
    {
      title: "Nouveau contact",
      lines: "Prénom\nNom\nE-mail",
      action: "Enregistrer",
    },
  ],
  tabs: [
    "Onglets",
    3,
    { lines: "Matin | 8 h à 12 h\nAprès-midi | 14 h à 18 h" },
  ],
  picker: [
    "Choix",
    3,
    { title: "Fréquence", lines: "Chaque jour\nChaque semaine\nChaque mois" },
  ],
  range: ["Curseur", 3, { title: "Intensité", value: "40", unit: "%" }],
  metric: [
    "Indicateur",
    4,
    { ...metricDefaults, ...emptyComparisonBasis },
  ],
  metrics: [
    "Indicateurs groupés",
    4,
    { lines: "Livrés | 146 | lots\nEn attente | 18 | lots" },
  ],
  lineChart: ["Courbe", 4, { ...lineChartDefaults, ...lineChartComparisonFields }],
  barChart: ["Histogramme", 4, data],
  table: [
    "Tableau triable",
    4,
    {
      title: "Commandes",
      lines: "Référence | Ville | Lots\nA32 | Lyon | 12\nB72 | Nantes | 23",
    },
  ],
  ledger: [
    "Registre local",
    4,
    { title: "Mouvements", unit: "€", action: "Enregistrer" },
  ],
};
export const core = {
  ...addedCore,
  ...Object.fromEntries(Object.keys(portableKit).map((k) => [k, k])),
  metric: "metric",
  metrics: "metricRow",
  lineChart: "lineChart",
  barChart: "barChart",
  badge: "badge",
};
export const id = () => crypto.randomUUID().slice(0, 12);
export const block = (type, props = {}, key = id()) => ({
  id: key,
  type,
  ...(type === "metric" ? metricDefaults : type === "lineChart" ? lineChartDefaults : type === "ui_progress" ? addedKit.ui_progress[2] : kit[type][2]),
  ...props,
});
export function sample(target = "site", en = false) {
  const name = {
    site: "Kizanami",
    app: "Méridien",
    desktop: "Atelier",
    extension: "Marges",
  }[target];
  let n = 0;
  const b = (type, props) => block(type, props, "b" + ++n);
  const page = (name, ...blocks) => ({ id: "p" + ++n, name, blocks });
  const t = (fr, uk) => (en ? uk : fr);
  const info = page(
    t("À propos", "About"),
    b("heading", {
      over: name,
      title: t("L’histoire du nom", "Behind the name"),
    }),
    b("text", {
      body: t(
        {
          site: "Kizanami évoque les vagues et les instants qui se succèdent. Le cadran suit l’heure de votre appareil, au rythme de la ville choisie.",
          app: "Un méridien relie les pôles. Il sert ici de repère pour lire l’heure d’une ville à l’autre.",
          desktop:
            "Un atelier rassemble les gestes du métier. Ici, chaque entrée permet de suivre le travail de la journée.",
          extension:
            "Comme les marges d’un livre, ce carnet accueille les idées qui vous viennent en lisant.",
        }[target],
        "A workspace named " + name + " for everyday use.",
      ),
    }),
    b("settings", { title: t("Affichage", "Display") }),
  );
  const clocks = b("clocks", { title: t("Heure mondiale", "World time") });
  let pages;
  if (target === "site") {
    const dial = page(
      t("Cadran", "Dial"),
      b("dial"),
      b("timer", { title: t("Chronomètre", "Stopwatch") }),
    );
    pages = [
      page(
        t("Accueil", "Home"),
        b("hero", {
          to: dial.id,
          ...(en
            ? {
                title: "Time,\nin motion.",
                body: "An instrument to set your watches and follow time around the world.",
                over: "Watchmaking",
                action: "Open the dial",
              }
            : {}),
        }),
        clocks,
      ),
      dial,
      info,
    ];
  } else if (target === "app")
    pages = [
      page(t("Horloge", "Clock"), b("dial"), clocks),
      page(
        t("Chrono", "Timer"),
        b("timer", { title: t("Chronomètre", "Stopwatch") }),
      ),
      info,
    ];
  else if (target === "desktop")
    pages = [
      page(
        t("Activité", "Activity"),
        b("heading", {
          over: t("Données fictives", "Sample data"),
          title: t("Suivi de production", "Production overview"),
        }),
        b("metrics", {
          lines: t(
            "Production | 296 | kg\nObjectif | 300 | kg\nLivraisons | 18 | lots",
            "Output | 296 | kg\nTarget | 300 | kg\nDeliveries | 18 | lots",
          ),
        }),
        b(
          "lineChart",
          en
            ? { lines: "Mon | 43\nTue | 56\nWed | 52\nThu | 69\nFri | 76" }
            : {},
        ),
        b(
          "table",
          en
            ? {
                title: "Orders",
                lines:
                  "ID | City | Batches\nA32 | Lyon | 12\nB72 | Nantes | 23",
              }
            : {},
        ),
      ),
      page(
        t("Journal", "Ledger"),
        b("ledger", en ? { title: "Transactions", action: "Save" } : {}),
      ),
      info,
    ];
  else
    pages = [
      page(
        t("Carnet", "Notes"),
        b("notes", en ? { title: "My notes", action: "Add" } : {}),
      ),
      page(
        t("Tâches", "Tasks"),
        b("tasks", en ? { title: "Tasks", lines: "Review\nPublish" } : {}),
      ),
      info,
    ];
  const seed = {
    site: "Encre",
    desktop: "Épicéa",
    app: "Minuit",
    extension: "Argile",
  }[target];
  return {
    version: 2,
    id: id(),
    name,
    target,
    lang: en ? "en" : "fr",
    colors: [...palettes[seed]],
    font:
      target === "site" && Object.hasOwn(fonts, "Mojinobi")
        ? "Mojinobi"
        : "DM Sans",
    body: "DM Sans",
    size: 16,
    space: 24,
    radius: 12,
    pages: pages.map((p) => ({
      ...p,
      blocks: [b("mast"), ...p.blocks, ...(target === "app" ? [b("nav")] : [])],
    })),
  };
}
export function numericProblem(x, r) {
  if (["lineChart", "barChart", "metrics"].includes(x.type)) {
    const grouped = x.type === "metrics";
    if (!grouped && r.length < 2) return "Deux points au minimum";
    if (!r.length || r.length > 250) return "Prévoir 1 à 250 lignes";
    const i = r.findIndex(row =>
      !row[0] || !Number.isFinite(number(row[1])) ||
      (row.length !== 2 && !(grouped && row.length === 3)));
    if (i !== -1)
      return "Ligne " + (i + 1) + " · Libellé | Nombre décimal" +
        (grouped ? " | Unité facultative" : " (deux colonnes)");
    if (x.type === "lineChart" && x.axis === "date" && civilChartRows(r) === null)
      return "Dates civiles valides et distinctes au format AAAA-MM-JJ.";
  }
  if (["progress", "quantityStepper", "range"].includes(x.type)) {
    const v = number(x.value);
    const m = x.type === "range" ? 100 : number(x.reference);
    if (!Number.isFinite(v) || !Number.isFinite(m)) return "Nombre décimal attendu";
    if (x.type === "quantityStepper" && ![v, m].every(Number.isSafeInteger))
      return "Quantité et maximum entiers attendus";
    if (m <= 0 || v < 0 || v > m) return "Valeur hors limites";
  }
  return "";
}
export function validate(p) {
  const need = (v, msg = "Format de projet incompatible.") => {
    if (!v) throw Error(msg);
  };
  const str = (s, max = 200) => typeof s === "string" && s.length <= max;
  const validId = (s) => str(s, 48) && /^[a-zA-Z0-9_-]+$/.test(s);
  need(
    typeof p?.target === "string" &&
      p?.version === 2 &&
      validId(p.id) &&
      str(p.name, 60) &&
      Object.hasOwn(targets, p.target) &&
      ["fr", "en"].includes(p.lang),
  );
  need(
    Array.isArray(p.colors) &&
      p.colors.length === 4 &&
      p.colors.every((c) => str(c) && /^#[0-9a-f]{6}$/i.test(c)),
  );
  if (p.alternate !== undefined)
    need(
      Array.isArray(p.alternate) &&
        p.alternate.length === 4 &&
        p.alternate.every((x) => str(x) && /^#[0-9a-f]{6}$/i.test(x)),
    );
  if (p.mode !== undefined) need(["light", "dark"].includes(p.mode));
  if (p.follow !== undefined) need(typeof p.follow === "boolean");
  if (p.reduce !== undefined) need(typeof p.reduce === "boolean");
  if (p.hit !== undefined)
    need(Number.isInteger(p.hit) && p.hit >= 44 && p.hit <= 72);
  for (const [k, a, b] of [
    ["size", 16, 22],
    ["space", 12, 48],
    ["radius", 0, 36],
  ])
    need(Number.isInteger(p[k]) && p[k] >= a && p[k] <= b);
  if (p.custom !== undefined)
    need(
      str(p.custom, 1500000) &&
        /^data:font\/(woff2?|ttf|otf);base64,[a-zA-Z0-9+/]+=*$/.test(p.custom),
    );
  for (const k of [
    "body",
    "font",
    ...(p.numbers === undefined ? [] : ["numbers"]),
  ])
    need(families.includes(p[k]) || (p.custom && p[k] === "Import"));
  need(
    JSON.stringify(p).length < 7500000,
    "Projet trop volumineux. Réduire les images et les médias.",
  );
  need(Array.isArray(p.pages) && p.pages.length && p.pages.length <= 24);
  const keys = new Set();
  function key(o) {
    need(
      o && validId(o.id) && !keys.has(o.id),
      "Identifiant incorrect ou en double.",
    );
    keys.add(o.id);
  }
  for (const page of p.pages) {
    key(page);
    need(
      str(page.name, 60) &&
        Array.isArray(page.blocks) &&
        page.blocks.length <= 60,
    );
    for (const x of page.blocks) {
      key(x);
      need(str(x.type) && Object.hasOwn(kit, x.type));
      // Older v2 projects had no state field. Preserve their bytes on import.
      if (x.type === "syncStatus" && Object.hasOwn(x, "state"))
        need(str(x.state) && Object.hasOwn(syncStates, x.state), syncHint);
      if (["metric", "lineChart", "ui_progress"].includes(x.type) && Object.hasOwn(x, "direction"))
        need(str(x.direction) && Object.hasOwn(metricDirections, x.direction), "Choisir un sens de comparaison valide.");
      if (x.type === "lineChart" && Object.hasOwn(x, "axis"))
        need(str(x.axis) && Object.hasOwn(lineChartAxes, x.axis), lineChartHint);
      for (const prop of Object.keys(kit[x.type][2])) {
        if (x.type === "syncStatus" && prop === "state") continue;
        if (x.type === "metric" && prop === "direction") continue;
        if (x.type === "metric" && Object.hasOwn(comparisonBasisLabels, prop) && !Object.hasOwn(x, prop)) continue;
        if (x.type === "lineChart" && (prop === "axis" || (isLineComparisonField(prop) && !Object.hasOwn(x, prop)))) continue;
        if (x.type === "ui_progress" && isProgressComparisonField(prop) && !Object.hasOwn(x, prop)) continue;
        need(
          str(
            x[prop],
            (prop === "image" || prop === "media") ? 3000000 : prop === "lines" ? 30000 : 2000,
          ),
        );
      }
      for (const k of Object.keys(x))
        need(["type", "id"].includes(k) || Object.hasOwn(kit[x.type][2], k));
      if (x.image)
        need(
          /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(x.image),
        );
    }
  }
  return p;
}
export function zoneOk(s) {
  try {
    if (!s) return false;
    new Intl.DateTimeFormat("fr", { timeZone: s });
    return true;
  } catch {
    return false;
  }
}
export function auditProduct(p) {
  validate(p);
  let out = [];
  const fail = (msg, page, x) =>
    out.push({ msg, page: page?.id, block: x?.id });
  const [a, b, c] = p.colors;
  for (const [k, v] of [
    ["Accent", a],
    ["Texte", c],
  ])
    if (contrast(v, b) < 4.5)
      fail(k + " sur fond · " + contrast(v, b).toFixed(2) + " / 4,50");
  for (const issue of inspectIdentity(identity(p))) {
    if (issue.path === "$") fail("Identité incompatible avec .modular");
    else if (
      !issue.path.startsWith(mode(p)) &&
      issue.path.endsWith("/background")
    )
      fail(
        "Autre thème · " +
          (issue.path.includes("ink") ? "Texte" : "Accent") +
          " · " +
          issue.ratio.toFixed(2) +
          " / 4,50",
      );
  }
  if (!p.name.trim()) fail("Nom du projet manquant");
  const hidden = new Set(p.pages.slice(1).map((x) => x.id));
  let more = true;
  while (more) {
    more = false;
    for (const page of p.pages)
      if (!hidden.has(page.id))
        for (const x of page.blocks) {
          if (["nav", "mast"].includes(x.type) && hidden.size) {
            hidden.clear();
            more = true;
          }
          if (hidden.delete(x.to)) more = true;
        }
  }
  for (const page of p.pages) {
    if (hidden.has(page.id)) fail("Écran inaccessible depuis l’accueil", page);
    if (
      page.blocks.some((b) => ["mast", "nav"].includes(b.type)) === false &&
      p.pages.length > 1 &&
      !page.blocks.some((b) => b.to && b.to !== page.id)
    )
      fail("Aucun moyen de quitter cet écran", page);
    if (
      !page.name.trim() ||
      p.pages.filter((q) => q.name.trim() === page.name.trim()).length > 1
    )
      fail("Nom d’écran vide ou en double", page);
    if (
      !page.blocks.some(
        (x) => !["mast", "footer", "rule", "nav"].includes(x.type),
      )
    )
      fail("Écran sans contenu", page);
    if (page.blocks.filter((b) => b.type === "nav").length > 1)
      fail("Deux navigations basses", page);
    if (
      page.blocks.some((b) => b.type === "nav") &&
      page.blocks.at(-1).type !== "nav"
    )
      fail("Placer la navigation basse en dernier", page);
    for (const x of page.blocks) {
      const err = (m) => fail(kit[x.type][0] + " · " + m, page, x),
        r = rows(x.lines || "");
      const fault = x.type === "metric" ? metricProblem(x) : numericProblem(x, r) || problem(x, r, number);
      if (fault) err(fault);
      for (const k of Object.keys(kit[x.type][2]))
        if (
          !(x.type === "syncStatus" && k === "state") &&
          !(x.type === "lineChart" && (k === "axis" || isLineComparisonField(k))) &&
          !(x.type === "ui_progress" && isProgressComparisonField(k)) &&
          x.type !== "metric" &&
          !x[k].trim() &&
          !["over", "to", "image", "alt", "lines", "zone"].includes(k) &&
          !(x.type === "picture" && k === "body")
        )
          err(labels[k] + " à renseigner");
      if ("to" in x && !p.pages.some((q) => q.id === x.to))
        err("Destination introuvable");
      if ("zone" in x && !zoneOk(x.zone)) err("Fuseau inconnu");
      if (x.type === "external" && !validUrl(x.body))
        err("Adresse HTTPS attendue");
      if (x.type === "cover" && x.image && !x.alt.trim())
        err("Texte alternatif requis");
      if (x.type === "picture" && (!x.image || !x.alt.trim()))
        err("Image et texte alternatif requis");
      if (!fault && "lines" in x && (!r.length || r.length > 250))
        err("Prévoir 1 à 250 lignes");
      if (
        x.type === "swatchPicker" &&
        (r.some(([s, h]) => !s || !/^#[0-9a-f]{6}$/i.test(h)) ||
          new Set(r.map(([, h]) => h?.toLowerCase())).size !== r.length)
      )
        err("Nom | #RRGGBB unique attendu");
      if (
        x.type === "segmentedControl" &&
        (r.length < 2 || new Set(r.map(([s]) => s)).size !== r.length)
      )
        err("Au moins deux choix distincts");
      if (Object.hasOwn(portableKit, x.type) && r.some(([s]) => !s))
        err("Libellé manquant");
      if (x.type === "errorSummary" && r.some(([, s]) => !s))
        err("Champ | Erreur attendu");
      if (
        ["worldClock", "clocks"].includes(x.type) &&
        r.some(([s, z]) => !s || !zoneOk(z))
      )
        err("Ville | Fuseau IANA attendu");
      if (
        [
          "tabs",
          "faq",
          "cards",
          "flash",
          "steps",
          "directory",
          "timeline",
        ].includes(x.type) &&
        r.some(([s, d]) => !s || !d)
      )
        err("Titre | Texte attendu");
      if (
        x.type === "table" &&
        (r.length < 2 || r.some((l) => l.length !== r[0].length))
      )
        err("En-têtes et lignes de même largeur requis");
      if (!fault && !["metric", "lineChart", "ui_progress"].includes(x.type) && (
        ("value" in x && !Number.isFinite(number(x.value))) ||
        ("reference" in x && !Number.isFinite(number(x.reference)))
      ))
        err("Nombre attendu");
    }
  }
  return out;
}
export function validUrl(s) {
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
}
export const onColor = foregroundOn;
export const mode = (p) =>
  p.mode ?? (foregroundOn(p.colors[1]) === "#ffffff" ? "dark" : "light");
export const other = (p) =>
  p.alternate ?? (mode(p) === "dark" ? palettes.Encre : palettes.Minuit);
export const swap = (p) => ({
  mode: mode(p) === "dark" ? "light" : "dark",
  colors: [...other(p)],
  alternate: [...p.colors],
});
export function preset(p, colors) {
  const target = mode({ colors });
  return {
    ...(target === mode(p) ? {} : swap(p)),
    mode: target,
    colors: [...colors],
  };
}
export function identity(p) {
  const family = (f) => (f === "Système" ? "system-ui" : f);
  const palette = ([accent, background, ink, detail]) => ({
    accent,
    background,
    surface: background,
    ink,
    detail,
  });
  const [light, dark] =
    mode(p) === "light" ? [p.colors, other(p)] : [other(p), p.colors];
  return {
    version: 1,
    id: ("p-" + p.id.toLowerCase().replaceAll("_", "-")).slice(0, 48),
    platform: p.target,
    fonts: {
      heading: family(p.font),
      body: family(p.body),
      numbers: family(p.numbers || p.body),
    },
    scale: {
      body: p.size,
      spacing: p.space,
      radius: p.radius,
      target: p.hit ?? 48,
    },
    motion: p.reduce ? "reduced" : "system",
    light: palette(light),
    dark: palette(dark),
  };
}
export function faces(p) {
  return [...new Set([p.font, p.body, p.numbers || p.body])]
    .map((name) => {
      if (name === "Import")
        return "@font-face{font-family:Import;src:url(" + p.custom + ")}";
      return (fonts[name] || [])
        .map(
          (f, i) =>
            '@font-face{font-family:"' +
            name +
            '";src:url(data:font/woff2;base64,' +
            f +
            ");font-display:swap;font-style:" +
            (i >= 2 ? "italic" : "normal") +
            ";font-weight:" +
            (name === "DM Sans" ? "100 900" : i % 2 ? "700" : "400") +
            "}",
        )
        .join("");
    })
    .join("");
}
export function tokens(p) {
  const [accent, paper, text, gold] = p.colors;
  const family = (f) =>
    f === "Système"
      ? "system-ui,sans-serif"
      : f === "Georgia"
        ? "Georgia,serif"
        : '"' + f + '",system-ui,sans-serif';
  return {
    accent,
    paper,
    text,
    gold,
    on: onColor(accent),
    heading: family(p.font),
    body: family(p.body),
    radius: p.radius + "px",
    gap: p.space + "px",
    size: p.size / 16 + "rem",
    "bpm-accent": accent,
    "bpm-text": text,
    "bpm-surface": paper,
    "bpm-font-family": family(p.body),
  };
}
export function themeSheet(p) {
  const spec = identity(p);
  if (inspectIdentity(spec).length) return "";
  const { css, selector } = compileIdentity(spec);
  return (
    css +
    "\n" +
    selector +
    "{--accent:var(--bpm-accent);--paper:var(--bpm-background);--text:var(--bpm-text);--on:var(--bpm-accent-contrast);--gold:var(--bpm-detail);--body:var(--bpm-font-family);--heading:var(--bpm-font-family-heading)}"
  );
}
export const sheet = (p) =>
  faces(p) +
  "\n:root{" +
  Object.entries(tokens(p))
    .map(([k, v]) => "--" + k + ":" + v)
    .join(";") +
  "}" +
  themeSheet(p);
export function applyStyle(p, source, mode = "all") {
  validate(source);
  const style = {};
  for (const key of [
    "size",
    "space",
    "radius",
    "hit",
    "reduce",
    ...(mode === "layout" ? [] : ["font", "body", "numbers", "custom"]),
    ...(mode === "all" ? ["colors", "alternate", "mode", "follow"] : []),
  ])
    style[key] = source[key];
  return validate({ ...p, ...style });
}
export function blank(target, base) {
  return validate({
    ...base,
    id: id(),
    name: "Sans titre",
    target,
    pages: [
      {
        id: id(),
        name: "Accueil",
        blocks: [
          block("mast"),
          block("heading", { over: "", title: "Votre titre" }),
        ],
      },
    ],
  });
}
export function fromDataset(d, type) {
  const clean = (v) =>
    String(v ?? "")
      .replace(/[|\n\r]/g, " ")
      .trim();
  if (!d?.rows?.length || d.rows.length > 250)
    throw Error("Choisir de 1 à 250 lignes dans Données.");
  const title = clean(d.title),
    unit = clean(d.unit) || "valeur";
  if (type === "table")
    return {
      title,
      lines: [
        d.fields.map((f) => clean(f.label)),
        ...d.rows.map((r) => d.fields.map((f) => clean(r[f.key]) || "—")),
      ]
        .map((l) => l.join(" | "))
        .join("\n"),
    };
  if (d.rows.some((r) => !Number.isFinite(r[d.valueKey])))
    throw Error(
      "Des mesures manquent. Utiliser un tableau pour les conserver.",
    );
  return {
    title,
    unit,
    lines: d.rows
      .map((r) => clean(r[d.periodKey]) + " | " + r[d.valueKey])
      .join("\n"),
  };
}

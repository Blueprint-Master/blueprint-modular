// One entry describes editable fields, their editor labels and their data contract.
const at = "Une option par ligne, sans doublon.";
const pair = "Une ligne par entrée au format Titre | Texte.";
const series = "Une ligne par point au format Libellé | Valeur.";
const event = "Date au format AAAA-MM-JJ.";
const prep =
  "Sélection | Choisir le sujet.\nEssai | Tester au clavier et sur mobile.";
const choices = "Matin\nMidi\nSoir";
const sample = "Lun | 18\nMar | 32\nMer | 24\nJeu | 42";
const percentage = "Valeur comprise entre zéro et le maximum.";
const counter = { title: "Avancement", value: "65", reference: "100" };
const matrix =
  "Ligne d’en-têtes, puis au moins une ligne de données. Séparer les colonnes par |.";
const x = "Exemple modifiable. Les saisies sont locales à la vue.";
const titleBody = {
  title: "Au fil du jour",
  body: "La lumière évolue avec les saisons.",
};
const list = {
  accordion: ["Accordéon", 3, { lines: prep }, pair],
  tabs: ["Onglets", 0, { lines: prep }, pair],
  expander: ["Détails repliables", 3, titleBody],
  input: [
    "Champ de texte",
    3,
    { title: "Nom du lieu", body: "Paris" },
    x,
    { body: "Indication de saisie" },
  ],
  numberInput: ["Nombre", 3, { title: "Prix en euros", value: "18" }, x],
  textarea: [
    "Zone de texte",
    3,
    { title: "Note de dégustation", body: "Arômes, texture, longueur…" },
    x,
    { body: "Indication de saisie" },
  ],
  checkbox: [
    "Case à cocher",
    3,
    { title: "Inclure les favoris", value: "0" },
    "0 pour décochée, 1 pour cochée.",
  ],
  toggle: [
    "Interrupteur",
    3,
    { title: "Rappels", value: "1" },
    "0 pour inactif, 1 pour actif. Le réglage reste local.",
  ],
  selectbox: ["Liste déroulante", 3, { title: "Moment", lines: choices }, at],
  slider: [
    "Curseur",
    3,
    { title: "Taille du texte", value: "24", reference: "64" },
    percentage,
  ],
  rating: [
    "Note sur cinq",
    3,
    { title: "Votre avis", value: "3" },
    "Note entière de 0 à 5.",
  ],
  dateInput: ["Sélection de date", 3, { title: "Échéance" }, x],
  timeInput: ["Sélection d’heure", 3, { title: "Heure de départ" }, x],
  dateRangePicker: ["Période", 3, { title: "Période d’observation" }, x],
  colorPicker: [
    "Couleur libre",
    3,
    { title: "Couleur de l’encre", body: "#375e53" },
    "Couleur hexadécimale sur six chiffres.",
    { body: "Couleur de départ" },
  ],
  radioGroup: [
    "Boutons radio",
    3,
    { title: "Fréquence", lines: "Chaque jour\nChaque semaine\nChaque mois" },
    at,
  ],
  progress: ["Barre de progression", 2, counter, percentage],
  progressRing: ["Anneau de progression", 2, counter, percentage],
  sparkline: [
    "Tendance compacte",
    4,
    { title: "Visites", lines: sample },
    series,
  ],
  liveGauge: [
    "Jauge",
    2,
    { title: "Capacité", value: "42", reference: "80" },
    percentage,
  ],
  labelValue: [
    "Libellé et valeur",
    4,
    { title: "Millésime", body: "2019" },
    "",
    { body: "Valeur affichée" },
  ],
  table: [
    "Tableau triable",
    4,
    {
      title: "Cave",
      lines: "Cuvée | Millésime | Stock\nGivre | 2019 | 12\nSillage | 2022 | 4",
    },
    matrix,
  ],
  activityFeed: [
    "Fil d’activité",
    4,
    {
      title: "Activité",
      lines:
        "2026-12-14 | Louise | a relu | la notice\n2026-12-13 | Maxime | a ouvert | le carnet",
    },
    "Date | Personne | Action | Objet. " + event,
  ],
  groupedList: [
    "Liste par groupe",
    4,
    {
      title: "Carnets",
      lines: "Voyage | Kyoto\nVoyage | Paris\nLecture | Sciences",
    },
    "Groupe | Élément.",
  ],
  statusTracker: [
    "Suivi par étapes",
    4,
    { lines: "Réception\nPréparation\nLivraison", value: "2" },
    "Une étape par ligne. La première porte le numéro 1.",
    { value: "Étape en cours" },
  ],
  timeline: [
    "Frise chronologique",
    4,
    {
      title: "Montage",
      lines:
        "2026-12-10 | Assemblage | Pose du cadran\n2026-12-11 | Essai | Contrôle du mouvement",
    },
    "Date | Titre | Description. " + event,
  ],
  changelog: [
    "Historique des versions",
    4,
    {
      title: "Modifications",
      lines:
        "2026-12-13 | Alice | Quantité | 12 | 16\n2026-12-14 | Lou | Quantité | 16 | 21",
    },
    "Date | Auteur | Champ | Avant | Après. " + event,
  ],
  stepper: [
    "Étapes numérotées",
    0,
    { lines: "Choisir\nPersonnaliser\nContrôler", value: "1" },
    "Une étape par ligne, numérotée à partir de 1.",
    { value: "Étape initiale" },
  ],
  message: [
    "Message",
    1,
    { body: "Les modifications restent sur cet appareil." },
  ],
  statusBox: [
    "Statut détaillé",
    3,
    {
      title: "Lecture terminée",
      body: "Les trois parties du dossier ont été parcourues.",
    },
  ],
  emptyState: [
    "Aucun résultat",
    1,
    { title: "Aucun favori", body: "Ajoutez une fiche depuis votre carnet." },
  ],
  codeBlock: [
    "Extrait de code",
    1,
    { body: 'const heure = "18:42"' },
    "Texte affiché sans exécution.",
    { body: "Code" },
  ],
  card: ["Carte de contenu", 1, titleBody],
  panel: [
    "Panneau",
    1,
    { title: "À retenir", body: "La température varie avec l’altitude." },
  ],
  chip: ["Pastille", 1, { title: "Lecture" }],
  avatar: [
    "Avatar",
    1,
    { title: "Léa Martin" },
    "Les initiales proviennent du nom.",
    { title: "Nom" },
  ],
  comparison: [
    "Comparatif",
    4,
    {
      title: "Scénarios",
      lines:
        "Scénario | Ventes | Marge\nBudget | 310 | 98\nRéalisé | 302 | 102",
    },
    matrix + " Deux scénarios au minimum.",
  ],
  anomalyAlert: [
    "Écart constaté",
    4,
    { title: "Stock", value: "94", reference: "100" },
    "",
    { value: "Constat", reference: "Attendu" },
  ],
  waterfall: [
    "Graphique en cascade",
    4,
    {
      title: "Écart au budget",
      lines: "Budget | 100\nVolumes | 25\nCoûts | -15",
    },
    "Première ligne au format Départ | Valeur. Puis une variation signée par ligne. Total calculé.",
  ],
  areaChart: [
    "Aire sous la courbe",
    4,
    { title: "Mesures", lines: sample },
    series,
  ],
  scatterChart: [
    "Nuage de points",
    4,
    { title: "Durée et distance", lines: "2 | 8\n4 | 15\n6 | 19\n7 | 28" },
    "Une paire numérique X | Y par ligne.",
  ],
  funnelChart: [
    "Entonnoir",
    4,
    { title: "Parcours", lines: "Visites | 520\nEssais | 180\nAbonnés | 71" },
    series + " Valeurs décroissantes positives.",
  ],
  heatmap: [
    "Carte de chaleur",
    4,
    {
      title: "Charge",
      lines:
        "Équipe | Lun | Mar | Mer\nJour | 35 | 46 | 72\nSoir | 26 | 38 | 45",
    },
    matrix + " Valeurs numériques hors première colonne.",
  ],
  radarChart: [
    "Radar",
    4,
    {
      title: "Dégustation",
      lines: "Fruit | 83\nAcidité | 60\nCorps | 76\nLongueur | 68",
    },
    series + " De 3 à 10 axes sur 100.",
  ],
  qrCode: [
    "Code QR",
    2,
    { body: "ATELIER-014" },
    "Texte simple, 240 octets au maximum.",
    { body: "Contenu" },
  ],
  barcode: [
    "Code-barres",
    2,
    { body: "ATELIER-014" },
    "Code 128, 1 à 32 caractères ASCII imprimables.",
    { body: "Contenu" },
  ],
  divider: ["Séparateur légendé", 0, { title: "Deuxième partie" }],
  caption: ["Légende", 1, { body: "Observation du 14 décembre 2026." }],
};
export const essentials = Object.fromEntries(
  Object.entries(list).map(
    ([name, [label, group, fields, hint = "", labels = {}]]) => [
      "ui_" + name,
      {
        name,
        label,
        group,
        fields,
        hint,
        labels: {
          ...("reference" in fields ? { reference: "Maximum" } : {}),
          ...labels,
        },
      },
    ],
  ),
);
export const addedKit = Object.fromEntries(
  Object.entries(essentials).map(([key, b]) => [
    key,
    [b.label, b.group, b.fields],
  ]),
);
export const addedCore = Object.fromEntries(
  Object.entries(essentials).map(([key, b]) => [key, b.name]),
);
const date = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
export function problem(x, r, num) {
  const d = essentials[x.type];
  if (!d) return "";
  const k = d.name,
    v = num(x.value),
    m = num(x.reference),
    n = r.length;
  const invalid = () => d.hint || "Données invalides";
  const numeric = (a) => Number.isFinite(num(a)) && Math.abs(num(a)) <= 1e15;
  if (r.some((row) => row.some((s) => !s))) return invalid();
  if ("lines" in d.fields && !n) return invalid();
  if (
    ("value" in d.fields && !numeric(x.value)) ||
    ("reference" in d.fields && !numeric(x.reference))
  )
    return "Nombre attendu";
  if (["checkbox", "toggle"].includes(k) && ![0, 1].includes(v))
    return invalid();
  if (
    ["slider", "progress", "progressRing", "liveGauge"].includes(k) &&
    (m <= 0 || v < 0 || v > m)
  )
    return invalid();
  if (k === "rating" && (!Number.isInteger(v) || v < 0 || v > 5))
    return invalid();
  if (k === "colorPicker" && !/^#[a-f\d]{6}$/i.test(x.body)) return invalid();
  if (k === "barcode" && !/^[ -~]{1,32}$/.test(x.body)) return invalid();
  if (k === "qrCode" && new TextEncoder().encode(x.body).length > 240)
    return invalid();
  if (["stepper", "statusTracker", "radioGroup", "selectbox"].includes(k)) {
    if (
      n < 2 ||
      new Set(r.map((a) => a[0])).size !== n ||
      r.some((a) => a.length !== 1)
    )
      return invalid();
    if ("value" in d.fields && (!Number.isInteger(v) || v < 1 || v > n))
      return invalid();
  }
  if (
    ["accordion", "tabs", "groupedList"].includes(k) &&
    (r.some((a) => a.length !== 2) || (k === "tabs" && n < 2))
  )
    return invalid();
  if (["table", "comparison", "heatmap"].includes(k)) {
    const w = r[0].length;
    if (
      n < (k === "comparison" ? 3 : 2) ||
      w < 2 ||
      w > 16 ||
      r.some((a) => a.length !== w) ||
      new Set(r[0]).size !== w
    )
      return invalid();
    if (k === "heatmap" && r.slice(1).some((a) => !a.slice(1).every(numeric)))
      return invalid();
  }
  if (
    ["activityFeed", "timeline", "changelog"].includes(k) &&
    r.some(
      (a) =>
        a.length !== { activityFeed: 4, timeline: 3, changelog: 5 }[k] ||
        !date(a[0]),
    )
  )
    return invalid();
  if (
    [
      "sparkline",
      "areaChart",
      "scatterChart",
      "waterfall",
      "radarChart",
      "funnelChart",
    ].includes(k)
  ) {
    if (
      n < 2 ||
      n > 80 ||
      r.some(
        (a) =>
          a.length !== 2 ||
          !numeric(a[1]) ||
          (k === "scatterChart" && !numeric(a[0])),
      )
    )
      return invalid();
    if (
      k === "radarChart" &&
      (n < 3 || n > 10 || r.some((a) => num(a[1]) < 0 || num(a[1]) > 100))
    )
      return invalid();
    if (
      k === "funnelChart" &&
      r.some(
        (a, i) => num(a[1]) <= 0 || (i > 0 && num(a[1]) > num(r[i - 1][1])),
      )
    )
      return invalid();
  }
  return "";
}

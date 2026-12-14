import registry from "../dist/catalogue.json" with { type: "json" };
import { vocabulary } from "./vocabulary.mjs";
const stop = new Set(
  "le la les du de des à au aux un une dans en pour par avec sur a et ou do it the of for to by on in with an and mon ma mes je voudrais veux afficher montrer mettre add show display permettre faire qui que ce cette sous son sa ses mes est me moi d l afin please".split(
    " ",
  ),
);
const norm = (s) =>
  s
    .replace(/geojson/gi, "geojson")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replaceAll("œ", "oe")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
// Normalize a small set of French participles, without stemming component identifiers.
const forms = new Map([
  ["filtrant", "filtrer"],
  ["cachant", "cacher"],
  ["saisissant", "saisir"],
  ["cochant", "cocher"],
  ["comparant", "comparer"],
  ["recherchant", "rechercher"],
]);
const tokens = (s) =>
  norm(s)
    .split(" ")
    .filter((t) => t && !stop.has(t))
    .map((t) => forms.get(t) ?? t)
    .map((t) => (t.length >= 5 ? t.replace(/s$/, "") : t));
const words = new Map(vocabulary.map(([key, ...aliases]) => [key, aliases]));
const byName = new Map(
  registry.components.map((c) => [c.name.toLowerCase(), c]),
);
const hosts = {
  site: "Vérifier navigateur, clavier et taille responsive.",
  app: "Prévoir WebView à jour, retour système, clavier tactile et zones sûres. Aucun contrôle natif n’est déduit.",
  desktop: "Vérifier clavier et accès local hors connexion. Le rendu est web.",
  extension:
    "Intégrer localement les ressources, tester la popup installée et limiter les permissions.",
};
export const version = registry.version;
export const names = registry.components.map((c) => c.name);
const index = registry.components.map((c) => {
  const key = c.name.slice(4),
    terms = words.get(key);
  if (!terms?.length) throw Error("No intent vocabulary for " + c.name);
  const a = [...terms, key]
    .map((raw) => [raw, [...new Set(tokens(raw))]])
    .filter(([, w]) => w.length);
  return {
    c,
    a,
    main: new Set(tokens(c.description + " " + c.semantics.agentGuidance.use)),
  };
});
if (words.size !== names.length || vocabulary.length !== names.length)
  throw Error("Registry and vocabulary differ");
const risks = {
  syncStatus:
    "État fourni par l’hôte. Aucun transfert, compte ou stockage implicite.",
  conflictResolver:
    "L’hôte conserve les versions et effectue la résolution après validation de la révision.",
  passwordField:
    "Masquage visuel uniquement. Authentification et stockage sont externes.",
  offlineIndicator:
    "Indique la connexion. Le cache et la reprise relèvent du produit.",
  copyField: "Prévoir un refus du presse-papiers.",
  approvalFlow: "Ne confère aucune autorisation.",
  worldClock: "Fournir un instant commun en millisecondes et des zones IANA.",
  reviewCard: "Le calendrier de révision relève du produit.",
  gps: "Nécessite le consentement et la géolocalisation de l’hôte.",
  mapView: "Vérifier disponibilité et licence du fond de carte.",
  fileUploader:
    "La transmission et la conservation des fichiers relèvent de l’hôte.",
  fontSpecimen: "La fonte doit être chargée et sa licence vérifiée.",
  html: "Contenu externe à isoler et à vérifier avant affichage.",
};
const resolve = (k) =>
  typeof k === "string"
    ? byName.get(
        k
          .trim()
          .toLowerCase()
          .replace(/^(?!bpm\.)/, "bpm."),
      )
    : undefined;
export function describe(name) {
  const c = resolve(name);
  if (!c) return null;
  const k = c.name.slice(4),
    g = c.semantics.agentGuidance;
  return {
    name: c.name,
    version,
    category: c.category,
    meaning: c.description,
    use: g.use,
    avoid: g.avoid || null,
    related: (g.pairWith || []).filter((n) => resolve(n)),
    review: c.semantics.status,
    constraints: risks[k] || null,
    props: c.props,
    required: [...c.props.matchAll(/^\s*([\w-]+)\*:/gm)].map((x) => x[1]),
    example: c.example,
  };
}
function distanceOne(a, b) {
  if (a.length < 6 || b.length < 6 || Math.abs(a.length - b.length) > 1)
    return false;
  if (a.length > b.length) return distanceOne(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}
function affinity(t, u) {
  if (t === u) return 1;
  if (Math.min(t.length, u.length) >= 5 && (t.startsWith(u) || u.startsWith(t)))
    return 0.82;
  if (distanceOne(t, u)) return 0.77;
  return 0;
}
const vague = new Set(
  "carte graphique champ menu liste temps choix bouton texte donnees valeur code controle selection vue page version fichier action indicateur etat objet date creation input chart card data time value name change local color couleur mode produit application extension site logiciel".split(
    " ",
  ),
);
const uncertain = {
  carte: ["card", "map", "reviewCard"],
  map: ["map", "mapView", "cartographicMap"],
  graphique: ["lineChart", "barChart", "scatterChart"],
  chart: ["lineChart", "barChart", "scatterChart"],
  "choix unique": ["radioGroup", "segmentedControl", "selectbox"],
  "choix couleur": ["colorPicker", "swatchPicker"],
  "selection couleur": ["colorPicker", "swatchPicker"],
  date: ["dateInput", "dateRangePicker", "scheduler"],
  champ: ["input", "searchField", "numberInput"],
  "carte interactive": ["mapView", "reviewCard"],
};
function rank({ a, c, main }, input) {
  let score = 0,
    reason,
    hit = [];
  for (const [phrase, terms] of a) {
    const used = new Set();
    let sum = 0;
    for (const t of terms) {
      let best = 0,
        word = "";
      for (const u of input) {
        if (used.has(u)) continue;
        const w = affinity(t, u);
        if (w > best) {
          best = w;
          word = u;
        }
      }
      if (best) {
        used.add(word);
        sum += best;
      }
    }
    if (!sum) continue;
    const count = used.size,
      full = count === terms.length;
    if (!full && count < 2) continue;
    const strict = terms.length === 1 && vague.has(terms[0]);
    if (strict && input.length > 1) continue;
    const adjacent =
      full && terms.length > 1 && input.join(" ").includes(terms.join(" "));
    const points =
      (adjacent ? 2 : 0) +
      (sum / terms.length) * (full ? 6 : 3) +
      sum * 3 +
      (full && terms.length > 1 ? 2 : 0);
    if (points > score) {
      score = points;
      reason = phrase;
      hit = [...used];
    }
  }
  const shared = input.filter(
    (w) => main.has(w) && !vague.has(w) && w.length > 3,
  );
  if (score === 0 && shared.length >= 2) {
    score = 4 + shared.length;
    hit = shared;
    reason = c.description;
  }
  if (score > 0) score += Math.min(shared.length, 3) * 0.25;
  return { c, score, reason, hit };
}
const absent = () => ({ status: "unmatched", candidates: [] });
function match(query, limit) {
  const source = query.trim();
  // Distinguish external operations from a visible control representing their state.
  if (
    !/\bbpm\./i.test(source) &&
    /\b(telecharger|recuperer|obtenir|download|fetch|synchroniser|connecter|installer|signer|deployer|dupliquer|send|envoyer|publier)\b/.test(
      norm(source),
    ) &&
    !/\b(bouton|controle|champ|formulaire|progression|etat|statut|interface|button|status|indicator|field|tableau|csv|doigt|stylet|signature|export|pdf|fichier)\b/.test(
      norm(source),
    )
  )
    return {
      ...absent(),
      reason:
        "Opération à connecter au produit. Préciser le contrôle visible recherché.",
    };
  if (
    /\b(?:paiement|payer|checkout|payment|credit card|carte bancaire)\b/i.test(
      source,
    ) &&
    !source.includes("bpm.")
  )
    return absent();
  const parts = source
    .replace(
      /\b(?:plutôt que|instead of|rather than|mais pas|et non|pas de|without|excluding|sans(?!\s+(?:contact|r[ée]seau)\b)|excepté|sauf|not)\b/gi,
      "~",
    )
    .split("~");
  const positive = parts.shift();
  if (/\bbpm\.[\w-]+\.[\w-]/i.test(positive)) return absent();
  const exact = positive.match(/\bbpm\.[\w-]+/gi) || [];
  if (exact.some((k) => !resolve(k))) return absent();
  const input = [...new Set(tokens(positive))],
    phrase = input.join(" ");
  const excludes = parts.map((t) => tokens(t));
  const rejected = new Set();
  for (const neg of excludes) {
    const ordered = index
      .map((row) => rank(row, neg))
      .sort((a, b) => b.score - a.score);
    if (ordered[0].score >= 6) rejected.add(ordered[0].c.name);
  }
  let status, results;
  const direct = exact.length
    ? exact.map(resolve)
    : resolve(positive) && !Object.hasOwn(uncertain, phrase)
      ? [resolve(positive)]
      : [];
  if (direct.length) {
    results = direct.map((c) => ({
      c,
      score: 100,
      reason: c.name,
      hit: [c.name],
    }));
    status = direct.length === 1 ? "exact" : "ambiguous";
  } else if (Object.hasOwn(uncertain, phrase)) {
    status = "ambiguous";
    results = uncertain[phrase].map((k) => ({
      c: resolve(k),
      score: 0,
      reason: "Sens à préciser",
      hit: [],
    }));
  } else {
    if (!input.length || (/\bbpm\./i.test(source) && !exact.length))
      return absent();
    results = index
      .map((row) => rank(row, input))
      .filter((x) => x.score >= 6.5 && !rejected.has(x.c.name))
      .sort(
        (a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name, "en"),
      );
    if (!results.length) return absent();
    status =
      results[1] && results[0].score - results[1].score < 1.2
        ? "ambiguous"
        : "suggested";
  }
  results = results.filter((x) => x.c && !rejected.has(x.c.name));
  if (!results.length) return absent();
  if (status === "ambiguous" && results.length === 1) status = "suggested";
  return {
    status,
    candidates: results.slice(0, limit).map(({ c, reason, hit }) => {
      const d = describe(c.name);
      return {
        name: c.name,
        meaning: d.meaning,
        matched: hit,
        reason,
        avoid: d.avoid,
        required: d.required,
        review: d.review,
        constraints: d.constraints,
      };
    }),
  };
}
export function select(query, { limit = 5, target = "site" } = {}) {
  if (typeof query !== "string" || !query.trim() || query.length > 500)
    throw Error("Une intention de 1 à 500 caractères est attendue.");
  if (!Object.hasOwn(hosts, target) || typeof target !== "string")
    throw Error("Support inconnu.");
  if (!Number.isInteger(limit) || limit < 1 || limit > 12)
    throw Error("Limite entière de 1 à 12.");
  return { version, target, host: hosts[target], ...match(query, limit) };
}

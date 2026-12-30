/**
 * Accès read-only au catalogue de composants Blueprint Modular pour le connecteur MCP.
 *
 * Source de vérité : lib/generated/mcp-registry.json — fichier GÉNÉRÉ
 * (voir scripts/generate-mcp-registry.mjs) à partir de bpm-components.json + llms.txt.
 * Aucune donnée n'est dupliquée à la main ici.
 *
 * HYGIÈNE DES SORTIES : les fonctions publiques ne renvoient QUE de la donnée
 * catalogue (nom, catégorie, description, props, exemple, associés/parents).
 * Aucun identifiant interne (slug), chemin de fichier, timestamp ou champ debug
 * n'est exposé. L'index de recherche `_haystack` reste strictement interne.
 */
import { artifactComponents, artifactGuide } from "@/lib/artifact/guidance";
import registry from "@/lib/generated/mcp-registry.json";
import { fieldAnswers } from "@/lib/mcp/match";
import aliases from "@/lib/mcp/aliases.json";
import descriptionsEn from "@/lib/mcp/descriptions-en.json";
import usageEvidence from "@/lib/mcp/usage-evidence.json";
import namedTypes from "@/lib/generated/mcp-types.json";
import type { ComponentSemantics } from "@/lib/semantics/types";

export interface BpmComponent {
  slug: string;
  name: string;
  description: string;
  category: string;
  /** Human approval. Proposed annotations remain available under semantics. */
  status?: "curated" | "uncurated";
  fullDescription?: string;
  props?: string;
  example?: string;
  associated?: string[];
  parent?: string[];
  /**
   * Couche sémantique (rôle, frame Ω, indicateur, guidance agent) — valeurs
   * PROPOSÉES par la boucle, curées par l'humain (champ status). Source :
   * lib/semantics/bpm-semantics.json, fusionnée par generate-mcp-registry.mjs.
   */
  semantics?: ComponentSemantics;
  /** Index de recherche pré-calculé (tout en minuscules). Interne — jamais exposé. */
  _haystack: string;
}

// `unknown` d'abord : le JSON généré élargit les unions littérales de ComponentSemantics.
const COMPONENTS = registry.components as unknown as BpmComponent[];

export const CATEGORIES: string[] = registry.categories;
export const TOTAL: number = registry.total;

/** Plafonds de pagination — bornent la taille (et donc les tokens) de chaque réponse. */
export const LIST_PAGE_SIZE = 25;
export const SEARCH_PAGE_SIZE = 15;
export const SUGGEST_MAX = 12;
export const SUGGEST_DEFAULT = 8;

/** Erreur applicative actionnable : message clair + indication pour rebondir. */
export class RegistryError extends Error {
  hint?: string;
  constructor(message: string, hint?: string) {
    super(message);
    this.name = "RegistryError";
    this.hint = hint;
  }
}

/** Normalise un nom fourni par l'utilisateur : "bpm.Metric", "Metric", "metric" → "metric". */
function normalizeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/^bpm\./, "");
}

// ---------------------------------------------------------------------------
// Curseurs opaques (pagination stateless)
// ---------------------------------------------------------------------------

/** Le curseur reprend la même liste ou la même recherche, sans état serveur. */
function encodeCursor(offset: number, scope: string): string {
  return Buffer.from(JSON.stringify({ o: offset, s: scope }), "utf-8").toString("base64url");
}

function decodeCursor(cursor: string | undefined, scope: string, pageSize: number, total: number): number {
  if (!cursor) return 0;
  try {
    const { o, s } = JSON.parse(Buffer.from(cursor, "base64url").toString("utf-8"));
    if (s === scope && Number.isSafeInteger(o) && o > 0 && o % pageSize === 0 && o < total) {
      return o;
    }
  } catch {
    // Un jeton illisible suit le même parcours de reprise qu'un filtre différent.
  }
  throw new RegistryError(
    "Curseur de pagination invalide ou incompatible avec cette requête.",
    "Relancez l'outil sans le paramètre 'cursor' pour repartir du début.",
  );
}

// ---------------------------------------------------------------------------
// Vues publiques (sortie nettoyée)
// ---------------------------------------------------------------------------

/** Résumé court (une ligne) — utilisé pour les listes paginées. Aucun champ interne. */
export interface ComponentSummary {
  name: string;
  category: string;
  description: string;
}

function summarize(c: BpmComponent): ComponentSummary {
  return { name: c.name, category: c.category, description: c.description };
}

/** Récupère un composant par nom (insensible au préfixe bpm. et à la casse). */
export function getComponent(name: string): BpmComponent | undefined {
  const n = normalizeName(name);
  return COMPONENTS.find(
    (c) => c.slug.toLowerCase() === n || c.name.toLowerCase().replace(/^bpm\./, "") === n,
  );
}

/** Applications dont le parcours a réussi à partir desquelles un composant est dit éprouvé. */
export const PROVEN_FROM = 10;

type Usage = { apps: number; passed: number };

/** Usage réel d'un composant dans les applications générées par Blueprint Maker. */
export function usageOf(slug: string): Usage & { measuredOn: string } {
  const seen = (usageEvidence.components as Record<string, Usage>)[slug] ?? { apps: 0, passed: 0 };
  return { ...seen, measuredOn: usageEvidence.measuredOn };
}

/** Détail public d'un composant — donnée catalogue + couche sémantique. */
export function componentDetail(c: BpmComponent) {
  return {
    name: c.name,
    category: c.category,
    description: c.fullDescription || c.description,
    descriptionEn: (descriptionsEn as Record<string, string>)[c.slug] ?? null,
    status: usageOf(c.slug).passed >= PROVEN_FROM ? "proven" : "available",
    usage: usageOf(c.slug),
    props: c.props ?? "(props non documentées dans le registre)",
    example: c.example ?? null,
    types: TYPES[c.slug.toLowerCase()] ?? null,
    associated: c.associated ?? [],
    parent: c.parent ?? [],
    semantics: c.semantics ?? null,
    import: "import { bpm } from '@blueprint-modular/core'",
  };
}

// ---------------------------------------------------------------------------
// list_components
// ---------------------------------------------------------------------------

export interface ListResult {
  category: string | null;
  categories: string[];
  total: number;
  returned: number;
  components: ComponentSummary[];
  nextCursor?: string;
}

/**
 * Liste paginée (curseur) des composants, filtrable par catégorie.
 * @throws RegistryError si la catégorie est inconnue ou le curseur invalide.
 */
export function listComponents(opts: { category?: string; cursor?: string }): ListResult {
  let filtered = COMPONENTS;
  let matchedCategory: string | null = null;
  if (opts.category && opts.category.trim()) {
    const q = opts.category.trim().toLowerCase();
    const found =
      CATEGORIES.find((c) => c.toLowerCase() === q) ||
      CATEGORIES.find((c) => c.toLowerCase().includes(q));
    if (!found) {
      throw new RegistryError(
        `Catégorie inconnue : "${opts.category}".`,
        `Catégories valides : ${CATEGORIES.join(", ")}. Ou appelez list_components sans 'category'.`,
      );
    }
    matchedCategory = found;
    filtered = COMPONENTS.filter((c) => c.category === found);
  }

  const total = filtered.length;
  const scope = `list:${matchedCategory ?? ""}`;
  const offset = decodeCursor(opts.cursor, scope, LIST_PAGE_SIZE, total);
  const page = filtered.slice(offset, offset + LIST_PAGE_SIZE);
  const nextOffset = offset + page.length;

  return {
    category: matchedCategory,
    categories: CATEGORIES,
    total,
    returned: page.length,
    components: page.map(summarize),
    ...(nextOffset < total ? { nextCursor: encodeCursor(nextOffset, scope) } : {}),
  };
}

// ---------------------------------------------------------------------------
// Moteur de score (recherche + suggestion)
// ---------------------------------------------------------------------------

// Mots vides FR/EN : sans valeur discriminante, ils pollueraient le scoring par sous-chaîne.
const STOPWORDS = new Set([
  "un", "une", "des", "du", "de", "le", "la", "les", "et", "ou", "à", "au", "aux",
  "avec", "sans", "pour", "dans", "sur", "par", "en", "qui", "que", "quoi", "dont",
  "ce", "cet", "cette", "ces", "se", "sa", "son", "ses", "mon", "ma", "mes", "nos",
  "vos", "leur", "leurs", "est", "sont", "être", "avoir", "fait", "faire", "plus",
  "comme", "afin", "the", "and", "for", "with", "that", "this", "from", "into",
  "your", "you", "are", "use", "using",
]);

/** Découpe une requête en tokens significatifs (>= 3 caractères, hors mots vides). */
function tokenize(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[^a-zàâäéèêëîïôöùûüç0-9]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

/** Variantes d'un token pour un match tolérant au pluriel FR/EN (métriques → métrique). */
function tokenVariants(t: string): string[] {
  const variants = new Set([t]);
  if (t.endsWith("s") && t.length > 3) variants.add(t.slice(0, -1));
  if (t.endsWith("x") && t.length > 3) variants.add(t.slice(0, -1));
  return [...variants];
}

/**
 * Correspondance ancrée sur un DÉBUT DE MOT — plus jamais par sous-chaîne nue.
 *
 * La règle et sa mesure vivent dans `lib/mcp/match.ts` ; ici on n'apporte que
 * la tolérance au pluriel, dont ce fichier est le seul producteur.
 *
 * ⚠️ `field` doit arriver dans sa CASSE D'ORIGINE : le découpage camelCase en
 * dépend (`bpm.barChart` → `bar` + `chart`).
 */
function fieldMatches(field: string, token: string): boolean {
  return fieldAnswers(field, tokenVariants(token));
}

/** Texte sémantique d'un composant (sens : rôle, frame Ω, types, guidance). */
function semanticText(c: BpmComponent): string {
  const s = c.semantics;
  if (!s) return "";
  return [
    s.semanticRole,
    s.frame,
    ...(s.indicator
      ? [...s.indicator.indicatorType, s.indicator.directionality, s.indicator.temporality]
      : []),
    s.agentGuidance.use,
    ...s.agentGuidance.pairWith,
    ...s.contextHints,
  ].join(" ");
  /* Pas de `.toLowerCase()` : `pairWith` porte des noms de composants
     (`bpm.barChart`), dont le camelCase est la seule frontière de mot. */
}

/** Index sémantique pré-calculé : la signification pèse plus que le simple tag. */
const SEM_TEXT = new Map<string, string>(COMPONENTS.map((c) => [c.slug, semanticText(c)]));

/** Minuscules sans accents : une IA écrit aussi bien « etat » que « état ». */
function plain(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

/** Vocabulaire d'usage par composant, en français et en anglais. */
const ALIASES = new Map<string, Array<{ label: string; words: string }>>(
  Object.entries(aliases as Record<string, string[]>).map(([slug, terms]) => [
    slug,
    terms.map((label) => ({ label, words: plain(label) })),
  ]),
);

/** Déclarations des types nommés par les props, par composant (scripts/generate-mcp-types.mjs). */
const TYPES = namedTypes as Record<string, string>;

/** L'expression figure-t-elle dans le besoin, mot pour mot, au pluriel près ? */
function phraseAnswers(need: string, alias: string): boolean {
  const singular = (w: string) => (w.length > 3 ? w.replace(/[sx]$/, "") : w);
  const words = need.split(" ").map(singular);
  const wanted = alias.split(" ").map(singular);
  return words.some((_, i) => wanted.every((w, j) => words[i + j] === w));
}

interface Scored {
  c: BpmComponent;
  score: number;
  matched: string[];
}

// A single qualified reference is a lookup. Tokenizing "bpm" matches every
// component, even when the requested name is absent or not portable.
const qualifiedReference = /^bpm\.[a-z0-9_-]+$/i;

/** Champs d'un composant et leur poids : le nom pèse plus que la catégorie. */
function fieldScore(c: BpmComponent, token: string): number {
  /* Casse D'ORIGINE, délibérément : `fieldMatches` découpe le camelCase
     (`barChart` → `bar` + `chart`) et abaisse la casse lui-même. */
  let score = 0;
  if (fieldMatches(c.name, token)) score += 6;
  if (fieldMatches(SEM_TEXT.get(c.slug) ?? "", token)) score += 4;
  if (fieldMatches(c.description, token)) score += 3;
  if (fieldMatches(c.category, token)) score += 2;
  if (!score && fieldMatches(c._haystack, token)) score += 1;
  return score;
}

/**
 * Un mot présent partout ne distingue rien : « page » ou « liste » touchent des
 * dizaines de composants et écrasaient le mot rare qui, lui, désigne la brique
 * attendue. Poids 1 pour un mot propre à un composant, 0,2 au plancher.
 */
function rarity(hits: number): number {
  return Math.max(0.2, Math.log(COMPONENTS.length / hits) / Math.log(COMPONENTS.length));
}

function scoreComponents(query: string): Scored[] {
  if (qualifiedReference.test(query)) {
    const c = getComponent(query);
    return c ? [{ c, score: 1, matched: [c.name] }] : [];
  }
  const tokens = [...new Set(tokenize(query))];
  const phrase = plain(query);
  const results = new Map<string, Scored>();
  const add = (c: BpmComponent, score: number, label: string) => {
    const r = results.get(c.slug) ?? { c, score: 0, matched: [] };
    r.score += score;
    if (!r.matched.includes(label)) r.matched.push(label);
    results.set(c.slug, r);
  };
  for (const t of tokens) {
    const hits = COMPONENTS.map((c) => [c, fieldScore(c, t)] as const).filter(([, n]) => n > 0);
    for (const [c, n] of hits) add(c, n * rarity(hits.length), t);
  }
  for (const c of COMPONENTS)
    for (const { label, words } of ALIASES.get(c.slug) ?? [])
      if (phraseAnswers(phrase, words)) add(c, words.includes(" ") ? 12 : 8, label);
  return [...results.values()].sort((a, b) => b.score - a.score);
}

// ---------------------------------------------------------------------------
// search_components
// ---------------------------------------------------------------------------

export interface SearchResult {
  query: string;
  total: number;
  returned: number;
  results: Array<ComponentSummary & { matched: string[] }>;
  nextCursor?: string;
}

/**
 * Recherche pertinente paginée (curseur) sur nom / description / catégorie / tags.
 * @throws RegistryError si la requête est vide ou le curseur invalide.
 */
export function searchComponents(query: string, cursor?: string): SearchResult {
  const q = (query ?? "").trim();
  if (!q) {
    throw new RegistryError(
      "Requête de recherche vide.",
      "Fournissez des termes dans 'query' (ex. 'tableau triable', 'graphique').",
    );
  }
  const scored = scoreComponents(q);
  const total = scored.length;
  const scope = `search:${q.toLowerCase()}`;
  const offset = decodeCursor(cursor, scope, SEARCH_PAGE_SIZE, total);
  const page = scored.slice(offset, offset + SEARCH_PAGE_SIZE);
  const nextOffset = offset + page.length;

  return {
    query: q,
    total,
    returned: page.length,
    results: page.map((s) => ({ ...summarize(s.c), matched: s.matched })),
    ...(nextOffset < total ? { nextCursor: encodeCursor(nextOffset, scope) } : {}),
  };
}

// ---------------------------------------------------------------------------
// suggest_composition
// ---------------------------------------------------------------------------

/** Résumé sémantique joint à chaque suggestion : le POURQUOI du composant, pas son rendu. */
export interface SuggestionMeaning {
  role: string;
  frame: string;
  indicatorType?: string[];
  directionality?: string;
  use: string;
  pairWith: string[];
}

/**
 * État vide UTILE : présent uniquement quand aucun composant ne matche. On oriente
 * vers des familles existantes plutôt que de fabriquer de fausses suggestions — un
 * vide honnête vaut mieux qu'un faux positif (le catalogue ne couvre pas tout).
 */
export interface SuggestEmptyState {
  message: string;
  /** Familles à explorer (proches du besoin si possible, sinon toutes les catégories). */
  categories: string[];
}

export interface SuggestResult {
  need: string;
  count: number;
  suggestions: Array<ComponentSummary & { why: string; meaning?: SuggestionMeaning }>;
  /** Additif : présent SEULEMENT quand count === 0. Le schéma des suggestions ne change pas. */
  fallback?: SuggestEmptyState;
  /** Parties du besoin sans brique trouvée : à préciser ou à chercher autrement. */
  unmatched?: string[];
  artifact?: typeof artifactGuide;
}

/**
 * Table d'expansion métier — déplie les acronymes et termes courts en concepts que la
 * couche sémantique du catalogue exprime RÉELLEMENT (rôle, frame Ω, guidance). Sans elle,
 * "CRM" n'a aucun ancrage lexical dans Ω et ne matche rien, alors que les briques (CRUD,
 * autocomplete…) existent. On déplie donc le besoin AVANT le scoring.
 *
 * VOLONTAIREMENT NON EXHAUSTIVE : on ne couvre que des familles dont Ω porte effectivement
 * les composants. Si un domaine n'existe pas dans le catalogue (planning, réservation…), on
 * ne l'invente PAS ici — l'état vide honnête s'en charge. Déterministe, sans réseau.
 * Pour étendre : ajouter une clé (minuscule, >= 3 caractères) → termes métier FR existants.
 */
const NEED_EXPANSIONS: Record<string, string> = {
  crm: "gestion clients contacts pipeline opportunités ventes table formulaire",
  erp: "gestion ressources stock commandes facturation table formulaire",
  pim: "gestion produits catalogue fiches attributs table",
  cms: "gestion contenu pages articles éditeur markdown",
  helpdesk: "support tickets demandes statut suivi historique",
  kpi: "métrique indicateur mesure cible seuil",
  dashboard: "métriques indicateurs graphique",
};

/**
 * Déplie les acronymes/termes métier du besoin via NEED_EXPANSIONS, en CONSERVANT
 * l'original (les termes propres au besoin restent prioritaires au scoring). Scopé à
 * suggest_composition : search_components garde un matching strictement lexical.
 */
function expandNeed(need: string): string {
  const extra: string[] = [];
  for (const t of tokenize(need)) {
    const exp = NEED_EXPANSIONS[t];
    if (exp) extra.push(exp);
  }
  return extra.length ? `${need} ${extra.join(" ")}` : need;
}

/** Le mot du besoin qui a amené un terme déplié, tel que l'appelant l'a écrit. */
function sourceWord(term: string, need: string): string | undefined {
  const written = plain(need);
  const board = /\btableaux? de bord\b/.exec(written)?.[0];
  for (const [word, expansion] of Object.entries(NEED_EXPANSIONS)) {
    if (!plain(expansion).split(" ").includes(plain(term))) continue;
    if (tokenize(need).includes(word)) return word;
    if (word === "dashboard" && board) return board;
  }
  return undefined;
}

/**
 * Les parties d'un écran, telles que le besoin les énumère. « Tableau de bord »
 * nomme un écran, pas un tableau : l'expression est retirée avant le découpage.
 */
function splitNeed(need: string): string[] {
  return need
    .split(/[,;:•\n]|\s(?:et|and|avec|with|puis|then)\s/i)
    .map((part) => part.trim())
    .filter((part) => tokenize(part).length > 0);
}

/** Familles proches du besoin (token présent dans le nom de catégorie), sinon toutes. */
function nearestCategories(query: string): string[] {
  const tokens = tokenize(query);
  const near = CATEGORIES.filter((cat) => tokens.some((t) => fieldMatches(cat.toLowerCase(), t)));
  return near.length ? near : CATEGORIES;
}

/** Construit l'état vide utile : message correct + familles à explorer. Zéro faux positif. */
function emptyState(expandedNeed: string): SuggestEmptyState {
  return {
    message:
      "Aucun composant ne correspond à ce besoin dans le catalogue actuel. " +
      "Le catalogue ne couvre pas tous les domaines : explorez les familles ci-dessous " +
      "via list_components, ou reformulez votre recherche avec search_components.",
    categories: nearestCategories(expandedNeed),
  };
}

function meaningOf(c: BpmComponent, portable = false): SuggestionMeaning | undefined {
  const s = c.semantics;
  if (!s) return undefined;
  return {
    role: s.semanticRole,
    frame: s.frame,
    ...(s.indicator
      ? { indicatorType: s.indicator.indicatorType, directionality: s.indicator.directionality }
      : {}),
    use: s.agentGuidance.use,
    pairWith: portable ? s.agentGuidance.pairWith.filter(name => artifactComponents.has(name)) : s.agentGuidance.pairWith,
  };
}

/**
 * Suggère une composition de composants répondant à un besoin décrit en langage naturel.
 * Le scoring et la réponse s'appuient sur la couche sémantique (rôle, frame Ω, guidance) :
 * chaque suggestion explicite son sens et ses associations sémantiques.
 * Réponse bornée (SUGGEST_MAX), pas de curseur.
 * @throws RegistryError si le besoin est vide.
 */
export function suggestComposition(need: string, limit?: number, target?: "html" | "app"): SuggestResult {
  const n = (need ?? "").trim();
  if (!n) {
    throw new RegistryError(
      "Besoin vide.",
      "Décrivez l'écran ou la fonctionnalité dans 'need' (ex. 'un dashboard avec métriques et graphique').",
    );
  }
  const cap = Math.min(SUGGEST_MAX, Math.max(1, limit ?? SUGGEST_DEFAULT));
  // Déplie acronymes/termes métier ("CRM" → concepts portés par Ω) AVANT le scoring.
  const whole = n.replace(/\btableaux? de bord\b/gi, "dashboard");
  const expanded = qualifiedReference.test(n) ? n : expandNeed(whole);
  const portable = target === "html";
  const guide = portable ? { artifact: artifactGuide } : {};
  const usable = (list: Scored[]) => (portable ? list.filter(({ c }) => artifactComponents.has(c.name)) : list);
  const parts = splitNeed(whole);
  const picked: Array<Scored & { part?: string }> = [];
  const unmatched: string[] = [];
  if (parts.length < 2) {
    const list = usable(scoreComponents(expanded));
    picked.push(...list.filter((s) => s.score >= (list[0]?.score ?? 0) * 0.5).slice(0, cap));
  } else {
    // Un écran a plusieurs parties. Chacune reçoit sa meilleure brique avant
    // qu'une autre n'en reçoive une seconde : le classement global laissait
    // le mot le plus fréquent occuper toutes les places.
    const ranked = parts.map((part) => {
      const list = usable(scoreComponents(expandNeed(part)));
      const best = list[0]?.score ?? 0;
      if (!best) unmatched.push(part);
      return { part, list: list.filter((s) => s.score >= best * 0.75).slice(0, 3) };
    });
    for (let round = 0; round < 3 && picked.length < cap; round++) {
      const turn = ranked
        .map(({ part, list }) => ({ part, s: list.filter((s) => !picked.some((p) => p.c === s.c))[0] }))
        .filter((x): x is { part: string; s: Scored } => !!x.s);
      // Round 0 : une brique par partie, la plus sûre d'abord.
      for (const { part, s } of turn.sort((a, b) => b.s.score - a.s.score))
        if (picked.length < cap && !picked.some((p) => p.c === s.c)) picked.push({ ...s, part });
    }
  }
  const scored = picked;

  // État vide UTILE : pas de tableau nu ni de faux positif, mais une orientation honnête.
  if (scored.length === 0) {
    const fallback = portable
      ? { message: "Aucun composant du profil HTML statique ne correspond à ce besoin.", categories: [] }
      : emptyState(expanded);
    return { need: n, count: 0, suggestions: [], fallback, ...guide };
  }

  return {
    ...guide,
    need: n,
    count: scored.length,
    suggestions: scored.map((s) => {
      // Only the words the caller wrote: a term we added is shown as the word that brought it.
      const said = [...new Set(s.matched.map((term) => (plain(n).includes(plain(term)) ? term : sourceWord(term, n))))]
        .filter((term): term is string => !!term);
      const part = s.part && plain(n).includes(plain(s.part)) ? `Pour « ${s.part} ». ` : "";
      return {
        ...summarize(s.c),
        why: said.length ? `${part}Correspond à : ${said.join(", ")}` : "Pertinent pour le besoin décrit",
        meaning: meaningOf(s.c, portable),
      };
    }),
    ...(unmatched.length ? { unmatched } : {}),
  };
}

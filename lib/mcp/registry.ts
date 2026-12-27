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

/** Détail public d'un composant — donnée catalogue + couche sémantique. */
export function componentDetail(c: BpmComponent) {
  return {
    name: c.name,
    category: c.category,
    description: c.fullDescription || c.description,
    status: c.status ?? "uncurated",
    props: c.props ?? "(props non documentées dans le registre)",
    example: c.example ?? null,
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

interface Scored {
  c: BpmComponent;
  score: number;
  matched: string[];
}

// A single qualified reference is a lookup. Tokenizing "bpm" matches every
// component, even when the requested name is absent or not portable.
const qualifiedReference = /^bpm\.[a-z0-9_-]+$/i;

function scoreComponents(query: string): Pick<Scored, "c" | "matched">[] {
  if (qualifiedReference.test(query)) {
    const c = getComponent(query);
    return c ? [{ c, matched: [c.name] }] : [];
  }
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const results: Scored[] = [];
  for (const c of COMPONENTS) {
    /* Casse D'ORIGINE, délibérément : `fieldMatches` découpe le camelCase
       (`barChart` → `bar` + `chart`) et abaisse la casse lui-même. Abaisser
       ici ferait perdre `chart` sur `bpm.barChart`. */
    const nameL = c.name;
    const descL = c.description;
    const catL = c.category;
    const semL = SEM_TEXT.get(c.slug) ?? "";
    let score = 0;
    const matched: string[] = [];

    for (const t of tokens) {
      let hit = false;
      if (fieldMatches(nameL, t)) {
        score += 6;
        hit = true;
      }
      if (fieldMatches(semL, t)) {
        score += 4;
        hit = true;
      }
      if (fieldMatches(descL, t)) {
        score += 3;
        hit = true;
      }
      if (fieldMatches(catL, t)) {
        score += 2;
        hit = true;
      }
      if (!hit && fieldMatches(c._haystack, t)) {
        score += 1;
        hit = true;
      }
      if (hit) matched.push(t);
    }

    if (score > 0) results.push({ c, score, matched });
  }

  results.sort((a, b) => b.score - a.score);
  return results;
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
  status: string;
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
  crm: "gestion relation client contacts pipeline opportunités ventes table formulaire",
  erp: "gestion ressources stock commandes facturation table formulaire",
  pim: "gestion produits catalogue fiches attributs table",
  cms: "gestion contenu pages articles éditeur markdown",
  helpdesk: "support tickets demandes statut suivi historique",
  kpi: "métrique indicateur mesure cible seuil tableau de bord",
  dashboard: "tableau de bord métriques indicateurs graphique",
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
    status: s.status,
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
  const expanded = qualifiedReference.test(n) ? n : expandNeed(n);
  const portable = target === "html";
  const guide = portable ? { artifact: artifactGuide } : {};
  const matches = scoreComponents(expanded);
  const scored = (portable ? matches.filter(({ c }) => artifactComponents.has(c.name)) : matches).slice(0, cap);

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
    suggestions: scored.map((s) => ({
      ...summarize(s.c),
      why: s.matched.length
        ? `Correspond à : ${s.matched.join(", ")}`
        : "Pertinent pour le besoin décrit",
      meaning: meaningOf(s.c, portable),
    })),
  };
}

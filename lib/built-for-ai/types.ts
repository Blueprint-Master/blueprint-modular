/**
 * Types partagés (route API ↔ page client) de la démo « Built for AI » + snapshot de repli.
 *
 * Ce module NE dépend PAS de lib/mcp/registry (donc safe pour le bundle client) : il ne
 * porte que des types et une réponse PRÉ-CAPTURÉE réelle de suggest_composition, servant
 * de filet de sécurité si la route API est indisponible — la page de différenciation ne
 * doit jamais casser devant un visiteur (read-only de bout en bout).
 *
 * Le snapshot FALLBACK_RESULT a été capturé tel quel depuis la vraie logique d'outil
 * (lib/mcp/registry.suggestComposition) pour le prompt canonique de démonstration.
 */

/** Couche sémantique jointe à chaque suggestion (le POURQUOI du composant). */
export interface DemoMeaning {
  role: string;
  frame: string;
  indicatorType?: string[];
  directionality?: string;
  use: string;
  pairWith: string[];
  status: string;
}

/** Une suggestion enrichie : donnée catalogue + vérification barrel + sens. */
export interface DemoSuggestion {
  /** Nom public, ex. "bpm.statusTracker". */
  name: string;
  /** Clé normalisée (sans préfixe, minuscule) pour le rendu live. */
  slug: string;
  category: string;
  description: string;
  /** Tokens du besoin auxquels le composant répond. */
  why: string;
  /** true si get_component a confirmé l'existence du composant dans le barrel. */
  verified: boolean;
  meaning: DemoMeaning | null;
}

/** Résultat de suggest_composition, mis en forme pour la page. */
export interface DemoResult {
  need: string;
  count: number;
  suggestions: DemoSuggestion[];
}

/** Réponse de la route /api/built-for-ai/suggest. */
export interface SuggestResponse {
  ok: true;
  /** "mcp-registry" = vraie logique d'outil en direct ; "fallback" = snapshot pré-capturé. */
  source: "mcp-registry" | "fallback";
  tool: "suggest_composition";
  request: { need: string; limit: number };
  result: DemoResult;
}

/** Prompt canonique de la démonstration (cf. mission). */
export const DEMO_PROMPT = "un dashboard de suivi de commandes";

/**
 * Snapshot RÉEL de suggest_composition(DEMO_PROMPT, 8) — capturé depuis lib/mcp/registry.
 * Sert de repli côté client si la route API échoue. Ne pas éditer à la main :
 * tests/built-for-ai-fallback.test.ts le compare à la réponse de l'outil et
 * l'imprime avec PRINT_DEMO=1 quand le classement évolue.
 */
export const FALLBACK_RESULT: DemoResult = {
  "need": "un dashboard de suivi de commandes",
  "count": 4,
  "suggestions": [
    {
      "name": "bpm.statusTracker",
      "slug": "statustracker",
      "category": "Affichage de données",
      "description": "Suivi de statut réel (barre, étapes completed/current/pending/error).",
      "why": "Correspond à : suivi, commandes, dashboard, suivi de commande",
      "verified": true,
      "meaning": {
        "role": "indicateur",
        "frame": "workflow",
        "indicatorType": [
          "progression",
          "statut"
        ],
        "directionality": "borne-cible",
        "use": "Position réelle d'une instance dans un processus à étapes normées (commande, dossier) : completed/current/pending/error.",
        "pairWith": [
          "bpm.timeline",
          "bpm.badge",
          "bpm.card"
        ],
        "status": "proposed"
      }
    },
    {
      "name": "bpm.metric",
      "slug": "metric",
      "category": "Affichage de données",
      "description": "Métrique avec valeur, label et delta.",
      "why": "Correspond à : dashboard",
      "verified": true,
      "meaning": {
        "role": "indicateur",
        "frame": "kpi",
        "indicatorType": [
          "scalaire-kpi",
          "monetaire",
          "compte",
          "taux"
        ],
        "directionality": "contextuel",
        "use": "KPI scalaire en tête de dashboard : une valeur qui porte un jugement (delta, repère via context, tendance via trajectoire).",
        "pairWith": [
          "bpm.metricRow",
          "bpm.lineChart",
          "bpm.badge"
        ],
        "status": "proposed"
      }
    },
    {
      "name": "bpm.lineChart",
      "slug": "linechart",
      "category": "Graphiques",
      "description": "Graphique en courbes.",
      "why": "Correspond à : dashboard",
      "verified": true,
      "meaning": {
        "role": "indicateur",
        "frame": "kpi",
        "indicatorType": [
          "tendance"
        ],
        "directionality": "contextuel",
        "use": "Évolution continue d'une mesure dans le temps : tendance, saisonnalité, rupture.",
        "pairWith": [
          "bpm.metric",
          "bpm.dateRangePicker",
          "bpm.caption"
        ],
        "status": "proposed"
      }
    },
    {
      "name": "bpm.barChart",
      "slug": "barchart",
      "category": "Graphiques",
      "description": "Graphique en barres.",
      "why": "Correspond à : dashboard",
      "verified": true,
      "meaning": {
        "role": "indicateur",
        "frame": "kpi",
        "indicatorType": [
          "distribution",
          "compte"
        ],
        "directionality": "contextuel",
        "use": "Comparer une mesure entre catégories discrètes : répartition, classement, volumes par segment.",
        "pairWith": [
          "bpm.metric",
          "bpm.filterPanel",
          "bpm.caption"
        ],
        "status": "proposed"
      }
    }
  ]
};

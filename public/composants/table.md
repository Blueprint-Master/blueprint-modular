# bpm.table

Sortable data table. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Tableau triable avec lignes alternées.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.table({ columns: [{ key: "nom", label: "Nom" }, { key: "montant", label: "Montant", align: "right" }], data: rows, striped: true, hover: true })
```

## Props

A star marks a required prop.

```ts
columns*: TableColumn[]  — Définition des colonnes — obligatoire.
  data*: Record<string, unknown>[]  — Tableau de données — obligatoire. INTERDIT : JSX dans data[], utiliser render dans TableColumn.
  striped?: boolean
  hover?: boolean
  onRowClick?: (row: Record<string, unknown>) => void  — Callback au clic sur une ligne.
  defaultSortColumn?: string | null
  defaultSortDirection?: "asc" | "desc"
  name?: string | null
  keyColumn?: string | null
  className?: string
  valueLocale?: MetricValueLocale  — Locale pour formater les nombres (ex. "fr-FR", "en-US").
  valueDecimals?: number  — Nombre de décimales par défaut pour les cellules numériques.
  valueGrouping?: boolean  — Séparateur de milliers (true = 1 000,50).
  minWidth?: number  — Largeur minimale du tableau en px (déclenche le scroll horizontal dans le wrapper si conteneur plus étroit). Non défini = pas de min-width.
  trackContext?: boolean  — Si true, expose ce tableau au contexte IA.
  emptyMessage?: string  — Message affiché quand data est vide. Default: "Aucune donnée disponible".
  loading?: boolean  — État chargement : affiche des lignes squelettes (aria-busy). Additif : défaut false.
  error?: string | null  — État erreur : affiche le message en ligne role=alert (prioritaire sur loading/empty). Additif : défaut null.
  density?: "normal" | "compact"  — Densité d'affichage : "normal" (défaut, rendu historique) ou "compact" (padding réduit).
  totalsLabel?: string  — Libellé de la première cellule du pied de totaux. Défaut : "Total".
```

## Types

```ts
interface TableColumn {
  key: string;
  label: React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
  /** Renderer personnalisé (valeur + ligne). Seule prop supportée — pas renderCell. */
  render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode;
  /** Décimales pour cette colonne (surcharge valueDecimals du tableau). */
  decimals?: number;
  /** Si true, l'en-tête de colonne ne passe pas à la ligne (whitespace-nowrap). */
  noWrap?: boolean;
  total?: "sum" | "avg" | "count";
  context?: InterpretContext;
}
type MetricValueLocale = "fr-FR" | "en-US" | "de-DE" | string;
interface InterpretContext {
  /** Repère contre lequel la valeur est jugée (cible, seuil, budget…). */
  reference: number;
  /** Orientation : higher_is_better (CA, uptime) ou lower_is_better (coût, latence). */
  direction: InterpretDirection;
  /** Échantillon facultatif vérifié, sans inférence de seuil. */
  comparisonFrame?: number[];
  /** Inclusive limits supplied by the caller. A sample alone defines no anomaly policy. */
  normalRange?: readonly [number, number];
  /** Adverse distance in the original unit corresponding to maximum severity. */
  severeGap?: number;
  /** Supply both measures together. No automatic unit or period conversion. */
  measures?: {
    observed: MeasureBasis;
    target: MeasureBasis;
  };
  /**
   * Tolérance relative de la zone neutre autour du repère (défaut 0.02 = ±2 %).
   * En dessous de cet écart relatif, le niveau est jugé "neutral".
   */
  neutralBand?: number;
}
type InterpretDirection = "higher_is_better" | "lower_is_better";
interface MeasureBasis {
  unit: string;
  period: string;
  source: string;
  quality: "verified" | "unverified";
}
```

## When to use it

Collection homogène d'entités à comparer ligne à ligne : chaque ligne est une instance, chaque colonne un champ.

Avoid: Mesures agrégées (bpm.metric) ou exploration libre avec tri/recherche/export intégrés (bpm.dataExplorer).

## Related

[bpm.pagination](https://blueprint-modular.com/composants/pagination.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.exportButton](https://blueprint-modular.com/composants/exportbutton.md) · [bpm.input](https://blueprint-modular.com/composants/input.md) · [bpm.button](https://blueprint-modular.com/composants/button.md)

## Field use

Referenced in 525 generated applications, 473 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/table) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

# bpm.metric

KPI metric with value, label and delta. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Métrique avec valeur, label et delta.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.metric({ label: "Chiffre d'affaires", value: 125000, delta: "+12%", currency: "EUR" })
```

## Props

A star marks a required prop.

```ts
label*: string  — Libellé affiché au-dessus de la valeur.
  value*: string | number | TrajectoryPoint[]  — Valeur principale (string, number, ou trajectoire v(t) [{t, v}] — affiche le dernier point et révèle la tendance si context est fourni).
  delta?: number | string | null  — Variation numérique formatée, ou variation avec unité explicite conservée (ex. "-1,2 pt").
  name?: string | null  — Nom optionnel pour référencer la métrique dans le chat IA : $metric:name ou @name
  deltaType?: "aucun" | "normal" | "inverse"  — Aucun = pas de couleur, normal = + vert / - rouge, inverse = + rouge / - vert
  help?: string | null
  deltaDecimals?: number
  currency?: string
  valueLocale?: MetricValueLocale  — Locale pour formater value (et delta) quand ce sont des nombres. Ex. "fr-FR" (1 000,50), "en-US" (1,000.50).
  valueDecimals?: number  — Nombre de décimales pour value (si value est un number et valueLocale est défini).
  valueGrouping?: boolean  — Afficher le séparateur de milliers (true par défaut). false → 1000,50 au lieu de 1 000,50.
  border?: boolean  — Afficher la bordure autour de la métrique (true par défaut).
  icon?: React.ReactNode | null  — Icône distinctive (ex. lucide-react) affichée à gauche du label.
  subtext?: string | null  — Micro-info contextuelle sous la métrique (gris clair).
  accentColor?: string | null  — Couleur d'accent (bordure gauche ou fond icône).
  compact?: boolean  — Mode compact : hauteur réduite (~80px), padding et typo plus serrés.
  trackContext?: boolean  — Si true, expose cette métrique au contexte IA.
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : la métrique porte alors un jugement via interpret(value, context) — écart au repère, tendance (si trajectoire), anomalie — révélé sous la valeur. Additif : sans context, rendu inchangé.
  onClick?: (() => void) | null  — Rend la carte CLIQUABLE — ex. « voir les factures impayées » depuis le KPI qui les compte. Ajoute le rôle bouton, le focus clavier et Entrée/Espace : une carte cliquable à la souris seulement serait inatteignable au clavier et muette pour un lecteur d'écran. Absent = rendu et sémantique inchangés.
  judgmentUnit?: string | null  — Unité de l'écart au repère quand elle ne se déduit pas de `currency` (ex. « pt », « € », « h »). Absent = déduite de `currency`.
```

## Types

```ts
interface TrajectoryPoint {
  t: number | Date;
  v: number;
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

KPI scalaire en tête de dashboard : une valeur qui porte un jugement (delta, repère via context, tendance via trajectoire).

Avoid: Valeur descriptive sans jugement (bpm.labelValue) ou liste de faits (bpm.table).

## Related

[bpm.metricRow](https://blueprint-modular.com/composants/metricrow.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.plotlyChart](https://blueprint-modular.com/composants/plotlychart.md)

## Field use

Referenced in 521 generated applications, 469 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/metric) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

# bpm.skyMap

Equatorial sky map (Hammer projection). Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte céleste équatoriale (projection de Hammer) : place des observations en ascension droite / déclinaison, avec sélection, zoom et liste tactile.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.skyMap({ points: [{ id: "s1", label: "Sirius", ra: "06:45:09", dec: "-16:42:58" }] })
```

## Props

A star marks a required prop.

```ts
points*: SkyPoint[]
  raUnit?: "degrees" | "hours"  — Unité de l'ascension droite DÉCIMALE. La forme sexagésimale reste en heures.
  height?: number | string
  onPointClick?: (index: number, point: SkyPoint) => void
  title?: string  — Titre de la carte.
  className?: string
```

## Types

```ts
interface SkyPoint {
  /** Identifiant stable. À défaut, l'index sert de clé. */
  id?: string;
  /** Libellé lisible. À défaut, « Point N ». */
  label?: string;
  /** Ascension droite — degrés par défaut, heures si `raUnit="hours"`. */
  ra: string | number | null | undefined;
  /** Déclinaison, en degrés (−90 à +90). */
  dec: string | number | null | undefined;
}
```

## When to use it

Placer des observations célestes en ascension droite et déclinaison sur une projection de Hammer.

Avoid: Une position terrestre relève de bpm.mapView. Une scène orbitale animée relève de bpm.orbitalSystem.

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.mapView](https://blueprint-modular.com/composants/mapview.md) · [bpm.gps](https://blueprint-modular.com/composants/gps.md)

[Live demo](https://blueprint-modular.com/composants/skymap) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

# bpm.map

OpenStreetMap embed. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte (OpenStreetMap iframe).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.map({ lat: 48.8566, lng: 2.3522, height: 300, baseLayer: false })
```

## Props

A star marks a required prop.

```ts
iframeSrc?: string
  lat?: number
  lng?: number
  baseLayer?: boolean  — Afficher le fond OpenStreetMap historique. Passer false pour un repère local sans réseau.
  width?: number | string
  height?: number | string
  className?: string
```

## When to use it

Situer géographiquement des entités (adresses, positions) sur un fond de carte.

Avoid: Sélection/saisie d'une position (bpm.gps) ou données non géographiques.

## Related

[bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.gps](https://blueprint-modular.com/composants/gps.md) · [bpm.mapView](https://blueprint-modular.com/composants/mapview.md)

## Field use

Referenced in 17 generated applications, 13 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/map) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

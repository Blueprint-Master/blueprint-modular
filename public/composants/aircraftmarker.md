# bpm.aircraftMarker

Rotatable aircraft symbol: jet, propeller plane, helicopter or drone. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Symbole d'aéronef orientable : avion à réaction, avion à hélice, hélicoptère ou drone, couleur et silhouette SVG libres pour cartes et radars.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.aircraftMarker({ kind: "jet", heading: 45, color: "#80d9ff", label: "Avion sélectionné" })
```

## Props

A star marks a required prop.

```ts
kind?: "jet" | "propeller" | "helicopter" | "drone"
  heading?: number  — Heading in degrees clockwise from north; 0 points up.
  size?: number
  color?: string
  label?: string
  children?: React.ReactNode  — Custom SVG silhouette centered at 32,32 in a 64 × 64 viewBox.
  className?: string
```

## When to use it

Représenter et orienter un avion à réaction ou à hélice, un hélicoptère ou un drone sur une carte ou un radar.

Avoid: Ce symbole ne fournit ni position ni télémétrie.

## Related

[bpm.flightMap](https://blueprint-modular.com/composants/flightmap.md) · [bpm.flightInstruments](https://blueprint-modular.com/composants/flightinstruments.md)

[Live demo](https://blueprint-modular.com/composants/aircraftmarker) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

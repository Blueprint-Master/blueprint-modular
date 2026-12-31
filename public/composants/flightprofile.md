# bpm.flightProfile

Flight altitude profile over time or distance. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Profil de vol altitude/temps ou altitude/distance, points sélectionnables et altitude de référence.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.flightProfile({ xUnit: "min", points: [{ id: "takeoff", label: "Décollage", x: 0, altitude: 0 }, { id: "cruise", label: "Croisière", x: 25, altitude: 32000 }, { id: "landing", label: "Atterrissage", x: 90, altitude: 0 }] })
```

## Props

A star marks a required prop.

```ts
points?: FlightProfilePoint[]
  title?: string
  xLabel?: string
  xUnit?: string
  altitudeUnit?: string
  color?: string
  selectedId?: string | null
  onPointSelect?: (point: FlightProfilePoint) => void
  referenceAltitude?: number  — Optional horizontal reference in altitudeUnit.
  className?: string
```

## Types

```ts
interface FlightProfilePoint {
  id: string;
  /** Time, distance or another numeric abscissa in xUnit. */
  x: number;
  altitude: number;
  label?: string;
}
```

## When to use it

Explorer l’altitude d’un avion au fil du temps ou de la distance avec une référence optionnelle.

Avoid: Les échantillons doivent être ordonnés en x ; les trous ne sont pas interpolés.

## Related

[bpm.flightMap](https://blueprint-modular.com/composants/flightmap.md) · [bpm.flightInstruments](https://blueprint-modular.com/composants/flightinstruments.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md)

[Live demo](https://blueprint-modular.com/composants/flightprofile) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

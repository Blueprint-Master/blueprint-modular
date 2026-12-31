# bpm.flightInstruments

Flight instruments: artificial horizon, heading, altitude and speed. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Instruments d'aviation : horizon artificiel, assiette, roulis, cap, altitude, vitesse et variomètre à partir de télémétrie fournie ; unités et panneaux complémentaires personnalisables.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.flightInstruments({ pitch: 8, roll: 15, heading: 82, altitude: 32000, airspeed: 280, verticalSpeed: 1200, caption: "Télémétrie de démonstration" })
```

## Props

A star marks a required prop.

```ts
pitch?: number  — Positive pitch = nose up; positive roll = bank right, in degrees.
  roll?: number
  heading?: number
  altitude?: number
  airspeed?: number
  verticalSpeed?: number
  altitudeUnit?: string
  speedUnit?: string
  verticalSpeedUnit?: string
  title?: string
  caption?: string  — Human-readable provenance/time supplied by the caller.
  children?: React.ReactNode
  className?: string
```

## When to use it

Afficher des angles d’assiette, roulis et cap ainsi que altitude, vitesse air et vitesse verticale de télémétrie aéronautique.

Avoid: Restitue les valeurs fournies et leurs unités ; ne fournit aucune acquisition de télémétrie ou certification avionique.

## Related

[bpm.flightMap](https://blueprint-modular.com/composants/flightmap.md) · [bpm.flightProfile](https://blueprint-modular.com/composants/flightprofile.md) · [bpm.liveChart](https://blueprint-modular.com/composants/livechart.md)

[Live demo](https://blueprint-modular.com/composants/flightinstruments) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

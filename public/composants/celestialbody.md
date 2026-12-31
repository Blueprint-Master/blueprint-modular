# bpm.celestialBody

Vector celestial body: star, planet, moon, asteroid or black hole. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Astre vectoriel personnalisable : étoile, planète, lune, astéroïde ou trou noir, avec anneaux, inclinaison et couche SVG libre.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.celestialBody({ label: "Saturne", kind: "planet", rings: true, color: "#d9bb83", tilt: -24 })
```

## Props

A star marks a required prop.

```ts
label?: string  — Accessible object name.
  kind?: "star" | "planet" | "moon" | "asteroid" | "black-hole"
  color?: string
  size?: number
  rings?: boolean  — Optional ring system.
  tilt?: number  — Ring/axis tilt in degrees.
  children?: React.ReactNode  — SVG content inside the disc, in a 100 × 100 viewBox.
  className?: string
```

## When to use it

Dessiner un astre isolé, un soleil, une planète, une lune ou un trou noir avec sa propre apparence.

Avoid: Pour les positions et trajectoires de plusieurs objets, employer celestialScene ou orbitalSystem.

## Related

[bpm.celestialScene](https://blueprint-modular.com/composants/celestialscene.md) · [bpm.orbitalSystem](https://blueprint-modular.com/composants/orbitalsystem.md) · [bpm.moonPhase](https://blueprint-modular.com/composants/moonphase.md)

## Field use

Referenced in 1 generated applications, 1 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/celestialbody) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

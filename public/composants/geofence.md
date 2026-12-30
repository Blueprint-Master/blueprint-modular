# bpm.geofence

Geofence editor for map zones. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Éditeur de zones géographiques sur carte avec polygones cliquables pour définir des périmètres.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.geofence({ zones: [{ id: "depot", name: "Dépôt", positions: [[48.86, 2.34], [48.86, 2.36], [48.84, 2.36], [48.84, 2.34]] }], center: [48.85, 2.35], onZonesChange: setZones })
```

## Props

A star marks a required prop.

```ts
zones*: GeofenceZone[]
  onZonesChange?: (next: GeofenceZone[]) => void
  center*: [number, number]
  zoom?: number
  height?: number | string
  baseLayer?: boolean  — Afficher le fond cartographique. Désactiver pour une vue strictement locale.
  className?: string
```

## Types

```ts
interface GeofenceZone {
  id: string;
  name?: string;
  positions: [number, number][];
  color?: string;
}
```

## When to use it

Dessiner et modifier des périmètres géographiques polygonaux sur une carte.

Avoid: Pour afficher une position sans édition, employer bpm.mapView. Le dessin ne détecte pas à lui seul les entrées de zone.

## Related

[bpm.mapView](https://blueprint-modular.com/composants/mapview.md) · [bpm.locationField](https://blueprint-modular.com/composants/locationfield.md) · [bpm.gps](https://blueprint-modular.com/composants/gps.md)

[Live demo](https://blueprint-modular.com/composants/geofence) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

# bpm.routePlanner

Route planner with reorderable stops, map and distance. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Planificateur d'itinéraire avec liste de points réordonnables, carte Leaflet et calcul de distance orthodromique.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.routePlanner({ stops: [{ id: "1", label: "Paris", position: [48.85, 2.35] }], onReorder: setStops, showDistance: true })
```

## Props

A star marks a required prop.

```ts
stops*: RouteStop[]
  onReorder?: (next: RouteStop[]) => void
  showDistance?: boolean
  mapHeight?: number | string
  baseLayer?: boolean
  className?: string
```

## Types

```ts
interface RouteStop {
  id: string;
  label?: string;
  position: [number, number];
}
```

## When to use it

Réordonner des étapes géolocalisées et examiner la distance directe entre points successifs.

Avoid: Pour des temps routiers ou un trajet sur voirie, utiliser un calculateur d’itinéraire externe.

## Related

[bpm.mapView](https://blueprint-modular.com/composants/mapview.md) · [bpm.groupedList](https://blueprint-modular.com/composants/groupedlist.md) · [bpm.gps](https://blueprint-modular.com/composants/gps.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md)

[Live demo](https://blueprint-modular.com/composants/routeplanner) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

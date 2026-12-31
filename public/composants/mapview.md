# bpm.mapView

Interactive Leaflet map with markers, lines and polygons. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte Leaflet interactive avec marqueurs, polylignes, polygones et gestion des clics.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.mapView({ center: [48.8566, 2.3522], zoom: 13, markers: [{ position: [48.8566, 2.3522], label: "Paris" }] })
```

## Props

A star marks a required prop.

```ts
center*: [number, number]
  zoom?: number
  height?: number | string
  markers?: MapMarker[]
  onMarkerClick?: (index: number, marker: MapMarker) => void
  tileUrl?: string
  tileAttribution?: string
  polylines?: [number, number][][]
  polylineColor?: string
  polygons?: MapPolygonSpec[]
  overlays?: MapOverlaySpec[]  — Calques superposables (données app + WMS/tuiles externes), en transparence.
  onMapClick?: (latlng: [number, number]) => void
  baseLayer?: boolean
  projection?: "mercator" | "geographic" | "simple"
  crs?: import("leaflet").CRS  — Custom application-provided CRS; remount the map when changing it.
  renderLayers?: (context: MapRenderContext) => React.ReactNode
  className?: string
```

## Types

```ts
interface MapMarker {
  position: [number, number];
  label?: string;
  /** Affiché dans un divIcon si défini */
  number?: number;
}
interface MapPolygonSpec {
  id: string;
  positions: [number, number][];
  color?: string;
  fillOpacity?: number;
}
interface MapOverlaySpec {
  id: string;
  /** Libellé affiché dans la case à cocher du contrôle de couches. */
  label: string;
  kind: MapOverlayKind;
  /** Coché au montage. Défaut : true. */
  defaultOn?: boolean;
  /** Opacité 0..1 (tuiles/WMS, et remplissage des polygones). */
  opacity?: number;
  /** URL des tuiles (kind `tile`) ou du service WMS (kind `wms`). */
  url?: string;
  attribution?: string;
  /** WMS : couche(s) demandée(s) au serveur. */
  layers?: string;
  /** WMS : format d'image. Défaut : "image/png". */
  format?: string;
  /** WMS : fond transparent. Défaut : true. */
  transparent?: boolean;
  /** WMS : version du protocole (ex. "1.3.0"). */
  version?: string;
  /** Couleur des marqueurs / contours (kind `markers` / `polygons`). */
  color?: string;
  markers?: MapMarker[];
  polygons?: MapPolygonSpec[];
}
interface MapRenderContext {
  rl: typeof import("react-leaflet");
  L: typeof import("leaflet");
}
type MapOverlayKind = "wms" | "tile" | "markers" | "polygons";
```

## When to use it

Superposer marqueurs, trajets et polygones sur un fond de carte Leaflet.

Avoid: Pour une composition cartographique à plusieurs couches pilotées, préférer bpm.cartographicMap.

## Related

[bpm.mapLegend](https://blueprint-modular.com/composants/maplegend.md) · [bpm.locationField](https://blueprint-modular.com/composants/locationfield.md) · [bpm.map](https://blueprint-modular.com/composants/map.md) · [bpm.routePlanner](https://blueprint-modular.com/composants/routeplanner.md) · [bpm.gps](https://blueprint-modular.com/composants/gps.md)

## Field use

Referenced in 345 generated applications, 332 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/mapview) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

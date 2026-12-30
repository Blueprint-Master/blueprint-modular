# bpm.mapLayerControl

Map layer control: groups, base maps, visibility and opacity. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Contrôle de pile cartographique : groupes imbriqués, fonds exclusifs, visibilité, opacité et réorganisation au clavier.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.mapLayerControl({ layers: [{ id: "parcels", label: "Parcelles", kind: "geojson", data: { type: "FeatureCollection", features: [] } }] })
```

## Props

A star marks a required prop.

```ts
layers?: CartographicLayer[]
  groups?: MapLayerGroup[]
  state?: MapLayerState
  onChange?: (state: MapLayerState) => void
  zoom?: number
  time?: number
  title?: string
  reorderable?: boolean
  className?: string
```

## Types

```ts
type CartographicLayer = MapVectorLayer | MapTileLayer | MapWmsLayer | MapImageLayer | MapRasterLayer | MapCustomLayer;
interface MapLayerGroup {
  id: string;
  label: string;
  parentId?: string;
  visible?: boolean;
  /** Turning on one direct child layer turns off its siblings (e.g. basemaps). */
  exclusive?: boolean;
}
interface MapLayerState {
  /** Bottom to top. Unlisted/new IDs retain declaration order above the listed layers. */
  order?: string[];
  visible?: Record<string, boolean>;
  opacity?: Record<string, number>;
  groups?: Record<string, boolean>;
}
interface MapVectorLayer extends MapLayerBase {
  kind: "geojson";
  data: MapFeatureData;
  style?: MapFeatureStyle;
  rules?: MapStyleRule[];
  filter?: MapFilter[];
  colorBy?: { field: string; stops: MapColorStop[]; target?: "fill" | "stroke"; missingColor?: string; unit?: string };
  sizeBy?: { field: string; min: number; max: number; minRadius?: number; maxRadius?: number };
  labelField?: string;
  headingField?: string;
  /** Pane ordering includes labels. Put labels in a separate layer to keep them on top. */
  labels?: "hover" | "always" | "none";
}
interface MapTileLayer extends MapLayerBase {
  kind: "tile";
  url: string;
  /** The provider grid must match the map CRS. XYZ by default; TMS flips y. */
  tms?: boolean;
  subdomains?: string;
  maxNativeZoom?: number;
  tileSize?: number;
  bounds?: MapBounds;
}
interface MapWmsLayer extends MapLayerBase {
  kind: "wms";
  url: string;
  layers: string;
  format?: string;
  version?: string;
  transparent?: boolean;
  /** Additional service parameters, e.g. styles, time, elevation or cql_filter. */
  parameters?: Record<string, string | number | boolean>;
}
interface MapImageLayer extends MapLayerBase {
  kind: "image";
  url: string;
  bounds: MapBounds;
}
interface MapRasterLayer extends MapLayerBase {
  kind: "raster";
  bounds: MapBounds;
  columns: number;
  rows: number;
  /** Row-major scalar grid, north/top first. null/NaN/noData cells are transparent. Maximum 16384 cells. */
  values: (number | null)[];
  noData?: number;
  stops: MapColorStop[];
  unit?: string;
  /** Requires height and cellSize in the same units. Central-difference terrain shading. */
  hillshade?: { cellSize: number; azimuth?: number; elevation?: number; exaggeration?: number; strength?: number };
}
interface MapCustomLayer extends MapLayerBase {
  kind: "custom";
  /** Application-specific payload consumed by renderLayer; never evaluated as code. */
  data?: unknown;
}
interface MapLayerBase {
  id: string;
  label: string;
  groupId?: string;
  description?: string;
  visible?: boolean;
  opacity?: number;
  blendMode?: "normal" | "multiply" | "screen" | "overlay" | "darken" | "lighten" | "difference";
  source?: MapSource;
  minZoom?: number;
  maxZoom?: number;
  /** Numeric application-defined time, inclusive bounds. No implicit current time. */
  fromTime?: number;
  toTime?: number;
  interactive?: boolean;
}
type MapFeatureData = MapGeometry | MapFeature | { type: "FeatureCollection"; features: MapFeature[] };
interface MapFeatureStyle {
  color?: string;
  weight?: number;
  opacity?: number;
  fillColor?: string;
  fillOpacity?: number;
  dashArray?: string;
  radius?: number;
  symbol?: "circle" | "square" | "triangle" | "diamond" | "aircraft" | "cross";
  /** Clockwise degrees from north, for oriented symbols. */
  heading?: number;
}
interface MapStyleRule {
  label?: string;
  /** All conditions must match. Later matching rules override earlier ones. */
  when: MapFilter[];
  style: MapFeatureStyle;
}
interface MapFilter {
  field: string;
  operator: "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "in" | "exists";
  value?: string | number | boolean | null | (string | number | boolean | null)[];
}
interface MapColorStop { value: number; color: string }
type MapBounds = [[number, number], [number, number]];
interface MapSource {
  /** Plain text, always displayed for visible layers. No HTML. */
  attribution: string;
  url?: string;
  license?: string;
  /** Data observation/edition date, supplied by the application. */
  date?: string;
}
type MapGeometry =
  | { type: "Point"; coordinates: MapPosition }
  | { type: "MultiPoint" | "LineString"; coordinates: MapPosition[] }
  | { type: "MultiLineString" | "Polygon"; coordinates: MapPosition[][] }
  | { type: "MultiPolygon"; coordinates: MapPosition[][][] }
  | { type: "GeometryCollection"; geometries: MapGeometry[] };
interface MapFeature {
  type: "Feature";
  id?: string | number;
  properties: Record<string, unknown> | null;
  geometry: MapGeometry | null;
}
type MapPosition = [number, number] | [number, number, number];
```

## When to use it

Piloter une pile de couches : cadastre, parcelles, bâtiments, réseaux, zones, imagerie, relief, annotations. Partager un MapLayerState avec une ou plusieurs cartes.

Avoid: Ce contrôle ne fournit ni données ni moteur cartographique. Les groupes contrôlent la visibilité ; l’ordre global contrôle l’empilement.

## Related

[bpm.cartographicMap](https://blueprint-modular.com/composants/cartographicmap.md) · [bpm.mapLegend](https://blueprint-modular.com/composants/maplegend.md) · [bpm.mapView](https://blueprint-modular.com/composants/mapview.md)

[Live demo](https://blueprint-modular.com/composants/maplayercontrol) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

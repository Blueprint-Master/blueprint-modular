# bpm.cartographicMap

Layered map: GeoJSON, XYZ/TMS, WMS, images and scalar grids. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte composable à pile de calques GeoJSON, XYZ/TMS, WMS, images et grilles scalaires.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.cartographicMap({ title: "Cadastre et hydrographie", center: [48.85, 2.35], zoom: 13, layers: [{ id: "parcels", label: "Parcelles", kind: "geojson", data: { type: "FeatureCollection", features: [{ type: "Feature", id: "A01", properties: { name: "Parcelle A01" }, geometry: { type: "Polygon", coordinates: [[[2.34,48.85],[2.35,48.85],[2.35,48.86],[2.34,48.86],[2.34,48.85]]] } }] }, labelField: "name" }] })
```

## Props

A star marks a required prop.

```ts
layers?: CartographicLayer[]
  groups?: MapLayerGroup[]
  center?: [number, number]  — [latitude, longitude], or [y, x] in a simple local coordinate system.
  zoom?: number
  bounds?: MapBounds
  projection?: MapProjection
  crs?: import("leaflet").CRS  — Advanced CRS provided by the application. Remount when changing it; source grids must match it.
  height?: number | string
  title?: string
  description?: React.ReactNode
  theme?: keyof typeof CARTOGRAPHIC_THEMES | CartographicTheme
  state?: MapLayerState
  onStateChange?: (state: MapLayerState) => void
  time?: number  — Application-defined numeric time used to filter layer validity.
  selected?: { layerId: string; featureId: string } | null
  onFeatureSelect?: (selection: MapFeatureSelection | null) => void
  onViewChange?: (view: { center: [number, number]; zoom: number; bounds: MapBounds }) => void
  onMapClick?: (position: [number, number]) => void
  showLayerControl?: boolean
  showLegend?: boolean
  showScale?: boolean
  defaultInteractive?: boolean  — False initially preserves page scrolling; the map toolbar explicitly enables navigation.
  renderLayer?: (layer: CartographicLayer, context: MapRenderContext & { pane: string; projection: MapProjection }) => React.ReactNode  — Runs inside the Leaflet context, in the layer's pane. Custom adapters retain order, blend and opacity.
  renderFeatureDetails?: (selection: MapFeatureSelection) => React.ReactNode
  renderOverlay?: () => React.ReactNode  — Free HTML overlay anchored to the map viewport.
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
type MapBounds = [[number, number], [number, number]];
type MapProjection = "mercator" | "geographic" | "simple";
interface CartographicTheme {
  background: string;
  vector: MapFeatureStyle;
}
interface MapLayerState {
  /** Bottom to top. Unlisted/new IDs retain declaration order above the listed layers. */
  order?: string[];
  visible?: Record<string, boolean>;
  opacity?: Record<string, number>;
  groups?: Record<string, boolean>;
}
interface MapFeatureSelection { layerId: string; featureId: string; feature: MapFeature }
interface MapRenderContext {
  rl: typeof import("react-leaflet");
  L: typeof import("leaflet");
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
interface MapFeature {
  type: "Feature";
  id?: string | number;
  properties: Record<string, unknown> | null;
  geometry: MapGeometry | null;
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
type MapGeometry =
  | { type: "Point"; coordinates: MapPosition }
  | { type: "MultiPoint" | "LineString"; coordinates: MapPosition[] }
  | { type: "MultiLineString" | "Polygon"; coordinates: MapPosition[][] }
  | { type: "MultiPolygon"; coordinates: MapPosition[][][] }
  | { type: "GeometryCollection"; geometries: MapGeometry[] };
interface MapSource {
  /** Plain text, always displayed for visible layers. No HTML. */
  attribution: string;
  url?: string;
  license?: string;
  /** Data observation/edition date, supplied by the application. */
  date?: string;
}
type MapPosition = [number, number] | [number, number, number];
```

## When to use it

Composer un atlas par calques : parcelles cadastrales, agriculture, relief, bathymétrie, fonds marins, fleuves, villes, cartes maritimes, aériennes, anciennes, modernes ou militaires. Choisir les données, leur pile, les groupes, les règles et les adaptateurs ; ne pas créer un composant par domaine.

Avoid: Ne pas inventer de données réelles, d’attribution, de licence ou de précision. Les thèmes changent la présentation ; la 3D et les tuiles vectorielles demandent un adaptateur. Pour le ciel équatorial utiliser skyMap.

## Related

[bpm.mapLayerControl](https://blueprint-modular.com/composants/maplayercontrol.md) · [bpm.mapLegend](https://blueprint-modular.com/composants/maplegend.md) · [bpm.flightInstruments](https://blueprint-modular.com/composants/flightinstruments.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md) · [bpm.mapView](https://blueprint-modular.com/composants/mapview.md) · [bpm.flightMap](https://blueprint-modular.com/composants/flightmap.md) · [bpm.celestialScene](https://blueprint-modular.com/composants/celestialscene.md)

[Live demo](https://blueprint-modular.com/composants/cartographicmap) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

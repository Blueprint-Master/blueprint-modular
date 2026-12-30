# bpm.celestialScene

Composable 3D orthographic celestial scene with objects and trajectories. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Scène céleste composable en projection 3D orthographique : objets, trajectoires, particules, caméra, sélection et couches SVG libres pour nébuleuses, amas, constellations ou univers imaginaires.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.celestialScene({ title: "Système binaire", objects: [{ id: "a", label: "Étoile A", x: -35, y: 0, kind: "star", color: "#ffc778" }, { id: "b", label: "Étoile B", x: 35, y: 0, kind: "star", color: "#85caff" }] })
```

## Props

A star marks a required prop.

```ts
objects?: CelestialObject[]  — Objects use one shared arbitrary Cartesian unit; labels/sizes are independently configurable.
  paths?: CelestialPath[]
  particles?: CelestialParticle[]  — Decorative particles, never represented as measured catalog stars.
  title?: string
  caption?: string
  height?: number | string
  extent?: number
  camera?: SceneCamera
  onCameraChange?: (camera: SceneCamera) => void
  selectedId?: string | null
  onSelect?: (object: CelestialObject) => void
  showLabels?: boolean
  showControls?: boolean
  background?: string
  seed?: number
  renderObject?: (object: CelestialObject, selected: boolean) => React.ReactNode  — SVG glyph replacement, centered at 0,0.
  renderOverlay?: (context: CelestialRenderContext) => React.ReactNode  — Free SVG layer: reuse context.project for annotations, nebulae or custom geometry.
  renderDetails?: (object: CelestialObject) => React.ReactNode
  children?: React.ReactNode
  className?: string
```

## Types

```ts
interface CelestialObject extends SpatialPoint {
  id: string;
  label: string;
  /** Glyph radius in SVG pixels, independent of physical distances. */
  radius?: number;
  color?: string;
  kind?: CelestialBodyProps["kind"];
  rings?: boolean;
  description?: string;
}
interface CelestialPath {
  id: string;
  points: SpatialPoint[];
  color?: string;
  dashed?: boolean;
}
interface CelestialParticle extends SpatialPoint { radius?: number; color?: string; opacity?: number }
interface SceneCamera { azimuth?: number; elevation?: number; zoom?: number }
interface CelestialRenderContext {
  project: (point: SpatialPoint) => ProjectedPoint;
  camera: SceneCamera;
  selectedId: string | null;
}
interface SpatialPoint { x: number; y: number; z?: number }
interface CelestialBodyProps {
  /** Accessible object name. */
  label?: string;
  kind?: "star" | "planet" | "moon" | "asteroid" | "black-hole";
  color?: string;
  size?: number;
  /** Optional ring system. */
  rings?: boolean;
  /** Ring/axis tilt in degrees. */
  tilt?: number;
  /** SVG content inside the disc, in a 100 × 100 viewBox. */
  children?: React.ReactNode;
  className?: string;
}
interface ProjectedPoint { x: number; y: number; depth: number }
```

## When to use it

Composer un ensemble céleste libre : amas, nébuleuse, constellation, système binaire ou univers fictif avec objets et couches SVG personnalisées.

Avoid: Pour un catalogue en ascension droite/déclinaison, employer skyMap.

## Related

[bpm.celestialBody](https://blueprint-modular.com/composants/celestialbody.md) · [bpm.orbitalSystem](https://blueprint-modular.com/composants/orbitalsystem.md) · [bpm.galaxyView](https://blueprint-modular.com/composants/galaxyview.md) · [bpm.skyMap](https://blueprint-modular.com/composants/skymap.md)

[Live demo](https://blueprint-modular.com/composants/celestialscene) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

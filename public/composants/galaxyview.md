# bpm.galaxyView

Deterministic procedural galaxy view. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Galaxie procédurale déterministe : Voie lactée stylisée, spirale, spirale barrée, elliptique ou irrégulière ; bras, densité, palette, repères et couches libres personnalisables.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.galaxyView({ title: "Voie lactée · vue artistique", morphology: "barred", arms: 4, seed: 42, landmarks: [{ id: "sun", label: "Repère solaire illustratif", x: 55, y: -20, radius: 4, color: "#ffd58b" }] })
```

## Props

A star marks a required prop.

```ts
morphology?: "spiral" | "barred" | "elliptical" | "irregular"
  arms?: number
  starCount?: number  — Capped at 4,000 particles for mobile SVG rendering.
  radius?: number
  twist?: number
  thickness?: number
  seed?: number
  palette?: string[]
  landmarks?: CelestialObject[]  — Actual or fictional objects supplied by the caller, in scene units.
  title?: string
  scene?: Omit<CelestialSceneProps, "objects" | "particles" | "title" | "seed">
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
interface CelestialSceneProps {
  /** Objects use one shared arbitrary Cartesian unit; labels/sizes are independently configurable. */
  objects?: CelestialObject[];
  paths?: CelestialPath[];
  /** Decorative particles, never represented as measured catalog stars. */
  particles?: CelestialParticle[];
  title?: string;
  caption?: string;
  height?: number | string;
  extent?: number;
  camera?: SceneCamera;
  onCameraChange?: (camera: SceneCamera) => void;
  selectedId?: string | null;
  onSelect?: (object: CelestialObject) => void;
  showLabels?: boolean;
  showControls?: boolean;
  background?: string;
  seed?: number;
  /** SVG glyph replacement, centered at 0,0. */
  renderObject?: (object: CelestialObject, selected: boolean) => React.ReactNode;
  /** Free SVG layer: reuse context.project for annotations, nebulae or custom geometry. */
  renderOverlay?: (context: CelestialRenderContext) => React.ReactNode;
  renderDetails?: (object: CelestialObject) => React.ReactNode;
  children?: React.ReactNode;
  className?: string;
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
interface ProjectedPoint { x: number; y: number; depth: number }
```

## When to use it

Composer une Voie lactée stylisée ou une galaxie spirale, barrée, elliptique ou irrégulière avec une graine reproductible.

Avoid: Les particules sont illustratives. Pour des étoiles mesurées, fournir un catalogue à skyMap ou celestialScene.

## Related

[bpm.celestialScene](https://blueprint-modular.com/composants/celestialscene.md) · [bpm.solarSystem](https://blueprint-modular.com/composants/solarsystem.md) · [bpm.skyMap](https://blueprint-modular.com/composants/skymap.md)

[Live demo](https://blueprint-modular.com/composants/galaxyview) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

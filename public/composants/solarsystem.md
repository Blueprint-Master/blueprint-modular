# bpm.solarSystem

Ready-to-use solar system with the Sun and eight planets. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Système solaire prêt à composer avec Soleil et huit planètes, vue interne, distances schématiques ou relatives et remplacement complet des corps ; préréglage illustratif, sans positions astronomiques en temps réel.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.solarSystem({ distanceScale: "schematic", options: { speed: 40, scene: { height: 520, camera: { elevation: 40, azimuth: -20 } } } })
```

## Props

A star marks a required prop.

```ts
bodies?: OrbitalBody[]  — Replace the entire preset, including its star, for complete creative freedom.
  distanceScale?: "schematic" | "relative"  — Schematic spacing is readable on mobile; relative spacing uses AU ratios.
  region?: "all" | "inner"
  title?: string
  time?: number
  onTimeChange?: (time: number) => void
  options?: Omit<OrbitalSystemProps, "bodies" | "title" | "time" | "onTimeChange">  — Playback, camera, renderer and overlay customization.
  className?: string
```

## Types

```ts
interface OrbitalBody extends Omit<CelestialObject, "x" | "y" | "z"> {
  /** Stable parent ID; moons may orbit planets, which may orbit stars. */
  parentId?: string;
  position?: SpatialPoint;
  orbit?: OrbitalElements;
}
interface OrbitalSystemProps {
  bodies?: OrbitalBody[];
  /** Controlled model time. No wall clock or actual date is implied. */
  time?: number;
  defaultTime?: number;
  onTimeChange?: (time: number) => void;
  /** Model time units per real second when the user presses Play. */
  speed?: number;
  showOrbits?: boolean;
  showPlayback?: boolean;
  title?: string;
  /** All scene customization hooks, camera, selection, particles and overlays. */
  scene?: Omit<CelestialSceneProps, "objects" | "paths" | "title">;
  className?: string;
}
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
interface SpatialPoint { x: number; y: number; z?: number }
interface OrbitalElements {
  /** Semi-major axis, in the same scene units as every position. */
  semiMajorAxis: number;
  /** Elliptical orbits only: 0 <= e < 1. */
  eccentricity?: number;
  /** Period in the same units as OrbitalSystem.time. */
  period: number;
  /** Mean anomaly at time zero, degrees. */
  phase?: number;
  inclination?: number;
  ascendingNode?: number;
  periapsis?: number;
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

Partir du Soleil et des huit planètes pour une exploration pédagogique du système solaire ou remplacer entièrement le préréglage.

Avoid: Le préréglage est illustratif. Pour des positions observées, fournir des données astronomiques adaptées.

## Related

[bpm.orbitalSystem](https://blueprint-modular.com/composants/orbitalsystem.md) · [bpm.galaxyView](https://blueprint-modular.com/composants/galaxyview.md) · [bpm.moonPhase](https://blueprint-modular.com/composants/moonphase.md)

[Live demo](https://blueprint-modular.com/composants/solarsystem) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

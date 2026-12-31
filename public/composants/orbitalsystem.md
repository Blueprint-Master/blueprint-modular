# bpm.orbitalSystem

Orbital system with Kepler elliptical orbits. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Système orbital configurable avec hiérarchie parent/enfant, orbites elliptiques de Kepler, satellites, contrôle temporel et personnalisation intégrale de la scène ; fonctionne aussi pour des systèmes fictifs.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.orbitalSystem({ bodies: [{ id: "star", label: "Étoile", kind: "star", color: "#ffc778" }, { id: "planet", label: "Planète", parentId: "star", orbit: { semiMajorAxis: 70, period: 30, eccentricity: 0.2 } }] })
```

## Props

A star marks a required prop.

```ts
bodies?: OrbitalBody[]
  time?: number  — Controlled model time. No wall clock or actual date is implied.
  defaultTime?: number
  onTimeChange?: (time: number) => void
  speed?: number  — Model time units per real second when the user presses Play.
  showOrbits?: boolean
  showPlayback?: boolean
  title?: string
  scene?: Omit<CelestialSceneProps, "objects" | "paths" | "title">  — All scene customization hooks, camera, selection, particles and overlays.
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

Montrer un système de corps et satellites liés par des orbites elliptiques et explorer son évolution avec un temps de modèle.

Avoid: Les éléments orbitaux doivent être fournis ; aucune position datée ni éphéméride ne peut être déduite du préréglage.

## Related

[bpm.celestialScene](https://blueprint-modular.com/composants/celestialscene.md) · [bpm.solarSystem](https://blueprint-modular.com/composants/solarsystem.md) · [bpm.celestialBody](https://blueprint-modular.com/composants/celestialbody.md)

## Field use

Referenced in 2 generated applications, 2 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/orbitalsystem) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

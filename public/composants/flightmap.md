# bpm.flightMap

Offline flight map with aircraft, airports and great-circle routes. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte aérienne hors ligne en latitude/longitude : avions orientés, aéroports, routes orthodromiques, traces, sélection et calques libres.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.flightMap({ flights: [{ id: "demo", label: "Vol de démonstration", lat: 48, lon: 4, heading: 80 }], airports: [{ id: "cdg", code: "CDG", lat: 49.01, lon: 2.55 }] })
```

## Props

A star marks a required prop.

```ts
flights?: FlightPosition[]
  airports?: AirportPosition[]
  routes?: FlightRoute[]
  boundaries?: GeoPosition[][]  — Optional geographic boundaries, latitude/longitude in degrees.
  title?: string
  caption?: string
  height?: number | string
  selectedFlightId?: string | null
  onFlightSelect?: (flight: FlightPosition) => void
  onAirportSelect?: (airport: AirportPosition) => void
  renderAircraft?: (flight: FlightPosition) => React.ReactNode
  renderOverlay?: (project: typeof projectGeo) => React.ReactNode
  renderDetails?: (flight: FlightPosition) => React.ReactNode
  className?: string
```

## Types

```ts
interface FlightPosition extends GeoPosition {
  id: string;
  label: string;
  heading?: number;
  kind?: AircraftMarkerProps["kind"];
  color?: string;
  trail?: GeoPosition[];
  description?: string;
}
interface AirportPosition extends GeoPosition { id: string; code: string; label?: string }
interface FlightRoute {
  id: string;
  label?: string;
  from: GeoPosition;
  to: GeoPosition;
  /** Optional actual route. Without it, draws an indicative shortest great-circle arc. */
  points?: GeoPosition[];
  color?: string;
}
interface GeoPosition { lat: number; lon: number }
interface AircraftMarkerProps {
  kind?: "jet" | "propeller" | "helicopter" | "drone";
  /** Heading in degrees clockwise from north; 0 points up. */
  heading?: number;
  size?: number;
  color?: string;
  label?: string;
  /** Custom SVG silhouette centered at 32,32 in a 64 × 64 viewBox. */
  children?: React.ReactNode;
  className?: string;
}
```

## When to use it

Explorer des avions, aéroports, routes et traces géographiques fournis, avec sélection et calques sur mesure.

Avoid: Les routes calculées sont indicatives ; les trajectoires et positions réelles doivent venir de données fournies.

## Related

[bpm.aircraftMarker](https://blueprint-modular.com/composants/aircraftmarker.md) · [bpm.flightInstruments](https://blueprint-modular.com/composants/flightinstruments.md) · [bpm.flightProfile](https://blueprint-modular.com/composants/flightprofile.md) · [bpm.airportBoard](https://blueprint-modular.com/composants/airportboard.md)

[Live demo](https://blueprint-modular.com/composants/flightmap) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

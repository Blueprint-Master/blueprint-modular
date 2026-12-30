# bpm.airportBoard

Airport departures and arrivals board with search, gates and delays. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Tableau d'aéroport des départs et arrivées avec recherche, horaire prévu/estimé, porte, compagnie et statut libre ; données et fuseau horaire fournis par l'application.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.airportBoard({ timezoneLabel: "Heure locale · Europe/Paris", flights: [{ id: "demo", flightNumber: "DEMO 42", destination: "Lisbonne", scheduledTime: "14:20", gate: "B12", status: "Embarquement", direction: "departure" }] })
```

## Props

A star marks a required prop.

```ts
flights?: AirportFlight[]
  title?: string
  timezoneLabel?: string
  direction?: "all" | "departure" | "arrival"
  searchable?: boolean
  onFlightSelect?: (flight: AirportFlight) => void
  renderStatus?: (flight: AirportFlight) => React.ReactNode
  className?: string
```

## Types

```ts
interface AirportFlight {
  id: string;
  flightNumber: string;
  destination: string;
  /** Display string supplied with the intended airport timezone; no implicit conversion. */
  scheduledTime: string;
  expectedTime?: string;
  gate?: string;
  status?: string;
  statusColor?: string;
  airline?: string;
  direction?: "departure" | "arrival";
}
```

## When to use it

Consulter et filtrer les départs et arrivées d’un aéroport : horaires, destinations, compagnies, portes et statuts.

Avoid: Les horaires et leur fuseau sont fournis par l’application ; aucune donnée live implicite.

## Related

[bpm.flightMap](https://blueprint-modular.com/composants/flightmap.md) · [bpm.seatMap](https://blueprint-modular.com/composants/seatmap.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md)

[Live demo](https://blueprint-modular.com/composants/airportboard) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

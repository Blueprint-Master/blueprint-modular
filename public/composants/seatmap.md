# bpm.seatMap

Configurable aircraft seat map. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Plan de cabine d'avion configurable : rangées libres, couloirs, classes, issues et sièges disponibles/occupés/bloqués, sélection simple ou multiple et rendu de siège personnalisable.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.seatMap({ rows: [{ id: "1", label: "1", seats: [{ id: "1A", label: "1A" }, null, { id: "1C", label: "1C", status: "occupied" }] }] })
```

## Props

A star marks a required prop.

```ts
rows?: CabinRow[]
  selectedSeatIds?: string[]
  defaultSelectedSeatIds?: string[]
  onSelectionChange?: (ids: string[], seat: CabinSeat) => void
  multiple?: boolean
  title?: string
  renderSeat?: (seat: CabinSeat, selected: boolean) => React.ReactNode  — Custom seat content, inside the existing accessible button.
  children?: React.ReactNode
  className?: string
```

## Types

```ts
interface CabinRow {
  id: string;
  label: string;
  /** Null entries represent aisles or deliberate empty spaces. */
  seats: (CabinSeat | null)[];
  exit?: boolean;
}
interface CabinSeat {
  id: string;
  label: string;
  status?: "available" | "occupied" | "blocked";
  cabin?: string;
  description?: string;
}
```

## When to use it

Sélectionner des sièges dans une cabine d’avion dont rangées, couloirs, classes et issues sont configurables.

Avoid: La sélection exprime une intention ; la réservation et la disponibilité autoritaire relèvent de l’application.

## Related

[bpm.airportBoard](https://blueprint-modular.com/composants/airportboard.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.flightMap](https://blueprint-modular.com/composants/flightmap.md)

[Live demo](https://blueprint-modular.com/composants/seatmap) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

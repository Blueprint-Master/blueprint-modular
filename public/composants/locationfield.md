# bpm.locationField

Location field with address search and map outline. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Champ de saisie d'un LIEU : recherche par adresse (géocodage Nominatim), tracé du contour sur la carte au clic, surface (ha) calculée automatiquement.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.locationField({ value, onChange: setValue })
```

## Props

A star marks a required prop.

```ts
value?: LocationValue
  onChange?: (next: LocationValue) => void
  defaultCenter?: [number, number]
  height?: number | string
  countryCodes?: string
  geocoding?: boolean
  baseLayer?: boolean
  className?: string
```

## Types

```ts
interface LocationValue {
  address?: string;
  lat?: number;
  lng?: number;
  polygon?: LatLng[];
  surfaceHa?: number;
}
type LatLng = [number, number];
```

## When to use it

Rechercher un lieu par adresse, préciser son contour et lire la surface calculée en hectares.

Avoid: Pour une adresse postale sans géocodage, employer bpm.addressInput.

## Related

[bpm.addressInput](https://blueprint-modular.com/composants/addressinput.md) · [bpm.mapView](https://blueprint-modular.com/composants/mapview.md) · [bpm.geofence](https://blueprint-modular.com/composants/geofence.md)

## Field use

Referenced in 20 generated applications, 20 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/locationfield) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

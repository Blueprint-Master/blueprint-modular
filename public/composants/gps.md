# bpm.gps

Show or pick a GPS position. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Affichage ou sélection de position GPS (carte, picker).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.gps({ label: "Point fourni", providedLocation: { lat: 48.8566, lng: 2.3522, accuracy: 18 }, allowGeolocation: false, showMap: false, })
```

## Props

A star marks a required prop.

```ts
label?: string  — Titre affiché au-dessus du bloc.
  showMap?: boolean  — Afficher une carte Leaflet. Default: true.
  onLocation?: (coords: { lat: number; lng: number; accuracy: number }) => void  — Callback appelé quand la position est obtenue (mode display).
  providedLocation?: GpsCoordinates | null  — Position déjà fournie par l'appelant. Elle n'est ni mesurée ni vérifiée.
  allowGeolocation?: boolean  — Autoriser le bouton qui demande la géolocalisation au navigateur. Default: true.
  height?: number  — Hauteur de la carte en px. Default: 300.
  className?: string  — Classes CSS additionnelles.
  mode?: "display" | "picker"  — Mode : 'display' = affichage position, 'picker' = sélection d'un point sur la carte. Default: 'display'.
  value?: { lat: number; lng: number } | null  — Position courante (mode picker).
  onChange?: (coords: { lat: number; lng: number }) => void  — Callback à chaque déplacement du marker ou clic sur la carte (mode picker).
```

## Types

```ts
interface GpsCoordinates {
  lat: number;
  lng: number;
  accuracy?: number;
}
```

## When to use it

Saisir ou afficher une position GPS (carte + picker) : géolocalisation d'une entité, pointage terrain.

Avoid: Pure consultation cartographique multi-points (bpm.map).

## Related

[bpm.map](https://blueprint-modular.com/composants/map.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.mapView](https://blueprint-modular.com/composants/mapview.md) · [bpm.geofence](https://blueprint-modular.com/composants/geofence.md) · [bpm.routePlanner](https://blueprint-modular.com/composants/routeplanner.md) · [bpm.addressInput](https://blueprint-modular.com/composants/addressinput.md)

## Field use

Referenced in 323 generated applications, 311 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/gps) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

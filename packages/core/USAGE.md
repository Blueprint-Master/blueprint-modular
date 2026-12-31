# @blueprint-modular/core — Guide d'intégration
## Identité produit et structure adaptative · 0.4.0

Pour un produit neuf, commencer par son identité et ses parcours. Les 188 entrées du registre restent accessibles par le même objet `bpm`. Les points d’entrée ci-dessous peuvent être chargés séparément.

```sh
npx --no-install bpm-identity init > identite.json
npx --no-install bpm-identity check identite.json
npx --no-install bpm-identity build identite.json theme
```

Le dernier argument désigne un dossier neuf. Un contrôle en échec renvoie 1 pour une identité refusée et 2 pour une erreur de commande ou de fichier. Le contrôle ne modifie aucun fichier. Dans le produit, charger `foundations.css` après les styles par défaut et porter `data-bpm-product="modular"` sur le conteneur, avec l’identifiant choisi dans le fichier. L’absence de `data-theme` suit le système. Les valeurs `light` et `dark` sur ce même élément imposent un mode.

```tsx
import { compileIdentity, identityExample, inspectIdentity } from "@blueprint-modular/core/foundations"
import { ProductShell } from "@blueprint-modular/core/shell"
import "@blueprint-modular/core/shell.css"

const identity = { ...identityExample, id: "atelier", platform: "desktop" }
const findings = inspectIdentity(identity)
const theme = compileIdentity(identity)
export function App() {
  return <div data-bpm-product={theme.identity.id}>
    <style>{theme.css}</style>
    <ProductShell title="Atelier" locale="fr" currentItem="notes"
      items={[{key:"notes",label:"Carnet"}]} onNavigate={() => {}}>
      <h1>Carnet</h1>
    </ProductShell>
  </div>
}
```

- `ProductIdentity` version 1 accepte `site`, `app`, `desktop`, `extension`. Le profil décrit la destination. Le conteneur détermine la disposition. L’identifiant commence par une lettre minuscule ASCII, puis accepte des lettres minuscules, chiffres et tirets, sur 48 caractères au total.
- Renseigner les familles du texte, des titres et des nombres. Les polices doivent être chargées par l’hôte avec les droits adaptés. La bibliothèque ne transfère aucun fichier typographique avec le contrat. Corps 16 à 24, espacement 4 à 64, rayon 0 à 40, cible 44 à 72, en entiers. La préférence `reduced` réduit le mouvement même si le système autorise l’animation.
- Chaque mode définit le fond, la surface, l’encre, l’accent et un détail décoratif en hexadécimal sur six positions. L’encre et l’accent sont contrôlés à 4,5 sur chacun des deux fonds. Réserver le détail aux ornements. Tester séparément les photos, les surimpressions, les états et les composants personnalisés.
- `compileIdentity` produit le sélecteur, les variables, le CSS et les deux fichiers Android à placer dans `res/values` et `res/values-night`. Couleurs et dimensions en dp ou sp sont disponibles. La famille native, l’animation, les vues et la compilation Android restent du ressort de l’application.
- `@blueprint-modular/core/catalogue.json` contient la version et les composants avec les propriétés, les exemples documentaires, les relations et le statut des conseils. Respecter les cas ambigus. Les exemples peuvent nécessiter des données et des rappels fournis par l’hôte.
- [Navigation, états et préférences](https://github.com/Blueprint-Master/blueprint-modular/blob/master/docs/product-shell.md) décrit `ProductShell` et `ProductSettings` en français et anglais. Charger les styles historiques et Tailwind pour les composants métier qui les utilisent.



## Atlas, scènes célestes et aviation

La cartographie se compose avec trois primitives : `bpm.cartographicMap`, `bpm.mapLayerControl`, `bpm.mapLegend`. Une pile de calques GeoJSON, tuiles XYZ/TMS, WMS, images géoréférencées, grilles scalaires et adaptateurs libres couvre parcelles, cadastre, reliefs, fonds marins, fleuves, villes, cartes anciennes, agriculture et aviation. Les groupes sont imbriquables ; l’ordre, la visibilité, l’opacité, les règles, les périodes et les plages de zoom sont pilotables par un état JSON partagé.

Les scènes célestes utilisent `bpm.celestialScene`, `bpm.celestialBody`, `bpm.orbitalSystem`, `bpm.solarSystem`, `bpm.galaxyView`, `bpm.moonPhase`. Les vues aviation utilisent `bpm.aircraftMarker`, `bpm.flightMap`, `bpm.flightInstruments`, `bpm.flightProfile`, `bpm.airportBoard`, `bpm.seatMap`. Les préréglages sont remplaçables et les renderers React permettent une composition libre.

Voir [BPM_API.md](https://github.com/Blueprint-Master/blueprint-modular/blob/master/BPM_API.md) pour les contrats de données, coordonnées, exemples, sources et limites. Les types et fonctions pures (`CartographicLayer`, `MapLayerState`, `createMapRaster`, `resolveMapLayers`, `OrbitalBody`, `createSolarSystemBodies`, etc.) sont exportés par le paquet. Aucune nouvelle dépendance : les cartes interactives utilisent les pairs `leaflet` et `react-leaflet` déjà prévus ; les scènes SVG ne sollicitent aucun service cartographique.

## Installation
```bash
npm install @blueprint-modular/core tailwindcss
```

## CSS obligatoire
Dans `globals.css` :
```css
@import '@blueprint-modular/core/dist/style.css';
```

## Sans Tailwind
À partir de 0.4.4, importer `@blueprint-modular/core/complete.css` à la place de `dist/style.css` : ce fichier contient aussi les utilitaires employés par les composants et une remise à zéro. Ne pas l’ajouter à un projet qui compile déjà Tailwind.

## Avec Tailwind
Dans `tailwind.config.js` — ajouter dans `content` :
```js
'./node_modules/@blueprint-modular/core/dist/**/*.{js,mjs}'
```

## Variables CSS (optionnel — personnalisation)
```css
:root {
  --bpm-accent: #2563eb;
  --bpm-background: #ffffff;
  --bpm-surface: #f8fafc;
  --bpm-border: #e2e8f0;
  --bpm-text-primary: #0f172a;
  --bpm-text-secondary: #64748b;
}
```

## Next.js — éviter l'erreur SSR
Si erreur "document is not defined" :
```js
import dynamic from 'next/dynamic'
const MyComponent = dynamic(() => import('./MyComponent'), { ssr: false })
```

## API des composants principaux

### Page
```ts
bpm.page({ children: ReactNode })
```

### Tabs
```ts
bpm.tabs({ tabs: [{ label: string, content: ReactNode }], defaultTab?: number })
```

### Table
```ts
bpm.table({
  columns: [{ key: string, label: string, type?: string, sortable?: boolean }],
  data: Record<string, unknown>[],
  searchable?: boolean,
  pagination?: boolean,
  onRowClick?: (row) => void
})
```

### Metric
```ts
bpm.metric({ label: string, value: string|number, delta?: number, unit?: string })
```

### Spinner
```ts
bpm.spinner({ text?: string, size?: "small"|"medium"|"large" })
```
Toujours appeler avec un objet (au minimum `bpm.spinner({})`).

### Modal
```ts
bpm.modal({ title: string, isOpen: boolean, onClose: () => void, children: ReactNode })
```

### PlotlyChart
```ts
bpm.plotlyChart({ data: Plotly.Data[], layout?: Partial<Plotly.Layout> })
```

## Artefacts et fichiers HTML autonomes

Pour une synthèse statique, la commande du paquet construit un document HTML à partir de blocs JSON validés. Elle rend les composants React en HTML et SVG lors de la création. Le fichier livré s’ouvre sans JavaScript, serveur ou CDN.

```sh
bpm-artifact --example > spec.json
bpm-artifact --schema
bpm-artifact spec.json > dashboard.html
```

Le site distribue aussi la commande autonome dans `/artifacts/bpm-artifact.cjs` pour une exécution avec Node 18+ sans installation npm. Les instructions pour un projet Claude ou ChatGPT se trouvent dans `/artifacts/instructions.md`. Le profil couvre les indicateurs, badges, paragraphes, tendances et comparaisons. Le champ `context` active le jugement de la métrique ou de la série à partir d’une référence et du sens d’amélioration fournis.

Pour un HTML React sur mesure, importer `{ bpm }` depuis `@blueprint-modular/core/artifact`. Cette entrée expose metric, metricRow, badge, barChart et lineChart avec React. Le badge reçoit son libellé dans `children`. Pour une interaction Plotly, importer `{ plotlyChart }` depuis `@blueprint-modular/core/artifact/plotly`, installer les pairs `react-plotly.js` et `plotly.js` puis embarquer le code dans le fichier. Certaines traces géographiques ou images distantes ont leurs propres besoins réseau. Les liens utilisent des ancres par défaut. Un hôte React peut fournir son routeur via `NavigationLinkProvider`. L’entrée `/maps` expose gps et mapView, avec les pairs Leaflet.

Une question de suivi peut relire le contexte de la page avec `bpm-artifact --inspect dashboard.html`. Le résultat contient la spécification et les observations recalculées à partir des données et des références fournies.

Le build fournit également `dist/standalone/bpm.min.js` (IIFE, React inclus, styles injectés et limités à la vue). `BlueprintModular.mount(element, spec)` monte la même vue que la commande. `view.update(spec)` et `view.refresh(load)` acceptent respectivement une valeur locale et un chargeur asynchrone. Le chargeur peut appeler une API, vérifier le statut HTTP et adapter le résultat avec `applyResponseMapping` de `/connectors`. `view.unmount()` libère la racine. La documentation et un exemple se trouvent dans `/artifacts/instructions.md`.

Les exports nommés `Metric`, `Badge`, `LineChart`, `BarChart` et `MetricRow` de `/artifact` permettent au bundler de ne retenir que les composants utilisés.

### Maintenir l’écran allumé

Dans un composant React côté client, importer `useScreenWakeLock` depuis `@blueprint-modular/core/keep-screen-on`. Une action utilisateur appelle `chooseDuration(5)`, `chooseDuration(15)`, `chooseDuration(30)`, `chooseDuration(60)` ou `chooseDuration(-1)` pour une séance sans limite de temps. `chooseDuration(0)` arrête la séance. Le hook expose `supported`, `active`, `duration`, `remainingSeconds` et `error`. L’écran est libéré quand le composant est démonté. Chaque ouverture commence en mode éteint.

## Composants partagés · 0.4.1

```tsx
import { bpm, BpmI18nProvider } from "@blueprint-modular/core/portable";
import "@blueprint-modular/core/portable.css";

export function Copies({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return <BpmI18nProvider locale="fr">
    {bpm.quantityStepper({ label: "Exemplaires", min: 1, max: 8, value, onChange })}
  </BpmI18nProvider>;
}
```

Le sous-ensemble réutilise les fonctions du paquet principal. Charger aussi le CSS de l’identité compilée et ses polices sur chaque hôte. Les douze entrées sont `searchField`, `segmentedControl`, `tagEditor`, `quantityStepper`, `copyField`, `passwordField`, `errorSummary`, `undoNotice`, `syncStatus`, `conflictResolver`, `creationMenu` et `fontSpecimen`. L’hôte fournit les données, la traduction des libellés, le presse-papiers et les actions métier. La bibliothèque n’effectue aucune synchronisation réseau par elle-même.

Voir `examples/portable` dans le dépôt pour construire les quatre hôtes et vérifier leur identité.

## Choisir une brique par son usage · 0.4.2

Avec Node 22.12+ ou un bundler gérant les imports JSON, ce module ESM fonctionne localement. Un besoin par requête, en français ou en anglais. Les valeurs de target sont site, extension, desktop et app. L’identité de la brique reste la même. La note host indique ce qui dépend du support.

```js
import {select, describe} from "@blueprint-modular/core/selection"
const result = select("Question avant la réponse",{target:"app",limit:3})
if (["exact","suggested"].includes(result.status)) {
  const component = describe(result.candidates[0].name)
  console.log(component.name, component.required, component.example, component.avoid)
}
```

exact signifie que le nom a été reconnu. suggested est une piste lexicale. ambiguous demande de lire les alternatives. unmatched appelle une abstention. Vérifier la fiche complète, ses dépendances et la validité des données avant insertion. Ne pas évaluer le code d’un exemple et ne pas inventer de fonction de rappel. La liste required est un aide-mémoire extrait du texte de props, pas un validateur TypeScript.

Les quatre nouveaux exports portables sont reviewCard, swatchPicker, checklist et worldClock. Le premier ne planifie pas les révisions. Le second attend des couleurs #RRGGBB nommées. Le troisième délègue le stockage des identifiants cochés à l’hôte. Le dernier attend des millisecondes et des zones IANA. Utiliser le CSS et le fournisseur de langue de la section précédente.

## Routes de rendu Studio · 0.4.3

Studio rend les 188 références Core par trois entrées publiques exclusives : 167 composants via `@blueprint-modular/core/essentials`, 16 contrôles autonomes via `@blueprint-modular/core/portable` et 5 instruments via `@blueprint-modular/core/artifact`. Le nombre 167 décrit donc le sous-ensemble Essentials, pas une couverture incomplète : l’union des trois routes correspond exactement aux 188 références, sans doublon ni repli silencieux. Le catalogue embarqué dans la wheel Python expose pour chaque référence `mode`, `type` et `entry` afin que cette route soit vérifiable hors de Studio.

L’entrée `@blueprint-modular/core/essentials` utilise les mêmes constructeurs React que l’entrée principale. Ce découpage évite de charger inutilement les contrôles portables ou les instruments spécialisés. Il ne modifie aucun identifiant `bpm.*`. Le protocole `studio-runtime-routes-69` bloque désormais toute omission, double route, export absent ou divergence de la wheel Python.

```jsx
import { bpm, BpmI18nProvider } from "@blueprint-modular/core/essentials"
import "@blueprint-modular/core/style.css"

export function Fiche({active,change}) {
  return <BpmI18nProvider locale="fr">
    {bpm.toggle({label:"Rappels",value:active,onChange:change})}
  </BpmI18nProvider>
}
```

Conserver les variables de thème du produit. Le style global de Core peut importer des symboles distants. Studio retire cet import pour ses exports autonomes et fournit ses styles de mise en page. Vérifier séparément le rendu dans chaque hôte. Les champs du projet Studio se traduisent en props React lors du rendu.

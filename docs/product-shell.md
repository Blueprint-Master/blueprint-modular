# Une structure commune du téléphone au bureau

Le point d’entrée React `@blueprint-modular/core/shell` s’utilise avec sa propre feuille de style. Le composant reprend la langue des briques BPM et le composant d’état vide. Le rendu ne demande ni connexion réseau, ni police d’icônes, ni moteur de routage.

```tsx
import { useState } from "react";
import { ProductShell, ProductSettings } from "@blueprint-modular/core/shell";
import "@blueprint-modular/core/shell.css";

export function Example() {
  const [page, go] = useState("home");
  const [lang, language] = useState<"fr" | "en">("fr");
  const fr = lang === "fr";
  return (
    <ProductShell
      title="Méridien"
      locale={lang}
      items={[
        { key: "home", label: fr ? "Accueil" : "Home" },
        { key: "settings", label: fr ? "Paramètres" : "Settings" },
      ]}
      currentItem={page}
      onNavigate={go}
    >
      {page === "settings" ? (
        <ProductSettings
          version="1.0"
          nameHistory={fr
            ? "Un méridien sert de repère pour lire l’heure d’une ville à l’autre."
            : "A meridian gives us a reference for comparing time across cities."}
          onLocaleChange={language}
        />
      ) : <h1>{fr ? "Heure mondiale" : "World time"}</h1>}
    </ProductShell>
  );
}
```

## Navigation

- La navigation est contrôlée. Une destination a une clé stable distincte, un libellé et éventuellement une icône décorative ou une indisponibilité. Le parent reçoit la clé choisie et modifie `currentItem` après validation. Choisir une page existante et disponible.
- Le clavier conserve l’ordre de tabulation natif. Flèches, Début et Fin déplacent le focus sans changer de page. Entrée ou Espace valident. Lors d’un changement depuis la navigation, le contenu reçoit le focus et remonte au début. Le premier lien permet de sauter le menu.
- La navigation interne sert au changement de vue. Pour des adresses partageables, assurer la synchronisation avec le routeur dans le parent. Pour une page publique composée de liens, préférer des liens HTML natifs.
- Seule la page courante est montée. Conserver les brouillons ou valeurs qui doivent survivre à un changement de page dans le parent. Le composant ne lit ni stockage local ni état de connexion.
- Pour une vue hors connexion qui conserve ses données, définir `offline`. Les autres états sont portés par `state`. Les variantes `{ kind: "loading" }`, `{ kind: "empty", title, description, action }` et `{ kind: "error", message, onRetry }` remplacent la vue courante. `{ kind: "ready" }` affiche son contenu.
- Pour les réglages, confier à l’hôte la persistance et l’application des préférences. `theme` accepte un objet avec `value` parmi `system`, `dark` et `light`, et un rappel `onChange`. `reducedMotion` fonctionne de même avec une valeur booléenne. N’afficher que des préférences réellement reliées au produit. Les enfants de `ProductSettings` précèdent l’histoire du nom.

## Intégration visuelle

Par défaut, le composant occupe la hauteur dynamique disponible. Dans un panneau dont la hauteur est définie, poser `--bpm-shell-height: 100%` sur le parent. Les zones sûres utilisent les valeurs du navigateur. Sur mobile, prévoir `viewport-fit=cover` dans la balise viewport si l’application s’étend sous les bords de l’écran.

Le passage à la barre latérale dépend de la largeur du conteneur, à partir de 48 rem. Un navigateur sans requêtes de conteneur conserve la barre basse. `placement="bottom"` et `placement="side"` imposent une position. Réserver la barre basse aux destinations principales. Si les libellés exigent plus de place, la barre défile indépendamment et garde la destination active en vue.

La feuille reprend les couleurs, la police courante, celle des titres, le rayon, l’espacement et les tailles de la charte BPM. Les commandes de navigation conservent une cible d’au moins 44 px. Tester l’en-tête et les actions fournies par l’application dans les deux langues, avec zoom et clavier virtuel sur appareil.

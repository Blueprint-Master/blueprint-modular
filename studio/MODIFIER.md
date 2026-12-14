# Modifier Studio

Studio s’ouvre sur un exemple historique euro/dollar. Les taux correspondent aux treize vendredis du 3 janvier au 28 mars 2025 de la série BCE EXR.D.USD.EUR.SP00.A. L’URL de l’extraction figure dans `data[id=fx].sourceUrl`. Les jeux métier vides représentent des hypothèses de structure. Une période vide affiche « À renseigner ». Aucune interpolation ne comble une observation manquante.

## Démarrer

Avec Node 22.12 ou supérieur, exécuter `npm ci`, puis `npm run dev`. Vite indique l’adresse locale. `npm test` exerce le moteur et `npm run build` vérifie le schéma et construit le site statique dans `dist/`. Utiliser `npm run preview` pour servir cette construction.

## Source de vérité

`app.spec.json` décrit les vues de l’atelier, les jeux de données, les familles d’écrans, leurs blocs, les correspondances sémantiques, la doctrine et les couleurs. `schemaVersion` désigne le contrat. `revision` suit les gestes. Un changement du fichier de départ invalide le brouillon local précédent. Un brouillon peut être exporté avant de remplacer les fichiers.

Dans l’atelier, **Édition** active le déplacement par glisser-déposer ou au clavier par Monter / Descendre. **Modifier** choisit une représentation compatible. L’accent et la densité sont modifiables. **Spécification** permet de relire et d’appliquer le JSON entier. Les gestes et les corrections sont annulables dans la session. **Données** accepte les lignes JSON et les valide avant application.

## Ajouter un écran ou une vue

Dupliquer une entrée de `screens`, lui attribuer un `id` unique, un `name` et une `logic` qui explique le public visé. Sa `family` doit correspondre à celle d’un jeu dans `data`. Studio propose automatiquement chaque écran de la famille active. Pour ouvrir cet écran directement, choisir le jeu dans `activeData`, son écran dans `activeScreen`, puis `start: "screen"`. L’export du projet Vite sélectionne ce démarrage.

Pour un nouvel onglet de Studio, ajouter une entrée à `shell.views` et ordonner ses `sections` parmi `intent`, `choices`, `workspace` et `doctrine`. Le libellé et la navigation en découlent.

## Ajouter ou déplacer un bloc

Ajouter à `screens[].blocks` un objet tel que celui-ci. Une colonne occupe une fraction de la grille à parts égales.

```json
{"id":"minimum","role":"scalar","component":"bpm.metric","label":"Minimum observé","span":2,"focal":false,"operation":"min"}
```

`span` règle la largeur. L’ordre des blocs est l’ordre de lecture et de placement. `focal` dessine le bord accentué. Les opérations d’un scalaire sont `first`, `last`, `min` et `max`. Les extrêmes utilisent les valeurs connues. La première et la dernière valeur correspondent aux bornes des lignes dans leur ordre déclaré.

Les rôles scalar, trend, records et narrative sont associés aux représentations de `roles`. L’éditeur propose ces équivalences. Une spécification importée peut présenter une tendance dans une table. La règle Sémantique détecte ce défaut et le mode critique propose la représentation compatible. Les graphiques présentent des périodes régulièrement espacées dans leur ordre déclaré.

## Ajouter des données ou un vocabulaire d’intention

Dans `data[].fields`, ajouter par exemple `{"key":"commentaire","label":"Commentaire","type":"string"}`. Renseigner la même clé dans les objets de `rows`. La table et la grille de détails exposent le champ immédiatement. `periodKey` identifie un champ texte et `valueKey` un champ numérique. Placer les lignes dans l’ordre chronologique. Utiliser `null` pour une mesure manquante.

Dupliquer un modèle, donner un identifiant unique et compléter `terms`, `title`, `fields`, `family`, `source` et `kind`. Le premier modèle dont un terme apparaît dans le besoin est sélectionné. Les accents et la casse sont neutralisés. Un horizon explicite en jours, semaines, mois, trimestres ou années crée les périodes du modèle vide. Le modèle générique reprend le besoin comme intitulé. L’interprétation est déterministe et locale. Une nouvelle intention de saisie commence avec des observations vierges. Un échantillon documenté conserve son périmètre historique.

## Adapter le thème et la densité

Dans `theme.light` et `theme.dark`, changer les couleurs hexadécimales. `accent` marque le foyer, le tracé et la sélection. `surface` est le fond des blocs. `ink` sur un écran choisit le jeton de lecture. `theme.mode` définit le mode initial. Un écran règle ses colonnes, son espacement, ses marges et son budget de lecture. Les petits écrans se replient sur une colonne. Le poids de la police, les contours et les espacements distinguent les niveaux, sans animation de mise en scène.

## Lire la note et la critique

La doctrine argumentée est dans l’onglet **Doctrine** et dans `doctrine`. L’évaluation exprime le respect d’une hypothèse éditoriale, sans prétendre mesurer la beauté perçue.

| Règle | Mesure et décision |
|---|---|
| Hiérarchie | Une seule accentuation. Chaque foyer manquant ou supplémentaire coûte 45 points sur 100. |
| Densité | Une valeur ou un texte vaut une unité, une trajectoire deux, un relevé une plus ses lignes visibles. Multiplicateurs compact 1,25, normal 1, aéré 0,8. Hors de la fourchette `band`, la pénalité est proportionnelle à l’écart rapporté à la borne franchie. |
| Alignements | Pourcentage de rangées dont la somme des portées égale le nombre de colonnes. Mesure de la grille déclarée avant repli responsive. |
| Rythme vertical | Les deux mesures contrôlées sont le gap et la marge de base des blocs. Chacune vaut la moitié de la note si elle est positive et multiple de `theme.unit`. |
| Contraste | Rapport de luminance sRGB calculé dans les deux thèmes. Le plus faible rapport normalisé fixe la note, plafonnée à 100. Cibles de conception de 4,5 pour le texte et 3 pour les tracés sur la surface des blocs. |
| Sémantique | Pourcentage de blocs dont le composant est autorisé par le rôle. |

Le score global est la moyenne arrondie des six notes. La critique classe les pertes initiales, simule chaque modification sur une copie et retient au plus trois améliorations effectives. Elle montre les mesures et les deux rendus avant application. Les corrections préservent les observations. Une composition conforme peut recevoir zéro proposition.

## Export et composant local

**Exporter** livre la spécification seule ou un projet Vite complet avec le code, le verrou de dépendances, le schéma, les tests et les deux guides. Le ZIP du projet s’ouvre sur la composition choisie. L’onglet Atelier redonne accès à l’édition. Le site ne demande ni clé ni service distant à l’exécution.

L’interface utilise `@blueprint-modular/core@0.4.3`. Le seul composant local est `components/local/EditableBlock.jsx`. Il gère le glisser-déposer des blocs arbitraires et confie tout le contenu affiché à Blueprint. Les fonctions de présentation dans `src` assemblent les composants BPM. Les signatures ont été contrôlées via le connecteur public puis dans les déclarations de la version npm utilisée.

## Vérifier une modification

Lancer `npm test` et `npm run build`. Dans Studio, vérifier les six mesures, comparer la critique, passer en mode sombre puis relire l’écran sur téléphone. Pour retrouver le modèle livré après des essais, ouvrir le projet dans un profil de navigateur neuf.

## Composer librement en JSON

Une section de `shell.views[].sections` peut également être un arbre de composants. Voici une carte dont le contenu suit l’intention en cours. Le moteur résout les liaisons et rend les composants dans leur ordre.

```json
{
  "component": "bpm.card",
  "props": {"title": "Mandat"},
  "children": [
    {"component": "bpm.text", "props": {"children": {"$bind": "intent"}}}
  ]
}
```

Dans un bloc d’écran, ajouter cette même structure dans `node` et reporter son composant racine dans `component`. Les primitives et les noms de props exposés à cette composition se trouvent dans `definitions.node` du schéma. Les liaisons disponibles sont `intent`, `title`, `rows`, `fields`, `source`, `unit`, `last`, `minimum` et `maximum`. Les propriétés requises de la primitive BPM doivent être fournies. Les équivalences de l’éditeur utilisent les huit représentations métier préconfigurées. Les arbres libres servent à enrichir les écrans depuis le JSON.

Le bloc `policy` de la spécification règle les seuils de contraste, la pénalité de hiérarchie, le coût de lecture par rôle et le multiplicateur de chaque densité. Les chiffres du tableau de doctrine correspondent aux valeurs de départ.

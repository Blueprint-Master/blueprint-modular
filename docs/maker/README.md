# Consommer Core depuis un générateur TypeScript

Lot 04 · 15 décembre 2026 · [Choix techniques](decisions.md) · [Mesures locales](verification.json)

Le script `scripts/maker-contract.mjs` examine le paquet installé dans le répertoire courant. Le premier argument permet d'y associer les champs du catalogue Studio de la wheel. La propriété `studio.configurable` signifie uniquement qu'au moins un champ est déclaré. La recette de la version actuelle exige 188 fonctions et 188 liaisons configurables et rejette douze catalogues altérés ou incomplets. Le chargement d'un ancien catalogue partiel reste compatible et conserve le statut non insérable explicite. Le JSON complet décrit les attributs de la forme objet par défaut. Les variantes et les types nommés sont comptés séparément. Les descriptions peuvent être vides. Un défaut null indique une valeur non déduite.

Le relevé `verification.json` est historique. En lot 100, le paquet Core 0.4.3 et le catalogue d'une wheel reconstruite depuis `a7535ba893ef` ont confirmé les 188 liaisons configurables, dont 18 simulations signalées. Par exemple, `skyMap` compose une carte à partir de coordonnées fournies. `syncStatus` expose un état configuré dans une simulation. Cette recette couvre le contrat consommable par un générateur TypeScript. La génération distante de Maker et les services métier demandent des essais distincts.

La CI compare le contrat consommateur du catalogue Studio source à celui de la wheel qu’elle vient d’installer. Depuis la racine du dépôt, après compilation du Core et installation de la wheel, rejouer `python scripts/verify-maker-wheel-contract.py`. Les deux catalogues passent la même recette. Le contrôle échoue si leurs contrats normalisés divergent, même si les deux catalogues sont valides séparément.

## Reproduction du côté consommateur

Utiliser Node 24, Python 3.12 dans un environnement virtuel et Playwright avec Chromium. Depuis la racine du dépôt, après installation des dépendances de la racine et de packages/core avec leurs verrous, construire les deux paquets localement. Le client de la wheel doit être reconstruit avant empaquetage. Les versions restent inchangées.

```bash
set -eu
repo="$PWD"
work=$(mktemp -d)
npm run build --prefix packages/core
npm run gate:types --prefix packages/core
npm run gate:test --prefix packages/core
(cd packages/core && npm pack --pack-destination "$work")
npm ci --prefix bpm/frontend --ignore-scripts
npm run build --prefix bpm/frontend
python scripts/package-python-wheel.py "$work" --revision "$(git rev-parse HEAD)" --check-reproducible
cd "$work"
python -m pip install --no-deps --force-reinstall ./*.whl
python -c 'import bpm,json; print(json.dumps(bpm.studio_catalogue()))' > catalogue.json
npm init -y
npm install --ignore-scripts --legacy-peer-deps ./*.tgz react@19.3.1 react-dom@19.3.1 \
  @types/react@19.3.0 @types/react-dom@19.3.0 typescript@5.9.3 esbuild@0.25.12 \
  @types/leaflet@1.9.21 leaflet@1.9.4 react-leaflet@5.0.0
node "$repo/scripts/maker-contract.mjs" catalogue.json > contract.json
node "$repo/scripts/verify-maker-contract.mjs" catalogue.json
node "$repo/scripts/maker/prepare.mjs" catalogue.json
node_modules/.bin/tsc
node bundle.mjs
python browser.py
python "$repo/scripts/verify-explorer-wheel.py"
MODULAR_TEST_CHROMIUM=/chemin/vers/chromium python "$repo/scripts/verify-maker-sky-exports.py" "$work/sky"
```

Le script prepare crée ses fichiers une seule fois dans un dossier vide de ces fichiers. Le test public utilise sa propre liste de symboles. Sept appels invalides doivent rester refusés par TypeScript. Le chemin de type Leaflet du banc est spécifique aux versions testées. La résolution sans ce réglage reste à corriger. Les essais navigateur utilisent le Chromium de Playwright ou celui indiqué par `MODULAR_TEST_CHROMIUM`. Pour garder les captures du second test, donner à `MODULAR_EXPLORER_PROOFS` le chemin d'un dossier existant.

La recette SkyMap utilise le navigateur indiqué, hors ligne. Elle contrôle une sélection au clavier dans le ZIP extrait et l'HTML autonome à 390 et 1440 px, pour les quatre formats, ainsi que deux refus de coordonnées par format.

## Vérifier l’installation d’une application générée

Utiliser le `package.json` émis pour l’application. Si sa livraison ne comprend pas de verrou, en résoudre un une fois avec `npm install --package-lock-only --ignore-scripts` et le conserver avec la preuve. Installer avec `npm ci --ignore-scripts` dans une copie de recette. Passer au vérificateur l’empreinte attendue de `dist/index.mjs`, d’un octet NUL et de `dist/style.css`, issue du contrat Maker ou du paquet candidat conservé.

```bash
node scripts/maker/verify-installed-runtime.mjs "$application" "$core_dist_sha256"
```

Le champ `npmLockfile` identifie le verrou contrôlé. Dans la racine de l’application, `npm-shrinkwrap.json` prime sur `package-lock.json`, selon la [règle de npm](https://docs.npmjs.com/cli/v11/configuring-npm/npm-shrinkwrap-json/). Une erreur dans le verrou prioritaire interrompt la qualification.

Le rapport contrôle les versions locales de Core, React, React DOM, Next et TypeScript face au manifeste et au verrou. Il vérifie d’où React DOM charge React et scheduler. La résolution hors de l’installation de l’application et deux installations de React sont des erreurs. Pour une comparaison à verrou constant, remplacer uniquement les fichiers du paquet Core dans une copie isolée et exécuter le contrôle avec l’empreinte du candidat. Le candidat doit avoir la version attendue par le manifeste.

Les manifestes capturés pour deux cas Maker indiquent React et React DOM 19.0.1, TypeScript 5.7.3 et Next 15.5.9. La version utilisée pour développer Maker peut différer. Le rapport identifie un environnement de recette et les deux fichiers Core du contrat. Pour qualifier une application, il faut aussi compiler ses sources, vérifier son rendu et conserver les résultats associés.

## Utilisation Python

```python
import bpm

rows = [{"ville": "Lille", "volume": 0}, {"ville": "Nantes", "volume": 12.5}]
cols = [{"key": "ville", "label": "Ville", "type": "string"},
        {"key": "volume", "label": "Volume", "type": "number"}]
bpm.data_explorer(rows, mode="analytics", columns=cols)
bpm.data_explorer(rows, page_size=1, exportable=True)
```

En mode analytique, essayer `0`, `12,5` puis `0:13`. Les valeurs texte sont comparées à l'identique. Les colonnes de date attendent AAAA-MM-JJ et les énumérations une liste enumValues. Le mode classique accepte text, number, date et badge. Déclarer explicitement les colonnes pour limiter les champs transmis au navigateur. Les options de la méthode Python couvrent un sous-ensemble des capacités React.

Les tests Chromium portent sur quatre largeurs de fenêtre. La démonstration Lisbonne utilise des valeurs fictives, simule un refus de copie et fonctionne hors ligne. Les tests de la wheel utilisent un serveur local. Aucun test matériel, service distant ou déploiement n'est inclus.


## Vérifier les valeurs calculées dans un tableau

Le vérificateur de navigateur sert un HTML autonome sur une boucle locale et fournit les lignes de recette à l’URL indiquée dans la fixture. La fixture fixe le titre des colonnes et le texte attendu de chaque cellule avant le test. Le rapport compare les lignes par libellé à 390 et 1440 px. Un zéro et une cellule indisponible sont contrôlés séparément. Utiliser une fixture dont les libellés de ligne sont uniques. Le script exige une réponse HTTP réussie de la source de recette et bloque les requêtes vers l’extérieur.

```bash
MODULAR_TEST_CHROMIUM=/chemin/vers/chromium python3 -I scripts/maker/verify-table-cells.py \
  scripts/maker/fixtures/calculated-table.html scripts/maker/fixtures/calculated-table.json
```

Le témoin fourni vérifie la recette elle-même. Pour vérifier une vue issue d’un ZIP Maker, monter la vue et le paquet Core réellement installé dans un HTML de recette et fournir des données isolées à sa route de lecture. La preuve porte alors sur les données attendues et les cellules effectivement rendues. Les contrôles de génération, d’authentification, de base et de déploiement ont leur propre recette.

### Vérifier une vue avec une session Maker locale

Après avoir lancé le ZIP généré sur une base de recette isolée et créé son compte de test, exporter `MODULAR_TEST_USERNAME` et `MODULAR_TEST_PASSWORD` dans le shell de recette. Ces valeurs restent dans le processus. Ouvrir la vue par sa route complète et fournir les valeurs attendues sous forme de fixture.

```sh
python scripts/maker/verify-table-cells.py 'http://127.0.0.1:3000/?section=example' fixture.json --authenticated --evidence captures
```

La recette vérifie le refus de lecture sans session, envoie le vrai formulaire de connexion dans Chromium, confirme la session, puis lit les cellules après les réponses métier. Le trafic est limité au serveur de boucle locale. Le rapport contient les statuts HTTP et les cellules, avec des captures facultatives à 390 et 1440 px. La fixture fixe les deux titres de colonnes, l’endpoint de lecture et les valeurs attendues. Les lignes sont chargées depuis la base de recette déjà initialisée.

### Vérifier le contrat d’indisponibilité d’une liste générée

Dans un ZIP Maker, le contrôle suivant cherche la route GET et la vue qui la lit. Il vérifie ensemble la réponse `503 DATA_UNAVAILABLE` avec référence, l’état d’erreur et le réessai dans la vue. La commande par défaut exige le contrat des deux côtés. Les options `legacy`, `server-only` et `view-only` servent aux témoins de comparaison.

```sh
python scripts/maker/verify-list-archive.py application.zip records RecordsView
```

Cette inspection qualifie la structure générée. Rejouer la vue avec le compte de recette et une base jetable pour vérifier les comportements. Distinguer une liste vide avec une base disponible, l’arrêt de la base et la récupération après réessai.

La recette authentifiée accepte aussi une section `api` facultative. Elle compare les valeurs JSON des réponses GET réellement observées pour les lignes choisies. Utiliser `rowKey` pour l’identifiant lisible, `valueKey` pour le champ et `expected` pour les valeurs scalaires attendues par ligne. Le champ absent et le `null` explicite sont vérifiés séparément. Le booléen `false` reste distinct du nombre `0`. Seules les cellules ciblées et les statuts figurent dans le rapport.

Pour une vue de tableau de bord authentifiée, fournir `endpoint` et un bloc `dashboard` à la place du contrat de tableau. Dans `dashboard.expected`, spécifier les champs numériques ou nuls du GET. Dans `dashboard.cards`, associer le libellé visible de chaque carte BPM à son champ `key` et au texte attendu `value`. Le rapport vérifie séparément le rendu et le JSON réellement reçu. Un champ absent, un zéro et un null explicite donnent des résultats distincts.

Pour une vue authentifiée alimentée par une liste JSON et sans tableau HTML, fournir `listView` à la place du contrat de tableau. `listView.cards` associe des libellés de cartes aux textes attendus. `listView.ready` désigne une carte et sa valeur stable après chargement, avec les clés `label` et `value`. Les contrôles facultatifs `textChecks` associent un nom à un `selector` et à la liste ordonnée de textes attendus dans `values`. Une liste vide vérifie l'absence de correspondance. Le bloc `api` vérifie les lignes réellement reçues, avec les mêmes règles pour le zéro et le null.

Un contrat `dashboard.collections` peut aussi vérifier les listes imbriquées dans le même GET. Pour chaque clé du JSON, renseigner `rowKey` (le champ du libellé unique), `order` (les libellés attendus dans l’ordre exact) et `fields` (pour chaque champ, la valeur scalaire attendue par libellé). Le rapport contrôle séparément l’ordre et la présence de chaque champ, avec les mêmes distinctions entre absence, null explicite et zéro.

Pour comparer une liste à la fiche servie par le même export, ajouter `api.details` à une recette authentifiée. `ids` associe des libellés de `api.expected` aux identifiants de recette. `missingId` est un identifiant distinct qui doit rendre 404 après connexion. L'option `compareSiblingFields` vérifie l'égalité du reste de la réponse avec la ligne de la liste quand les deux routes sont censées partager le même format. Chaque fiche est lue en GET et son identifiant est vérifié.

In an authenticated detail recipe, optional `api.details.allowedMethods` declares the exact `list` and `detail` method sets. The checker requests OPTIONS on those two URLs and verifies a 204 and the Allow header. The request uses the logged-in page, claims no write permissions, and sends no mutation.


## Comparer les effets observés d’une correction

Figer les attentes avant le test. Le contrat JSON contient une liste d’essais identifiés par `width` et `firstGesture`. Chaque essai contient des `checks` identifiés par `phase`. Pour chaque phase, déclarer les champs utiles au verdict, par exemple `patchRequests`, `statuses`, `stored`, `rendered`, `detailValue` et `visibleError`. Collecter ces faits depuis l’interface, la réponse après rechargement et le stockage d’une instance de recette jetable.

```sh
python scripts/maker/verify-write-effects.py contrat.json recette-*.json
```

Le script compare les faits exigés et signale leurs écarts, même si les comptes rendus déclarent le scénario réussi. Les essais ou phases manquants, surnuméraires ou répétés interrompent la vérification. La comparaison distingue une valeur nulle, un zéro numérique, un booléen et une chaîne. Le script ne lance aucune écriture.

Pour une création, ajouter au besoin `"sameIdentity": ["responseId", "storedId", "detailId"]` à la phase. Les champs observés doivent désigner le même identifiant non vide. Le contrat peut rester figé avant la génération de cet identifiant.

Après un échec réversible, `"unchangedFrom": {"phase": "deleted", "fields": ["snapshot"]}` compare les faits observés à une phase précédente du même essai. Les deux observations doivent contenir chaque champ comparé. Les valeurs dynamiques, par exemple la date de suppression, sont capturées dans la première phase.

### Recette d’une lecture partielle après restauration

Figer les attentes par phase. Pendant la panne, observer séparément l’alerte, la ligne affichée d’après la dernière lecture confirmée et l’absence de la ligne dont la restauration est confirmée. Comparer les enregistrements hors restauration à leur état précédent avec `unchangedFrom`. Vérifier ensuite que la relance réussie confirme les deux résultats et enlève l’alerte. Compter les écritures métier sur toute la séquence pour détecter un POST répété pendant la relance des lectures.

### Paramètres sur écran étroit

`python scripts/maker/verify-settings-viewport.py` vérifie la grille de recette dans Chromium hors réseau à 320, 390, 768 et 1 440 px. Deux déformations contrôlées vérifient que le diagnostic détecte séparément une carte trop large et une commande qui dépasse sa carte. Le module `viewport_geometry.py` peut aussi mesurer la grille de l’application générée en passant au navigateur son élément `[data-bpm-settings-grid]`.

### Reçu d’import et effet enregistré

Pour une recette locale d’import, déclarer séparément les faits observables de l’interface et les effets lus en base. Un POST qui a réussi côté serveur peut produire un reçu illisible dans le navigateur. Le test doit alors établir la ligne enregistrée, l’incertitude visible et l’absence de renvoi automatique. Un refus définitif doit préserver les lignes précédentes et effacer le message de succès de l’essai précédent.

Pour une trace GPX discontinue, préparer un fichier où les segments sont éloignés dans le temps et dans l’espace. Figer la distance et la durée attendues à partir des intervalles observés à l’intérieur des segments. Le reçu, le titre et les valeurs effectivement inscrites en base doivent tous correspondre. Une autre trace où une coordonnée ou l’ordre des heures est invalide permet de vérifier le refus et de comparer la base à son état précédent. Garder un témoin continu et un témoin CSV. La définition des segments figure dans le [schéma GPX 1.1](https://www.topografix.com/GPX/1/1/#type_trksegType).


Pour une vitesse dérivée de mesures GPX, vérifier séparément la valeur stockée, la liste et la fiche. Un petit arc non nul détecte une distance arrondie à zéro avant le calcul. Un trajet sous la durée minimale déclarée peut conserver ses mesures alors que la vitesse s’abstient. Le protocole doit distinguer cette abstention de la vitesse zéro et comparer les trois surfaces à une référence en unités explicites.

Pour une application authentifiée, distinguer la visibilité du bouton d’import et l’autorisation serveur. Rejouer une session en attente, une vérification qui échoue puis réussit, un invité et un utilisateur qui peut écrire. Pour l’invité, vérifier la lecture, le refus serveur et la conservation des données. Rejouer le même import avec les rôles inscriptibles.

Pour les exports de jeux de données dans les paramètres, vérifier un statut HTTP d’erreur, une réponse illisible et un objet d’erreur reçu avec HTTP 200. Chaque refus doit expliquer l’échec sans créer de fichier. Rejouer l’export avec une liste valide, puis avec une liste vide, et comparer les octets au témoin.

### Modifier une date et une heure

Vérifier ensemble l’heure visible dans le fuseau de l’application, l’instant envoyé et l’instant relu en base. Une édition d’un autre champ doit garder les secondes du départ initial. Lors d’un changement d’heure, vérifier que les heures sans instant correspondant ou avec deux instants possibles sont signalées avant envoi et que la valeur persistée reste identique.

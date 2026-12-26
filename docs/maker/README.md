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

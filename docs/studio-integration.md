# Studio 2.5 dans Blueprint Modular

Cette intégration cible master. Le code de Studio figure dans le dossier studio. Les modifications communes doivent partir de cette source. La copie de travail privée peut inclure des polices supplémentaires. Ne pas copier ce fichier de polices dans la distribution publique.

## Contrat commun

La vitrine conserve la galerie et la documentation. Le lien Ouvrir Studio cible https://app.blueprint-modular.com/studio. L’ancien tableau de bord reste accessible. Les projets sont conservés dans le navigateur, par origine. Avant une migration depuis une autre adresse, exporter le projet JSON et le réimporter. Vérifier les polices si le projet utilise une famille privée. Le service ne crée pas de compte et ne synchronise pas les projets entre appareils.

Le chemin /studio?assistant=1 ouvre la composition assistée. Les données de /atelier/catalogue.json et les outils MCP prepare_screen et check_screen proviennent du même module studio/src/bridge.js. Les six outils HTTP sont en lecture seule. La compilation et le serveur MCP local restent disponibles dans l’export de Studio. Les avertissements sur les valeurs d’exemple et les services à raccorder doivent rester visibles même quand le plan passe les contrôles de structure.

**Couverture exécutable : 188/188 · 167 Essentials · 16 Portable · 5 Artifact.** Cette partition est exclusive : chaque référence Core possède une seule route React publique et compose sur site, app, desktop et extension. Elle atteste le rendu déterministe des données fournies, pas une capacité métier distante. Les comptages inférieurs conservés plus bas documentent des lots intermédiaires historiques et ne décrivent pas la tête candidate actuelle.

## Exemples et données

La vitrine, le catalogue et les fiches publiques utilisent la charte de studio/src/foundation.css. La galerie /galerie partage les 35 plans de studio/src/showcases.js avec /studio?examples=1. Les fiches décrivent une interaction de chaque produit, avec des données de démonstration. La route /studio?showcase=memomaki ouvre le rendu isolé. La route /studio?model=memomaki propose une copie après confirmation. Chaque plan est également disponible dans /atelier/examples.json avec sa limite fonctionnelle. Le manifeste /atelier/release.json donne le nombre et l’empreinte SHA-256 de ces exemples.

L’onglet Données utilise le projet courant et le même historique que Composer. Accès direct par /studio#donnees. L’ancien écran autonome reste accessible via #analyse.

## Compilation et vérification

Utiliser Node 22.12 ou ultérieur et les prérequis du projet Next. Depuis la racine du dépôt, après installation des dépendances du projet, exécuter les commandes suivantes.

```sh
(cd packages/core && npm ci --ignore-scripts && npm run build)
npm run build -- --webpack
npm test -- tests/studio-bridge.test.ts tests/mcp-*.test.ts
```

Le script de construction de Studio prépare une copie temporaire, dérive un paquet allégé du Core local et contrôle la version et les 188 identifiants. Il exclut uniquement les objets 3D optionnels des ressources du paquet. Le manifeste /atelier/release.json donne les versions et deux empreintes SHA-256. Les fichiers d’exécution sont publiés sous public/atelier. Vérifier que le proxy sert ce répertoire depuis le même déploiement que /studio et /api/mcp, y compris les fichiers JSON et les ressources JS avec empreinte.

Pour vérifier un serveur local démarré sur le port 3117, utiliser `node scripts/verify-studio.mjs http://127.0.0.1:3117`. Après revue, fusion et déploiement sur bpm-prod, lancer `node scripts/verify-studio.mjs` sans argument. Ce second contrôle contacte la vitrine, l’application et le service MCP. Une validation locale ne garantit pas leur configuration en production. En cas d’échec, conserver le déploiement précédent ou restaurer sa révision. Conserver les projets locaux et les fichiers JSON.

## Android

L’APK historique lance https://blueprint-modular.com/dashboard. Si le navigateur expose le référent android-app du paquet attendu, la page rejoint Studio. Sinon, le tableau de bord conserve les liens Studio et Studio IA. Le test doit couvrir les deux cas, le retour système, le clavier, les téléchargements, les zones réservées et la conservation des données.

```sh
ANDROID_BUILD_TOOLS=/chemin/vers/build-tools/36.1.0 node scripts/check-studio-android.mjs /chemin/vers/application.apk
```

Le contrôle lit le certificat, le paquet, les versions et le lien de lancement. Il ne signe rien. Le fichier du dépôt doit correspondre à l’APK inspectée. Ne pas lancer le workflow historique pour produire une livraison BEAM. Une nouvelle livraison requiert la qualification du circuit de signature, la vérification du code disponible et le reçu indépendant sur builds.

## Python et Studio

Construire la wheel depuis la racine du dépôt sous Linux, avec Node 22.12 ou plus récent et Python 3.12 dans un environnement virtuel vide. Le frontend utilise la configuration PostCSS de la racine. Le script reconstruit Core, le client React et les ressources du moteur de plans. Ne pas empaqueter directement la copie historique de bpm/static présente dans Git.

```bash
bash scripts/build-python-runtime.sh
out="$(mktemp -d)"
python scripts/package-python-wheel.py "$out"
python -m pip install --no-deps "$out"/*.whl
python -m pip install playwright
export MODULAR_TEST_CHROMIUM=/chemin/vers/chromium
python scripts/verify-studio-wheel.py
python scripts/verify-skeleton-wheel.py
```

Placer cet exemple dans un fichier app.py hors du dépôt, puis exécuter `bpm run app.py` dans le même environnement virtuel. Utiliser le serveur local par défaut avec BPM_SERVER_URL non défini. L’aperçu fonctionne sans Node sur le poste de lecture. Le serveur transfère un plan JSON au navigateur. Les interactions de l’écran restent locales et ne modifient pas l’état Python. Un changement du plan réinitialise son aperçu.

```python
import bpm

plan = {
    "target": "app",
    "title": "Mon trajet",
    "components": [
        {"name": "bpm.autocomplete", "fields": {
            "title": "Gare de départ", "lines": "Paris\nLille\nLyon"
        }},
        {"name": "bpm.text", "fields": {"body": "Choisissez une gare."}},
    ],
}
bpm.studio_screen(plan)
```

La commande suivante est un script Python distinct à exécuter une seule fois dans le dossier du fichier app.py. Les deux écritures utilisent des noms de sortie libres. Ne pas ajouter de compilation à chaque interrogation du serveur.

```python
from app import plan
import bpm
from pathlib import Path

report = bpm.studio_check(plan)
print(report["items"])
for fmt in ("html", "zip"):
    with Path("trajet." + fmt).open("xb") as output:
        output.write(bpm.studio_export(plan, format=fmt))
```

- `studio_catalogue()` renvoie une copie du registre local. Vérifier `insertable` avant tout assemblage. Les exemples implicites sont listés dans `defaults` et les simulations portent `sampleOnly`.
- `studio_check` et `studio_export` demandent Node 22.12 ou ultérieur dans le PATH. Ils utilisent le moteur local de la wheel. Aucun serveur, paquet npm additionnel ou modèle distant requis. Une erreur de plan lève ValueError. Une ressource manquante ou un moteur indisponible lève RuntimeError.
- Les plans transportent uniquement target, title et components. Le HTML est autonome. L’archive ZIP correspond au support site, app, desktop ou extension. Le projet JSON de Studio avec ses couleurs et ses pages est un autre format.
- `bpm.write` conserve le texte littéral. Utiliser `bpm.markdown` pour la mise en forme. Les balises HTML brutes ne constituent plus un mécanisme de présentation dans ces deux composants du client React.

## Vérifier l’insertion et les actions

Depuis la racine du dépôt, après avoir construit Core et installé Playwright avec Chromium, générer l’éditeur puis contrôler la bibliothèque. La seconde commande sert le produit sur le seul hôte de bouclage et ouvre les formats de fenêtre mobile et ordinateur.

```bash
MODULAR_VERIFY_EXPORTS=1 node scripts/build-studio.mjs
python scripts/verify-studio-insertions.py > insertions.json
```

Depuis un répertoire extérieur au dépôt avec la wheel reconstruite et installée, lancer les deux vérifications suivantes en adaptant les chemins. Les répertoires de sortie sont à réserver à ces essais. Si Chromium se trouve ailleurs, définir MODULAR_TEST_CHROMIUM avec son chemin.

```bash
mkdir -p proofs actions
MODULAR_PROOFS=proofs python /chemin/depot/scripts/verify-studio-wheel.py
MODULAR_ACTION_PROOFS=actions python /chemin/depot/scripts/verify-studio-actions.py
```

Le second essai vérifie les dix composants de titre, de structure et d’action. Ouvrir actions/app/plan.json pour réutiliser l’exemple avec Studio. La confirmation ne déclenche aucun service. Le bouton affiche et masque un texte. Les plans prévoient un contenu textuel pour les colonnes et la grille. Une liste défilante accepte une entrée par ligne. Le champ numérique de chaque bloc est documenté dans Studio.

### Éditeurs et exploration locale

Les adaptateurs `bpm.jsonEditor`, `bpm.codeEditor`, `bpm.masterDetail` et `bpm.filterPanel` utilisent les composants Core réels. JSON initial valide ; le code reste du texte, jamais exécuté. Les vues liste/détail et catalogue filtrable acceptent 1 à 100 lignes `Nom | Description` / `Nom | Catégorie` sans doublon de nom ; chaque cellule est limitée à 200 caractères, les catégories à douze. Les modifications, recherches et filtres sont des états de la vue ; ils ne changent ni les données de projet ni un service distant. Les contrôles utilisent les mêmes adaptateurs lors de l'insertion et de l'export. Le total attendu passe à 104/188 liaisons et 143 blocs du kit ; la recette complète de distribution reste un critère de validation.

### Relevés déclarés et légendes

Ce lot porte le catalogue à 108 liaisons pour 147 blocs. Chaque entrée propose un titre et un champ textuel. Le contrôle de plan précède le rendu sur les quatre supports. Une mesure déclarée ne prouve ni son origine ni sa fraîcheur.

- `bpm.machineStatus` utilise `body` parmi running, idle, fault et unknown. Un état inconnu reste explicite.
- `bpm.sensorGrid` accepte de 1 à 12 lignes `Nom | Valeur | Unité | État`. Les états ok, warning et error exigent une décimale signée ou non, 12 chiffres entiers et 8 décimales au maximum, point ou virgule. Pour offline, écrire — comme valeur. L’unité est limitée à 24 caractères. Les valeurs sont conservées sous forme de texte. Les deux états déclaratifs sont marqués sampleOnly. Aucun seuil, diagnostic, automate ou flux réseau.
- `bpm.mapLegend` accepte de 1 à 20 lignes `Nom | #RRGGBB | Forme` avec point, line ou area. Légende libre, sans synchronisation avec une carte.
- `bpm.treemap` accepte de 2 à 10 lignes `Nom | Quantité`. Utiliser des entiers de 1 à 1 000 000, chaque part valant au moins 5 % du total. Ce sous-ensemble vise les répartitions simples. Les numéros relient les rectangles à une liste complète. Les valeurs exactes restent lisibles même si le moteur ne dessine pas un numéro dans une cellule étroite.

Dans les trois listes, les noms doivent être uniques sans distinction de casse et limités à 64 caractères. Les essais gelés dans studio/tests/readings.json sont des régressions ciblées. Sur la wheel antérieure, les 24 plans valides sur 88 étaient refusés faute de liaison. Un contrôle de simple présence laissait passer les 64 invalides. Ces répétitions par cible ne constituent pas une mesure de la qualité d’une IA.

Depuis un environnement Python utilisant la wheel installée, avec Playwright, Chromium et Node, lancer `python scripts/verify-studio-readings.py /tmp/recette`. Ajouter `--historical` pour relever les refus sur le témoin. Le navigateur travaille hors ligne sur les quatre ZIP.

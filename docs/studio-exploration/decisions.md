# Recette des insertions et des exports

## D61 · Comparer les identités affichées et les blocs insérés

Sur 347a889, le script de recette s'arrête sur le nombre historique de 100
avant même d'ouvrir Studio. La bibliothèque fournit 143 entrées dont
104 correspondent au registre Core. Contrôler la liste exacte des références
dans la palette, sa concordance avec catalogue.json et release.json, puis la
classe du bloc sélectionné. Vérifier aussi le marqueur de rendu des 83 blocs
Essentials. Les 21 autres utilisent un rendu distinct, dont metrics pour metricRow.
Un bloc non vide à lui seul pourrait masquer une substitution.

Chromium a cessé de répondre pendant deux essais avec rechargements successifs.
Les insertions sont désormais isolées dans des contextes neufs, refermés après
chaque essai. La persistance fait l'objet d'un contrôle distinct. Le scénario
d'édition du titre couvre les dix contrôles historiques et les quatre ajouts.
Le total du registre ne mesure aucune capacité métier.

## D62 · Vérifier les effets locaux après export depuis la wheel

Sur une installation isolée, utiliser des valeurs absentes des exemples.
Rechercher une entrée et lire son détail. Combiner catégorie et texte avec
zéro puis un résultat, réinitialiser et retrouver les trois entrées. Conserver
le texte modifié du code pendant le rejet d'un JSON tronqué puis sa correction
avec une valeur zéro et son formatage. Refuser toute requête HTTP et vérifier
l'absence de débordement horizontal du document. Aucune exécution de code,
source métier ou synchronisation distante n'est attendue.

### Reproduction

Après construction de Core et installation des dépendances verrouillées,
avec Playwright, Chromium et une wheel fraîche de la même révision installée
dans un environnement Python isolé, lancer depuis la racine

```sh
node scripts/build-studio.mjs
python scripts/verify-studio-insertions.py >insertions.json
python scripts/verify-studio-persistence.py
MODULAR_EXPLORATION_PROOFS="$PWD/exports-test" python scripts/verify-studio-exploration.py
```

Définir MODULAR_TEST_CHROMIUM si le navigateur n'est pas installé par Playwright.
Utiliser un dossier de sortie neuf. Les livrables d'essai restent locaux.

### Résultats sur 347a889 avec ces scripts

- 208 insertions dans l'éditeur construit, 104 par largeur à 390 et 1440 px.
  Les 28 changements de titre sont visibles dans l'aperçu. Le test de
  persistance a passé ses cinq scénarios.
- 16 parcours de quatre contrôles dans des fichiers exportés, site, application,
  bureau et extension à 320, 390, 1024 et 1440 px. La wheel du contrôle de la
  PR 326 provient de l'artefact 16887368412 du run 49556339205.
- Le test général de cette wheel a vérifié 1 664 présences de blocs sur 112
  rendus. Ce dernier contrôle ne simule pas chaque interaction. Les onze
  exemples restent identifiés et syncStatus demeure sans paramètre.
- Contrôles sur Chromium local, hors ligne pour les exports. Aucun test de
  matériel ni d'installation native. Les résultats restent à reproduire
  après tout changement de base.

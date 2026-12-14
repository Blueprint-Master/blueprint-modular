# Une brique, quatre hôtes

Ouvrir `Modular-0.4.3.html` dans le téléchargement pour parcourir le registre complet, puis essayer les seize commandes. Les exemples sont locaux. La synchronisation, les versions et l’annulation manipulent des données fictives. Ne jamais saisir de vrai mot de passe dans une démonstration.

## Construction

Dans le dépôt, construire Core 0.4.3 puis préparer le consommateur autonome. Le paquet n’a pas à être publié sur npm.

```sh
cd packages/core
npm ci
npm run build
npm pack --ignore-scripts --pack-destination ../../examples/portable
cd ../../examples/portable
cp ../../packages/core/gate/fixtures.ts .
npm install --ignore-scripts
node build.mjs
```

Le téléchargement fournit déjà les ressources compilées, fixtures, tarball et verrou npm. Dans ce cas, démarrer directement par `npm ci --ignore-scripts` puis `node build.mjs`. Une nouvelle construction du tarball peut modifier son empreinte. Régénérer le verrou depuis la nouvelle archive avant de la tester.

| Cible | Essai | Limite |
| --- | --- | --- |
| Site | Servir le répertoire site en HTTP local | Pas de service de comptes |
| Local | Ouvrir desktop/index.html dans un navigateur | Pas de logiciel natif Windows ou macOS |
| Chrome | Charger le dossier extension en mode développeur puis ouvrir l’action | Manifest V3, sans autorisation supplémentaire |
| Android | Compiler la sonde de test avec ses assets, sans réseau ni pont JavaScript | WebView à jour avec prise en charge de dialog et des polices variables |

Le JavaScript, les styles, la police DM Sans, le document, les licences et le test sont copiés à l’identique. Le manifeste ne remplace pas un contrôle de provenance. Comparer les empreintes avec la distribution de référence. L’accès au presse-papiers relève de chaque hôte. Le test simule un refus et vérifie que le composant n’annonce pas de réussite. En utilisation normale, seul le geste de copie déclenche une écriture du texte fictif.

## Rejouer les contrôles

Utiliser Python 3, Playwright, Pillow et Chrome for Testing installé (variable CHROME pointant sur l’exécutable). Exécuter les scripts dans ce dossier.

```sh
node audit.mjs
python audit.py
python states.py
python proof.py
python report.py
python test_report.py
```

- `audit.py` isole les 188 exemples minimaux, bloque les requêtes HTTP externes, relève les erreurs JavaScript et le débordement horizontal du document, puis exécute axe-core sur le conteneur de chaque exemple. Les superpositions détachées du conteneur, les données distantes, les transitions longues et les écrans vides doivent être testés à part. Les éléments masqués au repos ne sont pas déclarés validés. Les règles incomplètes sont conservées pour examen.
- `states.py` ouvre la palette de commandes, active le parcours guidé et simule le passage hors ligne puis le retour du réseau. Les trois contrôles masqués au repos sont ainsi testés une deuxième fois en situation.
- `proof.py` vérifie les empreintes puis les actions et les captures intégrales à 320, 384, 768 et 1 280 pixels. Par défaut, il exige le contexte chrome-extension et lit le manifeste de l’extension chargée. La variable POPUP_FIXTURE=1 permet un contrôle séparé du fichier de popup sous sa politique de scripts. Cette exécution reste explicitement identifiée et ne vaut pas installation. Aucune capture entre deux hôtes ne constitue à elle seule une référence graphique validée.
- Installer la sonde uniquement sur un émulateur de test indépendant. Le script Android construit un APK non signé pour instrumentation. Utiliser une signature de développement temporaire locale, jamais une signature de produit. Lancer `adb shell am start -n org.blueprint.modular.probe/.ProbeActivity --ez check true` et relever la ligne `MODULAR_QA PASS 24` dans `adb logcat -s ModularTest:I`. Le résultat Android est séparé du rapport Chrome.
- Les exemples n’autorisent aucun changement de version dans un produit existant. Avant mise à jour, comparer aussi avec les captures approuvées du produit et éprouver retour système, clavier, lecteur d’écran, zoom, densité et permissions sur les appareils visés.

## Règles d’admission

| Niveau | Exigence | Refus de promotion |
| --- | --- | --- |
| Inventorié | Un besoin distinct, un nom, des paramètres typés, un exemple, une notice FR/EN pour les textes fournis par la brique | Doublon cosmétique ou contrat incomplet |
| Testé | Interactions nominales, erreurs, absence de données, limites, focus, clavier, démontage, contraste et taille de cible selon le besoin | Toute régression ou état non défini |
| Comparé | Même module, version, identité, police, scénario et mesures sur chaque hôte revendiqué | Écart inexpliqué ou plateforme simulée |
| Approuvé | Comparaison à une référence visuelle acceptée, gestes, zoom, lecteurs d’écran et appareil physique pour Android | Preuve manquante ou risque de perte de données |

Une modification d’une dépendance, de l’identité ou de la police invalide les preuves visuelles concernées. Les contrôles de présence et de montage restent des contrôles de base.

Les prochains lots se choisissent en fonction de besoins rencontrés dans plusieurs produits. Priorité aux états de réseau et de reprise, au partage et aux documents, puis aux gestes tactiles, à la navigation et à la typographie. Vérifier les briques existantes avant d’en créer une. Un sélecteur qui manque d’un état erreur se corrige à la source.

## Contrôle de promotion

Lancer `python verify.py --assets` pour contrôler un kit d’essai, puis `python verify.py sonde.apk journal-android.log` pour exiger les quatre environnements. Le second contrôle échoue si le navigateur n’a fait qu’ouvrir le fichier de popup. Utiliser un journal neuf lié à cette compilation. Le contrôle n’atteste ni l’origine cryptographique de ce journal ni un essai sur appareil physique. Une version en attente reste candidate.

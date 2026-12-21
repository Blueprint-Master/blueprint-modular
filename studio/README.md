# .modular Studio 2.5

[Guide de recherche et de composition pour les assistants](GUIDE-IA.md) · 188 fiches, 139 blocs Studio et 100 liaisons directes. Voir [decisions.md](decisions.md).

## Un écran en trois fiches

Ouvrir Avec une IA en haut de Studio ou presser Ctrl ou Cmd + K. Sur téléphone, toucher IA en bas. Choisir Application puis Révision et copier les fiches. Objectif à donner à l’assistant avec le fichier joint.

> Prépare un écran intitulé Le ciel du soir. Demande pourquoi le ciel rougit au coucher du soleil, donne une réponse exacte en deux phrases, puis propose deux points à vérifier et un espace pour reformuler. Utilise les trois composants proposés dans leur ordre. Renvoie uniquement le plan JSON selon example. Remplace tous les exemples.

Coller le plan et le vérifier. Tester le résultat dans l’aperçu, examiner les valeurs d’exemple restantes, corriger ou ouvrir en nouveau projet. Si l’ordre diffère de la demande, le parcours ciblé arrête la composition. Effacer les besoins uniquement pour examiner volontairement une autre sélection. Si un composant est à arbitrer, il reste possible de le travailler manuellement dans la bibliothèque.

Pour un agent, commencer par prepare_screen avec target et intents. Si example est nul, traiter les étapes en attente. Sinon, remplir le plan à partir des champs de controls. Appeler check_screen avec l’objet plan. Relire defaults, limits et review avant de rendre le JSON du plan. Le serveur local permet aussi compose_project et audit_project. Les commandes suivantes fonctionnent dans tools avec Node 22.12 ou ultérieur.

```sh
node modular.mjs prepare app "Question avant la réponse" "Liste à cocher" bpm.textarea
node modular.mjs check exemple.json
```

Utiliser des données fictives. Pour transmettre les fiches, copier ou télécharger le JSON dédié. Le ZIP complet exporté depuis un projet peut contenir le projet lui-même et ses ressources. Le serveur distant requiert le déploiement de la version 1.2 du connecteur. La version locale fonctionne indépendamment.

## Composer sans installer de serveur

1. Choisir le format du projet dans Paramètres. Ouvrir Bibliothèque puis Avec une IA. Télécharger les fiches du format choisi. Le dossier tools en contient également une copie pour chaque format.
2. Joindre le fichier Modular-IA du format choisi à son assistant. Demander par exemple « Crée un écran de révision qui affiche une question, révèle la réponse sur demande et permet de cocher deux notions à revoir. Rends uniquement le plan JSON selon le fichier joint. »
3. Coller le plan dans le même onglet et choisir Vérifier le plan. Examiner les noms des composants, les avertissements et les exemples. Choisir Ouvrir en nouveau projet pour conserver l’original. Si le besoin dépasse les composants disponibles, distinguer la partie réalisable des branchements à prévoir.
4. Vérifier les contenus dans Bloc, puis utiliser Contrôle et lancer l’aperçu. Une saisie dans l’aperçu reste temporaire. Télécharger le projet pour conserver les modifications de l’éditeur.

Le bouton Essayer un exemple permet de tester tout ce parcours sans assistant. Pour insérer un groupe dans le projet courant, ouvrir Bibliothèque puis Assemblages. Les six ensembles sont également accessibles par la commande `node modular.mjs recipes` et l’outil MCP `list_recipes`.

Le fichier catalogue-ia.json couvre les 188 références Core et chacune possède une route React publique vérifiée sur les quatre supports. **Couverture exécutable : 188/188 · 167 Essentials · 16 Portable · 5 Artifact.** `insertable` atteste une composition et un rendu déterministes à partir des données locales fournies ; il ne prouve ni branchement métier, ni réseau, ni persistance. Les fiches `sampleOnly` restent des simulations explicitement signalées.

Ouvrir le menu de projet en haut à gauche. Choisir un modèle, importer un JSON v2 ou partir d’une page vide. Le format principal se règle dans Paramètres. Le premier écran est l’accueil.

1. Composer les écrans depuis la colonne gauche. Glisser les blocs ou utiliser Monter et Descendre. La bibliothèque propose aussi les blocs des autres projets.
2. Choisir la charte dans Style. Réutiliser copie tout ou partie d’une autre identité. Le changement est réversible. L’import typographique accepte WOFF, WOFF2, TTF ou OTF dans la limite de 1 Mo. Le corps est réglable entre 16 et 22 px.
3. Modifier les textes dans Bloc. Les listes utilisent une ligne par observation, avec une barre verticale entre champs. Pour les horloges, écrire par exemple Paris | Europe/Paris. Le tableau interprète la première ligne comme des en-têtes.
4. Pour une série déjà travaillée dans Données, ouvrir un tableau ou une courbe, sélectionner Copier la série de Données, puis vérifier source, unité et période. La copie est indépendante. L’atelier analytique historique et ses archives Vite utilisent toujours app.spec.json et app.schema.json.
5. Ouvrir Contrôle, tester les largeurs et parcourir le produit en aperçu. Réviser chaque signalement. Les raccourcis Ctrl ou Cmd avec Z, Maj Z et S annulent, rétablissent et téléchargent le JSON hors des champs de saisie.
6. Exporter le projet et le produit. Le stockage navigateur dépend du quota et de l’origine. Garder une copie JSON avant de vider le navigateur. Les fichiers d’exemple et les saisies locales ne constituent pas une sauvegarde distante.

## Outils pour ordinateur

Dans l’archive « Studio, moteur et MCP », ouvrir tools avec Node 22.12 ou plus récent. Les commandes suivantes fonctionnent sans installation de paquets. Conserver assets.json à côté de modular.mjs.

```sh
node modular.mjs audit project.json
node modular.mjs build project.json produit.zip
node modular.mjs create extension > exemple.json
node modular.mjs mcp
```

La commande audit renvoie une liste vide si les règles sont respectées. build refuse une destination existante. create accepte site, app, desktop et extension. Pour un client MCP local, choisir le transport stdio, la commande node et les arguments ["/chemin/absolu/tools/modular.mjs","mcp"]. Les outils disponibles sont find_components, describe_component, plan_screen, compose_project, list_blocks, lookup_bpm, create_project, audit_project, design_tokens et product_identity.

## Développement

À la racine, exécuter npm ci puis npm test et npm run build. npm run dev démarre le serveur local. Le dossier dist contient le Studio. src/engine.js définit le contrat du produit, les validations et la charte. Les composants sont dans src/Product.jsx, src/More.jsx et src/Dial.jsx. Le point d’entrée autonome se trouve dans src/boot.jsx. src/pack.js compose les sorties. scripts/assets.mjs génère les dépendances embarquées. Les spécifications et guides historiques concernent le mode Données.

Consulter décision.md pour la provenance, la portée des contrôles et les limites de diffusion.

## Charte commune · Studio 2.4

Dans Style, choisir Clair ou Sombre, puis régler les couleurs de ce mode. Une palette prédéfinie active le mode correspondant. Le mode inactif est conservé. Pour un ancien projet, le premier passage propose Encre ou Minuit en complément. « Suivre le système à l’export » laisse le navigateur choisir entre les deux. L’aperçu montre toujours le mode en cours de modification.

Régler la police des chiffres, la cible tactile des contrôles BPM et la réduction des animations. Vérifier les deux contrastes avant export. La charte comprend les fichiers historiques, le contrat identity.json, les variables calculées, les polices web utilisées et les couleurs et dimensions Android. Les fichiers XML s’intègrent à res. Les polices natives, la compilation et la signature Android restent propres au produit.

La référence lit directement les 188 noms du paquet embarqué. Une fiche décrit un composant React, seuls les blocs dont l’adaptateur est disponible proposent l’ajout au canevas. Le serveur local MCP fournit product_identity pour produire les mêmes variables et ressources à partir d’un projet. Pour reconstruire Studio, conserver vendor/core.tgz avec son verrou. Exécuter npm ci, npm test puis npm run build.

L’archive de Studio contient tous les modules du paquet 0.4.3. Elle exclut les médias optionnels de dist/assets/objects, inutilisés ici. Pour un produit qui utilise ces objets, installer le paquet complet du dossier Core à la place de l’archive embarquée dans Studio.

### Vérifier les exports dans Chromium

Installer Playwright pour Python puis définir `MODULAR_TEST_CHROMIUM` avec le chemin du navigateur, ou installer son Chromium avec `python -m playwright install chromium`. À la racine du dépôt avec les dépendances installées et Core reconstruit, exécuter `MODULAR_VERIFY_EXPORTS=1 node scripts/build-studio.mjs`. Le test facultatif génère les vrais fichiers des quatre formats dans un dossier temporaire, ouvre leur index hors ligne aux largeurs 320, 390, 1024 et 1440 px, repère les blocs absents, les débordements de page, les erreurs JavaScript et les tentatives réseau. Il vérifie le rendu initial. L’installation et les interactions exigent des essais séparés.

Ce même contrôle démarre un serveur temporaire sur 127.0.0.1 pour les PWA mobile et ordinateur. Il vérifie les icônes, la relance sans réseau, la portée du service worker, les préférences conservées au rechargement et deux refus simulés (inscription et stockage). Un navigateur capable de gérer les service workers est nécessaire. Le test ne demande aucune installation système du produit exporté.

### Retrouver les saisies d’un produit exporté

Les notes, tâches, formulaires, mouvements et préférences du produit dépendent du stockage local de ce navigateur et de cette origine. Le fichier project.json décrit le projet. Il ne contient pas les saisies réalisées ensuite dans le produit. Aucune synchronisation entre appareils n’est assurée.

Une liste illisible reste intacte et son bloc est bloqué. Les autres blocs restent utilisables. Si le navigateur refuse l’écriture ou qu’un autre onglet a modifié la liste, copiez le texte en cours avant de changer de page. Vérifiez le stockage, fermez les autres onglets puis rechargez et contrôlez les derniers enregistrements avant de ressaisir. Une préférence peut rester visible temporairement après une erreur. La relecture avant et après écriture repère les écarts observables sans garantir l’exclusion mutuelle entre onglets. Éviter les modifications simultanées. Ne pas effacer le stockage pour tenter une récupération.

Pour vérifier les quatre exports depuis le répertoire Studio équipé de ses dépendances et du paquet Core, lancer `node scripts/storage-fixtures.mjs /tmp/carnets`, puis `python scripts/check-entry-storage.py /tmp/carnets` avec Playwright et Chromium. Le test utilise un serveur local éphémère. Le format extension est testé comme document exporté, sans installation.

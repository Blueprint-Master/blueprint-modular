# Studio 2.5 · Applications et données

Dans Bibliothèque, choisir Exemples puis une application. Essayer l’écran dans l’aperçu. « Créer une copie » ajoute un projet modifiable sans remplacer les précédents. « Plan pour une IA » télécharge les trois composants et leur contenu. Les 35 plans sont des exemples d’interface avec des données fictives. Chaque fiche précise ce qui reste à intégrer.

Pour rejouer un plan, choisir Avec une IA. Sélectionner le format indiqué dans target, laisser les besoins vides et coller le plan. Vérifier puis ouvrir le projet si le résultat convient. Les couleurs spécifiques à l’exemple sont appliquées lors de la création d’une copie depuis la bibliothèque. Elles ne font pas partie du contrat du plan.

Pour éditer les chiffres, ouvrir Données ou choisir un graphique dans la structure puis Modifier dans Données. Dans Importer, coller deux colonnes depuis un tableur, sans en-tête pour les courbes et avec en-têtes pour les tableaux. Les valeurs sont conservées dans le projet après validation. Annuler dans Composer restaure le bloc précédent. L’atelier historique reste accessible depuis Importer.

Avec Node 22.12 ou ultérieur, utiliser les commandes ci-dessous depuis le répertoire du kit.

```sh
node tools/modular.mjs check Applications/memomaki.json
node tools/modular.mjs prepare app "Question avant la réponse" "Liste à cocher" bpm.textarea
```

# Utiliser .modular avec un assistant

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

## Depuis Studio

Dans Bibliothèque, onglet Tous, saisir « Question avant la réponse ; Liste à cocher ». Lire les deux fiches, cliquer sur Ajouter les 2 blocs et personnaliser le texte. Une seule annulation retire le groupe. « Carte » impose un choix. « bpm.skyMap » donne la référence React. Un bloc Studio similaire ne prouve pas qu’il utilise cette implémentation.

## Depuis un assistant

Node 22.12 ou plus récent suffit. Décompresser le dossier tools, conserver assets.json avec modular.mjs et utiliser un client qui prend en charge MCP local par entrée et sortie standard. Exemple de configuration à adapter au chemin réel et au format du client.

```json
{"mcpServers":{"modular":{"command":"node","args":["/chemin/absolu/tools/modular.mjs","mcp"]}}}
```

Le serveur répond localement. Il ne configure aucun compte, ne déploie rien et ne lit pas les projets sur le disque par MCP. Les textes que vous communiquez à votre propre assistant suivent les réglages de cet assistant.

### Consigne à donner à l’assistant

> Pour chaque intention, appelle find_components avec query et target. Relis la fiche exacte avec describe_component. Vérifie le sens, les limites, le statut de relecture et la disponibilité. Utilise plan_screen avec une intention par élément. Si une étape demande une décision, conserve cette incertitude et ne remplace jamais une brique par une autre en silence. Pour composer, fournis à compose_project des identifiants bpm.* explicites et uniquement les valeurs texte de studio.fields. Appelle audit_project puis rends le JSON complet à importer dans Studio. Indique les raccordements nécessaires.

### Essai sans client MCP

Depuis tools, lancer les commandes suivantes. Le nom de sortie ZIP doit être libre.

```sh
node modular.mjs find app "Révéler la réponse"
node modular.mjs describe bpm.reviewCard
node modular.mjs plan app "Question avant la réponse" "Liste à cocher"
node modular.mjs compose exemple.json > carnet.json
node modular.mjs audit carnet.json
node modular.mjs build carnet.json carnet.zip
```

Dans Studio, importer carnet.json par le menu des projets. L’option app produit une application web installable. desktop fournit un produit web local installable en contexte approprié. extension fournit un dossier Manifest V3 après extraction. site fournit un site statique. Pour un APK, les services natifs et la signature restent à traiter séparément.

## Contrat et limites

- find_components accepte une demande de 1 à 500 caractères et site, app, desktop ou extension. exact reconnaît un identifiant. suggested désigne une piste. ambiguous et unmatched suspendent l’ajout groupé.
- describe_component attend name. Utiliser props, required et example pour React. Pour Studio, utiliser seulement studio.fields. Le statut proposed reste à relire et needs-curation demande un arbitrage.
- plan_screen accepte target et intents, de 1 à 12 intentions. components est nul si un choix, un exemple à connecter ou une intégration reste en suspens.
- compose_project reçoit le format d’exemple ci-dessous. Chaque champ est une chaîne. Les lignes sont séparées par un saut de ligne, les colonnes par |. Les couleurs doivent être hexadécimales sur six chiffres, les zones horaires au format IANA. Aucune fonction JavaScript n’est acceptée. Une page comprend au maximum 58 composants en plus de l’en-tête et du titre.
- audit_project, design_tokens et product_identity prennent project. list_blocks expose les valeurs par défaut. create_project crée un modèle à partir de target. lookup_bpm accepte query.
- Les exemples portant sur un mot de passe, des versions ou la synchronisation sont des interfaces locales. Ne jamais utiliser un secret réel. Pour un produit, raccorder stockage, authentification, services et contrôles métier. Une fiche reference_only nécessite du code. Pour les médias 3D optionnels, utiliser le paquet complet.

## exemple.json

```json
{"target":"app","title":"Carnet du ciel","components":[{"name":"bpm.reviewCard","fields":{"title":"Pourquoi voit-on toujours la même face de la Lune ?","body":"Elle tourne sur elle-même en autant de temps qu’elle fait le tour de la Terre."}},{"name":"bpm.checklist","fields":{"title":"Préparer la sortie","lines":"Charger la batterie\nEmporter les jumelles"}}]}
```

## Comparer une mesure

Pour `bpm.metric`, laisser `direction` à `none` ou l’omettre si le sens favorable est inconnu. Les anciens projets sans direction conservent leurs données et affichent « Sans jugement ». Les valeurs par défaut de démonstration sont listées par `check_screen`. Avant de comparer, fournir explicitement le titre, la valeur, le repère et leur unité. Vérifier la période, le périmètre et la fiabilité des données à la source. Studio ne les déduit pas.

```json
{"target":"site","title":"Temps de réponse","components":[{"name":"bpm.metric","fields":{"title":"Latence","value":"85","reference":"60","unit":"ms","direction":"lower_is_better"}}]}
```

Ici, 85 ms dépassent de 25 ms le repère et le résultat est défavorable. Utiliser `higher_is_better` si une hausse est préférable. La comparaison est stricte, sans marge. L’écart d’un taux en % s’exprime en points. Pour une cible à intervalle, une règle incertaine ou des mesures non comparables, garder `none`. Une direction erronée inverse le verdict.

## Fournir les valeurs d’une série

Pour `bpm.lineChart` et `bpm.barChart`, saisir de 2 à 250 lignes de deux colonnes, par exemple `Lun | 12,5` puis `Mar | 17`. Donner l’unité commune dans `unit`. Dans `bpm.metricRow`, une troisième colonne peut préciser l’unité de chaque mesure. Pour conserver des colonnes supplémentaires, choisir un tableau.

Les champs numériques de Studio attendent des chaînes décimales avec point ou virgule, sans séparateur de milliers. La notation scientifique est possible. Vérifier la précision à la source. Une base non décimale, un dépassement ou un nombre non nul converti en zéro empêchent l’export. Un ancien projet reste ouvrable pour corriger ses données. Ne pas remplacer une observation manquante par zéro.

## Composer un profil de vol local

Pour `bpm.flightProfile`, fournir `title` et `lines`. Chaque point occupe une ligne, par exemple `Départ | 0 | 250` puis `Col | 12 | 1850`. La deuxième cellule est le temps écoulé en minutes entières de 0 à 99999, strictement croissant. La troisième est l’altitude en mètres entiers de −9999 à 99999. Ces bornes limitent le format du graphique. Les noms doivent être distincts, même sans distinction de casse, et contenir de 1 à 40 caractères. Prévoir 2 à 50 points. La sélection est locale. Les lignes relient les observations fournies sans connaître les mesures intermédiaires. Ne pas inventer de points, trier silencieusement, ajouter une colonne d’unité ou présumer une télémétrie.

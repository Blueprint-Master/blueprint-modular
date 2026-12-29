# .modular 0.4.2 et Studio 2.2

Journal du 14 décembre 2026 · Rémi Cabrit · Codex

## D01 · Partir de l’intention

Une IA doit pouvoir demander « question avant la réponse », retrouver bpm.reviewCard et savoir quelles données fournir. Le moteur se trouve dans Core. L’interface de Studio, la ligne de commande et le serveur MCP interrogent le même index local. Aucun modèle distant ni clé d’API ne sont requis pour la recherche. Le client IA se configure séparément.

## D02 · Rendre le choix vérifiable

Conserver 188 identifiants canoniques et 914 formulations indexées en français et en anglais. Le classement s’appuie sur les mots reconnus, leur proximité et le contexte d’usage positif. Les contre-indications sont communiquées au lecteur sans favoriser le composant. Une fiche restitue le contrat, un exemple, les associations, les limites connues et l’état de relecture. Le mécanisme est lexical. Les formulations inédites, doubles négations et demandes composites demandent encore du jugement.

## D03 · Préserver les ambiguïtés

« Carte » peut désigner une surface de contenu, un plan ou une carte de révision. Si le besoin reste ambigu, inconnu ou à arbitrer, suspendre l’assemblage automatique. Même traitement pour une référence nécessitant du code ou une simulation métier. Un besoin par entrée. Le choix explicite reste possible pour une démonstration. La validation refuse un nom inventé, une propriété inconnue, une couleur hors format ou un fuseau invalide.

## D04 · Ajouter quatre usages transversaux

- bpm.reviewCard sépare question et réponse et transmet le résultat du rappel. Cas de départ, Mémomaki.
- bpm.worldClock affiche un instant commun dans plusieurs villes. Cas de départ, Kizanami.
- bpm.swatchPicker limite le choix à des teintes nommées d’une charte. Cas de départ, Mojinobi.
- bpm.checklist suit des tâches indépendantes. Cas de départ, les carnets de préparation.

Les seize contrôles portables utilisent la même implémentation React aux deux points d’entrée de Core. Les valeurs d’identité et les polices relèvent du produit. Le même composant signifie le même contrat, le même code et les mêmes règles d’interaction pour le rendu web embarqué. Une interface entièrement native nécessite sa propre vérification.

## D05 · Séparer référence et insertion

Studio passe de 44 à 60 blocs. Seize contrôles portables rejoignent cinq rendus de données déjà liés à Core, soit 21 références insérables directement. Les 167 autres fiches restent consultables et exploitables en React. Les 39 autres blocs Studio ne sont pas présentés comme des équivalents certifiés. Les projets v2 restent importables. Le groupe de blocs s’annule en une action. Réparer aussi la réutilisation de Mes blocs et supprimer le chargement externe de la feuille d’icônes de Studio.

## D06 · Livrer une chaîne utilisable hors ligne

Le paquet complet Core reste distinct de la copie Studio, qui omet les objets 3D facultatifs. Les commandes find, describe, plan, compose, audit et build s’exécutent sous Node 22.12 ou ultérieur. Les quatre nouveaux outils MCP complètent les six existants. La composition n’exécute aucun code proposé par un modèle. Les projets donnent des exemples modifiables. L’authentification, les services, le stockage et les permissions relèvent de l’application.

## D07 · Mesurer avant de généraliser

Deux séries synthétiques couvrent 75 puis 20 intentions ciblées, 8 ambiguïtés et 14 demandes hors couverture. Le deuxième lot a été rédigé après le réglage initial. 95 premières réponses attendues, 8 ambiguïtés signalées, 14 abstentions. Les 188 noms exacts sont reconnus et 914 formulations sur 914 retrouvent la fiche dans les trois premiers résultats. Ce contrôle interne ne mesure ni les performances futures d’un assistant ni les usages d’une population réelle.

Les contrôles automatiques de rendu concernent les 188 exemples minimaux en clair et sombre, à 360 et 1 280 px. Ils laissent 38 composants à examiner manuellement. La relecture du sens est un autre contrôle, avec 178 propositions et 10 fiches à arbitrer. Les parcours comparent site, fichier local et fenêtre d’extension ouverte isolément. L’égalité des empreintes couvre aussi les ressources Android. Elle ne suffit pas pour valider un appareil Android ou une extension installée. Aucune diffusion publique, publication npm ni signature Android dans ce lot.

## D08 · 14 décembre 2026 · Core 0.4.3 et Studio 2.3

Une IA doit pouvoir choisir une brique par son identifiant, connaître ses limites, puis obtenir le même composant dans l’éditeur et le produit. L’entrée essentials expose 48 composants existants du cœur. Le catalogue conserve 188 références. Studio propose 108 blocs, dont 69 liaisons directes au cœur. Les 119 autres références nécessitent du code pour leur intégration. Un adaptateur limite les champs éditables et précise les données d’exemple et les interactions à raccorder. Les styles nécessaires sont embarqués et délimités. La personnalisation conserve la charte du projet.

## D09 · Rendre l’assistant facultatif et interchangeable

Six assemblages modifiables servent de points de départ. Le même ensemble est disponible par la commande recipes et par list_recipes dans MCP. Le parcours « Avec une IA » transmet les 69 contrats utilisables dans Studio, le format et un exemple fictif. Il exclut les données du projet courant. Studio contrôle le plan reçu, présente les choix et leurs réserves et ouvre un nouveau projet sur action explicite. Aucun code de l’assistant n’est exécuté. Un plan valide peut encore contenir des données inexactes ou un choix d’usage erroné. L’auteur garde la main sur ce contrôle.

## D10 · Distinguer une interface du service demandé

La troisième série, inspirée de situations des applications, a révélé 10 erreurs sur 36 demandes avant correction. Un graphique de prévision ne télécharge aucune météo. La recherche doit pouvoir s’abstenir. Après réglage, les trois séries totalisent 125 premiers choix attendus, 8 ambiguïtés reconnues et 20 abstentions attendues. Les 188 identifiants sont reconnus et 983 formulations retrouvent leur fiche dans les trois premiers résultats. Ce sont des tests internes de non-régression, dont les cas ont servi au réglage. Ils ne mesurent pas la précision d’une IA en usage libre.

## D11 · Contrôler les exemples avec des données

Les contrôles portent aussi sur des arbres remplis, des tableaux, les états sélectionnés, le clavier et le refus du presse-papiers. Le contrôle automatique des 188 exemples dans quatre configurations laisse 32 composants à examiner manuellement. Dix fiches demandent encore un arbitrage sur leur sens. Ces deux listes peuvent se recouper. Les 48 nouvelles liaisons sont aussi exercées dans le moteur Studio, sur fond clair et sombre à 360 et 1 280 px. Une absence de défaut automatique ne vaut pas validation humaine.

Le même moteur est inclus dans les quatre exports d’exemple. La vérification locale de la fenêtre d’extension isolée et des ressources Android ne prouve pas l’équivalence d’une extension installée ou d’une application sur téléphone. L’essai du navigateur avec extension installée a été bloqué au démarrage. Aucun APK signé, aucune publication npm ou publique. Le journal historique ci-dessus conserve les chiffres de chaque version.

## D12 · 14 décembre 2026 · Studio 2.4 et la sélection ciblée

Les retours sur Mojinobi demandent que l’assistant fasse gagner du temps et rende ses choix vérifiables. L’utilisateur choisit son format et ses besoins. Studio limite le fichier aux contrats retenus. Les noms, les contraintes et les valeurs d’exemple sont conservés. Une répétition crée deux blocs et transmet la fiche une seule fois. La mesure porte sur les octets UTF-8 d’un JSON compact. Elle ne prédit ni le coût en jetons d’un modèle, ni le temps gagné par son utilisateur.

Pour « Révision » au format application, les trois fiches occupent 2 981 octets contre 27 120 pour les 69 fiches. Le sélecteur conserve les situations qu’il ne sait pas résoudre. Une chronologie du carnet de montage nécessitait une relecture. Le parcours automatique s’arrête et le parcours manuel affiche la réserve. Trois formulations autour de la correction, de la dérive et du dessin des caractères demandent confirmation explicite. Ce sont des cas de régression internes.

## D13 · L’auteur essaie avant d’accepter

Sur ordinateur, bouton dans la barre principale et raccourci Ctrl ou Cmd + K. Sur téléphone, accès IA dans la barre du bas et lecture en une colonne. La proposition s’essaie dans le même moteur de rendu, avec un état temporaire séparé. Le format, les champs autorisés, les noms et l’ordre des composants demandés sont contrôlés. Les valeurs d’exemple restantes sont indiquées avant création d’une copie. Le JSON du projet reste nécessaire pour changer de navigateur ou de domaine.

## D14 · Une distribution vérifiable

Le dépôt de Blueprint Modular contient le code pour construire Studio depuis le même paquet que le site. Le catalogue et les deux nouveaux outils prepare_screen et check_screen partagent les mêmes fonctions avec Studio. Le serveur historique conserve ses quatre outils et son mode sans écriture. L’édition destinée au domaine ne contient que DM Sans. Les polices privées de Mojinobi restent dans l’édition privée. Lors d’un import entre éditions, toute substitution de ces polices requiert une confirmation.

La branche proposée pour master regroupe le chantier de convergence. Une demande d’intégration ne déploie pas le serveur. Le script de vérification distingue explicitement l’hôte local de la production. Aucune fusion automatique, aucune publication npm ou sur une boutique.

## D15 · Maintenir la continuité Android

L’archive distribuée porte le paquet com.blueprintmodular.app, version 1.0.4, code 5. Son certificat correspond au fichier Asset Links du dépôt. Son démarrage vise /dashboard. Le tableau de bord propose un accès à Studio et reconnaît le référent Android lorsqu’il est transmis. En son absence, le lien manuel reste visible. Aucun droit ne dépend du référent. Les réglages PWA pointent vers Studio. Le parcours doit être essayé sur appareil après déploiement. L’ancien workflow TWA ne fournit pas le reçu de signature BEAM pour une nouvelle version. Aucune clé remplacée, aucun numéro réservé et aucune nouvelle APK distribuée.

## D16 · 14 décembre 2026 · Éprouver la distribution extraite

Le premier contrôle sur GitHub a décelé un défaut absent du dépôt de travail. L’archive d’installation sélectionnait ses sources et omettait le constructeur de Studio. La liste inclut désormais les sources de Studio et les scripts de construction et de vérification. La compilation Webpack testée localement devient explicite pour les deux variantes de production. Les contrôles portent sur le ZIP extrait en plus du répertoire de travail. Conserver la distinction entre la vérification d’un paquet, une mise en ligne et un essai sur appareil.

## D17 · 15 décembre 2026 · Studio 2.5 · Un projet, deux vues

Données ouvre le projet déjà en mémoire. Les douze types de tableaux et graphiques pris en charge ont un aperçu qui utilise le moteur du produit. Modifier une série conserve l’identifiant du bloc. L’ajouter place le bloc avant la navigation basse. Le brouillon se valide explicitement et l’opération rejoint l’historique de Composer. La reprise des séries locales de l’ancien atelier est une copie. Son accès reste disponible dans Importer et par #analyse. L’ancienne adresse #donnees rejoint la nouvelle grille.

La bibliothèque, la structure et les blocs enregistrés utilisent la même table de 108 pictogrammes Lucide. Un contrôle compare les clés avec le registre et détecte les doublons. Chaque écran commence par une icône d’accueil, de fonction ou de contenu selon son rôle. Le parcours IA aligne les deux champs sur ordinateur et place les étapes l’une sous l’autre sur téléphone. Le bouton Coller ne lit le presse-papiers qu’à la demande.

## D18 · Une charte commune à la vitrine et à Studio

Le 14 décembre après la fusion de la PR 317 dans master, le contrôle des trois domaines a confirmé Studio 2.4.0, Core 0.4.3, les six outils du connecteur et la concordance des associations Android. Cette mesure précède la nouvelle version. La vitrine 2.5 et le catalogue partagent avec Studio les couleurs, la marque et DM Sans. La navigation relie l’accueil, les composants, les applications, le MCP et la documentation. Les modèles Site web, Application, Logiciel et Extension utilisent le rendu de Studio. Ouvrir un modèle exige une création explicite de copie, afin de préserver le projet en cours. Les polices privées restent limitées à l’édition privée.

## D19 · 35 cas d’usage réutilisables

La collection de travail reprend les 34 applications du dossier Applications, Studio compris, et Beauparleur, logiciel Windows classé dans le projet de radio. Aucun dossier n’est déplacé. Chaque exemple est une adaptation pédagogique en français constituée de trois composants existants, avec des données fictives et une limite fonctionnelle affichée. Les 105 utilisations sont distinctes du nombre de composants du catalogue. Elles ne prouvent pas que les applications distribuées utilisent toutes la même version du cœur. Aucun accès aux carnets personnels, aux capteurs ni aux services des applications sources.

La galerie et Studio partent du même fichier showcases.js. L’interface de la vitrine est en français et anglais. Le plan JSON contient la cible, le titre et les composants avec leurs champs. Il est vérifié par check_screen et peut être repris dans Studio. Le style et le titre éditorial sont appliqués à la copie Studio et restent indépendants du plan IA. La collection complète est prévue sous /atelier/examples.json. Le protocole MCP et les paquets Android restent inchangés.

## Galerie des applications · 15 décembre 2026

La version précédente ouvrait directement un exercice sous le nom du produit. La fiche de l’application présente désormais son usage, son site lorsqu’il est identifié et, si disponible, une vignette autorisée. Une erreur de chargement laisse la fiche utilisable. Le clic sur un lien sortant est volontaire. Le dépôt ne contient aucun nouveau fichier d’installation, visuel source, lien de livraison privé ou donnée de compte.

Les exercices restent disponibles dans une section distincte. Les signets historiques fonctionnent. Dans les nouveaux exports, exercise-01 à exercise-35 remplacent les noms de produits comme identifiants. Le titre du plan et du projet décrit l’action. Le JSON global est projeté sur une liste explicite de champs sans contenu des fiches. Les anciens fichiers déjà téléchargés restent inchangés.

La licence du code de Modular demeure en vigueur. Aucune licence sur les applications externes, leurs logos ou leurs noms n’est accordée par la galerie. La présentation d’une application ne vaut ni dépôt de marque ni constat juridique de titularité. Les pièces de propriété, d’antériorité et de distribution restent hors du dépôt public.


La publication autorisée se limite à 29 icônes de 88 pixels et 12 captures réduites à 640 × 480 pixels au maximum. Les WebP sans métadonnées sont isolés dans public/product-previews avec une notice dédiée. Les fiches sans visuel vérifié gardent leur libellé. Les exercices et les fichiers exportés n'intègrent aucune de ces vignettes.


## Galerie des applications · correction des visuels vérifiés · 15 décembre 2026

Rémi demande de remplacer les illustrations obsolètes par les véritables actifs des livraisons. Ne pas prendre la présence d'un dossier historique de logos pour une preuve d'actualité. Extraire le visuel de lancement du dernier APK retrouvé ou, pour le produit HTML Linatlas, le logo livré ; faire correspondre les captures à la version de livraison retrouvée. Des images adaptatives sont reconstituées à partir de leurs couches Android et réduites, sans création d'une nouvelle identité.

Ce lot remplace ou ajoute 33 icônes et six captures de livraison vérifiées ; deux logos et 29 captures restent à retrouver ou à produire depuis les builds de référence. Les captures anciennes ou sans version attestée ne sont pas présentées comme actuelles. La version d'une livraison n'établit pas à elle seule l'actualité du dernier développement ou de la version installée. L'inventaire détaillé et les pièces de provenance restent dans le relais privé. Le catalogue et Studio partagent les mêmes références et rendent explicite l'absence de capture. Les tests contrôlent la présence et la cohérence des fichiers et versions, et l'absence de ressources orphelines. Les limites 88 px / 640 × 480 et les mentions de droits sont conservées. Aucune fusion ou mise en production automatique.


### Correction de la recette isolée (PR 325)

Le contrôle CI `modules-install` a montré que le constructeur Studio copie les sources de l'éditeur dans un dossier temporaire mais pas les vignettes publiques partagées. Les contrôles d'existence des ressources échouaient donc hors dépôt alors que l'archive contenait les vignettes. Le constructeur réplique désormais `public/product-previews` à côté de l'éditeur temporaire avant les tests. Les vérifications restent strictes : une vignette manquante ou orpheline provoque toujours un échec. La copie de test ne fait pas partie des exports d'exercices ni de `editor/dist`.

## D215 · 17 décembre 2026 · Intégrer le Markdown sans transport implicite

Après la consolidation, 144 des 188 références Core étaient réellement composables dans Studio. Le prochain lot raccorde `bpm.markdown` au rendu React original, plutôt que de recréer un interpréteur ou d'assimiler le composant HTML libre à du Markdown. Le projet conserve deux champs texte : un titre de section et le contenu Markdown. Les quatre cibles réutilisent le même bloc et la même validation.

Le rendu Core n'exécute pas le HTML brut. Studio refuse en plus la syntaxe d'image Markdown, car son rendu déclencherait le chargement d'une ressource sans l'embarquer dans le projet. Les liens restent visibles et ne sont suivis qu'à l'action de la personne. Le lot fait passer la couverture à 145/188 ; les 43 références restantes ne deviennent pas insérables par simple déclaration. Les services, cartes, connecteurs, flux et éditeurs riches exigent encore un contrat et une recette propres. Cette progression ne prouve ni équivalence native ni avantage d'une IA.

## D216 · 17 décembre 2026 · Une transition est une navigation locale, pas un routage

Raccorder `bpm.transition` au Studio comme conteneur de deux à six vues textuelles et réutiliser le composant React original sur les quatre cibles. L'adaptateur accepte les quatre variantes du Core, maintient un index borné et propose des commandes Précédent/Suivant utilisables sans service. Les titres doivent être distincts. La prise en charge du mouvement réduit reste celle du Core.

Ce contrat ne change pas de page, ne lance pas d'action et n'exécute pas de callback fourni par un plan. Il est donc insérable et configurable, mais ne doit pas être présenté comme un routeur, un assistant de création ou un flux métier. Le lot porte la couverture à 146/188. Les 42 références restantes conservent leur statut jusqu'à l'existence d'un adaptateur et d'une recette propres. Aucun score sémantique, avantage IA ou diffusion n'en est déduit.

## D217 · 17 décembre 2026 · Rendre trois affichages locaux sans leur prêter un service

Raccorder `bpm.nfcBadge`, `bpm.free` et `bpm.streamingText` au Studio avec les composants React Core originaux. Le badge affiche un statut fourni par l'application ; il ne lit, n'écrit et ne détecte aucun tag. La zone libre est seulement un pare-feu de rendu et un confinement de largeur ; elle n'accepte ni HTML injecté ni capacité arbitraire. Le texte progressif rejoue deux à douze fragments fournis dans le plan ; aucun modèle, API, flux réseau ou stockage n'est appelé.

Les requêtes naturelles qui demandent un scan NFC doivent rester à confirmer, et celles qui demandent un modèle ou un flux distant doivent s'abstenir. Les quatre cibles reçoivent le même contrat. La recette doit exercer la progression locale et vérifier le rendu du paquet extrait à 390 et 1440 px. La couverture attendue devient 149/188 ; les 39 références restantes restent non insérables. Aucun essai interne ne mesure des tokens, un coût LLM ou un avantage concurrentiel.

## D218 · 17 décembre 2026 · Trois contrôles locaux ne valent ni continuité ni effet métier

Raccorder `bpm.theme`, `bpm.fab` et `bpm.toast` au Studio avec les composants React Core originaux sur les quatre cibles. Le thème accepte les variantes toggle et select, mais sa préférence reste dans le stockage de ce navigateur : ce lot ne fournit ni compte ni continuité entre appareils. Le bouton flottant incrémente seulement un résultat visible dans la vue ; aucun plan ne peut fournir de callback, créer, supprimer, envoyer ou modifier une donnée métier. Le toast affiche un message refermable sans fournisseur, historique, HTML injecté ni événement distant.

Les requêtes naturelles qui prêtent un effet au bouton ou une livraison au toast demandent confirmation ; une demande de synchronisation du thème doit s'abstenir. Les positions, types et libellés sont contrôlés avant export. La recette doit actionner les trois contrôles dans le paquet extrait à 390 et 1440 px. La couverture attendue devient 152/188 ; les 36 références restantes restent non insérables. Ce lot n'établit ni continuité réelle, ni efficacité d'une IA, ni avantage concurrentiel.

## D219 · 17 décembre 2026 · Trois dossiers locaux sans géocodage, push ni fichier distant

Raccorder `bpm.addressInput`, `bpm.notificationCenter` et `bpm.filePreview` au Studio avec les composants React Core originaux sur les quatre cibles. L'adresse est une saisie française bornée à quatre champs ; elle n'appelle ni autocomplétion, ni géocodage, ni API, et n'envoie ou ne conserve rien. Le centre affiche une liste fournie dans le projet et permet seulement de la marquer lue ou de la retirer dans la vue ; il ne fournit ni push, compte, synchronisation ou historique distant. L'aperçu accepte uniquement un texte, Markdown, TypeScript ou JSON UTF-8 embarqué. Studio construit lui-même son URI de données et interdit chemin, URL, PDF, image et téléchargement.

Le protocole de douze demandes a été figé sur l'arbre parent avant l'implémentation. Le chemin précédent proposait huit intégrations, dont quatre dépassaient le contrat du lot ; le candidat conserve trois choix naturels en relecture, reconnaît les trois identifiants devenus disponibles, s'abstient sur quatre demandes de service et ne modifie ni le PDF distant ni le contre-exemple d'image distante. Ce jeu synthétique vérifie des décisions du planificateur ; il ne mesure ni tokens, coût LLM, temps utilisateur, qualité générale d'une IA ou avantage concurrentiel. La couverture attendue devient 155/188 ; les 33 références restantes demeurent non insérables sans adaptateur et recette propres.

## D220 · 17 décembre 2026 · Trois outils de travail locaux ne deviennent pas des services

Raccorder `bpm.commandPalette`, `bpm.predictiveChart` et `bpm.invoiceTemplate` au Studio avec les composants React Core originaux sur les quatre cibles. La palette reçoit une liste bornée et ne peut déclencher qu’un résultat local construit par l’adaptateur ; le plan ne fournit aucun callback, commande système, navigation, API, permission ou effet métier. Le graphique reçoit un historique, une prévision et des intervalles déjà calculés, comparables et finis. Studio n’envoie volontairement aucun contexte de jugement au Core : il n’entraîne ni n’appelle un modèle, ne produit pas de prévision et ne déduit pas de verdict. Le modèle de facture additionne des lignes et applique le taux fourni dans un brouillon A4 ; il ne garantit aucune règle juridique, comptable, fiscale ou d’arrondi, et n’émet, ne transmet, ne signe, ne paie ni n’archive le document.

Le protocole de quatorze demandes a été figé sur l’arbre parent avant l’implémentation. Le candidat doit rendre prêts les trois noms canoniques, conserver cinq formulations naturelles en relecture, s’abstenir sur les demandes de commande système, modèle, entraînement, facture conforme ou envoyée, et laisser le contre-exemple tabulaire à `bpm.table`. Ce jeu synthétique teste le routage local ; il ne mesure ni tokens, coût LLM, temps utilisateur, qualité générale d’une IA, conformité de facture ou avantage concurrentiel. La couverture attendue devient 158/188 ; les 30 références restantes demeurent non insérables sans adaptateur et recette propres.

## D221 · 17 décembre 2026 · Une candidate Python identifie son commit, pas seulement sa version publique

Les artefacts des lots 52 et 53 ont révélé deux défauts distincts sous le même nom `blueprint_modular-0.1.55` : deux jobs du même workflow produisaient des octets ZIP différents malgré des membres extraits identiques, et deux commits Studio produisaient un contenu réellement différent sans changer l’identité de la roue. La version publique 0.1.55 ne doit donc pas être publiée ni considérée comme immuable dans cet état.

Le protocole de sept cas est figé avant correction. Les candidates CI portent désormais une version locale PEP 440 `0.1.55+g<12 caractères du commit>`. Les sources publiques conservent 0.1.55 : choisir ou publier le prochain numéro reste une décision de release séparée. Le constructeur normalise l’ordre, les dates, les modes et la compression du conteneur, construit deux fois et compare les octets. Les jobs `gate` et `modules-install` doivent ensuite livrer exactement le même nom et les mêmes octets pour le SHA du workflow. Une différence de contenu reste une différence d’empreinte ; une révision absente, symbolique, courte ou non hexadécimale provoque une abstention.

Le mode `--release` reste explicite et absent de la CI. Cette correction ne publie rien, ne garantit pas la reproductibilité entre toolchains arbitraires et ne transforme pas une provenance déclarée en preuve de fiabilité. Elle apporte une identité vérifiable aux artefacts d’essai et bloque la réutilisation silencieuse d’un même nom pour deux contenus.


## D222 · 22 décembre 2026 · Exporter un relais vérifiable avant de brancher les routes

Le contrat App Builder exposait un `AppPackager` sans implémentation et quatre routes restaient volontairement en 501. Le premier lot d'export implémente le noyau déterministe sans prétendre que le parcours serveur, la persistance ou le téléchargement sont terminés. Une même application et une même date produisent les mêmes octets ZIP dans la toolchain testée. L'empreinte SHA-256, la taille et la date normalisée sont retournées avec le chemin du fichier.

Le ZIP conserve le code, le schéma, les migrations, les fonctions de calcul, les composants déclarés, un squelette Next et les consignes Docker. `.blueprintrc` utilise l'identifiant de l'application et désactive la télémétrie. L'identifiant d'organisation, les secrets et les données de production sont exclus. Un identifiant traversant, une date invalide ou une source vide bloque la génération. Le fichier est créé en mode 0600.

Le manifeste marque explicitement `sourceOnly: true` et le README rappelle que la génération du ZIP ne prouve ni branchement métier, ni installation des dépendances, ni build, ni déploiement. Les versions du squelette sont verrouillées, mais aucune publication npm, PyPI, image ou activation distante n'est réalisée. Les routes HTTP et `PreviewManager` restent hors de ce lot jusqu'à l'existence d'un contrat d'autorisation, de stockage et de téléchargement testé.


## Lot 100 · 26 décembre 2026 · Requalifier le contrat consommé par un générateur

Sur `a7535ba893ef`, le vérificateur exécuté depuis une installation npm isolée s'arrêtait sur `skyMap`. Il attendait une liaison absente depuis un ancien état du catalogue. Le catalogue courant expose un adaptateur local avec quatre champs. La recette exige désormais la couverture configurable de 188/188 sur le catalogue courant et conserve la lecture d'un ancien catalogue partiel par `linkPlans`. Un catalogue partiel recevable par cet adaptateur échoue à la qualification de la version actuelle. Le JSON de preuve n'est émis qu'après tous les contrôles.

Le comparatif utilise le même Core 0.4.3 empaqueté localement, le catalogue Studio issu des sources et celui lu depuis la wheel installée hors dépôt. Douze variantes de catalogue sont rejetées, dont l'indisponibilité sans champs à partir du cas historique. Les 18 simulations restent identifiées. Ce lot n'ajoute ni annotation sémantique ni promesse de service pour les composants locaux. L'archive npm et la wheel servent uniquement à la recette.


## Lot 101 · 26 décembre 2026 · Dimensionner les titres selon la surface de l’extension

L’export extension fixe sa popup à 370 px maximum. Dans une fenêtre large, l’ancienne règle en `vw` portait le titre à 73,6 px et coupait les deux mots de « Coordonnées équatoriales ». Dimensionner le titre par la largeur du conteneur extension avec `cqi`, tout en gardant les bornes en `em` qui respectent la taille de texte choisie. Le manifeste v3 et la largeur du ZIP restent inchangés.

La recette compare les exports produits depuis deux builds à partir du même plan, à 320, 390, 768 et 1440 px, pour les quatre formats en ZIP et HTML autonome. Elle contrôle la géométrie des titres, l’absence de mots coupés dans l’extension et la sélection clavier du point SkyMap. Les trois autres formats conservent leurs mesures sur ce plan. Le test Chromium 141 porte sur les fichiers extraits et autonomes. Le navigateur sans interface ne fournit pas de page de gestion des extensions et la popup installée reste à qualifier.


## Lot 102 · 26 décembre 2026 · Qualifier le document de popup chargé comme extension

La recette précédente ouvrait les fichiers exportés. Ajouter un scénario qui charge le ZIP généré par la wheel installée dans un profil Chromium jetable. Le test exige la présence de l’extension dans le gestionnaire, puis vérifie son identité à l’origine `chrome-extension://`, le manifeste actif, le document déclaré comme popup et son interaction clavier hors ligne. Il couvre la page déclarée comme popup ouverte par son URL. L’ouverture depuis la barre d’outils et un essai sur appareil demandent une vérification distincte.

Le navigateur local complet échoue au démarrage sur la création du socket de son profil. Lancer la qualification sur l’agent CI avec le canal Chromium de Playwright. La préparation du ZIP et le scénario navigateur sont séparés dans le rapport, de sorte qu’un ZIP préparé seul ne passe jamais pour une extension chargée.

Le premier passage CI a identifié le document installé, mais le test comparait encore son corps à la valeur de 34,4 px mesurée avec le fichier local. Chromium affiche 25,8 px dans son document d’extension. Vérifier la borne relative de 2,15 fois le corps hérité et l’absence de mots coupés. Le critère reste lié à la typographie du parent, y compris si Chromium applique une autre taille de base à cette origine.


## 26 décembre 2026 · Lot 103 · Dates civiles dans la courbe Python

`bpm.line_chart` refusait une série datée que le composant React savait déjà interpréter. Accepter un axe homogène de nombres finis ou de dates civiles canoniques `YYYY-MM-DD` validées par la bibliothèque standard. Transmettre uniquement `x` et `y`. Le rendu React existant garde la responsabilité du verdict et de l’abstention. Un mélange de dates et de nombres, une date impossible ou un format régional échouent avant l’émission du nœud.

Le test figé avant correction reproduit le refus du 29 février 2024 sur la base de départ et contrôle les formats refusés ainsi que la voie numérique historique. Le parcours de rendu compare les mêmes relevés sous forme de dates et de millisecondes, puis exerce une unité incompatible et une date dupliquée. Les données sont synthétiques. Le résultat qualifie le transport d’un axe calendaire dans le même rendu et ne mesure aucun usage par une IA ni aucun bénéfice concurrentiel.


## 26 décembre 2026 · Lot 112 · Axe civil Python sans comparaison

Le chemin direct de Python acceptait une date répétée que l’axe civil de Studio refuse. Il pouvait aussi tracer à rebours les dates valides livrées dans le désordre. Sans contexte de comparaison, refuser les dates répétées avant émission et trier les points projetés sur le calendrier. La série de l’appelant reste intacte. L’axe numérique continue à accepter l’ordre de saisie et les positions répétées.

Quand une comparaison est demandée, garder le transport prévu dans le lot 103. Core reçoit les points et peut rendre une abstention accessible pour des dates répétées. L’évolution de ce rendu est suivie dans les lots 104 et 105. Le protocole porte sur un jeu synthétique et qualifie ce contrat d’entrée, sans conclusion sur l’efficacité d’une IA.


## 26 décembre 2026 · Lot 119 · Aperçu Mémomaki rattaché à la livraison 2.18.5

Remplacer l’icône et l’aperçu 2.7.0 par les deux WebP réduits issus de 2.18.5. Le lanceur est résolu depuis la ressource adaptative déclarée. L’aperçu montre l’expérience sur les phases de la Lune dans l’HTML embarqué, à l’état « premier quartier » obtenu par le bouton de comparaison. Le catalogue du build fonctionne pour cette expérience avec les requêtes distantes bloquées. Le libellé de la galerie indique le type exact de rendu dans les deux langues. Il décrit la livraison vérifiée pour cette vignette. Les sources de l’application et la provenance détaillée restent au relais privé.

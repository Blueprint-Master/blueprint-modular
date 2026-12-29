# Décisions du lot 05

## D47 · 15 décembre 2026 · Séparer couverture et validation

Les 188 annotations passent les contrôles de structure et de présence dans le registre. Le décompte « zéro fiche manquante » pouvait faire croire que la relecture était terminée. Le validateur distingue désormais les 178 propositions, dix questions ouvertes et zéro approbation humaine déclarée. Le contrôle strict reste structurel. Aucun statut modifié.

## D48 · 15 décembre 2026 · Conserver le classement existant pendant la qualification

Le protocole et les cas sont figés au commit 62a82f89a18ee7a9255deb133e457bb92df97bf0, avant les changements des instruments. À requêtes identiques, le texte sémantique fait passer les premiers résultats compatibles de 3 à 4 sur 35 plans antérieurs. Les propositions incompatibles passent de 23 à 25. Sur dix demandes ciblées, les premiers résultats corrects passent de six à trois. Six des huit demandes négatives reçoivent une réponse dans chaque variante. Le gain ne justifie ni extension des annotations ni nouveau poids. Conserver le chemin de recherche, sans assimiler ses pistes à des permissions ou à une inférence. Exiger un autre jeu indépendant avant toute optimisation.

## D49 · 15 décembre 2026 · Préférer une abstention à un écart inventé

Une trajectoire vide et NaN rendaient un niveau neutre avec écart nul. Les 20 cas de refus prévus recevaient tous un verdict. Une comparaison numérique simple en laissait passer douze. Le candidat refuse les vingt en conservant les six contrôles valides. Une référence à intervalle ou sans direction demande une règle métier. Aucune conversion automatique entre unités et périodes. En présence de métadonnées, exiger les deux bases et des sources déclarées vérifiées. Sans métadonnées, conserver le calcul historique sur valeurs comparables sous la responsabilité de l’appelant. Le calcul ne vérifie pas l’authenticité des sources.

## D50 · 15 décembre 2026 · Retirer les seuils statistiques et poids universels

La distribution et les coûts métier ne sont pas connus. Un échantillon ne déclenche plus de jugement d’anomalie. Autoriser des limites normales inclusives et une échelle explicite d’écart défavorable. Sans échelle, la sévérité reste absente du rendu et vaut null dans le résultat. Le style d’alerte dépend du niveau fourni. Huit anciens tests dépendaient des conventions supprimées. Reprendre leurs cas avec paramètres explicites, maintenir les assertions et ajouter les refus sans politique. Il s’agit d’un changement de contrat qui exige une revue de compatibilité avant distribution.

## D51 · 15 décembre 2026 · Partager uniquement le calcul éprouvé

Une métrique de la wheel passait par un rendu local distinct. Pour les comparaisons demandées, déléguer metric, progress et line_chart au même Core React, projeter les champs nécessaires et rejeter les valeurs non transportables en Python. Ne pas dupliquer de formule. La vérification visuelle a révélé une progression sans barre dans la wheel. Fixer la hauteur du tracé et contrôler sa géométrie. Pour une progression hors domaine, conserver le nom accessible et ne pas annoncer un pourcentage. Ne pas déduire une date d’un libellé ordinal.

## D52 · 15 décembre 2026 · Lier les effets à la session active

Revenir à la valeur A après B faisait réapparaître une ancienne confirmation de copie et une réponse déjà révélée. Réinitialiser la session au changement de contenu. Exiger une promesse résolue de l’adaptateur avant confirmation et réserver l’évaluation de la fiche à un geste après révélation. Le test différentiel de ces trois défauts est exploratoire. La doublure vérifie les événements, pas les permissions du système.

## D53 · 15 décembre 2026 · Ne proposer une action de validation que lorsque son étape est éligible

Le composant de circuit successif ne fait pas qu'afficher des statuts : il refuse désormais les demandes dont l'identité ou l'ordre est incohérent et n'avance pas au-delà d'un rejet. Une dispense doit être déclarée explicitement. Les 30 cas synthétiques préenregistrés (85857d1) produisaient 16 propositions indues et quatre exceptions ; baseline simple 12 et une ; le contrat conserve les huit décisions utiles, élimine les deux catégories de défauts. La génération du texte reflète le contrat éprouvé sans modifier les poids, ni les statuts de curation. Pas de preuve d'une autorisation, de persistance, ni de politique parallèle ; les effets restent sous responsabilité du service métier. Vérifier la compatibilité des consommateurs qui poursuivaient volontairement après rejet. Voir [rapport](approval-flow-results.md), [preuves](approval-flow-report.json) et script de comparaison.

Contrôle exploratoire post-protocole : si un appelant fait muter la séquence avant que React ne rende les nouveaux éléments, la cible de l'ancien bouton n'est plus utilisée. Le composant revérifie l'éligibilité et la séquence au clic ; aucune garantie de concurrence distribuée. Le corpus préenregistré reste inchangé et réussit à l'identique.


## 26 décembre 2026 · Lot 104 · Rendre l’abstention visible sur une courbe traçable

Quand Core conserve le relevé mais s’abstient de le comparer, la mention localisée figure aussi sous la courbe. Le nom accessible du graphique contient déjà la même mention. Le texte visuel est masqué aux lecteurs d’écran pour éviter une seconde lecture. L’espace nécessaire à cette mention s’ajoute à celui du tracé. Une série invalide conserve son état « Série indisponible », tandis qu’une série sans contexte ou avec un repère comparable garde son rendu.

La recette préenregistrée reproduit l’absence de mention en français et en anglais. Le contrôle navigateur utilise quatre séries synthétiques, des titres sans indice, la wheel Python installée et un HTML autonome à deux largeurs. Ce lot expose un résultat existant à l’écran et ne change aucun seuil ni contrat de données. Le test des dates civiles en Python reste indépendant dans la PR #440.


## 26 décembre 2026 · Lot 105 · Tracer la trajectoire dans l’ordre utilisé pour juger

Quand Core accepte la comparaison, ordonner uniquement les indices des points selon l’axe temporel déjà validé. Le jugement et le tracé décrivent ainsi la même trajectoire. Les données de l’appelant et leur ordre de transport sont préservés. Garder l’ordre d’arrivée si le contexte est absent ou si la comparaison s’abstient. Ce dernier choix évite d’imposer une chronologie à un tracé ordinal, à un relevé avec doublons ou à une comparaison dont les bases sont incompatibles.

Les cas synthétiques préenregistrés reproduisent l’écart sur dates civiles, nombres et chaînes numériques. Le tri systématique corrigerait les trois trajectoires acceptées, mais modifierait aussi les contrôles d’ordre d’arrivée. La correction réutilise la décision de Core sans ajouter de métadonnée ou de seuil. La recette compare aussi la géométrie sur le runtime Python installé et un HTML autonome avec des coordonnées numériques.

## 26 décembre 2026 · Lot 107 · Distinguer une mesure de progression de sa comparaison

La barre affichait encore une valeur scalaire lorsqu’un repère ne pouvait pas lui être comparé. Avec la même valeur reçue sous forme de série, l’interface retirait la mesure et le pourcentage. Valider la forme, les dates et les relevés de la série pour afficher la dernière observation dans son domaine. Faire dépendre la comparaison des contrôles de Core. Sans repère, le chemin d’affichage doit pouvoir sélectionner l’observation sans imposer de calcul de tendance.

Python accepte la même liste de points numériques, projette `t` et `v` sans trier ni recopier les colonnes internes et conserve ses contrôles de transport JSON. Core décide de l’abstention pour une série vide, aux dates dupliquées ou hors domaine. Le protocole synthétique figé vérifie aussi le risque d’une sélection naïve du dernier point sans validation et la conservation d’une comparaison admise. La présentation de l’observation ne prouve ni provenance ni qualité de mesure.



## 26 décembre 2026 · Lot 108 · Afficher l’observation Metric lorsque la comparaison s’abstient

Une même observation de 72 restait lisible sous forme scalaire, mais disparaissait sous forme de série quand la période du repère était incompatible. Réutiliser la disponibilité de Progress : la série entière doit être valide avant de sélectionner son dernier relevé chronologique. Les variations et le tracé de tendance restent soumis au résultat de la comparaison. Le contrôle de provenance reste déclaratif.

Python partage la projection numérique de Progress et monte Metric Core pour les séries, avec ou sans repère. La branche dépend de #444 pour réutiliser son contrat de transport. Les cartes scalaires historiques conservent leur chemin d’affichage. Les cas synthétiques figés couvrent l’ancienne perte d’observation et les dates ou points invalides qu’une sélection sans validation accepterait. Leur résultat porte sur l’affichage et le transport.

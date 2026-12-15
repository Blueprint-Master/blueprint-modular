# Du registre à la décision · Essai du 15 décembre 2026

**Conclusion.** Garder les contrôles exécutables des mesures. Les résultats de recherche ne justifient pas de généraliser les annotations. Une requête demandant une courbe des températures horaires place le tableau d’aéroport en tête avec les métadonnées. Le gain sur les plans antérieurs est d’une première réponse compatible pour deux erreurs supplémentaires.

[Protocole](protocole.md) figé dans [62a82f8](https://github.com/Blueprint-Master/blueprint-modular/commit/62a82f89a18ee7a9255deb133e457bb92df97bf0) sur bf4ab70. [Décisions](decisions.md) · [Résultats avant changement](search.json) · [Rejeu après correction documentaire](search-final.json) · [Mesures](compare.json) · [Effets](events.json) · [Recette](verification.json)

## Portée

Les 188 fiches de lib/semantics/bpm-semantics.json ont une forme valide, dont 178 propositions, dix questions et zéro validation humaine déclarée. Dans lib/semantics/types.ts, FRAME_SOURCE associe chaque cadre à une clé AppSpec. La cible d’une relation reste une chaîne dont la présence est contrôlée par le validateur. 23 fiches ont des relations d’indicateurs. Cela ne démontre ni causalité, ni compatibilité des données, ni droits d’exécution.

Dans lib/mcp/registry.ts, le score par terme additionne les correspondances avec le nom (6), le texte sémantique (4), la description (3) et la catégorie (2). Le champ de rappel peut ajouter un point faute d’autre correspondance. Il contient aussi les contre-usages et les relations. Un mot placé dans une contre-indication peut donc attirer la requête. Seule la recherche a fait l’objet de l’ablation. Les six outils MCP ont été appelés localement en HTTP, dont trois refus attendus sur 55 appels. Le classement ne valide aucune autorisation. Studio utilise ses propres plans. Maker a été contrôlé localement sur la génération des types, sans sollicitation de modèle.

| Élément | Déclaration existante | Précondition, effet et preuve | Limite |
|---|---|---|---|
| metric | indicateur, kpi, contextuel | Écart signé et niveau sur valeur finie ou série datée. En cas de refus, aucun écart. | Le sens de la cible appartient à l’appelant. |
| lineChart | indicateur, kpi, contextuel | En mode comparatif, axe numérique ou dates AAAA-MM-JJ, dates distinctes. Les libellés ordinaux restent traçables sans verdict. | Le dernier point chronologique détermine le niveau. La courbe relie les points dans l’ordre fourni. |
| progress | indicateur, kpi, borne-cible | Maximum positif, valeur entre zéro et le maximum. Proportion et nom accessibles. Pas de pourcentage en dehors du domaine. | Avancer ne garantit pas de terminer ni de respecter une échéance. |
| copyField | action, entity | Un clic envoie la valeur à l’adaptateur. Une promesse résolue autorise le message de succès. Le refus propose la copie manuelle. | Le navigateur et l’hôte gèrent l’autorisation. Un adaptateur qui ment reste indétectable. |
| reviewCard | composite, workflow | Révélation puis note booléenne si un gestionnaire est fourni. Retour sur une fiche après changement de contenu sans ancienne réponse visible. | Aucun enregistrement distant ni mesure de mémorisation. |

## Expérience de recherche

A conserve nom et description courte. B ajoute les autres champs historiques hors texte sémantique. C reproduit la recherche courante. L’ablation retire le texte à la fois du bonus et du rappel. Même ordre des candidats, mêmes requêtes et même règle pour les ex æquo. Chaque méthode est exécutée une fois pour les réponses puis trois fois en alternance pour la durée. Comparaison exacte de C avec la fonction exportée. La page est limitée aux quinze premiers résultats. Une absence dans la page vaut un rang supérieur à quinze. Une abstention correspond à une réponse entièrement vide.

| Jeu | Méthode | Juste en tête | Compatible dans les trois premiers | Erreur en tête | Abstention positive | Octets des réponses | Durée médiane locale du lot |
|---|---|---:|---:|---:|---:|---:|---:|
| 35 titres antérieurs | A | 3 | 4 | 18 | 14 | 11 334 | 24 ms |
| 35 titres antérieurs | B | 3 | 4 | 23 | 9 | 18 238 | 114 ms |
| 35 titres antérieurs | C | 4 | 6 | 25 | 6 | 45 734 | 212 ms |
| 10 positifs et 8 négatifs | A | 6 | 6 | 3 | 1 | 19 381 | 18 ms |
| 10 positifs et 8 négatifs | B | 6 | 6 | 3 | 1 | 23 742 | 79 ms |
| 10 positifs et 8 négatifs | C | 3 | 6 | 6 | 1 | 29 536 | 142 ms |

Les quatre colonnes de pertinence portent uniquement sur les cas positifs. **Les trois méthodes proposent quelque chose sur six des huit négatifs et s’abstiennent sur deux.** Les durées et octets portent sur les lots entiers. Régressions de B vers C sur les cas publics 3, 4 et 6. La courbe de température passe du premier au sixième rang. Une courbe de vitesse se trouve devancée par un graphique prédictif et une barre de progression par un suivi de statut. Gains de rang sur 2, 8 et 9. Sur les plans antérieurs, six gains de rang et aucune perte observée dans la page. Le rejeu après mise à jour des descriptions conserve tous les premiers choix et rangs attendus.

Les projections JSON des champs d’entrée occupaient respectivement 16 679, 123 929 et 289 921 octets UTF-8. Certaines chaînes sont répétées dans les index. Ce volume ne représente ni la mémoire réelle ni un contexte de modèle. Mesure sur Linux et Node 24, hors construction des index, sans isolation de charge. Aucune estimation de tokens ou de coût d’inférence. Aucun cycle d’optimisation du classement. Un premier essai technique reconstruisait le champ de rappel de B à chaque requête. Pour l’équité des temps, la version retenue le prépare hors chronométrage.

La référence privée utilise tous les titres anonymisés des 35 plans préexistants, sans filtrage des cas difficiles. Les noms admis viennent du plan, jamais d’une préférence apprise sur ce jeu. Le premier composant d’un plan n’est pas nécessairement sa fonction centrale. Ces exercices sont des exemples de conception, pas des traces d’utilisation. Certains cas ciblés nomment un composant. Les résultats restent séparés. Une alternative correcte hors liste peut être pénalisée. Aucune évaluation en aveugle ou indépendante par un humain et aucune preuve de préférence d’une IA.

## Contrat et compatibilité

La comparaison brute de deux nombres finis a réussi cinq des six contrôles valides et produit douze verdicts indus sur vingt cas. L’ancien chemin réussit les six contrôles et émet vingt verdicts indus. Le candidat réussit les six contrôles et s’abstient vingt fois. Ces erreurs prévues au protocole guident les tests de conformité. Elles ne constituent pas une estimation de généralisation. Les valeurs d’exercice sont reprises des plans de température, allure, calcul et avancement. Les repères sont conventionnels.

- Lire `result.reason` avant tout calcul. En cas d’abstention, `level.status` vaut `abstain`. La valeur jugée, l’écart, la différence et la sévérité valent null. Les anciens consommateurs doivent gérer cette variante. Une direction absente ou une référence à intervalle n’est pas interprétée comme un objectif de hausse ou de baisse.
- Pour fournir les bases, passer `measures.observed` et `measures.target`. Chaque objet contient unit, period, source et quality. Utiliser uniquement des libellés de provenance publics. Les chaînes d’unité et de période sont comparées à l’identique. Seul verified autorise le calcul sur bases déclarées. Sans bases, la comparabilité reste une hypothèse de l’appelant. Aucune authentification de la provenance. La tolérance historique reste de 2 % par défaut, sur une unité absolue au repère zéro. Pour un seuil strict, fournir neutralBand égal à zéro.
- Une plage normale explicite normalRange qualifie une anomalie. La distance défavorable divisée par severeGap, plafonnée à un, donne la sévérité si demandée. Sans échelle, aucune sévérité. La pente est calculée sur la durée normalisée, pas par seconde. Une série invalide n’est pas tronquée pour conclure.
- Python transmet des nombres finis et conserve uniquement x et y des séries. Il refuse les entiers non représentables exactement, les champs inconnus du contexte et le cumul d’un delta et d’un contexte dans metric. Le calcul est exécuté par React dans le client Python. Le rendu historique de metric sans contexte est conservé. Cette parité est bornée aux cas testés. Les plans Studio ne reçoivent aucun nouveau champ.
- Un diagnostic exploratoire en plus du protocole a révélé trois erreurs de session ou d’adaptateur sur le paquet précédent aux quatre largeurs. Les trois sont absentes du candidat dans le même parcours. Le seuil de géométrie de la barre a été ajouté après observation d’une hauteur nulle dans la wheel. La simple vérification du pourcentage ne suffisait pas.

Coût de maintien observé avant ajout du rapport et des reçus, 37 fichiers changés, 876 lignes ajoutées et 192 retirées, tests et protocole compris. Huit assertions dépendaient des anciennes conventions statistiques. Les tests les rejouent avec des bornes et échelles explicites. Une régression du nom accessible d’une progression hors domaine et une disparition du tracé dans la wheel ont nécessité deux corrections supplémentaires. Coûts futurs de revue, maintenance de l’ablation par remplacement de source et adaptation des consommateurs non chiffrés. Aucun changement de licence, publication ou curation.

## Reproduire

Depuis un clone avec le commit bf4ab70 accessible, installer les dépendances verrouillées à la racine et dans packages/core. Utiliser Node 24, Python 3.12 et Playwright avec Chromium.

```bash
python scripts/validate-semantics.py --strict
node scripts/semantics/compare.mjs
node scripts/semantics/search.mjs
npm run gate:types --prefix packages/core
npm run gate:test --prefix packages/core
npm run build --prefix packages/core
node_modules/.bin/vitest run
```

Le fichier holdout.json, passé en argument facultatif à search.mjs, est vérifié par empreinte. Les réponses détaillées publiques donnent les rangs par identifiant sans les titres privés. Pour reproduire la première mesure, exécuter search.mjs dans un arbre bf4ab70 avec le script et les cas copiés, sans toucher à son registre. Pour les essais navigateur, construire et installer les deux paquets selon [la procédure consommateur](../maker/README.md). Copier demo.jsx, style.css et build.mjs de scripts/semantics dans ce consommateur. Exécuter `node build.mjs`, puis `python "$repo/scripts/semantics/browser.py"` depuis ce dossier. Le module Plotly optionnel non utilisé reste externe. Pour le diagnostic apparié, copier events.mjs dans chaque installation isolée, lancer `node events.mjs` puis passer les deux fichiers events.html, ancien puis nouveau, à events.py.

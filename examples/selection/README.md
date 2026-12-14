# Vérifier la recherche de composants

Après construction de packages/core, lancer depuis la racine du dépôt avec Node 22.12 ou ultérieur.

```sh
node examples/selection/bench.mjs
node examples/selection/bench.mjs --extra
```

La première série a servi au réglage. La seconde a été écrite après ce réglage pour essayer des formulations différentes. Les deux séries sont synthétiques. On vérifie séparément les noms canoniques, le vocabulaire indexé, les demandes avec réponse, les demandes ambiguës et les demandes hors couverture. Une première position ambiguë ne compte pas comme un succès. La présence d’un alias parmi trois réponses mesure la couverture du vocabulaire. Elle ne prédit pas la qualité en usage réel.

Règle de contrôle du dépôt. Au moins 90 % de premières positions et 97 % dans les trois premières, aucune réponse assurée sur les cas négatifs ou ambigus, chaque alias et chaque identifiant retrouvés. Compléter les exemples par des requêtes anonymisées des produits lors des prochaines itérations.

## Scénarios inspirés des produits

Exécuter `node examples/selection/bench.mjs --products` pour rejouer 30 intentions et six demandes hors périmètre, rédigées à partir de cas d’usage de l’atelier. L’essai initial donnait 26 réponses conformes sur 36. Les corrections de vocabulaire et de distinction entre service et interface utilisent ces exemples. Les résultats après correction relèvent donc de la non-régression.

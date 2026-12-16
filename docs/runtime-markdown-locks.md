# Rendu Markdown de la wheel Python

Le frontend embarque Core par un lien local. Selon l’ordre des installations, les dépendances transitives de Markdown sont résolues dans l’arbre racine ou dans celui de Core. Les deux jobs du run 49620681189 ont produit des index principaux distincts, même après neutralisation des noms de fragments JS. La différence de 375 octets persistait également dans le run 49656794722. Les deux fichiers Studio étaient déjà identiques dans chaque paire.

## Décision

Utiliser dans le verrou racine les versions et empreintes déjà retenues dans packages/core pour @ungap/structured-clone (1.3.1) et property-information (7.2.0). Les plages déclarées les acceptent. Aucun changement de manifeste, de licence, de signature ou de publication. Le test compare les deux entrées sans figer leur numéro pour les mises à jour conjointes.

## Reproduction

Dans deux copies propres du même arbre, avec le même dist de Core, installer la racine par npm ci --ignore-scripts. Uniquement dans la seconde copie, installer ensuite les dépendances de packages/core par npm ci --prefix packages/core --ignore-scripts. Dans chaque copie, depuis bpm/frontend, lancer npm ci --ignore-scripts puis node node_modules/vite/bin/vite.js build --outDir ../../rebuilt. Comparer les chemins et empreintes des fichiers dans rebuilt. Ne pas mélanger ces résultats avec les ressources ajoutées ensuite par scripts/build-studio.mjs.

Avant correction, les deux résolutions reproduisent chacune l’index principal d’un des deux jobs du run 49620681189 après normalisation des noms de fragments. Les deux assertions de tests/runtime-markdown-locks.test.ts échouent sur le verrou initial. Après correction, 23 tests ciblés passent. Avec le dist Core du job modules du run 49656794722 et l’installation racine corrigée, les dix fichiers produits par Vite ont les mêmes chemins et octets que ceux de ce job. Cette comparaison porte sur la sortie Vite et ne garantit pas la reproductibilité intégrale des archives wheel. Contrôler à nouveau les deux artefacts de CI avant distribution.

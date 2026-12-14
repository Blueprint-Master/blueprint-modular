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

# Studio · Préserver les projets locaux et les transférer sans écrasement

Décision du 15 décembre 2026 (priorité 6, lot persistance).

## Problème reproduit

Le précédent `restore()` de `Workshop.jsx` attrapait toute erreur JSON, de lecture ou de validation, puis prenait un projet d’exemple. Une écriture automatique de cette liste avait lieu à l’initialisation. Sur le code précédent, deux essais isolés — JSON malformé et liste contenant un projet valide puis un projet invalide — remplacent la valeur originale par l'exemple. Le problème est celui de la bibliothèque de projets, pas celui de l'éditeur de spécifications ancien.

## Choix

- Conserver la clé existante `modular-ateliers-v2` et le format tableau JSON : aucune migration ni serveur. Seule l'absence réelle de la clé initie un nouvel atelier.
- Restituer les projets valides d'une collection partiellement invalide. Conserver intégralement la chaîne brute et suspendre toute écriture si la restauration est partielle ou indisponible.
- Comparer chaque écriture avec le dernier instantané exact lu/écrit. Un autre onglet ayant déjà écrit ne doit pas être écrasé par une session périmée. Ce garde-fou séquentiel n'est pas une transaction atomique inter-onglets.
- Réactivation explicite : sauvegarder la chaîne brute dans une clé de secours distincte, vérifier sa relecture exacte, puis ne remplacer la valeur principale que si l'instantané est encore identique. Un quota insuffisant ou un conflit bloque la récupération. L'original brut peut également être téléchargé depuis la session de récupération.
- Export de la session entière en JSON, via Mes projets et via l'indicateur d'échec de sauvegarde. Import d'un tableau de projets, tous validés avant modification ; les collisions d'identifiant créent des copies, sans supprimer les projets existants. L'import d'un projet unique existant reste inchangé.
- Un avertissement de fermeture est ajouté lorsque les modifications de la collection n'ont pas pu être sauvegardées. L'utilisateur garde le choix de télécharger sa session.

## Vérification et limites

`cd studio && node --test tests/project-store.test.mjs` : 15 tests, notamment JSON invalide, récupération partielle, erreur de lecture, échec quota, reprise, conflit d'onglet séquentiel, import valide/invalide, échec de copie de secours et contrôle du contenu de secours avant remplacement. Ces tests isolent la logique sur un stockage simulé. Le JSX a également passé la transformation syntaxique esbuild. Le contrôle `MODULAR_TEST_CHROMIUM=/chemin/chromium python scripts/verify-studio-persistence.py` a été exécuté dans Chromium réel : 5/5, restauration partielle sans écrasement, récupération explicite avec copie exacte, persistance après rechargement, conflit de deux onglets réels et échec quota réel conservant l'ancienne valeur. Ce test exécute le même module dans un harnais HTTP minimal avec localStorage du navigateur, sans monter l'interface React complète. La CI doit confirmer compilation, export et non-régression de l'ensemble.

Pas de synchronisation distante, pas de test de collision atomique, pas de validation matérielle Android/extension. Si l'accès au stockage est refusé, la session reste temporaire : télécharger puis réimporter dans un autre profil/appareil. L'import de session utilise les validateurs actuels et la limite de taille existante de 8 Mo, avec rejet intégral des projets incompatibles ; l'import individuel reste possible (y compris la procédure existante de substitution des polices). L'original brut peut contenir des données personnelles et ne doit pas être partagé automatiquement.

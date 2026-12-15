# Export planifié · 15 décembre 2026

## Respecter la fréquence annoncée

La démonstration de e63f9b0 propose le samedi pour une demande du vendredi à 08:00 à échéance de 08:00, malgré le choix « jours ouvrés ». Elle saute le lundi et le premier du mois en cours avant l'heure choisie. Sur les 22 cas gelés dans 3cf04d8, le navigateur affiche la bonne échéance 14 fois. La règle sans fréquence donne 11 bonnes dates et la correction en donne 22. Ces contrôles internes ne mesurent aucune performance d'IA.

Préserver daily pour les planifications Python existantes, y compris le week-end. Ajouter weekdays du lundi au vendredi dans le simulateur, la console, la validation d’entrée et le worker. Le nom daily dans les cas gelés désigne le choix historique du simulateur. La nouvelle valeur est explicite et ne nécessite aucune réécriture des bases. Avant toute utilisation réelle, tous les consommateurs de la base doivent accepter weekdays. Aucune activation dans ce lot.

## Utiliser le calendrier civil

Choisir la première occurrence strictement future selon le fuseau local du navigateur pour la simulation ou le fuseau demandé pour Python. Le jour civil garde l'heure attendue au changement de saison. N'appliquer aucun calendrier férié implicite. Ne pas déplacer au lundi les premiers du mois qui tombent le week-end. Recalculer les prévisions des lignes actives au retour dans l'onglet et au changement de minute. Suspendre masque la date. La simulation ne livre aucun courriel.

## Garder la date et les commandes ensemble

À 390 px, les actions étaient à l'autre bout d'un tableau défilant. Réutiliser les rendus de colonnes sous forme de liste sur petit écran. Garder la confirmation de suppression et annoncer l'erreur de saisie. Les deux tailles testées dans la recette de l'application installée sont 390 et 1440 px. L'assemblage isolé du simulateur a également été exercé à 320 et 1024 px en français et anglais. Ces essais utilisent Chromium sur ordinateur.

## Rejouer

Depuis la racine du dépôt avec Node 22.12 ou plus récent et Python 3.12 disposant des fuseaux IANA, lancer les commandes suivantes.

~~~bash
node --experimental-strip-types scripts/verify-export-calendar.mjs > dates.json
python -m unittest discover -s tests/python -p test_scheduled_exports.py -v
~~~

Les 330 lignes de dates.json couvrent les 22 exemples, cinq heures et trois fuseaux. Vérifier chaque due avec bpm.scheduled_exports.next_due(after, frequency, hour, zone). Les tests du catalogue et de la console se lancent dans le processus existant de recette des modules avec des services éphémères isolés. Le test de console utilise un récepteur SMTP local.

## Afficher le fuseau de la planification

Un essai supplémentaire sur ab1082b a montré que l’heure affichée dans la console dépendait du poste de consultation. Le créneau de 08:00 à Paris apparaissait à 02:00 sur un navigateur new-yorkais et le créneau de 08:00 à New York apparaissait à 14:00 à Paris, sans précision du fuseau de lecture. Les instants enregistrés étaient corrects. Afficher l’échéance dans le fuseau de la planification et l’indiquer dans la cellule. En cas de fuseau inconnu du navigateur, afficher explicitement l’instant UTC. Les quatre couples testés sur le banc local avec l’adaptateur Python et une base jetable ont restitué 08:00 dans le fuseau demandé. Le test d’installation contrôle également cette cellule. Le banc local ne valide ni les autorisations de l’API ni une livraison distante.

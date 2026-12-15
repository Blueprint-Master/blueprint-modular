# Vérifier la décision jusque dans le rendu

Le protocole 97f2f86a218b323e39f63691e5d794583cfffda3 a été figé sur d218733 avant correction. Le déplacement de la base de revue conserve le même arbre de protocole. Les fichiers de results contiennent toutes les sorties des sondes, y compris les refus et les erreurs. Aucun changement de classement ou d’annotation.

## Lecture des résultats

Les 22 consommateurs React de interpret donnent déjà le bon état interne sur les trois entrées du protocole. Chaque version conserve 22 résultats favorables et 44 abstentions, sans faux positif sur ces seuls verdicts. Le radar n’émet aucun verdict global. Le témoin arithmétique réussit le contrôle et refuse NaN. Il accepte à tort 3 m face à 2 s. Répliquer ce même calcul sur 22 composants ne crée pas 22 observations indépendantes.

| Observation par situation | Parent | Candidat |
|---|---:|---:|
| Repère dessiné malgré le refus, sur les quatre tracés ciblés | 4 | 0 |
| HTML contenant NaN ou Infinity avec cible non finie, sur 23 rendus | 4 | 0 |
| Indisponibilité explicite dans le texte, titre ou libellé, par entrée invalide | 18/23 | 23/23 |
| Exceptions des deux jauges confrontées à [null] | 2 | 0 |
| Capteur « 3 kg » comparé au seul nombre 2 | favorable | abstention |

Le trait de prévision et la progression circulaire restent distincts des repères. Dans Reperes.html, deux sorties de rendu serveur sont sélectionnables hors ligne. Le libellé de tendance du spécimen est développé en mots pour éviter un glyphe manquant. Les tests contrôlent le nombre de traits pointillés, le fond, les dimensions et le retour à l’état initial. La relecture de l’artefact extrême donnait déjà null après sérialisation. La différence devient explicitement nulle avant sérialisation avec motif overflow, au lieu de laisser JSON convertir Infinity.

Les 13 fragments bilingues de 12 pages de modules lèvent AttributeError sur le parent. Les 35 libellés, valeurs et deux variations sont conservés sans duplication dans 13 groupes sur la wheel candidate. Sans enveloppe, les deux wheels conservent les valeurs à la collecte. Le client regroupe automatiquement les métriques consécutives, ce qui suffit pour une seule rangée. Le test concaténé ajoute deux témoins, texte et zéro. Le client historique rend un groupe de 37 cartes, dont 33 variations inventées et une variation texte devenue NaN. Le candidat conserve les 13 groupes, les deux témoins adjacents et une mesure sans direction dans une dernière rangée séparée. Aucune variation inventée et aucun débordement horizontal constaté aux quatre largeurs. Les appels simples restent préférables si les limites de groupe n’ont aucune importance.

## Coûts et limites

- Corpus des groupes, octets UTF-8 additionnés sans séparateur entre fragments. La tentative historique coûte 1 712 octets d’entrée et 26 de sortie JSON vide. La réécriture minimale à plat ajoute 1 290 et 3 134 octets, soit 6 162 en deux tentatives comptées ensemble. Le candidat groupé utilise 1 712 et 3 771, soit 5 483 en une tentative. Partir directement à plat reste moins coûteux à 4 424 octets, sans préserver les limites. Ces deux tentatives sont une simulation de correction déterministe.
- Le passage des 23 entrées de contrôle à la déclaration des bases augmente la charge JSON de 2 273 à 6 160 octets. L’abstention pour unité incompatible justifie ce surcoût lorsque la comparabilité est incertaine. Ne pas en déduire une obligation générale. Le codage de NaN en chaîne sert uniquement au comptage. Le rendu reçoit le nombre JavaScript.
- Sur ce passage, les temps de collecte cumulés pour treize groupes sont inférieurs à une milliseconde. Quatre ouvertures locales avec les témoins prennent ensemble 379 ms à plat sur le parent et 463 ms sur le candidat avec un contrôle supplémentaire. Un seul passage, démarrage et charge variables, tâches concurrentes, aucune conclusion de vitesse. Voir localNs, localMs et ms par rendu dans les fichiers bruts. Lecture humaine, recherche, correction libre et coût LLM non instrumentés. Aucun décompte de tokens.
- Maintenance du lot seul, hors documents et tests, 19 fichiers modifiés, 180 lignes ajoutées et 94 retirées. Exposer la nouvelle référence de metric demande de vérifier les appels qui comparent le retour à None. Le groupe contrôle sa propre opération, sans annuler les appels Python déjà évalués, notamment si un argument lève une exception.
- Limites du corpus. Ces fragments de documentation ont été repérés pendant le diagnostic. Ce ne sont ni des parcours métier entiers ni des demandes indépendantes d’utilisateurs. Les deux langues d’une page ne fournissent pas deux preuves indépendantes. Les mesures de rendu ne remplacent ni lecteur d’écran ni jugement externe. Refaire une évaluation indépendante sur de nouvelles demandes anonymisées avant toute généralisation. Les contre-exemples de classement et les refus du lot précédent restent dans docs/semantics.

## Reproduction

Utiliser Node 24, Python 3.12 et Playwright avec Chromium. Construire depuis d218733 et depuis ce candidat selon docs/maker/README.md, avec deux installations isolées. Les numéros de paquet sont inchangés. Contrôler les empreintes. Créer un dossier de travail avec src vers ce dépôt, old et isolated contenant les installations npm du parent et du candidat, puis créer proofs, before et grouped. Exécuter depuis ce dossier.

~~~bash
set -eu
bash src/scripts/consumers/verify-ssr.sh
# Activer l’environnement de la wheel d218733.
python src/scripts/consumers/rows.py src >proofs/rows-before.json
(cd before && python ../src/scripts/consumers/browser.py ../src flat)
# Activer l’environnement distinct de la wheel candidate.
python src/scripts/consumers/rows.py src >proofs/rows-after.json
(cd grouped && python ../src/scripts/consumers/browser.py ../src grouped)
python src/scripts/consumers/verify.py
~~~

Les témoins utilisent les mêmes entrées. Préciser max=5 pour progress, dont la valeur 3 dépassait l’échelle par défaut lors de la mise au point. Le lecteur de fragments extrait seulement les arguments littéraux. Le contrôle final corrige une capture tardive de variable dans le comparateur et tient compte du regroupement automatique des deux témoins. Le rendu de secours avait aussi échoué à cause de l’apostrophe dans le fil d’Ariane. Le parcours de secours est rejoué à chaque largeur.

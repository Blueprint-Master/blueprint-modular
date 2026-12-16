# Réservation et workflow · protocole du 15 décembre 2026

Référence e63f9b0. Scénarios de régression internes établis avant correction. Utiliser uniquement les deux simulateurs locaux. Observer dans le navigateur les actions disponibles, les nombres, les messages et les éléments qui restent après l’action. Aucun appel de réservation réelle. Horloge de test fixe pour rendre reproductibles les écritures successives dans la même milliseconde. Refaire aussi en temps normal.

## Contrat et comparaisons

La salle la plus demandée se mesure en réservations. Le taux d’occupation se mesure en heures. Comparer à l’affichage historique et à la variante simple qui départage par heures occupées puis par ordre d’apparition. En cas d’égalité indiquer les ex æquo ou l’égalité, sans prétendre qu’il existe une gagnante unique. Vérifier les cinq états après les opérations ci-dessous. Compter une fausse attribution pour chaque nom unique injustifié et un manque pour toute gagnante unique non affichée.

| État | Opération cumulée | Réservations Hugo, Colette, Rimbaud | Heures | Résultat |
| --- | --- | --- | --- | --- |
| A | Chargement | 4,4,3 | 5,5,3 | égalité |
| B | Hugo lundi 11–12, Alpha | 5,4,3 | 6,5,3 | Hugo |
| C | Colette lundi 12–14, Bravo | 5,5,3 | 6,7,3 | égalité |
| D | Conserver puis annuler Alpha | 4,5,3 | 5,7,3 | Colette |
| E | Annuler Bravo | 4,4,3 | 5,5,3 | égalité |

Après D, Bravo et les onze réservations initiales doivent rester, y compris si l’horloge ne progresse pas. Tester aussi le refus d’un titre vide, le conflit mardi 13–15 en salle Hugo, la sortie du planning à 17 h pour deux heures, la correction sans ressaisie, le détail en lecture seule et la deuxième case d’une réservation. Un refus ne modifie aucun compteur. Confirmer l’annulation seulement sur une réservation de l’utilisateur. Vérifier sur petit écran que jour, heure et action restent identifiables, puis sur ordinateur. Contrôler FR et EN.

## Workflow

Partir du document validé. Vérifier l’archivage, le retour de démonstration au brouillon, la validation puis l’archivage. Seule la transition autorisée peut être proposée à chaque étape. Le journal conserve chaque transition une fois, sauf réinitialisation explicite. Aucun verdict sur des permissions serveur.

## Limites

Ne pas assimiler ces cas ciblés à un jeu BEAM indépendant. Conserver les échecs, les corrections, le nombre de parcours et la taille des fichiers. Les durées locales dépendent de la machine et ne mesurent ni tokens ni coût d’IA.

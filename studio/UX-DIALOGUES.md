# Recette UX — dialogues du Studio

**Décision (15 décembre 2026).** Préserver la charte et la composition générale existantes. Corriger la stabilité de la bibliothèque, la continuité clavier et les erreurs du parcours IA, sans modifier les contrats, les contenus du catalogue, le moteur ou l'export.

## Constats et corrections

Sur le Studio déployé, le dialogue Bibliothèque se redimensionnait à chaque variation du nombre de résultats. Quand la recherche ne produisait aucun résultat, la saisie se déplaçait de 250 px à la verticale (fenêtre 1363 × 936). La fermeture de Bibliothèque et d'Assistant laissait le focus sur le document, au lieu de le restituer au bouton à l'origine de l'action.

Sur l'artefact compilé du candidat `d2187334ee6d6f467ebd172282e593a4a37a800c` et le code Vite du même candidat après correction, la recette Chromium a donné :

| Fenêtre | Déplacement vertical du champ, avant | Après | Focus initial retrouvé après fermeture de Bibliothèque et d'Assistant |
|---|---:|---:|---|
| 320 × 640 | 9,83 px | 0 px | 0/2 → 2/2 |
| 390 × 844 | 123,59 px | 0 px | 0/2 → 2/2 |
| 768 × 1024 | 269,95 px | 0 px | 0/2 → 2/2 |
| 1440 × 900 | 235,39 px | 0 px | 0/2 → 2/2 |

* Conserver les contrôles de Bibliothèque en place et faire défiler ses résultats ; afficher une seule colonne sur mobile. Pour les fenêtres très basses, autoriser le défilement intégral du dialogue plutôt que rendre inaccessibles des commandes.
* Conserver les dialogues natifs, restaurer le focus du déclencheur à la fermeture, y compris par Échap et insertion d'un bloc ; n'activer automatiquement le champ de recherche que sur des fenêtres de largeur supérieure à 700 px.
* Relier l'alerte existante du plan JSON au champ concerné. Dans l'instruction de secours du presse-papiers, nommer ce champ plutôt que désigner sa position.
* Ne pas redessiner les composants, la galerie ni l'atelier dans cette PR.

## Recette reproductible

Depuis la racine du dépôt, après reconstruction de l'Atelier et installation de Playwright/Chromium :

```sh
python studio/scripts/verify-dialogs.py
# Ou, depuis un serveur Vite lancé localement :
python studio/scripts/verify-dialogs.py --url http://127.0.0.1:5173/
```

Le script vérifie le focus initial selon largeur, le défilement des résultats, la stabilité de la recherche même vide, le retour clavier par Échap, par bouton et par insertion, l'association de l'erreur IA au champ, et l'absence de débordement horizontal ou d'erreurs JavaScript. Les quatre fenêtres ci-dessus et une fenêtre 390 × 400 (mode court, défilement intégral) ont été passées individuellement ou en lot sur Vite en environnement Chromium headless, avec 15 retours de focus correctement observés. Les captures des dialogues ont été examinées visuellement à 320 et 1440 px. La suite `npm test` de Studio a réussi (263/263).

**Limites.** La compilation de production locale a dépassé les ressources de l'environnement partagé après transformation de 2 282 modules ; la validation de la spécification précédant la compilation est passée. Les tests UI ont donc porté sur la source Vite corrigée, pas sur un nouvel artefact production. La recette automatisée doit être rejouée sur l'artefact effectivement publié avant livraison. Les tests ne couvrent pas les claviers virtuels physiques, VoiceOver/TalkBack, tous les modes de zoom ni l'ensemble des dialogues ou de la charte. Aucun déploiement.

## Mise à jour sur la convergence

Les modifications de dialogue ont été réappliquées par fusion trois voies au Workshop incluant la reprise de sauvegardes P6, sur le head de convergence `13e7436f0df16c905c7cf4284f10fa65663106d1`. Aucun conflit textuel et les fonctions de persistance/récupération sont conservées ; les fichiers Assistant et styles étaient identiques au candidat initial. Cette mise à jour est une intégration de source : la recette des cinq formats documentée ci-dessus n'a pas été rejouée sur l'ensemble consolidé ; elle doit l'être avant fusion de cette PR.

La seule retouche hors dialogues au moment de la convergence est la suppression de la ligne blanche surnuméraire en fin de Workshop.jsx (hygiène du diff).

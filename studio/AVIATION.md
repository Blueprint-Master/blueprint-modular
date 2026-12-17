# Repère et instruments de vol

Dans la bibliothèque, choisir **Repère aérien** ou **Instruments de vol**. Les deux blocs affichent des valeurs locales statiques. Ils ne lisent aucun capteur et n’établissent ni la provenance ni la validité opérationnelle d’un relevé. Ne pas utiliser pour la navigation.

Pour un plan, omettre les champs pour reprendre l’exemple complet ou fournir tous les champs du bloc. Un titre seul ne doit pas transformer un relevé de démonstration en observation apparemment réelle. Dans l’éditeur, modifier les champs du bloc déjà créé puis vérifier l’aperçu. Une erreur remplace le dessin jusqu’à correction.

```json
{
  "target": "site",
  "title": "Vol",
  "components": [
    { "name": "bpm.aircraftMarker", "fields": {
      "title": "Repère aérien", "body": "propeller", "value": "265"
    }},
    { "name": "bpm.flightInstruments", "fields": {
      "title": "Instruments", "body": "Exemple fictif", "lines": "7 | -16 | 265 | 2100 | 340 | -280"
    }}
  ]
}
```

Le repère reçoit une silhouette (`jet`, `propeller`, `helicopter` ou `drone`) et un cap entier en degrés de 0 à 359. Le cap est aussi écrit sous la silhouette, notamment pour le drone symétrique.

Le panneau reçoit une légende et un seul relevé. Utiliser des entiers en écriture décimale, sans unité dans les champs. Les limites suivantes définissent le format de saisie de Studio.

| Position | Mesure | Minimum | Maximum |
| --- | --- | ---: | ---: |
| 1 | Assiette en degrés | −90 | 90 |
| 2 | Roulis en degrés | −180 | 180 |
| 3 | Cap en degrés | 0 | 359 |
| 4 | Altitude en m | −9999 | 99999 |
| 5 | Vitesse air en km/h | 0 | 9999 |
| 6 | Vitesse verticale en m/min | −9999 | 9999 |

Les deux caps restent indépendants. La légende est déclarative. Aucune conversion ou synchronisation automatique. Ces restrictions s’appliquent aux plans Studio, y compris via le pont Python. L’API React directe conserve ses propriétés facultatives et ses unités configurables.

Après construction de l’atelier, exécuter `python scripts/verify-studio-aviation.py /tmp/aviation` avec Playwright et Chromium (variable `MODULAR_TEST_CHROMIUM` pour choisir le binaire). Les tests de plan se trouvent dans `studio/tests/aviation.test.mjs`.

## Demandes assistées

Lorsqu’un de ces blocs ou le profil de vol arrive en tête, une mention explicite de GPS, de télémétrie ou de flux peut faire refuser une insertion automatique. C’est une précaution lexicale. Elle peut aussi bloquer une négation ou manquer une paraphrase. Pour un relevé fixe, sélectionner le nom exact du composant puis renseigner les valeurs. Une connexion réelle nécessiterait une intégration distincte.

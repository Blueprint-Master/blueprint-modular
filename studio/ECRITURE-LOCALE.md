# Commentaires et consignes temporaires

Dans Studio, ajouter **Fil de commentaires** ou **Saisie de consigne**. La configuration figure dans le projet et dans ses exports. Utiliser un pseudonyme fictif. Le contenu saisi pendant la consultation reste dans la vue. Un rechargement, la fermeture ou un changement de configuration peut le faire disparaître.

- Dans le fil, ajouter un commentaire, répondre ou annuler une réponse. Une profondeur de 0 limite le fil aux commentaires principaux. La valeur 3 autorise trois niveaux de réponses. La date provient de l’horloge du navigateur. Le pseudonyme ne vérifie aucune identité.
- Dans la consigne, choisir **Aperçu** ou utiliser Ctrl ou Cmd avec Entrée. Les retours à la ligne sont conservés. Une modification masque l’ancien aperçu. Échap efface la saisie. La limite de 1 à 4 000 compte les unités UTF-16 comme le champ HTML. Un emoji peut occuper plusieurs unités. Aucun modèle ne reçoit ce texte.

Laisser les champs vides dans le plan avec `fields: {}` pour prendre l’exemple entier, ou fournir les trois chaînes de chaque bloc. Le titre et le second champ doivent être visibles. Écrire le nombre sans signe ni zéro initial. Le plan refuse les champs de connexion et les fonctions. Dans Core, `localLabels` change les libellés. Les effets des callbacks restent à la charge de l’application qui les fournit. Studio n’installe que des callbacks locaux. La recherche textuelle peut ignorer une négation ou proposer un autre bloc. Pour une demande connue, choisir le nom canonique.

## Essai hors connexion

Copier le plan suivant dans `plan.json`.

```json
{
  "title": "Atelier d’écriture",
  "target": "site",
  "components": [
    {
      "name": "bpm.commentThread",
      "fields": {
        "title": "Fil de commentaires",
        "body": "Plume",
        "value": "1"
      }
    },
    {
      "name": "bpm.promptInput",
      "fields": {
        "title": "Saisie de consigne",
        "body": "Précisez le ton et le sujet",
        "value": "80"
      }
    }
  ]
}
```

Depuis la racine des sources, après compilation de Core et Studio, installer la roue Python de la même révision. Prévoir Python 3.12, Playwright et Chromium, puis exécuter les commandes suivantes. L’option `-P` évite de masquer la roue par le dossier local du même nom.

```bash
python scripts/verify-studio-writing.py proofs/views
python -P -c 'import json, pathlib, bpm; pathlib.Path("ecriture.html").write_bytes(bpm.studio_export(json.loads(pathlib.Path("plan.json").read_bytes())))'
python scripts/verify-writing-exports.py proofs/views ecriture.html
```

Le dernier contrôle accepte aussi les chemins des quatre fichiers index.html décompressés produits avec les mêmes composants et les mêmes champs. Il teste la vue dans Chromium aux largeurs 320, 390 et 1440 pixels. La vérification ne couvre ni l’installation sur un appareil ni une publication.

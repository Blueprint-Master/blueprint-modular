# Afficher le signal réseau du navigateur

Dans la bibliothèque de Studio, insérer **Signal réseau du navigateur**. Choisir un titre et une consigne en texte brut, chacun sur une ligne avec du texte visible. Éviter les secrets et les données personnelles. Le texte est intégré au fichier exporté.

Le bloc lit `navigator.onLine` au chargement, à la restauration de page et lors des événements `online` et `offline`. Il indique « État inconnu » si le signal est indisponible ou non booléen. Le navigateur peut se déclarer en ligne alors que le service reste inaccessible. Le bloc ne teste aucun serveur, ne consulte aucune file et ne sauvegarde ni ne synchronise les données.

Dans React, la propriété `signal="fr"` ou `signal="en"` de `OfflineIndicator` active ce mode local. Sans cette propriété, le composant Core conserve son fonctionnement historique. Dans Studio, confirmer toute suggestion par le nom canonique `bpm.offlineIndicator`. La recherche par phrase peut se tromper ou s’abstenir.

## Essai avec le paquet Python reconstruit depuis cette branche

Enregistrer le plan suivant sous `plan.json`. Les autres cibles possibles sont `app`, `desktop` et `extension`. Un objet `fields` vide reprend l’exemple en entier. Pour personnaliser le bloc, fournir les deux champs.

```json
{
  "title": "Carnet de terrain",
  "target": "site",
  "components": [
    {
      "name": "bpm.offlineIndicator",
      "fields": {
        "title": "Signal du navigateur",
        "body": "Gardez une copie locale du carnet."
      }
    }
  ]
}
```

```bash
python -P -c 'import json, pathlib, bpm; pathlib.Path("reseau.html").write_bytes(bpm.studio_export(json.loads(pathlib.Path("plan.json").read_bytes())))'
```

Ouvrir reseau.html. Basculer le navigateur hors ligne puis en ligne. Vérifier le changement du statut, la mention permanente « Accès au service non vérifié » et la conservation de la consigne.

## Contrôles dans le dépôt

Après reconstruction du Studio et du paquet Python, avec Playwright et Chromium installés et reseau.html à la racine, lancer les commandes suivantes.

```bash
python scripts/verify-studio-network.py preuves
python scripts/verify-network-exports.py preuves reseau.html
```

Ces contrôles parcourent des largeurs de 320, 390 et 1440 pixels dans Chromium. Le rendu HTML extrait d’un paquet ne valide ni une installation native ni le fonctionnement dans un navigateur avec l’extension chargée.

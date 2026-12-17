# Lire une rubrique sur place

Dans la bibliothèque de Studio, insérer **Navigation horizontale** pour voir les choix côte à côte ou **Menu contextuel** pour les ouvrir depuis le bouton Rubriques. Chaque bloc affiche le premier texte au chargement. Choisir une autre rubrique remplace le texte de ce seul bloc. Le menu accepte les flèches, Début et Fin. Entrée valide le choix et Échap ferme sans le modifier.

Dans les propriétés, remplir Titre et Rubriques. Saisir de 2 à 12 lignes, chacune composée d’un libellé et d’un texte séparés par une seule barre verticale. Les deux parties doivent être visibles. Les libellés doivent être distincts après suppression des espaces aux extrémités, normalisation NFC et passage en minuscules. Une ligne vide, un caractère de contrôle ou une ligne incomplète bloque le rendu. Corriger la ligne pour le rétablir.

Le fichier exporté contient tous les textes. Le choix courant se perd au rechargement. Ces blocs n’ouvrent aucun lien et n’exécutent aucune commande. Les données sont du texte brut. Éviter les contenus confidentiels. Pour une composition reproductible, employer les noms canoniques. La recherche par phrase peut se tromper ou s’abstenir, y compris devant une négation.

## Essai avec le paquet Python reconstruit depuis cette branche

Enregistrer le plan suivant sous `plan.json`. Les autres cibles possibles sont `app`, `desktop` et `extension`. Un objet `fields` vide reprend l’exemple en entier. Pour personnaliser un bloc, fournir les deux champs.

```json
{
  "title": "Atelier du livre",
  "target": "site",
  "components": [
    {
      "name": "bpm.topNav",
      "fields": {
        "title": "Étapes de reliure",
        "lines": "Pliage | Plier les cahiers.\nCouture | Coudre au fil de lin.\nDorure | Poser la feuille d’or."
      }
    },
    {
      "name": "bpm.contextMenu",
      "fields": {
        "title": "Choix du papier",
        "lines": "Vélin | Surface lisse.\nVergé | Trame visible.\nJapon | Fibres longues."
      }
    }
  ]
}
```

```bash
python -P -c 'import json, pathlib, bpm; pathlib.Path("rubriques.html").write_bytes(bpm.studio_export(json.loads(pathlib.Path("plan.json").read_bytes())))'
```

Ouvrir rubriques.html hors ligne, sélectionner Dorure puis Japon. Vérifier que les deux textes restent visibles et que le rechargement rétablit Pliage et Vélin.

## Contrôles dans le dépôt

Après reconstruction du Studio et du paquet Python, avec Playwright et Chromium installés et le fichier de test ci-dessus à la racine, lancer les commandes suivantes.

```bash
python scripts/verify-studio-sections.py preuves
python scripts/verify-section-exports.py preuves rubriques.html
```

Ces contrôles parcourent des largeurs de 320, 390 et 1440 pixels dans Chromium. Un fichier HTML extrait d’une archive d’extension ne suffit pas à vérifier l’installation dans le navigateur.

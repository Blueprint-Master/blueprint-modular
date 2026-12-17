# Acquitter une alarme et choisir un modèle dans la vue

Dans Studio, ajouter **Panneau d’alarmes** et **Sélecteur de modèle**. Les deux blocs acceptent leur exemple complet ou tous les champs personnalisés. Leur état interactif se réinitialise au rechargement. Une modification de la liste annule les choix en cours.

- **Alarmes** accepte 1 à 30 lignes de cinq cellules séparées par une barre verticale. Fournir dans l’ordre le code, la gravité déclarée (`critical`, `high`, `medium`, `low`, `info`), un instant UTC à la seconde entre les années 1000 et 9999, l’état (`active` ou `acknowledged`) et le titre. L’heure de la machine est aussi affichée. Les entrées sont classées par gravité puis de la plus récente à la plus ancienne. On peut annuler les acquittements locaux dans l’ordre inverse, sans effacer ceux déjà présents dans les données. Le panneau ne détecte ni ne résout un incident. Il n’envoie rien à un automate.
- **Modèles** accepte 2 à 20 lignes de trois cellules. Indiquer le code, le nom et le fournisseur déclaré. Éviter les doublons de nom chez le même fournisseur. **Modèle initial** doit contenir le code exact d’une option. Le bloc restitue le fournisseur et le code sélectionnés. Il ne valide ni la disponibilité ni les capacités et n’effectue aucune inférence.
- Utiliser des codes uniques sans distinction de casse, de 1 à 40 lettres ASCII, chiffres, tirets ou tirets bas. Séparer les entrées par un saut de ligne. Les cellules doivent être visibles et les codes stables.

Pour la composition automatisée, préférer les noms canoniques quand le besoin est connu. Une correspondance textuelle peut se tromper de domaine ou mal interpréter une négation. Elle ne donne aucun droit d’exécution.

## Exemple fictif et recette

Copier ce plan dans `plan.json`.

```json
{
  "title": "Atelier de reliure",
  "target": "site",
  "components": [
    {
      "name": "bpm.alarmPanel",
      "fields": {
        "title": "Alarmes de l’atelier",
        "lines": "INFO-3 | info | 2026-12-17T09:30:00Z | active | Papier disponible\nCRIT-1 | critical | 2026-12-17T09:10:00Z | active | Presse bloquée\nMED-2 | medium | 2026-12-17T09:20:00Z | acknowledged | Stock de fil bas"
      }
    },
    {
      "name": "bpm.modelSelector",
      "fields": {
        "title": "Choix du modèle",
        "body": "v2",
        "lines": "v1 | Orme 1 | Velora\nv2 | Orme 2 | Velora\nt1 | Brume 1 | Tilovo"
      }
    }
  ]
}
```

Depuis la racine du dépôt, après construction de Core et Studio, avec la roue Python de la même révision installée, Node et Playwright Python avec Chromium disponibles, exécuter les commandes suivantes dans un environnement local.

```bash
python scripts/verify-studio-local-controls.py proofs/views
python -c 'import json, pathlib, bpm; pathlib.Path("choix.html").write_bytes(bpm.studio_export(json.loads(pathlib.Path("plan.json").read_bytes())))'
python scripts/verify-local-control-exports.py proofs/views choix.html
```

Le second contrôle vérifie le tri, deux acquittements, deux annulations, le menu avec Échap, le changement de fournisseur et le retour à l’état initial après rechargement. Il accepte aussi les chemins des index décompressés de chaque export utilisant ces mêmes données.
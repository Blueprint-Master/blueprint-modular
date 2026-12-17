# Composer un rapport et une feuille A4

Insérer **Page de rapport** et **Feuille A4** depuis le catalogue de Studio. Remplacer les exemples dans l’inspecteur. Un bloc avec des champs invalides doit être corrigé avant export. Pour un plan, omettre les champs personnalisés pour garder l’exemple complet ou fournir le jeu complet de champs.

```json
{
  "title": "Édition",
  "target": "site",
  "components": [
    {
      "name": "bpm.reportPage",
      "fields": {
        "title": "Bilan de fabrication",
        "body": "Atelier de reliure · Exemple",
        "lines": "heading | Édition de décembre\ntext | Les carnets ont passé le contrôle qualité.\nkpi | Carnets préparés | 1 250"
      }
    },
    {
      "name": "bpm.printLayout",
      "fields": {
        "title": "Bon de préparation",
        "body": "landscape",
        "lines": "Vérifier la reliure et le format des carnets.\nGrouper les lots par couleur de couverture.",
        "alt": "Épreuve interne · DOC-42"
      }
    }
  ]
}
```

- Dans le rapport, renseigner titre, sous-titre et une à vingt sections. Séparer les sections par un saut de ligne et les cellules par une barre verticale. Les mots clés sont `heading`, `text` et `kpi`. Les valeurs comme `042` restent du texte. Il n’y a ni calcul ni vérification de leur provenance.
- Sur la feuille, renseigner titre, orientation (`portrait` ou `landscape`), contenu libre (jusqu’à 250 lignes non vides) et pied de page. La barre verticale reste du texte. Le contenu peut occuper plusieurs pages.
- Ouvrir le HTML exporté dans le navigateur, puis choisir Imprimer ou Enregistrer au format PDF. Activer le respect de la taille CSS quand cette option existe. Le rapport utilise le format par défaut du navigateur. La feuille utilise une page CSS nommée pour isoler son orientation. Vérifier l’aperçu avant toute impression physique.

Ces blocs rendent le contenu fourni localement. Ils ne lancent ni impression, ni publication, ni envoi. Le planificateur peut refuser une demande qui mentionne une imprimante même sous forme négative. En cas d’ambiguïté, choisir le bloc directement dans le catalogue.

## Recette locale

Après construction de Core et de Studio, lancer `npm test` dans `studio` avec les dépendances installées. À la racine du dépôt, avec Playwright Python et Chromium, lancer `mkdir -p proofs/views && python scripts/verify-studio-reports.py proofs/views` pour contrôler l’insertion, la correction et la réouverture des deux blocs à trois largeurs. Le dialogue de l’imprimante et le matériel restent à vérifier séparément.

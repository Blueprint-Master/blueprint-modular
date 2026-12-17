# Dessiner sur une ardoise temporaire

Dans la bibliothèque, choisir **Ardoise de dessin**. Renseigner un titre et une consigne sur une seule ligne chacun. Les deux textes restent dans le projet et dans ses exports. Utiliser uniquement des exemples sans données personnelles.

En aperçu ou dans le fichier exporté, tracer une vague avec la souris ou le doigt. Appuyer sur **Effacer** pour recommencer. Un changement de consigne, de titre ou de langue ou un rechargement peut effacer le dessin. Le tracé reste dans le canevas de la vue. Le bloc ne l’enregistre pas, ne le transmet pas et ne signe aucun document. Le dessin demande un dispositif de pointage. La commande d’effacement est accessible au clavier.

Dans Core, le mode React est `bpm.signaturePad({ practice: "fr" })` ou `{ practice: "en" }`. Sans cette propriété, Core permet la capture PNG. Studio utilise exclusivement le mode temporaire. Si ce bloc arrive en tête d’une suggestion, confirmer le nom exact uniquement pour cet usage. Une recherche descriptive peut choisir un autre bloc par erreur.

## Essai Python

Installer la roue reconstruite depuis cette révision et utiliser Node 24. Enregistrer cet exemple dans `plan.json`. Les autres cibles sont `app`, `desktop` et `extension`. Un objet `fields` vide conserve l’exemple en entier. Pour personnaliser l’ardoise, fournir les deux textes.

```json
{
  "title": "Carnet de dessin",
  "target": "site",
  "components": [
    {
      "name": "bpm.signaturePad",
      "fields": {
        "title": "Exercice de tracé",
        "body": "Dessinez une vague, puis effacez-la."
      }
    }
  ]
}
```

```bash
python -P -c 'import json, pathlib, bpm; pathlib.Path("ardoise.html").write_bytes(bpm.studio_export(json.loads(pathlib.Path("plan.json").read_bytes())))'
```

Ouvrir `ardoise.html` hors ligne, dessiner, effacer avec la touche Entrée, redessiner et actualiser la page. La surface doit redevenir vide.

## Recette reproductible

Avec Playwright Python et Chromium, définir `MODULAR_TEST_CHROMIUM` pour choisir un exécutable local. À la racine du dépôt, après construction de Studio, lancer les commandes suivantes en adaptant le chemin de l’exemple. Le script de lecture attend la consigne ci-dessus et reconnaît la variante anglaise à la présence de `-en-` dans le nom.

```bash
python scripts/verify-studio-drawing.py preuves
python scripts/verify-drawing-exports.py preuves ardoise.html
```

## Résultats locaux du 17 décembre 2026

Sur la base de la PR 378, les quatre cibles et les deux exemples autonomes ont passé les 18 parcours Chromium à 320, 390 et 1440 pixels. Les deux petites largeurs utilisent des gestes tactiles émulés. Les tests comparent les pixels, bloquent la sérialisation du canevas et contrôlent l’absence de requête HTTP. Ils ne valident ni appareil physique ni installation de l’extension. Le chargement de l’extension décompressée échoue dans le moteur sans interface complète utilisé ici.

La recette de Studio a vérifié l’insertion, la modification des deux textes, douze refus suivis de corrections et la restauration des textes aux trois largeurs. Les appels Python ont rejeté 96 opérations sur des plans incomplets, mal typés ou demandant un effet absent. À identifiants de projet fixés, les 61 fichiers extraits des quatre archives et le HTML français correspondent octet par octet à la production directe de Studio.

Un essai interne sur huit demandes positives, dont le nom exact, et dix négatives a montré le compromis. Quand l’ardoise arrive en tête, exiger une confirmation réduit les suggestions indues de six à zéro sur les dix négatives, mais fait perdre deux des trois sélections correctes. La demande en anglais d’une ardoise avec bouton d’effacement propose encore un simple bouton. Le nom exact reste préférable. Ces observations synthétiques ne démontrent aucun gain général de recherche ou d’efficacité d’une IA.

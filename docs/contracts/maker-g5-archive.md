# Vérifier un ZIP G5 émis par Maker

Conserver le ZIP de recette et le manifeste G5 de la même fixture et du
même commit Maker dans leur espace autorisé. Le manifeste fourni par
Maker associe à chaque fichier l’empreinte SHA-256 de son contenu.

```sh
python scripts/maker/verify-g5-archive.py APPLICATION.zip G5.zip.manifest.json
```

Le rapport JSON indique l’empreinte du ZIP, le nombre d’entrées et les
fichiers absents, supplémentaires ou modifiés. Le code de sortie est
`0` pour des contenus identiques, `1` pour un écart et `2` pour des
entrées illisibles ou ambiguës. Les dates, l’ordre et la compression
du ZIP peuvent varier entre deux générations.

Le champ `npmLockfiles` liste les fichiers de verrouillage npm présents
à la racine du ZIP. Une liste vide signifie que l’archive ne fournit ni
`npm-shrinkwrap.json` ni `package-lock.json`. La présence d’un fichier
n’atteste ni sa validité ni les dépendances effectivement installées.

Pour la recette d’installation, extraire le ZIP vérifié dans un
environnement isolé. Conserver et utiliser le verrou fourni par le
générateur s’il figure dans le ZIP. Si la recette doit en résoudre un,
conserver séparément le ZIP original et le verrou de recette. Après
installation, vérifier les versions résolues et le contenu du Core
avec `scripts/maker/verify-installed-runtime.mjs`, puis faire tourner
les parcours de l’application.

# Publier blueprint-modular sur PyPI

**État actuel :** le package est publié sur PyPI. Installation : `pip install blueprint-modular`.  
Page projet : https://pypi.org/project/blueprint-modular/

---

Pour construire depuis un checkout Git, exécuter `bash scripts/build-python-runtime.sh` avant `python -m build` ou `pip install .`. Le build nécessite Node.js 22 et npm. L’installation de la roue compilée ne nécessite que Python. La CI joint la roue de la branche à l’exécution de la PR sous le nom `blueprint-modular-wheel`.

## Option 1 : Trusted Publishing (en place, sans token)

1. **Sur PyPI** : section **Publishing** → Trusted publisher configuré avec :
   - **Owner :** `Blueprint-Master`
   - **Repository name :** `blueprint-modular`
   - **Workflow name :** `workflow.yml`
   - **Environment name (optional) :** laisser vide ou `pypi` (le workflow n’utilise pas d’environnement GitHub)

2. **Publier une nouvelle version** : incrémenter la version (voir ci-dessous), commit, puis pousser le tag qui porte **exactement** la même version. Le workflow `.github/workflows/workflow.yml` refuse un tag différent de `pyproject.toml` ou de `bpm.__version__`, puis build et envoie sur PyPI.
   ```bash
   python scripts/verify-pypi-release-ref.py refs/tags/v0.1.56
   git tag v0.1.56
   git push origin v0.1.56
   ```

## Option 2 : Publication manuelle (token)

## Vérifier que le nom est disponible

```bash
pip index versions blueprint-modular 2>/dev/null || echo "Nom disponible"
```

## Test sur TestPyPI (recommandé)

```bash
# Upload
python -m twine upload --repository testpypi dist/*
# Username: __token__
# Password: (votre token TestPyPI, préfixe pypi-)

# Tester l'installation depuis TestPyPI
pip install --index-url https://test.pypi.org/simple/ blueprint-modular
bpm --version
# → blueprint-modular 0.1.0
```

## Publication sur PyPI

1. Créer un compte sur https://pypi.org/account/register/ (2FA obligatoire).
2. Générer un API token : https://pypi.org/manage/account/token/
3. Upload :

```bash
python -m twine upload dist/*
# Username: __token__
# Password: (votre token PyPI)
```

## Vérification après publication

```bash
pip install blueprint-modular
bpm --version
bpm --help
bpm init --name test-app
cd test-app
bpm run app.py
```

Page du projet : https://pypi.org/project/blueprint-modular/

## Mise à jour de version

1. Modifier `pyproject.toml`, source de vérité Python, puis propager et vérifier :
   ```bash
   node scripts/sync-version.js
   python scripts/verify-pypi-release-ref.py refs/tags/v0.1.56
   ```
   `bpm/__init__.py` est dérivé par le script ; `bpm/cli.py` utilise cette version sans doublon.

2. Commit + push, puis créer et pousser le tag (publication automatique via le workflow) :
   ```bash
   git add pyproject.toml bpm/__init__.py lib/generated/versions.json
   git commit -m "chore: version 0.1.56"
   git push origin master
   git tag v0.1.56
   git push origin v0.1.56
   ```

PyPI n'accepte pas d'écraser une version existante : toujours incrémenter avant de re-publier.

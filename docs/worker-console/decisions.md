# Installation des consoles de traitement

## D59 · Livrer la dépendance Python effectivement chargée

Sur la révision 9a8e5e7, la console administrateur affiche « Worker inaccessible ».
Le [test installé](https://github.com/Blueprint-Master/blueprint-modular/actions/runs/49550074866/job/152561628460)
attend en vain la cellule 503 du premier envoi HTTPS. Un échec du service lui-même
ne constitue aucune preuve de tentative de livraison.

Le démarrage de `python3 -m bpm.worker_console` exécute d'abord `bpm/__init__.py`.
Son import de `.studio` échoue depuis le dossier autonome, même si les tests
depuis les sources réussissent. Ajouter ce module aux cinq fichiers déjà tracés
pour la route suffit à rétablir les deux consoles. L'interface statique Studio
et les autres fichiers Python restent hors de ce périmètre.

## D60 · Vérifier l'import dans le processus installé

Le test de recette lance d'abord un interpréteur séparé dans le répertoire
autonome. Les options -E et -S écartent le PYTHONPATH du développeur et les
paquets installés. L'option -B évite de modifier l'installation. Le contrôle
porte sur l'import effectif, sans figer la liste des fichiers à venir.
Les assertions sur l'accès, les effets et la reprise restent inchangées.

## Preuves locales et reproduction

Après construction de l'archive extraite selon le workflow modules-install,
exécuter depuis la racine de l'application installée

```sh
(cd .next/standalone && python3 -B -E -S -c 'import bpm.worker_console')
```

Puis exécuter `scripts/verify-worker-console.py` du dépôt en lui passant le
chemin absolu de cette installation, dans l'environnement de test jetable
prévu par le workflow. Ne jamais utiliser de base métier.

| Variante | Import dans standalone | Parcours Chromium |
| --- | --- | --- |
| 9a8e5e7 | ModuleNotFoundError pour bpm.studio | Pas de cellule 503, service inaccessible |
| Même construction avec seulement bpm/studio.py restauré | Worker démarré par le serveur | Réussi |
| Reconstruction propre avec le fichier tracé | Réussi sans site ni PYTHONPATH | Réussi |

L'essai local utilise Next 16.1.6 en mode production, les routes réelles,
les deux consoles et les composants d'onglets avec un habillage de page réduit.
PostgreSQL éphémère, récepteurs TLS et SMTP locaux, viewport mobile simulé.
Accès 401/403 préservés, livraison 503 puis 204, pièce jointe, redémarrage,
réponses perdues et nouvelles intentions vérifiés. Quatre requêtes concurrentes
produisent deux reçus stables, une programmation et un seul message. La charge
modifiée est refusée. Le contrôle d'import seul échoue bien sur le témoin.
La qualification de l'application complète relève du workflow de la PR.

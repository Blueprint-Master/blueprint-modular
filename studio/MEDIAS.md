# Lire des extraits locaux

Dans la bibliothèque, choisir **Audio intégré** ou **Vidéo intégrée**. Renommer le bloc et choisir un fichier WAV PCM ou WebM VP8/VP9 de 1 500 000 octets maximum. Renseigner une description du nouvel extrait pour réactiver le lecteur. Le remplacement ne s’applique qu’après un premier décodage. Pour tester une autre version, utiliser un nouveau fichier. Le lecteur ne démarre pas automatiquement.

Le fichier complet, y compris ses éventuelles métadonnées, est incorporé au projet et aux exports. Vérifier les droits et retirer les informations personnelles avant de l’importer. Prévoir le coût du base64 et la capacité du stockage du navigateur. Les lecteurs ne fournissent ni hébergement, ni transcription, ni sous-titrage. Une légende ne remplace pas ces alternatives.

## Plan de démonstration

```json
{"target":"site","title":"Signaux","components":[{"name":"bpm.audio"},{"name":"bpm.video"}]}
```

Sans fichier, on obtient deux signaux synthétiques. Pour fournir un extrait, passer dans fields un titre title, une description alt et media au format data:audio/wav;base64,… ou data:video/webm;base64,… sans espaces. Les URL distantes sont refusées. Le contrôle structurel ne prouve pas le décodage intégral. Vérifier la lecture sur le navigateur de destination. Le point d’entrée MCP HTTP `check_screen` limite le JSON du plan à 48 000 unités UTF-16. Pour un plan plus volumineux, vérifier et joindre les médias dans Studio. Le lecteur de plans local admet jusqu’à 500 000 unités UTF-16, même quand la composition directe ou l’éditeur accepte davantage.

## Recette locale

Après construction du Core et installation des dépendances de Studio, exécuter npm test dans studio. Depuis la racine, avec FFmpeg et libvpx, Python, Playwright et Chromium disponibles, lancer

```bash
node scripts/build-studio.mjs
tmp=$(mktemp -d)
python studio/scripts/media-samples.py "$tmp"
python scripts/verify-studio-media.py "$tmp" "$tmp/views"
```

Le test vérifie l’import, le refus d’un fichier invalide, la conservation après rechargement et l’avancement des deux lecteurs en mode muet à 320, 390 et 1440 px. La génération sans argument écrit les deux exemples du module mediaSamples.js sur la sortie standard. Les octets de l’encodeur peuvent varier selon sa version.

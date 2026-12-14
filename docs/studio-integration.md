# Studio 2.5 dans Blueprint Modular

Cette intégration cible master. Le code de Studio figure dans le dossier studio. Les modifications communes doivent partir de cette source. La copie de travail privée peut inclure des polices supplémentaires. Ne pas copier ce fichier de polices dans la distribution publique.

## Contrat commun

La vitrine conserve la galerie et la documentation. Le lien Ouvrir Studio cible https://app.blueprint-modular.com/studio. L’ancien tableau de bord reste accessible. Les projets sont conservés dans le navigateur, par origine. Avant une migration depuis une autre adresse, exporter le projet JSON et le réimporter. Vérifier les polices si le projet utilise une famille privée. Le service ne crée pas de compte et ne synchronise pas les projets entre appareils.

Le chemin /studio?assistant=1 ouvre la composition assistée. Les données de /atelier/catalogue.json et les outils MCP prepare_screen et check_screen proviennent du même module studio/src/bridge.js. Les six outils HTTP sont en lecture seule. La compilation et le serveur MCP local restent disponibles dans l’export de Studio. Les avertissements sur les valeurs d’exemple et les services à raccorder doivent rester visibles même quand le plan passe les contrôles de structure.

## Exemples et données

La vitrine, le catalogue et les fiches publiques utilisent la charte de studio/src/foundation.css. La galerie /galerie partage les 35 plans de studio/src/showcases.js avec /studio?examples=1. Les fiches décrivent une interaction de chaque produit, avec des données de démonstration. La route /studio?showcase=memomaki ouvre le rendu isolé. La route /studio?model=memomaki propose une copie après confirmation. Chaque plan est également disponible dans /atelier/examples.json avec sa limite fonctionnelle. Le manifeste /atelier/release.json donne le nombre et l’empreinte SHA-256 de ces exemples.

L’onglet Données utilise le projet courant et le même historique que Composer. Accès direct par /studio#donnees. L’ancien écran autonome reste accessible via #analyse.

## Compilation et vérification

Utiliser Node 22.12 ou ultérieur et les prérequis du projet Next. Depuis la racine du dépôt, après installation des dépendances du projet, exécuter les commandes suivantes.

```sh
(cd packages/core && npm ci --ignore-scripts && npm run build)
npm run build -- --webpack
npm test -- tests/studio-bridge.test.ts tests/mcp-*.test.ts
```

Le script de construction de Studio prépare une copie temporaire, dérive un paquet allégé du Core local et contrôle la version et les 188 identifiants. Il exclut uniquement les objets 3D optionnels des ressources du paquet. Le manifeste /atelier/release.json donne les versions et deux empreintes SHA-256. Les fichiers d’exécution sont publiés sous public/atelier. Vérifier que le proxy sert ce répertoire depuis le même déploiement que /studio et /api/mcp, y compris les fichiers JSON et les ressources JS avec empreinte.

Pour vérifier un serveur local démarré sur le port 3117, utiliser `node scripts/verify-studio.mjs http://127.0.0.1:3117`. Après revue, fusion et déploiement sur bpm-prod, lancer `node scripts/verify-studio.mjs` sans argument. Ce second contrôle contacte la vitrine, l’application et le service MCP. Une validation locale ne garantit pas leur configuration en production. En cas d’échec, conserver le déploiement précédent ou restaurer sa révision. Conserver les projets locaux et les fichiers JSON.

## Android

L’APK historique lance https://blueprint-modular.com/dashboard. Si le navigateur expose le référent android-app du paquet attendu, la page rejoint Studio. Sinon, le tableau de bord conserve les liens Studio et Studio IA. Le test doit couvrir les deux cas, le retour système, le clavier, les téléchargements, les zones réservées et la conservation des données.

```sh
ANDROID_BUILD_TOOLS=/chemin/vers/build-tools/36.1.0 node scripts/check-studio-android.mjs /chemin/vers/application.apk
```

Le contrôle lit le certificat, le paquet, les versions et le lien de lancement. Il ne signe rien. Le fichier du dépôt doit correspondre à l’APK inspectée. Ne pas lancer le workflow historique pour produire une livraison BEAM. Une nouvelle livraison requiert la qualification du circuit de signature, la vérification du code disponible et le reçu indépendant sur builds.

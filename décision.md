# .modular · Décisions de conception

14 décembre 2026 · Candidat Core 0.4.0 · Base 0.3.18

## Périmètre

Le paquet React porte les règles communes. Un éditeur, un site, un logiciel métier ou une extension peuvent les utiliser séparément. Chaque produit conserve ses contenus, ses couleurs, son histoire, ses polices et son rythme. Une application existante reste à sa version tant que son équipe n’a pas choisi la mise à jour.

| Décision | Motif et contrôle |
| --- | --- |
| Un contrat d’identité versionné | Les mêmes données pilotent les styles web, les dimensions Android et les deux palettes. Toute identité incomplète ou illisible échoue avant écriture. La commande refuse d’écraser un dossier. |
| Trois rôles typographiques | Texte, titre et chiffres ont des familles indépendantes. Les noms ne confèrent aucun droit. Les fichiers restent à la charge de l’hôte. Vérifier le chargement, les accents et les chiffres alignés sur les supports visés. |
| Deux ambiances par produit | Le clair et le sombre sont explicites, le système peut choisir. L’encre et l’accent doivent atteindre 4,5 sur la surface et le fond. Le détail reste décoratif. Des variables de repli assurent les états. |
| Navigation selon la largeur disponible | La même vue tient dans un panneau ou une fenêtre. Navigation basse ou latérale, zones sûres, clavier, chargement, vide, erreur et hors connexion sont fournis. Le produit garde les routes et la persistance. |
| Même bouton dans le site et le paquet | Une seule implémentation évite les divergences entre aperçu, rendu serveur et application. Les deux chemins d’import restent couverts. |
| Clavier et validation | Le focus revient à l’élément d’origine. Un menu ouvert traite Échap avant la boîte qui le contient. La saisie accepte la virgule et le signe moins typographique. Une erreur reste liée à son champ. |
| Conserver le sens des données | Une absence de valeur ne vaut pas zéro. Sommes compensées, comparaisons de coûts, écarts signés et grands groupes ont des cas de régression. Revoir les exports ou captures qui dépendaient des anciennes valeurs. |
| Codes lisibles | EAN-13 avec clé calculée ou vérifiée et Code 128 jeu B pour ASCII imprimable. Une entrée non représentable affiche une erreur. Remplacer les anciens visuels avant impression et vérifier l’imprimante et le lecteur réels. |
| Catalogue livré dans le paquet | Inventaire unique avec 172 entrées publiques. Six fiches internes restent en documentation. Les contrôles comparent la liste au module réellement chargé. Les exemples sont documentaires. |
| Ne pas inventer de validation | 162 recommandations sont proposées, 10 conservent une question d’usage dans docs/automation/semantique-curation.md. Les assistants doivent montrer les alternatives quand le contexte est insuffisant. |
| Distribution progressive | Le numéro 0.4.0 distingue les changements de comportement. Installer l’archive dans un consommateur pilote, examiner la branche, publier après revue puis migrer chaque consommateur séparément. Aucun changement de clé, de base de production, de version publiée ou de produit installé. |

## Recette et retour arrière

Dans packages/core, lancer le contrôle TypeScript, la construction et les tests gate. La construction exécute aussi bin/check-package.mjs sur les exports, le catalogue, les deux modes, le rendu serveur et la commande. Rejouer ce fichier depuis le paquet installé. La racine contient les contrôles de documentation et les tests de base de données. Le guide d’intégration se trouve dans packages/core/USAGE.md.

Avant adoption, parcourir une tâche réelle en français et anglais avec deux niveaux de zoom, en clair et sombre, sur un écran étroit et un grand écran. Confirmer les polices réelles, la lecture des erreurs, la saisie et le retour du focus au clavier. Vérifier spécifiquement les permissions, le stockage et la reprise hors connexion du produit cible. Une recette navigateur ne qualifie ni une application Android native ni son lecteur d’écran.

Pour revenir à la version précédente, restaurer le manifeste et le verrou de dépendances du consommateur puis reconstruire. Les nouveaux points d’entrée doivent aussi être retirés de ce consommateur. Conserver les identités versionnées et les fichiers de projet pour la réouverture.

## Vérification dans le module Rapports

Le parcours installé attendait le nom exact « Choisir un modèle ». La première révision concaténait le libellé et la valeur. Le bouton reprend le nom visible et le libellé reste relié par sa description accessible. Un test couvre la sélection et la valeur choisie. Le scénario du produit installé reste inchangé.

## 14 décembre 2026 · Core 0.4.1 · Proposition pour les quatre supports

**Ce qui change.** Le registre passe de 172 à 184 entrées. Les douze ajouts couvrent les filtres et la saisie, le choix de création, la reprise après erreur, les conflits et la comparaison typographique. La recherche et les filtres du banc utilisent eux-mêmes deux de ces briques. La première livraison de Studio 2.1 demeure associée à Core 0.4.0. Un catalogue de composants et une palette de blocs composables ont des périmètres différents.

**Identité.** Les importations du paquet principal et du sous-ensemble portable doivent désigner les mêmes fonctions. Un hôte choisit les données et les actions, le moteur choisit le rendu et les interactions. La version est figée pour chaque produit. La feuille d’identité, les fontes et les ressources sont contrôlées par empreinte. Les présélections imposées par l’identité permettent de garder des signatures différentes pour Mojinobi et les autres produits. Un correctif se fait dans le composant partagé. Il rejoint chaque produit après mise à jour et nouvel essai.

**Périmètre des preuves.** Pour un même scénario, on peut comparer les pixels à largeur, moteur, densité et police identiques. Entre moteurs différents, vérifier la géométrie, les retours à la ligne, les gestes, le focus et la lisibilité. La sonde Android utilise WebView. Le logiciel local est une page autonome. Un contrôle Compose, SwiftUI ou Windows natif demanderait sa propre implémentation et des essais de conformité. Aucune parité native n’est présumée.

**Audit du fonds.** Le premier passage sur les exemples minimaux à 360 pixels en clair a signalé 35 cas. Certains exemples omettaient leur contenu. D’autres ont révélé des défauts de composant. Les corrections portent entre autres sur les identifiants de champs multiples, les créneaux du calendrier, le nom des cellules, les graphiques redimensionnables, les messages transitoires, l’impression et les crédits des cartes. Les tests de non-régression s’ajoutent aux vérifications du registre, de la documentation et du paquet.

**Décision de diffusion.** Le téléchargement privé est une version candidate. Les résultats détaillés, les réserves et les scripts sont fournis avec le kit. Une simulation de fenêtre Chrome ne vaut pas exécution dans une extension installée. Une vérification sur émulateur ne vaut pas recette sur Pixel. Aucun produit existant, compte, certificat ou site public n’est remplacé.

**État actif obligatoire.** Les trois exemples sans contenu visible au repos ont reçu un scénario supplémentaire. La palette ouverte a révélé une liste de résultats sans nom accessible. Le champ pilote désormais une liste nommée, chaque option reçoit un identifiant unique, le focus suit les choix au clavier et la composition de texte est respectée. Les rapports distinguent le repos et l’état actif. Les règles incomplètes restent signalées.

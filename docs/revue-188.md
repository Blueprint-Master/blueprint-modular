# Revue des 188 composants de Modular

Point de départ de la revue du 29 décembre 2026, PR #527, commit `3921139c`. Chaque ligne concerne le scénario fourni dans Studio. La première colonne descriptive mêle observation et appréciation métier. Les quatre suivantes définissent une exigence et un cas de recette à éprouver, sans présumer que le défaut existe dans toutes les intégrations. Le rôle et le cadre entre parenthèses viennent du registre sémantique et restent soumis à sa validation.

## Conditions

Rendu local du composant Product et de ses adaptateurs Studio dans Chromium, à partir de la sélection trial. Examen des planches à 390 px en français. Contrôles de structure et de débordement à 320 px en anglais sombre et à 1 100 px en français clair. Les contenus des exemples restent dans la langue des données. Compilation locale via esbuild avec React 19 et la feuille de style publiée du Core 0.4.3. Les captures peuvent être partielles et les fonds de carte externes sont coupés. La distribution intégrée a sa propre recette Chromium en CI.

Une simulation de connecteur, de décision, de capteur ou de conversation ne prouve aucune opération externe. Les scénarios clavier, tactiles, de concurrence, de contexte métier et de matériel demandent des essais distincts. Aucune note globale ne résume ces dimensions.

## Corrections issues de la revue

- Conversion depuis la première étape, base nulle explicite et traitement des mesures absentes de la carte thermique.
- Courbes temps réel et prévisions, observation unique, grandes séries, bornes incohérentes et relevés futurs.
- Activation clavier des actions internes d’une notification, saisie multilingue et reprise après échec d’une question.
- Déclencheurs d’aide, navigation par étapes, mesures et bornes consultables en détail dans Studio.

Les premières observations restent celles du point de départ. Voir les tests de [comportement](../packages/core/gate/usage.test.tsx) et la [recette Studio](../scripts/verify-studio-insertions.py) pour les assertions automatisées.


## 1 à 12

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.metric` (indicateur · kpi) | 123 kg ne situe pas la production dans le temps | Dater la mesure et son référentiel | Expliquer le calcul au toucher | Remplacer « Sans jugement » par la période si connue | Zéro réel et mesure absente doivent rester distincts |
| `bpm.table` (affichage · entity) | Comparer les stocks de deux millésimes | Séparer millésime et quantité sommable | Proposer le tri dans l’essai Cave | Aligner les chiffres sur leur dernier rang | Filtrer puis trier sur une date masquée sans perdre la sélection |
| `bpm.title` (affichage · section) | Le carnet ne montre aucun changement de contexte | Distinguer nom du document et niveau de titre | Relier au sommaire du carnet | Conserver la césure naturelle sur deux lignes | Un titre long en allemand reste intégral à 200 % |
| `bpm.title1` (affichage · section) | Le titre du voyage concurrence le nom du projet | Identifier le sujet principal de la page | Offrir une cible de retour en tête | Réserver le plus haut contraste au titre unique | Deux blocs successifs ne doivent pas créer un doublon de titre principal |
| `bpm.title2` (affichage · section) | « Les étapes » manque d’un chapitre parent | Attacher la section au voyage | Cibler la section depuis la navigation | Montrer le décrochement avec le niveau 1 | Un lien profond arrive sous la barre fixe |
| `bpm.title3` (affichage · section) | « Le premier jour » seul masque la hiérarchie | Rattacher au groupe d’étapes | Permettre de retrouver la journée par son ancre | Resserrer l’espace avec le texte qui suit | Garder l’ancre stable après réordonnancement |
| `bpm.text` (affichage · section) | Le sentier décrit donne un bon test de lecture courte | Conserver les paragraphes de l’auteur | Permettre la sélection sans ouvrir l’éditeur | Limiter la largeur de lecture sur grand écran | Un identifiant sans espace ne doit pas déborder |
| `bpm.caption` (affichage · section) | L’observation est datée mais son objet manque | Associer la légende à la mesure ou à l’image | Suivre le déplacement de l’objet | Vérifier le gris secondaire sur fond sombre | Après suppression de la figure, éviter une légende orpheline |
| `bpm.badge` (indicateur · workflow) | « Édition locale » indique un mode, pas un état de validation | Distinguer provenance et statut | Garder le badge inerte si aucune action | Éviter une bordure qui suggère un bouton | Deux statuts de même couleur doivent rester identifiables |
| `bpm.progress` (indicateur · kpi) | 65 % sans dénominateur masque le travail restant | Nommer la base et la part accomplie | Annoncer les étapes franchies sans lire chaque tick | Rapprocher pourcentage et barre | Maximum nul ou dépassé doit produire une indisponibilité explicite |
| `bpm.skeleton` (feedback · section) | Les lignes grises ne montrent jamais la liste chargée | Signaler que les résultats sont en attente | Proposer une reprise en cas de délai excessif | Caler les rangées sur la liste finale | Une requête rejetée doit quitter le squelette |
| `bpm.jsonViewer` (affichage · entity) | Le tableau de trois mesures est replié | Préserver le type des feuilles | Copier le chemin d’une valeur sans ouvrir tout l’arbre | Mieux distinguer clés et ponctuation | Une référence circulaire doit s’arrêter à un repère lisible |

## 13 à 24

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.avatar` (affichage · entity) | Les initiales LM dépendent du nom adjacent | Relier à une personne stable, jamais aux initiales seules | Ouvrir le profil uniquement si disponible | Préserver le cercle en ligne dense | Deux Léa Martin exigent un second repère |
| `bpm.panel` (feedback · section) | Le conseil d’altitude ressemble à une alerte | Qualifier conseil et gravité séparément | Permettre de consulter la règle associée | Réserver le filet fort aux messages prioritaires | Des conseils empilés ne doivent pas déclencher des annonces répétées |
| `bpm.tabs` (conteneur · section) | Sélection et essai forment un parcours court | Relier chaque onglet à son panneau | Tester flèches, Début et Fin | Garder le trait actif visible au défilement | Supprimer l’onglet actif doit restaurer un focus valide |
| `bpm.expander` (conteneur · section) | « Au fil du jour » cache toute l’information | Nommer le contenu révélé | Ouvrir avec Espace et Entrée | Aligner le chevron avec le début du libellé | Replier depuis le clavier sans perdre la position |
| `bpm.accordion` (conteneur · section) | Les deux consignes ne montrent pas si elles sont exclusives | Déclarer ouverture unique ou multiple | Préserver la réponse ouverte au retour | Augmenter la séparation des cibles plus | Deux intitulés identiques doivent commander des panneaux distincts |
| `bpm.card` (conteneur · section) | Le texte des saisons paraît isolé sans objet métier | Porter l’identité de la fiche | Séparer ouverture et actions internes | Renforcer le groupement avec son contexte | Un clic sur un favori ne doit pas ouvrir la fiche |
| `bpm.highlightBox` (conteneur · section) | Les 12 étapes suggèrent aussi une étape numéro 12 | Nommer total ou rang | Accéder à la liste si elle existe | Alléger la masse noire du nombre | Un total à quatre chiffres ne doit pas réduire le titre en ruban |
| `bpm.divider` (affichage · section) | « Deuxième partie » fait office de titre | Distinguer séparation décorative et section nommée | Ne pas capter la tabulation | Garder des filets symétriques autour du texte | Avec un libellé long, retirer les filets avant de tronquer |
| `bpm.grid` (conteneur · section) | Départ, altitude et durée deviennent une liste sur mobile | Respecter l’ordre de lecture de l’itinéraire | Parcourir les cases dans le même ordre au clavier | Comparer le passage de trois colonnes à une | Un nom de col très long ne doit pas élargir les autres cases |
| `bpm.column` (conteneur · section) | Les préparatifs se confondent avec une simple suite de textes | Décrire la relation verticale des étapes | Conserver le focus lors du changement de largeur | Régler les intervalles par groupe | Masquer l’étape médiane doit refermer son espace |
| `bpm.emptyState` (feedback · entity) | Aucun favori, mais l’accès au carnet manque dans l’essai | Distinguer première utilisation et recherche vide | Offrir l’action d’ajout ou de réinitialisation adaptée | Placer la sortie sous la consigne | Une erreur de chargement ne doit jamais annoncer zéro favori |
| `bpm.container` (conteneur · section) | Même contenu que la carte, frontière peu explicite | Nommer le groupe lorsque son titre suffit | Laisser les actions aux enfants | Éviter l’accumulation de fonds imbriqués | Trois conteneurs imbriqués doivent garder une largeur utile |

## 25 à 36

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.empty` (feedback · entity) | « Zone disponible » ressemble à un état sans résultat | Réserver cet emplacement au contenu futur | Ne proposer l’insertion qu’en édition | Distinguer l’emplacement de la page publiée | À la publication, une zone facultative vide ne doit rien annoncer |
| `bpm.popover` (conteneur · section) | « Mode de calcul » ressemble à du texte ordinaire | Relier l’aide à la formule visée | Rendre l’ouverture explicite, refermer par Échap | Ajouter un indice de déploiement | Au bord inférieur, repositionner la bulle dans l’écran |
| `bpm.button` (action · event) | « Lire l’indice » promet une révélation | Nommer la cible et l’état ouvert | Garantir une activation unique au clavier | Préserver le contraste pendant l’appui | Un double toucher ne doit pas valider deux fois |
| `bpm.theme` (action · meta) | La portée locale est expliquée, la persistance reste à éprouver | Séparer apparence du projet et préférence du lecteur | Restaurer le choix après rechargement | Vérifier les menus natifs en sombre | Si le stockage est bloqué, ne pas annoncer un enregistrement |
| `bpm.selectbox` (saisie · entity) | « Matin » présélectionné peut valoir choix implicite | Distinguer défaut et réponse explicite | Rechercher une option au clavier | Renforcer l’indice d’ouverture à droite | Une option supprimée ne doit pas sélectionner arbitrairement la suivante |
| `bpm.numberInput` (saisie · entity) | Le prix entier masque le traitement des centimes | Conserver devise et précision décimale | Accepter la virgule française à la frappe | Afficher l’unité près de la valeur | Coller 1 234,50 doit donner 1234,50 ou une erreur explicite |
| `bpm.input` (saisie · entity) | Paris en grisé est un exemple ambigu | Ne jamais soumettre l’indication comme contenu | Respecter la composition de texte multilingue | Différencier saisie et suggestion | Entrée pendant une composition japonaise ne valide rien |
| `bpm.textarea` (saisie · entity) | La note libre manque d’indication de conservation | Respecter paragraphes et espaces significatifs | Préserver le curseur à la modification | Laisser grandir le champ sur mobile | Coller un texte long puis annuler restaure la note entière |
| `bpm.checkbox` (saisie · entity) | Inclure les favoris modifie la portée du résultat | Exposer le booléen et, si nécessaire, le groupe partiel | Étendre l’activation au libellé | Vérifier la cible réelle au-delà du petit carré | Une case désactivée ne change pas via le texte |
| `bpm.radioGroup` (saisie · entity) | Chaque jour est déjà choisi sans confirmation | Garantir une seule fréquence par groupe | Passer par flèches entre fréquences | Aligner les puces sur la première ligne | Deux groupes de même titre doivent rester indépendants |
| `bpm.slider` (saisie · entity) | 24 ne dit pas si la taille est en pixels | Associer unité, minimum et pas | Prévisualiser la taille réelle et régler au clavier | Rapprocher le nombre de la poignée | Un pas décimal répété doit atteindre la borne sans dérive |
| `bpm.dateInput` (saisie · entity) | La date d’échéance doit rester civile | Séparer date locale et instant UTC | Permettre saisie et calendrier au clavier | Conserver le format visible durant la saisie | Refuser le 29 février 2025 et accepter celui de 2024 |

## 37 à 48

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.dateRangePicker` (saisie · entity) | Les deux dates n’indiquent pas si la fin est incluse | Nommer début, fin et convention d’inclusion | Corriger la date fautive sans effacer l’autre | Empiler les champs si le format se trouve comprimé | Une fin antérieure ne doit pas être inversée silencieusement |
| `bpm.timeInput` (saisie · entity) | L’heure de départ manque de contexte géographique | Attacher le fuseau au trajet quand il est connu | Faire progresser heures et minutes séparément | Conserver les zéros de minuit | Au changement d’heure, signaler un horaire local inexistant |
| `bpm.rating` (saisie · entity) | Trois étoiles paraissent être un vote déjà déposé | Distinguer moyenne publique et avis individuel | Autoriser le retrait du vote | Ajouter une valeur textuelle sur cinq | Un avis vierge ne vaut jamais zéro étoile |
| `bpm.fileUploader` (saisie · entity) | L’essai précise correctement la lecture locale de 16 Kio | Distinguer fichier lu et transfert réussi | Permettre de reprendre le même fichier corrigé | Rapprocher l’erreur du sélecteur | Tester 16 384 puis 16 385 octets en UTF-8 |
| `bpm.colorPicker` (saisie · meta) | L’encre est choisie sans aperçu du papier | Relier la couleur à son usage | Saisir et recopier le code hexadécimal | Ajouter un échantillon de texte sur fond réel | Une encre blanche sur blanc doit susciter un avertissement |
| `bpm.chip` (affichage · entity) | « Lecture » peut passer pour un filtre amovible | Séparer étiquette, choix et suppression | Exposer la suppression uniquement si disponible | Réserver la croix aux jetons amovibles | Un nom long doit laisser la fermeture accessible |
| `bpm.message` (feedback · event) | La portée locale est lisible, la durée reste floue | Distinguer conseil et preuve de sauvegarde | Rendre l’information consultable après édition | Alléger la bordure pour une simple note | Une erreur ultérieure doit remplacer le message de réussite |
| `bpm.spinner` (feedback · section) | La préparation du rapport tourne sans issue dans l’essai | Nommer l’opération en attente | Proposer d’annuler une attente longue | Respecter la réduction de mouvement | Un échec réseau doit libérer les commandes |
| `bpm.loadingBar` (feedback · section) | L’import montre deux traits pour une seule progression | Séparer avancement mesuré et activité indéterminée | Annoncer les étapes de l’import | Unifier les deux pistes visibles | Après reprise, ne pas afficher 100 % avant confirmation |
| `bpm.tooltip` (feedback · section) | Le mot Écart ne signale pas son aide | Associer le calcul à son déclencheur | Rendre accessible au focus et au toucher | Souligner discrètement le terme défini | La bulle reste lisible près du bord droit |
| `bpm.statusBox` (indicateur · workflow) | Lecture terminée ne garantit aucune approbation | Nommer précisément l’étape effectuée | Déplier les preuves sans modifier le statut | Clarifier le chevron lorsque le détail est ouvert | Rouvrir un dossier modifié doit invalider une lecture périmée |
| `bpm.anomalyAlert` (indicateur · kpi) | 94 sur 100 ne précise ni seuil ni unité | Exprimer sens de l’écart et tolérance | Ouvrir la mesure source | Afficher le manque de six unités en toutes lettres | Une cible nulle doit exclure le pourcentage relatif |

## 49 à 60

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.breadcrumb` (navigation · section) | Danemark clôt un chemin cohérent | Identifier la page courante | Revenir à Voyages sans perdre le filtre | Renforcer la destination finale | Un chemin très profond conserve racine et destination |
| `bpm.stepper` (navigation · workflow) | Trois étapes visibles mais franchissement ambigu | Séparer étape courante et passée | Permettre le retour aux choix validés | Raccorder les traits interrompus aux numéros | Une étape ignorée ne compte pas comme réalisée |
| `bpm.audio` (affichage · entity) | Le signal se lit 0:00 sur 0:00 | Exprimer les durées inférieures à la seconde | Permettre de rejouer le signal | Ajouter une durée lisible hors du lecteur | Un média illisible offre une description de remplacement |
| `bpm.video` (affichage · entity) | Le fondu commence sur un écran noir | Décrire le contenu avant lecture | Permettre pause et reprise sans démarrage forcé | Choisir une affiche représentative | Hors ligne, rendre le motif d’indisponibilité explicite |
| `bpm.html` (affichage · section) | La note conserve sa liste et son emphase | Délimiter le sous-ensemble accepté | Prévisualiser les suppressions à l’import | Hiérarchiser l’atelier et ses tâches | Une balise non admise ne doit pas faire disparaître le texte voisin |
| `bpm.lineChart` (indicateur · kpi) | La progression hebdomadaire montre bien le creux du mercredi | Distinguer dates continues et catégories | Relier un point à sa ligne de données | Rapprocher le repère du jour sélectionné | Sur 250 000 mesures, conserver creux et pic d’un même groupe |
| `bpm.barChart` (indicateur · kpi) | Le stock journalier est comparable mais sans graduation | Expliquer le zéro de référence | Rendre le détail accessible sans survol | Garder une largeur minimale aux pics | Des valeurs positives et négatives doivent partager la même origine |
| `bpm.areaChart` (indicateur · kpi) | L’aire « Mesures » cache les unités avant dépliage | Réserver le remplissage aux quantités pertinentes | Relier le détail textuel à l’aire | Indiquer la ligne de base | Une seule observation reste visible sans inventer de surface |
| `bpm.scatterChart` (indicateur · kpi) | Durée et distance ne sont pas affectées aux axes | Identifier les deux variables et unités | Explorer une coordonnée au clavier | Nommer les axes dans l’espace disponible | Des points superposés ne valent pas une observation unique |
| `bpm.modal` (conteneur · section) | « Légende » n’annonce pas le changement de contexte | Nommer le dialogue avec son sujet | Piéger puis restituer le focus | Séparer le titre de la fermeture | Deux dialogues imbriqués se ferment dans l’ordre inverse |
| `bpm.codeBlock` (affichage · section) | L’heure copiée doit rester littérale | Distinguer code et texte interprété | Confirmer la copie après réussite | Aligner Copier sur une barre plus compacte | Un refus du presse-papiers laisse le code sélectionnable |
| `bpm.topNav` (navigation · section) | Matin et Soir se répètent dans le contenu | Exposer la rubrique active | Conserver la cible après rotation | Réduire le vide entre carnet et liens | Une rubrique sur deux lignes conserve son soulignement |

## 61 à 72

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.fab` (action · event) | Le signe plus cache l’objet ajouté | Nommer le repère à créer | Montrer le résultat puis permettre l’annulation | Dégager la commande du texte d’aide | Le clavier virtuel ne doit pas couvrir l’action |
| `bpm.treeview` (affichage · entity) | Forêt et Crête paraissent au même niveau que Aller | Déclarer profondeur et parent | Replier avec la flèche gauche | Accentuer l’indentation des descendants | En repliant le parent, ramener le focus depuis la feuille |
| `bpm.timeline` (affichage · event) | L’essai précède visuellement l’assemblage | Indiquer le sens chronologique | Changer l’ordre sans déplacer l’événement choisi | Faire ressortir la date avant le détail | Deux opérations simultanées gardent un ordre stable |
| `bpm.flowDiagram` (affichage · workflow) | Les numéros obligent à relire la clé de fabrication | Nommer état et transition | Rendre explicite la prochaine action | Porter les noms courts dans les nœuds | Une branche terminale ne doit plus proposer de suite |
| `bpm.statusTracker` (indicateur · workflow) | Le trait peut confondre étape en cours et achevée | Compter uniquement les étapes closes | Consulter le détail de préparation | Renforcer la distinction en cours et livré | Une livraison annulée retire le statut final |
| `bpm.activityFeed` (affichage · event) | L’ouverture et la relecture ont le même poids | Relier acteur, action et objet | Accéder à la version visée | Regrouper les dates répétées | Une nouvelle activité ne doit pas déplacer la lecture en cours |
| `bpm.liveGauge` (indicateur · kpi) | 42 apparaît deux fois sans date de mesure | Nommer unité et fraîcheur du signal | Consulter le dernier relevé | Remplacer le doublon central par l’unité | Un capteur muet ne doit jamais afficher zéro par défaut |
| `bpm.approvalFlow` (composite · workflow) | Le bon à tirer distingue bien la simulation | Lier le visa à une version et à un rôle | Demander un motif de rejet | Distinguer nettement accepter et rejeter | Deux validations concurrentes produisent une seule décision |
| `bpm.orgChart` (affichage · entity) | L’atelier et ses fonctions sont lisibles sur deux niveaux | Distinguer rattachement et collaboration | Déplier au clavier et retrouver la branche | Garder les connecteurs centrés après repli | Un cycle de rattachement doit être signalé |
| `bpm.masterDetail` (conteneur · entity) | La liste de carnets attend un choix sans l’expliquer | Conserver l’identifiant du carnet | Restaurer la recherche au retour | Donner un indice de navigation aux lignes | Retirer le carnet actif doit vider le détail |
| `bpm.wizardForm` (saisie · entity) | La séance laisse avancer sans choix apparent | Nommer les prérequis par étape | Conserver les réponses lors du retour | Rapprocher le numéro et le nom de l’étape | Un échec final conserve toutes les réponses |
| `bpm.commandPalette` (navigation · section) | « Ouvrir la palette » ressemble à une notice | Différencier commande et navigation | Afficher le raccourci et gérer Échap | Donner au déclencheur une forme de commande | Sans résultat, conserver la requête modifiable |

## 73 à 84

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.image` (affichage · entity) | Les formes géométriques testent mal le cadrage | Donner une alternative selon le rôle de l’image | Ouvrir l’original si pertinent | Éviter l’agrandissement flou du petit bitmap | Une image absente conserve son rapport et son alternative |
| `bpm.pdfViewer` (affichage · entity) | La zone grise ne confirme pas que le rapport est lisible | Distinguer fichier reçu et page rendue | Fournir une sortie si le lecteur manque | Afficher titre et état hors du cadre | Un navigateur sans lecteur doit proposer une alternative |
| `bpm.autocomplete` (saisie · entity) | Le champ Ville vide ne montre aucune suggestion | Conserver l’identifiant distinct du nom | Valider au clavier et fermer sans choisir | Souligner le fragment recherché | Une réponse tardive ne remplace pas la recherche récente |
| `bpm.plotlyChart` (indicateur · kpi) | Quatre points restent difficiles à interpréter | Décrire série et variables réellement prises en charge | Relier le détail à la trace | Ajouter une échelle aux deux axes | Une trace inconnue doit être signalée sans effacer les autres |
| `bpm.map` (affichage · entity) | Le quadrillage seul pourrait suggérer une précision cartographique | Qualifier le repère schématique | Copier les coordonnées déclarées | Éloigner le texte du bord de la grille | Une longitude hors plage ne doit pas être recentrée arbitrairement |
| `bpm.altairChart` (indicateur · kpi) | Les quatre barres ne montrent pas leurs catégories | Décrire les encodages pris en charge | Consulter les valeurs en ordre de lecture | Étiqueter les catégories sous les colonnes | Une transformation non prise en charge doit être signalée |
| `bpm.barcode` (affichage · connector) | ATELIER-014 apparaît deux fois | Nommer la symbologie utilisée | Proposer une copie de la valeur brute | Conserver une seule légende avec marges libres | Un identifiant avec zéros initiaux reste une chaîne |
| `bpm.qrCode` (affichage · connector) | Le code ne précise pas la nature de la charge | Distinguer texte, destination et identifiant | Montrer la destination avant ouverture | Conserver la zone blanche en sombre | Un contenu trop dense doit proposer un agrandissement |
| `bpm.nfcBadge` (affichage · connector) | Compatible NFC est répété malgré un statut déclaré | Distinguer déclaration et détection effective | N’offrir la lecture que si disponible | Réserver le pictogramme à la mention courte | Un refus d’accès ne signifie pas absence de matériel |
| `bpm.drawer` (conteneur · section) | Le conseil de marche ne suggère pas un panneau latéral | Relier le volet au parcours actif | Fermer avec retour au déclencheur | Garder la fermeture visible en défilement | Un changement de largeur conserve le contenu saisi |
| `bpm.pagination` (navigation · entity) | Deux étapes sont visibles sans nombre total d’éléments | Distinguer total de pages et de résultats | Annoncer le nouveau lot après changement | Agrandir les zones des flèches | Une suppression sur la dernière page ramène à la page valide |
| `bpm.filterPanel` (saisie · section) | Le compteur de carnets facilite la vérification | Expliciter le cumul des catégories | Effacer tous les critères en un geste | Séparer les groupes de cases sur petit écran | Une recherche vide après filtrage garde les critères visibles |

## 85 à 96

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.confirmModal` (feedback · rule) | Valider une étape ne dit pas laquelle | Nommer l’objet et les conséquences | Donner le focus initial à la sortie sûre si irréversible | Distinguer l’action engageante | Fermer par Échap ne déclenche jamais la confirmation |
| `bpm.toast` (feedback · event) | Le message de démonstration répète son propre état | Distinguer retour ponctuel et historique | Mettre le délai en pause au focus | Rattacher la croix au message | Deux envois successifs doivent rester attribuables |
| `bpm.pageLayout` (conteneur · section) | Le menu réduit coupe Vue d’ensemble | Décrire les régions de navigation et de contenu | Réduire le menu sans perdre la rubrique | Privilégier le contenu sur mobile | À 320 px la rubrique active doit rester identifiable |
| `bpm.scrollContainer` (conteneur · section) | La quatrième étape coupée indique une suite discrète | Nommer la zone défilante | Permettre le défilement au clavier | Signaler le contenu restant par une bordure douce | En fin de liste rendre le défilement à la page |
| `bpm.labelValue` (affichage · entity) | Millésime et 2019 se lisent correctement ensemble | Traiter le millésime comme année | Autoriser la copie de la valeur seule | Éviter les capitales en longue série | Une valeur vide conserve son libellé et indique l’absence |
| `bpm.spinnerDot` (feedback · section) | Le point paraît détaché de Lecture du fichier | Lier l’attente au fichier actif | Annoncer une fois le début de lecture | Aligner le point sur la ligne de texte | En mouvement réduit garder le libellé visible |
| `bpm.titleBpm` (affichage · section) | Observations ressemble au titre générique | Documenter la différence avec title | Maintenir les liens de section lors de migration | Comparer les deux titres à niveau égal | Un changement de variante ne modifie pas le plan du document |
| `bpm.markdown` (affichage · section) | La procédure numérotée est bien lisible | Conserver la structure des listes imbriquées | Signaler les liens externes au clavier | Renforcer l’écart entre les deux niveaux de titre | Un bloc de code large reste défilable localement |
| `bpm.codeEditor` (saisie · entity) | La ligne unique masque les limites d’édition | Déclarer le langage et les fins de ligne | Permettre de sortir du champ par clavier | Distinguer édition et lecture seule | Un collage multiligne conserve indentation et caractères spéciaux |
| `bpm.crud` (composite · entity) | La colonne Note est partielle sur mobile | Identifier les lignes indépendamment du tri | Rendre modification et suppression accessibles sur mobile | Signaler la suite du tableau | Une création rejetée conserve le brouillon |
| `bpm.gps` (saisie · entity) | La précision déclarée est utile, sa date manque | Séparer position fournie et position relevée | Relancer uniquement sur demande | Atténuer les décimales au-delà de la précision | Un refus de localisation garde les coordonnées manuelles |
| `bpm.jsonEditor` (saisie · entity) | JSON valide ne garantit pas la conformité du dossier | Séparer syntaxe et validation du schéma | Positionner le curseur à l’erreur | Ajouter ligne et colonne au diagnostic | Un brouillon invalide ne doit pas écraser la dernière version valide |

## 97 à 108

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.notificationCenter` (affichage · event) | Le journal oppose lu et non lu mais limite la portée au navigateur | Séparer ouverture, lecture et acquittement | Tester les actions de ligne par Entrée et Espace | Éviter le titre du journal en double | Marquer lu au clavier ne doit pas ouvrir la pièce |
| `bpm.filePreview` (affichage · entity) | La note Markdown est montrée comme source | Annoncer aperçu brut ou rendu | Copier le texte original | Alléger la barre d’outils sur les très petits extraits | Un fichier binaire ne doit pas devenir du texte corrompu |
| `bpm.dataExplorer` (composite · entity) | La recherche d’atelier jouxte un export de portée ambiguë | Conserver les codes comme identifiants | Annoncer le nombre de lignes exportées après filtre | Aligner recherche et export quand la place le permet | Le code 001 ne doit pas se transformer en 1 |
| `bpm.chatInterface` (composite · ai) | Le fil est clairement local, la provenance des messages doit rester visible | Distinguer historique fourni et nouvelle saisie | Retrouver le dernier message non lu | Réduire le vide du fil initial | Une coupure ne doit pas dupliquer le message au renvoi |
| `bpm.promptInput` (saisie · ai) | L’aperçu protège contre un envoi involontaire | Distinguer instruction et données citées | Conserver le brouillon en quittant l’aperçu | Rapprocher le compteur de la limite | Un emoji à la limite ne doit pas être coupé en deux |
| `bpm.streamingText` (affichage · ai) | Le curseur peut faire croire à un flux actif | Distinguer lecture par étapes et génération en cours | Permettre pause et reprise au même fragment | Séparer les commandes de progression et de reprise | Un arrêt avant la fin laisse visible le texte reçu |
| `bpm.diffViewer` (affichage · ai) | Vendredi apparaît avant jeudi malgré l’ordre de modification | Nommer original et proposition | Passer au changement suivant | Conserver les signes plus et moins en niveaux de gris | Des lignes identiques répétées ne doivent pas déplacer tout le diff |
| `bpm.modelSelector` (saisie · ai) | Orme 1 ne renseigne pas sur son aptitude | Afficher fournisseur et capacités confirmées | Comparer avant de changer de modèle | Reléguer l’identifiant technique après le nom | Un modèle retiré ne doit pas être remplacé à l’insu du lecteur |
| `bpm.addressInput` (saisie · entity) | La ligne assemblée ne valide pas l’existence de l’adresse | Conserver pays et complément séparément | Permettre la correction manuelle des suggestions | Grouper code postal et ville selon la largeur | Un code postal commençant par zéro reste intact |
| `bpm.aiQueryBar` (saisie · ai) | Le nom technique de l’icône dévore la question | Annoncer le périmètre des réponses disponibles | Préserver la composition avant Entrée | Utiliser un pictogramme autonome et une cible tactile lisible | Sans police d’icônes, le champ doit garder sa largeur |
| `bpm.aircraftMarker` (affichage · entity) | Le cap est indiqué mais le repère est statique | Distinguer cap déclaré et trajectoire mesurée | Rendre l’identifiant consultable | Indiquer le nord dans une vue isolée | Le passage de 359° à 1° ne doit pas dessiner un tour complet |
| `bpm.airportBoard` (composite · entity) | Les colonnes de droite disparaissent du premier écran | Préciser fuseau et nature de l’horaire | Filtrer par vol puis revenir à la liste | Garder horaire et destination ensemble sur mobile | Un vol passant minuit conserve sa date de service |

## 109 à 120

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.alarmPanel` (composite · event) | Une alerte acquittée peut encore être active | Séparer priorité, prise en compte et résolution | Annuler uniquement le dernier acquittement valide | Remplacer les dates techniques par une heure locale lisible | Une alarme réapparue demande son propre acquittement |
| `bpm.assistantPanel` (composite · ai) | L’essai réserve beaucoup de place au texte de précaution | Identifier les sources effectivement accessibles | Garder le déclencheur accessible après défilement | Ancrer l’ouverture à côté du sujet | Sans réponse fournie, expliciter la limite sans extrapoler |
| `bpm.breadcrumbs` (navigation · section) | Le chemin de montres recouvre le rôle de breadcrumb | Documenter la variante adaptée au chemin dynamique | Conserver l’emplacement au retour | Harmoniser les séparateurs des deux variantes | Deux niveaux homonymes doivent conserver des destinations distinctes |
| `bpm.cartographicMap` (composite · entity) | Le fond vide rend les couches difficiles à repérer | Décrire géométries et emprise disponible | Proposer un recentrage sur les objets visibles | Rapprocher légende et carte | Une couche masquée ne doit plus capter les clics |
| `bpm.celestialBody` (affichage · entity) | La planète annelée est reconnaissable sans repère d’échelle | Distinguer illustration et dimensions physiques | Afficher les caractéristiques sur demande | Préserver les anneaux au recadrage | Sans accélération graphique, restituer un descriptif |
| `bpm.celestialScene` (composite · entity) | Le système paraît miniature dans beaucoup de ciel vide | Nommer repère et convention de distance | Synchroniser sélection et visée | Agrandir les commandes de caméra | Un objet masqué reste sélectionnable dans la liste |
| `bpm.changelog` (affichage · event) | Le passage de 16 à 21 se lit, son motif manque | Associer auteur et version modifiée | Consulter l’état avant changement | Aligner les valeurs sur leur unité | Deux mises à jour dans la même seconde gardent leur séquence |
| `bpm.chat` (composite · ai) | Le formulaire paraît répondre librement malgré son corpus fermé | Exposer les questions couvertes | Permettre de reprendre une question connue | Harmoniser le bleu du bandeau avec le projet | Une question hors corpus produit une abstention compréhensible |
| `bpm.checklist` (composite · workflow) | La préparation montre clairement le décompte | Séparer obligatoire et facultatif | Cocher depuis la ligne entière | Alléger les contours des trois rangées | Réordonner les tâches ne déplace pas les coches |
| `bpm.commentThread` (composite · event) | Le pseudonyme ne prouve pas l’identité du relecteur | Relier la remarque à une version précise | Préserver la saisie après erreur | Mettre en évidence la cible commentée | Un commentaire uniquement composé d’espaces doit être refusé |
| `bpm.comparison` (indicateur · kpi) | La marge monte malgré le recul des ventes | Indiquer unité et sens favorable par colonne | Choisir le scénario de référence | Ajouter les écarts sous les montants | Une base zéro interdit une variation relative ordinaire |
| `bpm.conflictResolver` (composite · workflow) | Les noms de version ne suffisent pas à arbitrer | Nommer origine, date et champs en désaccord | Prévisualiser les deux versions avant décision | Séparer les choix du bouton de confirmation | Une troisième version reçue invalide le choix devenu ancien |

## 121 à 132

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.contextMenu` (action · section) | Rubriques ressemble à un menu de navigation permanent | Nommer l’objet ciblé par la commande | Ouvrir au clavier et refermer sur la cible | Distinguer le choix actif du simple survol | Un menu en bas de fenêtre reste entièrement accessible |
| `bpm.copyField` (action · entity) | La référence est facile à retrouver | Copier la valeur sans son libellé | Annoncer succès ou refus après la promesse | Conserver le bouton en face de la référence | Une seconde copie rapide ne doit pas afficher le résultat précédent |
| `bpm.creationMenu` (action · workflow) | Le plus seul ne dit pas ce qui peut être créé | Énumérer les types autorisés | Ouvrir au clavier et refermer sans créer | Joindre un intitulé en contexte ambigu | Aucune permission de création doit neutraliser la commande |
| `bpm.decisionTree` (composite · rule) | La question et les issues sont visibles ensemble | Nommer condition et résultat de chaque branche | Revenir sur un choix sans garder ses descendants | Accentuer la branche parcourue | Une décision sans issue doit proposer un retour |
| `bpm.drillDown` (navigation · section) | Nord et Sud demandent un indice de détail | Exprimer la relation agrégat et lignes sources | Revenir au groupe avec son filtre | Ajouter un signe de navigation par ligne | Un détail supprimé renvoie au niveau valide précédent |
| `bpm.emailComposer` (composite · connector) | La mention brouillon protège contre un faux envoi | Séparer destinataires et copies | Prévisualiser le message avec pièces jointes | Distinguer mise en forme et destinataires | Une adresse invalide conserve le corps et bloque seulement l’envoi |
| `bpm.errorSummary` (feedback · workflow) | Deux erreurs sont listées avant les champs | Relier chaque erreur à son contrôle | Placer le focus sur le champ demandé | Rapprocher le diagnostic de la valeur fautive | Après correction la liste ne garde aucun lien mort |
| `bpm.exportButton` (action · entity) | La portée du tableau et les formats sont bien annoncés | Décrire les transformations propres au CSV | Prévisualiser les lignes réellement exportées | Garder les deux formats aussi lisibles | Vérifier guillemets, retours ligne et valeurs commençant par égal |
| `bpm.flightInstruments` (affichage · entity) | L’horizon domine les autres données de vol | Attacher unité et âge à chaque instrument | Permettre de lire les valeurs sans mouvement | Renforcer les chiffres secondaires | Une donnée manquante ne place pas artificiellement l’avion à plat |
| `bpm.flightMap` (composite · entity) | Le vol est difficile à situer sur le fond sombre | Indiquer la fraîcheur de la position | Recentrer sur le vol choisi | Augmenter le contraste du symbole et du trajet | Une route traversant le méridien 180° suit le chemin court |
| `bpm.flightProfile` (affichage · entity) | Les sommets sont lisibles mais les graduations minuscules | Associer altitude et temps écoulé | Relier la liste des points au tracé | Élargir les repères tactiles | Deux temps égaux ne doivent pas provoquer une division par zéro |
| `bpm.fontSpecimen` (affichage · meta) | Les chiffres et accents sont utiles, les graisses manquent | Nommer la police effectivement chargée | Comparer deux tailles avec la même phrase | Ajouter une ligne de paires difficiles | Une police de secours ne doit pas être présentée comme l’originale |

## 133 à 144

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.free` (conteneur · section) | La synthèse ressemble à une carte ordinaire | Documenter ce que fournit réellement la zone libre | Garder la sélection du texte possible | Réduire les bordures si la zone est imbriquée | Du contenu libre ne doit pas devenir une commande active |
| `bpm.funnelChart` (indicateur · kpi) | 71 abonnés pour 520 visites, le 9,2 % initial additionne les étapes | Calculer la conversion depuis la première étape | Afficher le dénominateur avec les valeurs | Éviter de poser les chiffres sur le col étroit | Une entrée nulle interdit le taux et conserve les effectifs |
| `bpm.galaxyView` (composite · entity) | Les bras de la galaxie se perdent dans le fond | Indiquer le caractère illustratif de la densité | Permettre la remise à zéro de la vue | Renforcer le noyau et la séparation des bras | Réduction des animations active, garder une vue fixe exploitable |
| `bpm.gantt` (affichage · workflow) | La date de fin exclue est précisée sous le planning | Associer dépendances et jours de travail | Sélectionner une tâche depuis son libellé | Conserver les noms lors du défilement horizontal | Une dépendance circulaire doit être expliquée |
| `bpm.geofence` (saisie · entity) | Le contour des zones est visible sans règle de franchissement | Définir l’appartenance à la frontière | Annuler le déplacement du dernier sommet | Distinguer les zones par motif et couleur | Un polygone qui se croise doit être signalé avant validation |
| `bpm.groupedList` (conteneur · entity) | Le compteur par catégorie facilite le repérage | Préciser si le nombre reflète le filtre | Déplier indépendamment les catégories | Différencier en-tête et contenu | Des groupes homonymes ne doivent pas partager leur repli |
| `bpm.heatmap` (indicateur · kpi) | Le nombre de la cellule foncée est difficile à lire | Nommer échelle et sens des valeurs | Donner accès aux coordonnées au clavier | Adapter le texte à la couleur effective du fond | Une cellule absente ne doit pas recevoir la couleur du zéro |
| `bpm.inlineEdit` (saisie · entity) | Voyage d’hiver ressemble à un texte fixe | Distinguer valeur affichée et brouillon | Montrer le geste d’édition, annuler par Échap | Réserver l’indice de crayon sans décaler le texte | Un enregistrement refusé conserve la proposition |
| `bpm.invoiceTemplate` (affichage · entity) | La facture miniature rend les montants difficiles à vérifier | Déclarer devise, taxes et convention d’arrondi | Ouvrir le détail du calcul par ligne | Aligner les décimales en lecture et impression | Un avoir partiel doit se rapprocher du total au centime |
| `bpm.liveChart` (indicateur · kpi) | Les quatre relevés fournis ne sont pas un flux temps réel | Indiquer fenêtre et instant du dernier point | Suspendre l’actualisation pour examiner une valeur | Rendre un relevé isolé visible | Un horodatage futur ne doit pas entrer dans la fenêtre courante |
| `bpm.locationField` (saisie · entity) | L’adresse et les points sont présentés ensemble sans garantie de correspondance | Identifier l’origine des coordonnées | Permettre annulation et restauration du point | Rendre le point édité distinct des autres | Modifier l’adresse ne confirme pas de nouvelles coordonnées |
| `bpm.machineStatus` (indicateur · connector) | À l’arrêt est déclaré localement | Distinguer arrêt confirmé et liaison perdue | Consulter la date du changement | Conserver le libellé à côté du voyant | Une télémétrie périmée ne doit pas conclure à un arrêt |

## 145 à 156

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.mapLayerControl` (action · entity) | L’opacité reste réglable alors que la couche est masquée | Différencier visibilité, opacité et rang | Déplacer une couche au clavier avec annonce | Aligner les pourcentages et agrandir les flèches | Masquer puis réactiver conserve le niveau précédent |
| `bpm.mapLegend` (affichage · entity) | Refuge, rivière et forêt ont des signes distincts | Relier chaque symbole à une couche réelle | Synchroniser avec les couches visibles | Garantir la lecture du trait sur fond sombre | Après masquage, éviter une catégorie encore présentée comme visible |
| `bpm.mapView` (affichage · entity) | Les deux objets se recouvrent dans un petit rectangle | Identifier la nature de chaque géométrie | Accéder à chaque repère par une liste | Adapter le zoom à l’emprise réelle | Deux repères au même endroit doivent rester consultables séparément |
| `bpm.metricRow` (conteneur · section) | Livrés et en attente se comparent bien mais sans période | Confirmer une population et une date communes | Accéder aux lots qui composent le total | Aligner les bases des grands chiffres | Un nombre à huit chiffres ne doit pas masquer la seconde mesure |
| `bpm.moonPhase` (affichage · entity) | La moitié éclairée et le quart du cycle peuvent sembler contradictoires | Séparer cycle parcouru et fraction éclairée | Expliquer le sens de progression | Donner le nom du quartier près de la lune | Changer d’hémisphère inverse la vue sans changer la fraction |
| `bpm.offlineIndicator` (feedback · connector) | L’essai distingue correctement navigateur et service | Dater la dernière communication réussie | Réessayer la connexion sur demande | Rendre l’incertitude aussi lisible que le voyant | Navigateur en ligne et service inaccessible ne valent pas synchronisation |
| `bpm.orbitalSystem` (composite · entity) | Les orbites sont peu visibles autour du centre | Distinguer durée simulée et horloge réelle | Mettre en pause puis reprendre à la même phase | Renforcer les trajectoires sur fond nuit | Une période nulle ne doit pas produire de coordonnées invalides |
| `bpm.page` (conteneur · section) | Le cadre explique ses limites plus que son sujet | Séparer contenu de page et publication | Fournir une cible d’accès au contenu principal | Réduire le poids des avertissements en capitales | Plusieurs pages embarquées ne doivent pas multiplier les régions principales |
| `bpm.passwordField` (saisie · entity) | La démonstration invite clairement aux données fictives | Associer le champ au bon type de secret | Révéler puis masquer sans déplacer le curseur | Garder une largeur stable pour le bouton | Le retour en arrière ne doit pas réafficher le secret en clair |
| `bpm.pivotTable` (indicateur · kpi) | 45 pièces se rapprochent des deux totaux mensuels | Nommer la fonction d’agrégation et la granularité | Ouvrir les lignes d’une cellule | Conserver les entêtes lors du défilement | Les moyennes de groupes inégaux doivent être pondérées |
| `bpm.plcConnector` (saisie · connector) | Le paramétrage local ne teste pas la presse | Séparer configuration, liaison et lecture effective | Valider localement les champs propres au protocole | Afficher les unités avec les paramètres | Un changement de protocole doit écarter les champs incompatibles |
| `bpm.predictiveChart` (indicateur · ai) | Le titre est répété et la bande manque d’explication | Distinguer constat, prévision et bornes fournies | Permettre de consulter l’intervalle par date | Différencier les points isolés des deux séries | Une borne basse supérieure à la haute doit invalider la bande |

## 157 à 168

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.printLayout` (conteneur · section) | Le bon court ne révèle aucune coupure de page | Identifier les éléments à répéter en impression | Prévisualiser la pagination réelle | Conserver les marges et signatures ensemble | Un bon de trois pages ne doit pas isoler le titre au bas d’une feuille |
| `bpm.progressRing` (indicateur · kpi) | 65 sur 100 se lit bien, le sens métier reste implicite | Nommer le travail accompli | Donner la valeur et la cible au lecteur d’écran | Préserver le diamètre intérieur aux petites tailles | Un trait aussi large que le diamètre ne doit pas produire de rayon négatif |
| `bpm.quantityStepper` (saisie · entity) | Un exemplaire ne dit pas quel lot est autorisé | Exposer bornes et pas entier | Neutraliser la commande qui dépasserait la limite | Ménager une largeur pour les quantités à plusieurs chiffres | Un maximum non divisible par le pas reste infranchissable |
| `bpm.radarChart` (indicateur · kpi) | La comparaison des saveurs manque d’une échelle commune | Associer chaque axe à sa plage | Relier sommet et valeur textuelle | Éloigner les intitulés du bord | Un axe sans donnée ne doit pas être ramené au centre |
| `bpm.relationGraph` (affichage · entity) | Les numéros obligent à consulter les liens sous le dessin | Distinguer direction et type de relation | Isoler les voisins d’un nœud | Limiter les croisements de traits | Une boucle sur soi doit rester lisible |
| `bpm.reportPage` (composite · section) | Le bilan présente un seul carnet sans période | Dater la synthèse et préciser son périmètre | Accéder au relevé qui fonde la conclusion | Mieux exploiter la largeur des encadrés imbriqués | Un identifiant 042 doit rester distinct du nombre 42 |
| `bpm.reviewCard` (composite · workflow) | La réponse est volontairement masquée | Distinguer révélation et réussite mémorielle | Proposer une autoévaluation après lecture | Préserver la position de la question au retournement | Passer à la carte suivante masque à nouveau la réponse |
| `bpm.richTextEditor` (saisie · entity) | Les abréviations UL et OL supposent une connaissance technique | Conserver la structure des listes | Garder la sélection en activant la barre | Utiliser des symboles de liste avec noms accessibles | Un collage externe conserve le texte et retire le style parasite |
| `bpm.routePlanner` (composite · entity) | La distance à vol d’oiseau est utile mais ne donne pas un trajet routier | Nommer la méthode de distance | Recalculer après permutation des arrêts | Associer les numéros aux points du tracé | Deux arrêts identiques ajoutent une distance nulle |
| `bpm.scheduler` (composite · event) | Les derniers jours sont hors du premier écran | Indiquer fuseau et convention de fin des créneaux | Accéder au jour suivant sans glissement imprécis | Éviter la compression verticale du libellé de navigation | Une semaine de changement d’heure garde les rendez-vous locaux |
| `bpm.searchField` (saisie · entity) | Quatre résultats apparaissent avant saisie | Distinguer filtre local et recherche distante | Effacer et retrouver le focus | Stabiliser la place du compteur | Montréal doit être retrouvé avec ou sans accent |
| `bpm.seatMap` (saisie · entity) | Le plan distingue occupation et blocage | Séparer sélection provisoire et réservation | Naviguer par rangée au clavier | Renforcer l’état du siège choisi sans dépendre de la couleur | Un siège pris entre sélection et confirmation doit être désélectionné |

## 169 à 180

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.segmentedControl` (saisie · rule) | Jour, semaine et mois forment un choix exclusif clair | Nommer la fenêtre de temps pilotée | Parcourir par flèches sans trois tabulations | Éviter un double signal radio et bordure trop lourd | Des périodes localisées longues restent accessibles |
| `bpm.sensorGrid` (indicateur · connector) | La réserve hors ligne n’invente pas de température | Donner l’âge et l’unité de chaque relevé | Consulter l’historique d’une sonde | Distinguer absence de signal et dépassement | Une sonde muette ne doit pas entrer dans la moyenne |
| `bpm.signaturePad` (saisie · entity) | L’exercice est correctement décrit comme tracé temporaire | Séparer trait manuscrit et consentement | Annuler le dernier trait sans tout effacer | Adapter la résolution à la densité de l’écran | Une rotation en cours de dessin ne doit pas effacer le tracé |
| `bpm.skyMap` (affichage · entity) | Les repères se perdent sur la grille claire | Indiquer date, lieu et convention de projection | Sélectionner un astre depuis la liste | Renforcer les étoiles faibles et les points cardinaux | Un objet sous l’horizon ne doit pas être annoncé visible |
| `bpm.solarSystem` (composite · entity) | Les planètes proches du centre sont difficiles à distinguer | Nommer les échelles de rayon et de distance | Centrer la planète choisie sans animation forcée | Séparer visuellement les orbites internes | À vitesse élevée, la pause conserve la position courante |
| `bpm.sparkline` (indicateur · kpi) | La courbe de visites ne donne ni période ni dernier nombre | Indiquer série et ordre temporel | Rendre le dernier relevé disponible sans ouvrir toute la table | Ajouter un repère final discret | Une série constante ne doit pas suggérer une pente |
| `bpm.splitView` (conteneur · section) | Sur téléphone les deux jours sont empilés | Conserver le sens de comparaison des panneaux | Régler la séparation au clavier sur ordinateur | Maintenir les valeurs sur des axes comparables | Le passage en portrait conserve la proportion choisie au retour |
| `bpm.stateMachine` (composite · workflow) | Le schéma numéroté exige un détour par la légende | Nommer l’état courant et les transitions permises | N’activer que les sorties légales | Mettre le verbe sur le lien actif | Un second clic rapide ne doit pas franchir deux états |
| `bpm.suggestionCard` (composite · ai) | Le conseil de départ ne donne pas sa provenance | Identifier le motif et la source de la recommandation | Distinguer retenir et exécuter | Donner moins de poids à la validation qu’au conseil | Une suggestion devenue obsolète doit pouvoir être retirée |
| `bpm.swatchPicker` (saisie · entity) | Les noms Nuit, Cuivre et Mousse facilitent le choix | Relier chaque teinte à un usage et une valeur | Prévisualiser avant application | Distinguer le contour de sélection de la pastille | Une couleur proche du fond conserve sa délimitation |
| `bpm.syncStatus` (feedback · connector) | Sur cet appareil décrit un lieu, pas le dernier transfert | Distinguer modifications en attente et copie distante | Proposer une reprise uniquement en cas d’échec | Afficher l’heure du dernier succès confirmé | Une écriture locale réussie ne valide pas le serveur |
| `bpm.tagEditor` (saisie · entity) | Deux thèmes suggèrent un classement libre | Définir l’équivalence de casse et d’accents | Supprimer une étiquette au clavier et replacer le focus | Laisser une cible suffisante autour de la croix | Deux graphies Unicode du même thème ne doivent pas créer un doublon |

## 181 à 188

| Composant | Métier et exemple initial | Sémantique à préserver | Interaction à vérifier | Finition visuelle | Cas limite à éprouver |
|---|---|---|---|---|---|
| `bpm.title4` (affichage · section) | À l’aube perd sa relation avec la journée | Conserver le quatrième niveau dans le plan | Pouvoir cibler la sous-section par lien | Le distinguer du gras dans un paragraphe | Un titre très court isolé en fin de page suit son paragraphe |
| `bpm.toggle` (saisie · entity) | Rappels semble activer une notification réelle | Séparer choix local et autorisation système | Confirmer l’état par clic ou Espace | Maintenir une position distincte du curseur sans couleur | Une activation refusée restaure l’état précédent |
| `bpm.tour` (navigation · section) | Les trois cartes sont visibles avant la visite | Associer chaque étape à sa cible réelle | Quitter et reprendre sans perdre le contexte | Conserver la cible visible sous le masque | Si la cible disparaît, offrir de passer ou de sortir |
| `bpm.transition` (conteneur · section) | Les commandes Précédent et Suivant semblent collées | Annoncer le changement de vue et son rang | Bloquer les doubles transitions pendant le passage | Élargir l’espace entre les deux commandes | Avec mouvement réduit le contenu suivant reste accessible immédiatement |
| `bpm.treemap` (indicateur · kpi) | Les identifiants 1 à 3 imposent une lecture en deux temps | Préciser que la surface code la part du total | Relier une case à sa ligne de légende | Inscrire le nom dans les rectangles suffisamment grands | Un total nul ne doit pas créer des aires fictives |
| `bpm.undoNotice` (feedback · event) | Supprimer ne précise pas le délai de retour | Qualifier suppression provisoire et définitive | Proposer une annulation atteignable au clavier | Rapprocher l’action du nom de la note | Deux suppressions successives conservent chacune leur cible |
| `bpm.waterfall` (indicateur · kpi) | Le total 110 manque de détail sur les effets intermédiaires | Distinguer solde initial, variations et solde final | Lire chaque contribution avec son signe | Renforcer la séparation des gains et pertes | Un passage sous zéro conserve les raccords et le bon total |
| `bpm.worldClock` (affichage · entity) | Le jour suivant à Tokyo est visible | Conserver le fuseau géographique et la date locale | Permettre de choisir la ville de référence | Aligner les heures sans écraser les noms | Deux villes changeant d’heure à des dates différentes gardent leur décalage réel |

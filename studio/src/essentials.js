import { localMedia } from "./localMedia.js";
import { film, pdf, tone } from "./mediaSamples.js";
import { observationValue, progressComparisonFields } from "./observations.js";
// One entry describes editable fields, their editor labels and their data contract.
const at = "Une option par ligne, sans doublon.";
const pair = "Une ligne par entrée au format Titre | Texte.";
const series = "Une ligne par point au format Libellé | Valeur.";
const event = "Date au format AAAA-MM-JJ.";
const prep =
  "Sélection | Choisir le sujet.\nEssai | Tester au clavier et sur mobile.";
const choices = "Matin\nMidi\nSoir";
const sample = "Lun | 18\nMar | 32\nMer | 24\nJeu | 42";
const percentage = "Valeur comprise entre zéro et le maximum.";
const counter = { title: "Avancement", value: "65", reference: "100" };
const matrix =
  "Ligne d’en-têtes, puis au moins une ligne de données. Séparer les colonnes par |.";
const x = "Exemple modifiable. Les saisies sont locales à la vue.";
const titleBody = {
  title: "Au fil du jour",
  body: "La lumière évolue avec les saisons.",
};
// Local RGB test pattern, 144 × 72. Do not fetch external assets in exports.
const pattern = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJAAAABICAIAAACWSeutAAAA7klEQVR42u3cwQ2DMBBFQfpICemDOtICFaeEXCNxoYLAgiWv2Yz0KmBu2N/T+v3oRk0+ATABEzBgAiZgwARMwIAJmIABE7Dm3sszsWpgj/kVCVg+WJCqnQ1YAlULG7A0qmtswPK1TpkBG0IrbgZsFK2gGbCBtCJmwMbSOjQDBqwoWDetfTNgwCqCddbaMQMGrBxYitYvM2DAgAEDBgwYMGDAgAEDBgwYMGDAgAED5m89MGBOnJ04AwPm1hQwYG7+AnO33nrFesU+DJgFpo2zjbNXBIB5p+PfwAQMmIAJmIABEzABAyZgAgZMwASsVhs0YbpdbXdI8gAAAABJRU5ErkJggg==";
const sectionHint =
  "Titre et 2 à 12 rubriques, une par ligne au format Libellé | Texte. Libellés distincts. La sélection affiche le texte ici, sans ouvrir de lien ni lancer d’action externe.";
const list = {
  signaturePad: [
    "Ardoise de dessin", 4,
    { title: "Exercice de tracé", body: "Dessinez une vague, puis effacez-la." },
    "Titre et consigne sur une ligne chacun. Tracé temporaire au doigt ou à la souris. Aucun enregistrement, envoi ou acte de signature.",
    { body: "Consigne" },
  ],
  offlineIndicator: [
    "Signal réseau du navigateur", 4,
    { title: "Signal du navigateur", body: "Gardez une copie locale du carnet." },
    "Renseignez le titre et la consigne sur une ligne chacun. Le navigateur indique son état sans tester le serveur ni synchroniser les données.",
    { body: "Consigne" },
  ],
  topNav: [
    "Navigation horizontale", 4,
    { title: "Carnet de voyage", lines: "Matin | Départ du port.\nSoir | Arrivée au phare." },
    sectionHint, { lines: "Rubriques" },
  ],
  contextMenu: [
    "Menu contextuel", 4,
    { title: "Guide de lecture", lines: "Résumé | Lire les points clés.\nDétail | Vérifier les exemples." },
    sectionHint, { lines: "Rubriques" },
  ],
  commentThread: [
    "Fil de commentaires", 4,
    { title: "Relecture", body: "Plume", value: "2" },
    "Renseigner le titre et le pseudonyme. Profondeur entière de 0 à 3, sans zéro initial. Fil vide au départ. Les messages disparaissent à la fermeture de la vue.",
    { body: "Pseudonyme", value: "Profondeur des réponses" },
  ],
  promptInput: [
    "Saisie de consigne", 4,
    { title: "Préparer une consigne", body: "Décrivez le résultat attendu", value: "500" },
    "Renseigner le titre et le texte indicatif. Limite entière de 1 à 4000 unités UTF-16, sans zéro initial. Aperçu local sans appel de modèle ni sauvegarde.",
    { body: "Texte indicatif", value: "Limite de saisie" },
  ],
  alarmPanel: [
    "Panneau d’alarmes", 4,
    { title: "Journal de l’atelier", lines: "p1 | high | 2026-12-10T09:30:00Z | active | Presse à vérifier\np2 | info | 2026-12-10T08:30:00Z | acknowledged | Papier chargé" },
    "1 à 30 lignes. Code unique (lettres ASCII, chiffres, _ ou -, 40 maximum) | critical, high, medium, low ou info | UTC 2026-12-10T09:30:00Z | active ou acknowledged | Titre. Acquittement local, sans transmission.",
    { lines: "Alarmes" },
  ],
  modelSelector: [
    "Sélecteur de modèle", 4,
    { title: "Modèle de travail", body: "m1", lines: "m1 | Orme 1 | Atelier\nm2 | Orme 2 | Atelier" },
    "2 à 20 lignes. Code unique (lettres ASCII, chiffres, _ ou -, 40 maximum) | Nom | Fournisseur. Indiquer le code exact du modèle initial. Choix local sans appel de modèle.",
    { body: "Modèle initial", lines: "Modèles" },
  ],
  printLayout: [
    "Feuille A4", 4,
    { title: "Bon de préparation", body: "portrait", lines: "Préparer les carnets\nContrôler la reliure", alt: "Épreuve interne" },
    "Renseigner tous les champs. Orientation portrait ou landscape. Contenu libre, 250 lignes maximum. Imprimer le document exporté depuis le navigateur, sans envoi automatique.",
    { body: "Orientation", lines: "Contenu", alt: "Pied de page" },
  ],
  reportPage: [
    "Page de rapport", 4,
    { title: "Bilan de l’atelier", body: "Exemple local", lines: "heading | Fabrication\ntext | Reliure terminée\nkpi | Carnets | 042" },
    "Renseigner tous les champs. 1 à 20 sections, une par ligne. heading | Titre, text | Texte ou kpi | Libellé | Valeur. Valeurs affichées telles quelles, sans calcul ni envoi.",
    { body: "Sous-titre", lines: "Sections" },
  ],
  aircraftMarker: [
    "Repère aérien", 4,
    { title: "Avion de démonstration", body: "jet", value: "45" },
    "Plan personnalisé complet requis. Titre, silhouette (jet, propeller, helicopter ou drone) et cap entier de 0 à 359°. Repère statique.",
    { body: "Silhouette", value: "Cap (°)" },
  ],
  flightInstruments: [
    "Instruments de vol", 4,
    { title: "Instruments de vol", body: "Exemple statique", lines: "5 | -10 | 45 | 1250 | 180 | -120" },
    "Plan personnalisé complet requis. Titre, légende et une ligne de six entiers. Assiette (±90°) | Roulis (±180°) | Cap (0 à 359°) | Altitude (−9999 à 99999 m) | Vitesse air (0 à 9999 km/h) | Vitesse verticale (±9999 m/min). Aucune connexion.",
    { body: "Légende", lines: "Relevé" },
  ],
  audio: [
    "Audio intégré", 1,
    { title: "Signal", media: tone, alt: "Un son bref à 440 Hz." },
    "WAV PCM de 1,5 Mo maximum. Décrire le son après remplacement. Le fichier et ses métadonnées sont inclus dans le projet et les exports.",
    { media: "Audio", alt: "Description" },
  ],
  video: [
    "Vidéo intégrée", 1,
    { title: "Fondu", media: film, alt: "Un trait blanc apparaît sur un fond bleu." },
    "WebM VP8 ou VP9 de 1,5 Mo maximum. Décrire la vidéo après remplacement. Le fichier et ses métadonnées sont inclus dans le projet et les exports.",
    { media: "Vidéo", alt: "Description" },
  ],
  pdfViewer: [
    "PDF local intégré", 4,
    { title: "Rapport de démonstration", media: pdf, value: "480" },
    "PDF local de 1,5 Mo maximum, sans JavaScript, action automatique, fichier joint, formulaire XFA ni chargement distant. Hauteur entière de 280 à 800 px. Le document fourni est inclus dans le projet et les exports ; aucun OCR, extraction, indexation ou contrôle de provenance.",
    { media: "Document PDF", value: "Hauteur (px)" },
  ],
  image: [
    "Image intégrée", 1,
    { title: "Formes", image: pattern, alt: "Disque bleu et carré orange", value: "288" },
    "PNG, JPEG ou WebP local. Décrire le visuel après chaque remplacement. Largeur entière de 32 à 1600 px, limitée à l’espace disponible. Le fichier et ses métadonnées sont inclus dans le projet et les exports.",
    { alt: "Texte alternatif", value: "Largeur (px)" },
  ],
  fileUploader: [
    "Lecture de fichier local", 1,
    { title: "Lire une note", body: "txt", value: "16" },
    "Une extension parmi txt, md ou csv. Limite entière de 1 à 64 Kio. Texte brut UTF-8, sans envoi ni sauvegarde.",
    { body: "Extension", value: "Limite (Kio)" },
  ],
  flightProfile: [
    "Profil de vol", 4,
    { title: "Profil de vol", lines: "Départ | 0 | 250\nMontée | 10 | 1800\nPlateau | 24 | 1800\nArrivée | 40 | 450" },
    "2 à 50 points. Nom unique (40 caractères max.) | Minute entière croissante (0 à 99999) | Altitude entière en mètres (−9999 à 99999). Série locale sans télémétrie.",
    { lines: "Points du profil" },
  ],
  relationGraph: [
    "Graphe de relations", 4,
    { title: "Circuit de fabrication", lines: "Atelier | fabrique | Pièce\nPièce | rejoint | Montage\nContrôle | vérifie | Montage\nMontage | livre | Dépôt" },
    "Une ligne par relation déclarée, Source | Relation | Destination. 8 éléments et 12 liens maximum, 48 caractères par champ. Un seul sens et un seul lien par paire, sans boucle sur soi.",
    { lines: "Liens orientés" },
  ],
  moonPhase: [
    "Phase lunaire", 4,
    { title: "Lune", value: "0.25", body: "north" },
    "Fraction du cycle de 0 à 1 (8 décimales max.). Hémisphère north ou south. Schéma sans calcul de date.",
    { value: "Fraction du cycle", body: "Hémisphère" },
  ],
  celestialBody: [
    "Astre", 4,
    { title: "Planète à anneaux", body: "ringed", lines: "#e5ba78", value: "-24" },
    "Type planet, ringed, moon, star, asteroid ou black-hole. Couleur #RRGGBB. Inclinaison de −90 à 90 degrés pour ringed et black-hole, zéro sinon.",
    { body: "Type", lines: "Couleur", value: "Inclinaison des anneaux (°)" },
  ],
  celestialScene: [
    "Scène céleste", 4,
    { title: "Archipel céleste", lines: "Orbe | star | -56 | 15 | 0 | #ffcf74\nHalo | ringed | 48 | -20 | 8 | #83ccff\nNacre | moon | 0 | 42 | -12 | #d8d1c9" },
    "De 1 à 12 objets. Nom unique (16 caractères max.) | type (planet, ringed, moon, star, asteroid ou black-hole) | X | Y | Z | #RRGGBB. Rayon de la scène limité à 80 unités. Positions schématiques.",
    { lines: "Objets et coordonnées" },
  ],
  galaxyView: [
    "Galaxie illustrative déterministe", 4,
    { title: "Galaxie illustrative", body: "barred", lines: "4 | 900 | 100 | 3.8 | 6 | 42 | #91bcff,#dbe6ff,#e9c497" },
    "Titre, morphologie spiral, barred, elliptical ou irregular, puis une ligne : bras (1–12) | étoiles (50–2000) | rayon (20–200) | torsion (0–12) | épaisseur (0–50, au plus le rayon) | graine entière | 1 à 6 couleurs #RRGGBB. Génération locale illustrative, sans catalogue stellaire ni mesure.",
    { body: "Morphologie", lines: "Paramètres déterministes" },
  ],
  orbitalSystem: [
    "Système orbital de modèle", 4,
    { title: "Système orbital fictif", body: "0", lines: "star | Étoile | star | - | - | - | - | - | - | #ffc778 | 14\nplanet | Planète | planet | star | 70 | 0.2 | 30 | 4 | 0 | #78b7ff | 8\nmoon | Lune | moon | planet | 18 | 0.05 | 6 | 2 | 90 | #d8d1c9 | 4" },
    "Titre, temps de modèle fini, puis 2 à 10 lignes. Corps racine : id | libellé | type | - | - | - | - | - | - | couleur | rayon. Corps orbital : id | libellé | type | parent déjà déclaré | demi-grand axe | excentricité 0–0,95 | période | inclinaison | phase | couleur | rayon. Modèle local, sans date ni éphéméride.",
    { body: "Temps du modèle", lines: "Corps et orbites fournis" },
  ],
  solarSystem: [
    "Système solaire illustratif", 4,
    { title: "Système solaire illustratif", body: "schematic", value: "12", lines: "all | 0" },
    "Titre, échelle schematic ou relative, vitesse de modèle de 0,1 à 100, puis une ligne : région all ou inner | temps de modèle fini. Préréglage illustratif aux tailles symboliques, sans positions datées ou en temps réel.",
    { body: "Échelle des distances", value: "Vitesse du modèle", lines: "Région et temps du modèle" },
  ],
  plotlyChart: [
    "Graphique interactif local", 4,
    { title: "Production de l’atelier", body: "line", value: "360", lines: "Lundi | 18\nMardi | 24\nMercredi | 21\nJeudi | 32" },
    "Titre, type line, bar ou scatter, hauteur entière de 240 à 600 px, puis 2 à 30 lignes Libellé | Valeur finie (±1 milliard). Libellés uniques. Traces fournies uniquement ; aucune iframe, URL, donnée distante, prévision ou inférence.",
    { body: "Type de trace", value: "Hauteur (px)", lines: "Points fournis" },
  ],
  altairChart: [
    "Graphique Altair local", 4,
    { title: "Production de l’atelier", body: "bar", value: "360", lines: "Lundi | 18\nMardi | 24\nMercredi | 21\nJeudi | 32" },
    "Titre, marque bar, line ou point, hauteur entière de 240 à 600 px, puis 2 à 30 lignes Libellé | Valeur finie (±1 milliard). Le Studio construit une spécification déclarative locale restreinte ; aucune URL, iframe, donnée distante, transformation, expression, signal ou extension.",
    { body: "Marque", value: "Hauteur (px)", lines: "Valeurs fournies" },
  ],
  scheduler: [
    "Agenda local relatif", 4,
    { title: "Semaine de l’atelier", body: "week", value: "8", alt: "20", lines: "1 | Préparation | 09:00 | 10:00 | Atelier | #3b82f6\n3 | Relecture | 14:00 | 15:30 | Bureau | #f59e0b" },
    "Vue day, week ou month. Première et dernière heures entières (0–23, fin strictement après début). Puis 1 à 20 lignes : jour relatif | titre | début HH:MM | fin HH:MM | ressource | #RRGGBB. day exige 0 ; week exige 1–7 (lundi–dimanche) ; month exige 1–28. Événements locaux, sans invitation, compte, notification ou synchronisation.",
    { body: "Vue", value: "Première heure", alt: "Dernière heure", lines: "Événements fournis" },
  ],
  skyMap: [
    "Carte équatoriale fournie", 4,
    { title: "Observations relevées", body: "hours", value: "380", lines: "sirius | Sirius | 6.7525 | -16.7161\nvega | Véga | 18.6156 | 38.7837\nantares | Antarès | 16.4901 | -26.432" },
    "Titre, unité de l’ascension droite degrees ou hours, hauteur entière de 280 à 600 px, puis 1 à 30 lignes : identifiant | libellé | ascension droite décimale | déclinaison décimale. RA : 0–360° ou 0–24 h ; déclinaison : −90 à 90°. Coordonnées fournies uniquement, sans catalogue, lieu, date, visibilité ni position en temps réel.",
    { body: "Unité RA", value: "Hauteur (px)", lines: "Observations fournies" },
  ],
  mapView: [
    "Carte locale fournie", 4,
    { title: "Repères de l’étude", body: "geographic", value: "380", lines: "marker | atelier | Atelier | #2f7d68 | 48.8566 | 2.3522\npolygon | zone-a | Zone A | #b56b45 | 48.854,2.347;48.858,2.347;48.858,2.354;48.854,2.354" },
    "Titre, projection geographic ou simple et hauteur entière de 280 à 600 px. 1 à 30 lignes : marker | identifiant | libellé | #RRGGBB | latitude | longitude, ou polygon | identifiant | libellé | #RRGGBB | au moins trois couples latitude,longitude séparés par ;. Coordonnées fournies uniquement ; aucun fond, tuile, WMS, GPS, géocodage, réseau ni provenance déduite.",
    { body: "Projection", value: "Hauteur (px)", lines: "Objets fournis" },
  ],
  cartographicMap: [
    "Carte GeoJSON locale", 4,
    { title: "Objets cartographiques", body: "geographic", value: "420", lines: "point | atelier | Atelier | #2f7d68 | 2.3522 | 48.8566\npolygon | zone-a | Zone A | #b56b45 | 2.347,48.854;2.354,48.854;2.354,48.858;2.347,48.858" },
    "Titre, projection geographic ou mercator et hauteur entière de 280 à 600 px. 1 à 30 lignes : point | identifiant | libellé | #RRGGBB | longitude | latitude, ou polygon | identifiant | libellé | #RRGGBB | au moins trois couples longitude,latitude séparés par ;. GeoJSON fourni uniquement ; aucune URL, tuile, WMS, image, source distante ni provenance déduite.",
    { body: "Projection", value: "Hauteur (px)", lines: "Objets GeoJSON fournis" },
  ],
  geofence: [
    "Zones locales modifiables", 4,
    { title: "Périmètres de travail", value: "420", lines: "zone-a | Zone A | #2f7d68 | 48.854,2.347;48.858,2.347;48.858,2.354;48.854,2.354\nzone-b | Zone B | #b56b45 | 48.86,2.35;48.863,2.35;48.863,2.356" },
    "Titre, hauteur entière de 280 à 600 px et 1 à 12 zones : identifiant | libellé | #RRGGBB | au moins trois couples latitude,longitude séparés par ;. Édition temporaire des zones fournies ; aucun fond, GPS, surveillance, alerte, serveur, réseau ni provenance déduite.",
    { value: "Hauteur (px)", lines: "Zones fournies" },
  ],
  locationField: [
    "Lieu local modifiable", 4,
    { title: "Atelier central", body: "12 rue des Ateliers, Paris", value: "420", lines: "48.854 | 2.347\n48.858 | 2.347\n48.858 | 2.354\n48.854 | 2.354" },
    "Titre, adresse descriptive, hauteur entière de 280 à 600 px et soit un point, soit 3 à 20 sommets : latitude | longitude. Modification temporaire sans fond, géocodage, GPS, serveur, réseau ni provenance déduite.",
    { body: "Adresse descriptive", value: "Hauteur (px)", lines: "Point ou contour fourni" },
  ],
  gps: [
    "Position GPS fournie", 4,
    { title: "Position fournie du point de contrôle", body: "Relevé saisi dans le projet · non vérifié", value: "18", lines: "48.8566 | 2.3522" },
    "Titre, note descriptive, précision déclarée en mètres de 0 à 100 000 et une ligne latitude | longitude. Position fournie uniquement ; aucune lecture du capteur, permission, carte, tuile, suivi, serveur, provenance ou fiabilité déduite.",
    { body: "Note descriptive", value: "Précision déclarée (m)", lines: "Coordonnée fournie" },
  ],
  crud: [
    "Registre local modifiable", 4,
    { title: "Suivi local des éléments", lines: "item-1 | Premier élément | draft | À relire\nitem-2 | Deuxième élément | active | Prêt pour la revue" },
    "De 1 à 30 lignes : identifiant unique (lettres ASCII, chiffres, _ ou -) | nom | état draft, active ou archived | note. Création, modification et suppression temporaires dans la vue ; aucun endpoint, compte, serveur, réseau, synchronisation ou sauvegarde.",
    { lines: "Éléments fournis" },
  ],
  chat: [
    "Chat de démonstration local", 4,
    { title: "Aide locale fournie", body: "Saisir une question fournie…", lines: "Quel est le statut ? | Prêt pour relecture locale.\nQuelles données sont utilisées ? | Uniquement les réponses fournies dans ce bloc." },
    "Titre, aide de saisie et 1 à 12 lignes : question unique | réponse locale fournie. Une question inconnue produit une abstention explicite ; aucun modèle, Ollama, API, serveur, réseau, compte, historique ou réponse inventée.",
    { body: "Aide de saisie", lines: "Questions et réponses fournies" },
  ],
  routePlanner: [
    "Ordre local d’arrêts", 4,
    { title: "Tournée fournie", value: "420", lines: "atelier | Atelier | 48.8566 | 2.3522\ndepot | Dépôt | 48.8662 | 2.3338\nquai | Quai | 48.8451 | 2.3742" },
    "Titre, hauteur entière de 280 à 600 px et 2 à 20 arrêts : identifiant unique | libellé | latitude | longitude. Réorganisation temporaire et distance orthodromique entre points fournis ; aucun fond, route routière, trafic, navigation, serveur ou réseau.",
    { value: "Hauteur (px)", lines: "Arrêts fournis" },
  ],
  map: [
    "Repère local simple", 4,
    { title: "Atelier central", value: "360", lines: "48.8566 | 2.3522" },
    "Titre, hauteur entière de 280 à 600 px et une coordonnée fournie : latitude | longitude. Repère schématique local sans fond, tuile, géocodage, GPS, suivi, route, trafic, serveur, réseau ni provenance déduite.",
    { value: "Hauteur (px)", lines: "Coordonnée fournie" },
  ],
  liveChart: [
    "Série temporelle locale", 4,
    { title: "Température de l’atelier", body: "°C", value: "120", alt: "24", lines: "-90 | 20.5\n-60 | 21.2\n-30 | 22.1\n0 | 22.8" },
    "Titre, unité affichée, fenêtre entière de 10 à 3 600 secondes et seuil décimal ou -. Puis 2 à 30 lignes : décalage entier en secondes (de −fenêtre à 0, strictement croissant) | valeur finie (±1 milliard). Mesures déjà fournies uniquement ; aucune connexion, collecte, prédiction ni actualisation distante.",
    { body: "Unité affichée", value: "Fenêtre (secondes)", alt: "Seuil fourni ou -", lines: "Mesures fournies" },
  ],
  flightMap: [
    "Carte de vols hors ligne", 4,
    { title: "Vols de démonstration", body: "Positions fournies · aucune donnée en direct", value: "420", lines: "azur01 | Azur 01 | 48.8566 | 2.3522 | 82 | #7dd3fc\nambre02 | Ambre 02 | 43.6047 | 1.4442 | 310 | #f6c177" },
    "Titre, légende et hauteur entière de 280 à 600 px. Puis 1 à 20 lignes : identifiant unique | libellé | latitude −90 à 90 | longitude −180 à 180 | cap 0 à 359 | couleur #RRGGBB. Positions fournies uniquement ; aucune API, radar, trafic ou géolocalisation en direct.",
    { body: "Légende", value: "Hauteur (px)", lines: "Positions fournies" },
  ],
  mapLayerControl: [
    "Pile de calques locale", 4,
    { title: "Calques de l’étude", body: "yes", lines: "parcelles | Parcelles | true | 1\nrelief | Relief fourni | false | 0.65" },
    "Titre et réorganisation yes ou no. Puis 1 à 20 lignes : identifiant unique | libellé | visibilité true ou false | opacité décimale de 0 à 1. Métadonnées de calques locaux uniquement ; aucun fond, rendu, téléchargement WMS, tuile ou donnée distante.",
    { body: "Réorganisation (yes/no)", lines: "Calques fournis" },
  ],
  chatInterface: [
    "Conversation locale", 4,
    { title: "Échange de préparation", body: "Écrire un message local…", value: "360", lines: "system | Démonstration locale, sans modèle ni serveur\nassistant | Les messages ci-dessous sont fournis avec le projet." },
    "Titre, aide de saisie et hauteur entière de 280 à 600 px. Puis 1 à 30 lignes : rôle system, user ou assistant | message fourni. L’envoi ajoute seulement un message utilisateur dans la vue locale ; aucun modèle, serveur, compte, synchronisation ou persistance.",
    { body: "Aide de saisie", value: "Hauteur (px)", lines: "Messages fournis" },
  ],
  aiQueryBar: [
    "Questions-réponses locales", 4,
    { title: "Aide locale", body: "Choisir ou saisir une question fournie…", lines: "Quel est le statut ? | Prêt pour relecture locale.\nQuelles données sont utilisées ? | Uniquement les réponses fournies dans ce bloc." },
    "Titre et aide de saisie. Puis 1 à 12 lignes : question unique | réponse locale fournie. Une question inconnue provoque une abstention explicite ; aucun modèle, API, recherche, base de données ou réponse inventée.",
    { body: "Aide de saisie", lines: "Questions et réponses fournies" },
  ],
  assistantPanel: [
    "Panneau d’assistance statique", 4,
    { title: "Assistant de démonstration", lines: "1 | Le contexte fourni ne permet pas d’attribuer une cause.\n2 | Aucune comparaison de lignes n’est fournie.\n3 | Aucune norme de pertes n’est fournie.\n4 | Ajouter des mesures comparables avant toute recommandation." },
    "Titre et exactement quatre lignes : numéro 1 à 4 | réponse statique fournie pour la question correspondante. Le panneau reste fermé au départ et n’appelle aucun modèle, API, serveur, flux, base de données ou outil.",
    { lines: "Quatre réponses statiques fournies" },
  ],
  html: [
    "Bloc HTML local sûr", 1,
    { title: "Note structurée", lines: "<h2>Atelier</h2><p>Préparer les <strong>épreuves</strong>.</p><ul><li>Relire</li><li>Valider</li></ul>" },
    "Sous-ensemble local : p, br, strong, b, em, i, u, h1–h3, ul, ol, li, blockquote et code, sans attribut. 8 000 caractères maximum. Aucun script, style, URL, formulaire, iframe, SVG ni contenu embarqué.",
    { lines: "HTML local limité" },
  ],
  richTextEditor: [
    "Brouillon enrichi local", 1,
    { title: "Compte rendu", body: "Rédigez le brouillon", lines: "<p>Décisions de l’atelier</p><ul><li>Relire l’épreuve</li></ul>" },
    "Titre, texte indicatif et HTML local limité à la mise en forme autorisée, 8 000 caractères maximum. Aucun lien, image, collage riche, sauvegarde, collaboration ni chargement distant.",
    { body: "Texte indicatif", lines: "Brouillon initial" },
  ],
  emailComposer: [
    "Brouillon d’email local", 1,
    { title: "Préparer un message", body: "destinataire@example.invalid", alt: "Épreuve à relire", lines: "<p>Bonjour,</p><p>Voici le brouillon à relire.</p>" },
    "Prépare localement destinataire, objet et corps limité à 8 000 caractères. Aucun envoi, compte, SMTP, API, suivi, pièce jointe, modèle distant ni sauvegarde.",
    { body: "Destinataire indicatif", alt: "Objet", lines: "Corps du brouillon" },
  ],
  decisionTree: [
    "Arbre de décision", 4,
    { title: "Choisir un atelier", lines: "Envie ? | Dessiner | Croquis\nEnvie ? | Imprimer | Gravure" },
    "Question | Choix | Destination. Commencer par la racine, introduire chaque destination une seule fois. Deux choix ou plus par question, six nœuds maximum. Exploration locale sans exécution.",
  ],
  airportBoard: [
    "Tableau des vols", 4,
    { title: "Terminal Est", lines: "D | EX 12 | Lisbonne | 08:15 | 08:25 | A3 | Embarquement\nA | EX 34 | Montréal | 09:00 | - | - | -", body: "2026-03-16" },
    "Exemple statique. 1 à 20 lignes sur une journée UTC. D (départ) ou A (arrivée) | Vol | Ville | Horaire | Estimation | Porte | Statut. Heures HH:MM. Saisir - si l’une des trois dernières valeurs est inconnue. Un seul numéro identique par sens.",
    { lines: "Vols de la journée", body: "Date UTC (AAAA-MM-JJ)" },
  ],
  seatMap: [
    "Plan de cabine", 4,
    { title: "Cabine", lines: "1 | A+ | Bx | _ | C-\n2 | A+ | B+ | _ | C+", body: "simple" },
    "Simulation locale sans réservation. Exemple 1 | A+ | Bx | _ | C-. Une ligne par rangée de 1 à 99, une lettre majuscule par place suivie de + libre, x occupée ou - bloquée. Le signe _ indique un couloir. Sans doublons, 12 rangées et 9 colonnes maximum.",
    { lines: "Rangées et sièges", body: "Sélection (simple ou multiple)" },
  ],
  gantt: [
    "Diagramme de Gantt", 4,
    { title: "Atelier", lines: "Croquis | 2026-03-02 | 2026-03-04 | 100\nGravure | 2026-03-05 | 2026-03-08 | 40 | Croquis\nTirage | 2026-03-09 | 2026-03-09 | 0 | Gravure" },
    "Tâche | Début | Fin exclue | Avancement de 0 à 100 | Prédécesseur facultatif déjà listé et terminé au plus tard au début prévu. Dates AAAA-MM-JJ, dates identiques pour un jalon. 12 tâches distinctes de 40 caractères, 366 jours maximum. Aucun retard déduit.",
    { lines: "Tâches et dates" },
  ],
  approvalFlow: [
    "Circuit de validation", 4,
    { title: "Bon à tirer", lines: "Rédaction\nMaquette\nImpression" },
    "Simulation locale sans autorisation, envoi ni sauvegarde. Deux à six fonctions distinctes de 40 caractères maximum, une par ligne, sans nom personnel ni statut.",
    { lines: "Fonctions dans l’ordre" },
  ],
  wizardForm: [
    "Formulaire par étapes", 4,
    { title: "Préparer une séance", lines: "Atelier | Croquis | Gravure\nHoraire | Matin | Après-midi" },
    "Deux à cinq étapes distinctes. Une ligne par étape, libellé puis deux à huit choix séparés par |. Sélections obligatoires. Récapitulatif local sans envoi ni sauvegarde.",
  ],
  exportButton: [
    "Export de données", 4,
    { title: "Liste des ateliers", body: "ateliers", lines: "Code | Atelier | Ville\n001 | Gravure | Lille\n002 | Dessin | Lyon" },
    "Télécharge uniquement ce tableau en CSV ou JSON. En-têtes uniques puis 1 à 200 lignes de 1 à 12 champs texte séparés par |. Nom sans extension, 1 à 48 lettres latines non accentuées, chiffres, tirets ou soulignés. Commencer par une lettre ou un chiffre.",
    { body: "Nom du fichier sans extension", lines: "Tableau à télécharger" },
  ],
  dataExplorer: [
    "Explorateur de données", 4,
    { title: "Ateliers", lines: "Code | Atelier | Ville\n001 | Gravure | Lille\n002 | Dessin | Lyon\n003 | Reliure | Paris", value: "10" },
    "En-têtes uniques puis 1 à 200 lignes. De 2 à 12 colonnes de texte séparées par |. Tri textuel et CSV de la sélection filtrée. De 1 à 50 lignes par page.",
    { value: "Lignes par page" },
  ],
  pivotTable: [
    "Tableau croisé dynamique", 4,
    { title: "Production", lines: "Atelier | Mois | Pièces\nNord | Mai | 12\nNord | Juin | 8\nSud | Mai | 10\nSud | Juin | 15", body: "sum" },
    "Trois en-têtes distincts puis 1 à 200 lignes au format Groupe | Colonne | Entier de même unité (±1 milliard). 30 groupes et 12 colonnes au plus. Total est réservé. sum exige toutes les combinaisons. avg, min et max acceptent des absences.",
    { body: "Calcul (sum, avg, min, max)" },
  ],
  empty: [
    "Espace réservé", 1, { title: "Zone disponible" },
    "Message de remplacement.",
  ],
  splitView: [
    "Deux volets", 1,
    { title: "Comparaison", lines: "Hier | 12 pièces\nAujourd’hui | 15 pièces" },
    "Deux lignes au format Titre | Texte. Titres distincts, 80 caractères par champ.",
  ],
  flowDiagram: [
    "Diagramme de flux", 2,
    { title: "Fabrication", lines: "Plan | Découper | Pièces\nPièces | Assembler | Objet" },
    "Simulation locale. Recommencer et Restart sont réservés. Départ | Action | Arrivée, une étape par ligne. Suite sans retour, 6 états au plus. 28 caractères par état et 36 par action.",
  ],
  stateMachine: [
    "Machine à états", 2,
    { title: "Atelier", lines: "Libre | Commencer | En cours\nEn cours | Suspendre | Pause\nPause | Reprendre | En cours\nEn cours | Terminer | Libre" },
    "Simulation locale. Recommencer et Restart sont réservés. Départ | Action | Arrivée. Départ déjà atteint après la première ligne. Action et destination uniques par départ, sans boucle sur soi. 6 états de 28 caractères, 10 actions de 36 caractères au plus.",
  ],
  orgChart: [
    "Organigramme", 2,
    { title: "Organisation de l’atelier", lines: "Atelier | Coordination | —\nConception | Dessin | Atelier\nFaçonnage | Production | Atelier" },
    "2 à 30 lignes au format Nom | Rôle | Parent. Noms uniques. Saisir — pour la racine en première ligne, puis le nom exact d’un parent déjà présent. 5 niveaux maximum, 48 caractères par champ.",
  ],
  drillDown: [
    "Exploration par groupe", 2,
    { title: "Points de passage", lines: "Nord | Pont | 3 km\nNord | Lac | 6 km\nSud | Col | 8 km" },
    "1 à 100 lignes au format Groupe | Élément | Détail. Un élément unique par groupe. Respecter la casse des groupes. 80 caractères par champ.",
  ],
  machineStatus: [
    "État machine déclaré", 2,
    { title: "Ligne de conditionnement", body: "idle" },
    "État saisi manuellement. Choisir running, idle, fault ou unknown. Aucune connexion à la machine.",
    { body: "État déclaré" },
  ],
  plcConnector: [
    "Configuration automate locale", 2,
    { title: "Configuration de la presse", body: "modbus-tcp", lines: "endpoint | 192.168.1.10:502\ntopic | line1/pressures/*\ntopic | line1/temperature" },
    "Brouillon de configuration uniquement. Protocole modbus-tcp, opc-ua, mqtt ou ethernet-ip ; une ligne endpoint | valeur puis 1 à 20 lignes topic | valeur. Aucun transport, test, connexion, lecture, écriture, surveillance ou état matériel.",
    { body: "Protocole déclaré", lines: "Point de terminaison et tags / topics fournis" },
  ],
  sensorGrid: [
    "Relevés de capteurs", 2,
    { title: "Relevés de l’atelier", lines: "Salle | 19,5 | °C | ok\nRéserve | — | °C | offline" },
    "1 à 12 noms uniques. Nom | Valeur décimale | Unité | État (ok, warning, error ou offline). Pour offline saisir — à la place du nombre. États déclarés, sans mesure en direct.",
  ],
  mapLegend: [
    "Légende cartographique", 2,
    { title: "Sur le sentier", lines: "Refuge | #A34728 | point\nRivière | #286CA5 | line\nForêt | #497654 | area" },
    "1 à 20 noms uniques. Nom | Couleur #RRGGBB | Forme (point, line ou area). Légende indépendante des cartes.",
  ],
  treemap: [
    "Répartition en rectangles", 2,
    { title: "Répartition des étapes", lines: "Vallée | 5\nForêt | 3\nSommet | 2" },
    "2 à 10 noms uniques. Nom | Quantité entière positive (jusqu’à 1 000 000). Chaque part doit représenter au moins 5 % pour rester visible.",
  ],
  jsonEditor: [
    "Éditeur JSON",
    3,
    { title: "Données de la séance", body: '{"site":"Lyon","mesures":[12,15,13]}' },
    "JSON initial valide. La saisie et la validation restent locales à la vue.",
    { body: "JSON initial" },
  ],
  codeEditor: [
    "Éditeur de texte source",
    3,
    { title: "Extrait", body: 'const heure = "18:42";' },
    "Texte modifiable localement, jamais exécuté.",
    { body: "Texte initial" },
  ],
  markdown: [
    "Texte mis en forme",
    1,
    {
      title: "Procédure de l’atelier",
      body: "## Préparer le tirage\n\n1. Vérifier le papier\n2. Régler la presse\n3. Contrôler la première épreuve",
    },
    "Renseigner un titre et un contenu Markdown local. Le HTML brut reste inerte. Le rendu accepte titres, listes, emphase, liens et blocs de code. Les images Markdown sont refusées pour ne charger aucune ressource distante.",
    { body: "Contenu Markdown" },
  ],
  transition: [
    "Transition entre vues", 3,
    {
      title: "Parcours de découverte",
      body: "fade",
      lines: "Accueil | Comprendre le point de départ.\nDétail | Examiner l’étape suivante.",
    },
    "Deux à six vues distinctes, une par ligne au format Titre | Texte. 80 caractères par titre et 500 par texte. Variante fade, shimmer, border ou grid. Navigation locale, sans changement de page ni action externe.",
    { body: "Variante", lines: "Vues" },
  ],
  nfcBadge: [
    "Statut NFC déclaré",
    2,
    { title: "Compatible NFC", body: "default" },
    "Libellé de statut déclaré, sans lecture, écriture ni détection NFC. Variante default, primary ou success.",
    { title: "Libellé", body: "Variante" },
  ],
  free: [
    "Zone de contenu bornée",
    1,
    { title: "Synthèse", body: "Cette zone isole son contenu sans ajouter de capacité." },
    "Nom visible et contenu local. Le cadre borne la largeur et isole une erreur de rendu ; il n’injecte aucun HTML et n’ajoute aucune capacité.",
    { title: "Nom de la zone", body: "Contenu" },
  ],
  streamingText: [
    "Texte progressif local",
    1,
    {
      title: "Réponse expliquée",
      body: "markdown",
      lines: "## Point de départ\nLe texte apparaît fragment par fragment.\nAucun modèle ni réseau n’est appelé.",
    },
    "Deux à douze fragments, un par ligne. Mode markdown ou plain. Lecture progressive locale, sans modèle, API, flux réseau ni sauvegarde. Les images Markdown sont refusées.",
    { body: "Mode", lines: "Fragments" },
  ],
  theme: [
    "Thème local du navigateur",
    2,
    { title: "Apparence", body: "select", lines: "Clair | Sombre" },
    "Libellé, variante toggle ou select, puis une ligne Clair | Sombre. La préférence reste dans ce navigateur : aucun compte ni synchronisation entre appareils.",
    { title: "Libellé", body: "Variante", lines: "Libellés clair et sombre" },
  ],
  fab: [
    "Action flottante locale",
    3,
    { title: "Ajouter un repère", body: "bottom-right", lines: "Repère ajouté dans cette vue" },
    "Libellé, position bottom-right, bottom-left, top-right ou top-left, puis résultat local visible. Le clic ne crée, n’envoie et ne modifie aucune donnée métier.",
    { title: "Libellé", body: "Position", lines: "Résultat local" },
  ],
  toast: [
    "Message temporaire local",
    3,
    { title: "Prévisualisation", body: "info", lines: "Le message est affiché dans cette vue." },
    "Titre, type info, success, warning ou error, puis un message. Affichage local refermable, sans livraison, historique ni événement distant.",
    { title: "Titre", body: "Type", lines: "Message" },
  ],
  addressInput: [
    "Adresse saisie localement",
    3,
    { title: "Adresse de l’atelier", body: "fields", lines: "12 rue des Ateliers | Bâtiment B | 75011 | Paris" },
    "Titre, mode fields ou single, puis une ligne Adresse | Complément | Code postal français | Ville. Saisie locale sans géocodage, suggestion, API ni sauvegarde.",
    { title: "Titre", body: "Mode", lines: "Adresse locale" },
  ],
  notificationCenter: [
    "Notifications locales",
    3,
    { title: "Journal local", lines: "n1 | info | 2026-12-17T09:00:00Z | unread | Épreuve prête | Vérifiez la mise en page.\nn2 | success | 2026-12-17T08:30:00Z | read | Contrôle terminé | Les champs sont complets." },
    "1 à 20 lignes. Identifiant | type info, success, warning ou error | date UTC ISO | read ou unread | titre | message. Lecture et suppression restent dans cette vue, sans push, compte, synchronisation ni historique distant.",
    { title: "Titre", lines: "Notifications" },
  ],
  filePreview: [
    "Aperçu de texte embarqué",
    1,
    { title: "notes.md", body: "text/markdown", lines: "## Notes\nCe texte est embarqué dans le projet.\nAucun réseau n’est appelé." },
    "Nom de fichier portable, type text/plain, text/markdown, text/typescript ou application/json, puis contenu UTF-8 local de 1 à 20 000 caractères. Aucun chemin, URL, PDF, image ou téléchargement distant.",
    { title: "Nom du fichier", body: "Type MIME", lines: "Contenu local" },
  ],
  commandPalette: [
    "Palette d’actions locales",
    3,
    { title: "Actions de l’atelier", body: "Rechercher une action locale…", lines: "summary | Afficher le résumé | Ouvre le résumé dans cette vue | Lecture | ⌘1\nexport | Préparer l’export | Affiche une confirmation locale | Données | ⌘2" },
    "Titre, texte de recherche, puis 2 à 12 lignes. Identifiant portable unique | libellé | description | catégorie | raccourci facultatif. La sélection affiche seulement un résultat local : aucune commande système, navigation, API ni action métier.",
    { title: "Titre", body: "Texte de recherche", lines: "Actions locales" },
  ],
  predictiveChart: [
    "Prévision déjà calculée",
    4,
    { title: "Prévision fournie", body: "3.5", lines: "history | 1 | 18\nhistory | 2 | 21\nhistory | 3 | 20\nprediction | 4 | 23 | 20 | 26\nprediction | 5 | 25 | 21 | 29\nprediction | 6 | 27 | 22 | 32" },
    "Titre, abscisse actuelle, puis 2 à 40 points historiques et 2 à 40 points prédits. history | x | y ; prediction | x | y | borne basse | borne haute. Abscisses strictement croissantes, prévision après l’historique et y dans son intervalle. Affiche uniquement les nombres fournis, sans modèle, inférence, jugement ni données en direct.",
    { title: "Titre", body: "Abscisse actuelle", lines: "Séries fournies" },
  ],
  invoiceTemplate: [
    "Brouillon de facture local",
    4,
    { title: "Brouillon de facture", body: "AT-2026-014 | 2026-12-17 | 20", lines: "issuer | Atelier Modular — Paris\nclient | Maison Exemple — Lyon\nline | Maquette | 2 | 120.00\nline | Relecture | 1 | 75.00" },
    "Titre, puis Numéro | date AAAA-MM-JJ | TVA en pourcentage. Les deux premières lignes sont issuer | texte et client | texte, suivies de 1 à 30 lignes line | désignation | quantité positive | prix unitaire positif à deux décimales. Brouillon et calcul arithmétique locaux seulement : aucune conformité comptable ou juridique, émission, paiement, envoi ni archivage.",
    { title: "Titre", body: "Numéro, date et TVA", lines: "Parties et lignes" },
  ],
  page: [
    "Page de lecture locale",
    1,
    { title: "Carnet d’atelier", body: "Ce cadre organise un contenu local sans ajouter de publication ni de navigation." },
    "Titre et texte local. Ce conteneur borne la largeur du contenu ; il ne publie rien, n’injecte aucun HTML et n’ajoute aucune capacité distante.",
    { title: "Titre", body: "Contenu local" },
  ],
  pageLayout: [
    "Structure d’application locale",
    4,
    { title: "Atelier", body: "overview", lines: "overview | Vue d’ensemble | dashboard | Les repères essentiels de la séance.\nnotes | Notes | description | Les observations restent dans cette vue.\nreview | Relecture | fact_check | Vérifier les éléments avant de continuer." },
    "Titre, identifiant initial, puis 2 à 8 lignes : identifiant portable unique | libellé | nom d’icône en snake_case | contenu local. Les noms usuels (dashboard, description, fact_check, home, inventory_2, people, settings, assessment) donnent un pictogramme hors ligne. Les autres noms affichent un cercle. La navigation change seulement le contenu visible ; aucune route, URL, permission ni donnée distante.",
    { title: "Titre", body: "Rubrique initiale", lines: "Rubriques locales" },
  ],
  tour: [
    "Visite guidée locale",
    4,
    { title: "Découvrir la vue", lines: "intro | Point de départ | Cette carte présente le parcours.\ndetail | Détail | Cette carte montre une seconde étape.\nfinish | Terminer | Fermez la visite pour revenir à la vue." },
    "Titre du bouton puis 2 à 8 lignes : identifiant portable unique | titre | explication. Les cibles sont générées dans cet exemple, sans sélecteur libre. Progression temporaire : aucune mesure, analytics, persistance, navigation ni transmission.",
    { title: "Bouton de départ", lines: "Étapes locales" },
  ],
  masterDetail: [
    "Liste et détail",
    4,
    { title: "Carnets", lines: "Kioto | Jardins et temples\nParis | Expositions et musées\nLille | Architecture" },
    "Une ligne par Nom | Description, sans doublon de nom. Recherche et sélection locales.",
  ],
  filterPanel: [
    "Catalogue filtrable",
    4,
    { title: "Carnets", lines: "Kioto | Voyage\nParis | Voyage\nLes constellations | Sciences\nLe cadran | Horlogerie" },
    "Une ligne par Nom | Catégorie, noms uniques, 12 catégories au maximum. Filtre la liste de cet exemple, pas une source distante.",
  ],
  title: ["Titre principal Core", 1, { title: "Carnet des cimes" }],
  button: [
    "Bouton de lecture",
    3,
    { title: "Lire l’indice", body: "Suivre les marques bleues." },
    "Affiche ou masque le texte localement.",
  ],
  modal: [
    "Fenêtre de lecture",
    3,
    { title: "Légende", body: "Les points bleus indiquent les sources." },
    "Titre du bouton et contenu de la fenêtre.",
  ],
  drawer: [
    "Panneau latéral",
    3,
    {
      title: "Conseils de marche",
      body: "Prendre une gourde et prévoir une veste.",
    },
    "Titre du bouton et contenu du panneau.",
  ],
  confirmModal: [
    "Confirmation locale",
    3,
    {
      title: "Valider une étape",
      body: "Marquer cette étape comme terminée dans cet aperçu ?",
    },
    "Choix local, sans envoi ni modification de données distantes.",
  ],
  container: [
    "Encadré de lecture",
    1,
    { ...titleBody, value: "16" },
    "Marge intérieure entière de 0 à 48 pixels.",
    { value: "Marge intérieure (px)" },
  ],
  grid: [
    "Grille de repères",
    1,
    {
      title: "Itinéraire",
      lines: "Départ | Col du Pré\nAltitude | 1 703 m\nDurée | 2 h",
      value: "3",
    },
    "De 1 à 4 colonnes. Une ligne par Libellé | Valeur, sans doublon de libellé.",
    { value: "Colonnes" },
  ],
  column: [
    "Textes en colonnes",
    1,
    { title: "Préparatifs", lines: prep, value: "2" },
    "De 1 à 4 colonnes. " + pair,
    { value: "Colonnes" },
  ],
  scrollContainer: [
    "Liste défilante",
    1,
    {
      title: "Étapes",
      lines: "Parking\nSous-bois\nClairière\nRefuge\nSommet\nLac\nRetour",
      value: "144",
    },
    "Une étape par ligne. Hauteur maximale entière de 96 à 640 pixels.",
    { value: "Hauteur maximale (px)" },
  ],
  treeview: [
    "Arborescence",
    0,
    { title: "Parcours", lines: "Aller | Forêt\nAller | Crête\nRetour | Lac" },
    "Un chemin unique par ligne au format Groupe | Élément.",
  ],
  title1: ["Titre de niveau 1", 1, { title: "Carnet de voyage" }],
  title2: ["Titre de niveau 2", 1, { title: "Les étapes" }],
  title3: ["Titre de niveau 3", 1, { title: "Le premier jour" }],
  title4: ["Titre de niveau 4", 1, { title: "À l’aube" }],
  titleBpm: [
    "Titre hiérarchisé",
    1,
    { title: "Observations", value: "2" },
    "Niveau entier de 1 à 4.",
    { value: "Niveau" },
  ],
  text: [
    "Paragraphe",
    1,
    { body: "Le sentier longe la rivière avant de rejoindre le lac." },
  ],
  jsonViewer: [
    "Inspecteur JSON",
    4,
    { title: "Mesures", body: '{"site":"Lyon","mesures":[12,15,13]}' },
    "Objet ou tableau JSON, douze niveaux au maximum.",
    { body: "Données JSON" },
  ],
  highlightBox: [
    "Chiffre en vedette",
    2,
    { title: "Du verger à la table", value: "12", body: "étapes" },
    "",
    { body: "Libellé du chiffre" },
  ],
  spinner: [
    "Chargement",
    2,
    { title: "Préparation du rapport" },
    "Aperçu d’attente sans traitement en arrière-plan.",
  ],
  spinnerDot: [
    "Patientez",
    2,
    { title: "Lecture du fichier" },
    "Aperçu d’attente sans tâche active.",
  ],
  loadingBar: [
    "Chargement mesuré",
    2,
    { title: "Import du catalogue", value: "65" },
    "Pourcentage entre 0 et 100. Valeur de démonstration.",
  ],
  skeleton: [
    "Contenu en attente",
    2,
    { title: "Chargement de la liste", value: "3" },
    "Aperçu de 1 à 8 lignes.",
    { value: "Nombre de lignes" },
  ],
  tooltip: [
    "Infobulle",
    3,
    { title: "Écart", body: "Différence entre le résultat et le budget." },
    "Aide courte au survol ou au clavier.",
  ],
  popover: [
    "Précision au clic",
    3,
    { title: "Mode de calcul", body: "Moyenne des sept jours précédents." },
    "Texte court, ouvert au clic.",
  ],
  autocomplete: [
    "Saisie assistée",
    3,
    { title: "Ville", lines: "Lille\nLyon\nParis\nNantes" },
    at,
  ],
  breadcrumb: [
    "Fil d’Ariane",
    0,
    { lines: "Carnet\nVoyages\nDanemark" },
    "Une étape par ligne. Repère de lecture sans liens.",
  ],
  breadcrumbs: [
    "Chemin compact",
    0,
    { lines: "Atelier\nCollections\nMontres\nRéglages" },
    "Une étape par ligne. Chemin de lecture sans liens.",
  ],
  pagination: [
    "Liste paginée",
    3,
    {
      title: "Étapes",
      lines: "Lille\nBruxelles\nCologne\nHambourg\nCopenhague",
      value: "2",
    },
    "Une entrée par ligne. Entre 1 et 20 entrées par page.",
    { value: "Entrées par page" },
  ],
  inlineEdit: [
    "Modification sur place",
    3,
    { title: "Nom du carnet", body: "Voyage d’hiver" },
    x,
  ],
  suggestionCard: [
    "Suggestion à retenir",
    3,
    {
      title: "Préparer le départ",
      body: "Enregistrer les horaires avant de partir.",
    },
    "Le choix reste local à la vue.",
  ],
  diffViewer: [
    "Comparer deux textes",
    4,
    { title: "Départ le jeudi", body: "Départ le vendredi" },
    "Avant et après, au maximum 100 lignes chacun.",
    { title: "Avant", body: "Après" },
  ],
  accordion: ["Accordéon", 3, { lines: prep }, pair],
  tabs: ["Onglets", 0, { lines: prep }, pair],
  expander: ["Détails repliables", 3, titleBody],
  input: [
    "Champ de texte",
    3,
    { title: "Nom du lieu", body: "Paris" },
    x,
    { body: "Indication de saisie" },
  ],
  numberInput: ["Nombre", 3, { title: "Prix en euros", value: "18" }, x],
  textarea: [
    "Zone de texte",
    3,
    { title: "Note de dégustation", body: "Arômes, texture, longueur…" },
    x,
    { body: "Indication de saisie" },
  ],
  checkbox: [
    "Case à cocher",
    3,
    { title: "Inclure les favoris", value: "0" },
    "0 pour décochée, 1 pour cochée.",
  ],
  toggle: [
    "Interrupteur",
    3,
    { title: "Rappels", value: "1" },
    "0 pour inactif, 1 pour actif. Le réglage reste local.",
  ],
  selectbox: ["Liste déroulante", 3, { title: "Moment", lines: choices }, at],
  slider: [
    "Curseur",
    3,
    { title: "Taille du texte", value: "24", reference: "64" },
    percentage + " Le pas suit la précision de la valeur et du maximum.",
  ],
  rating: [
    "Note sur cinq",
    3,
    { title: "Votre avis", value: "3" },
    "Note entière de 0 à 5.",
  ],
  dateInput: ["Sélection de date", 3, { title: "Échéance" }, x],
  timeInput: ["Sélection d’heure", 3, { title: "Heure de départ" }, x],
  dateRangePicker: ["Période", 3, { title: "Période d’observation" }, x],
  colorPicker: [
    "Couleur libre",
    3,
    { title: "Couleur de l’encre", body: "#375e53" },
    "Couleur hexadécimale sur six chiffres.",
    { body: "Couleur de départ" },
  ],
  radioGroup: [
    "Boutons radio",
    3,
    { title: "Fréquence", lines: "Chaque jour\nChaque semaine\nChaque mois" },
    at,
  ],
  progress: ["Barre de progression", 2, { ...counter, ...progressComparisonFields },
    "Saisir une valeur ou un relevé « millisecondes Unix | nombre décimal » par ligne. Le dernier relevé doit être compris entre zéro et reference, le maximum de la barre. Pour comparer, saisir comparisonTarget, direction, unit, referenceUnit, observedPeriod et referencePeriod."],
  progressRing: ["Anneau de progression", 2, counter, percentage],
  sparkline: [
    "Tendance compacte",
    4,
    { title: "Visites", lines: sample },
    series,
  ],
  liveGauge: [
    "Jauge",
    2,
    { title: "Capacité", value: "42", reference: "80" },
    "Valeur numérique et maximum strictement positif. Une mesure hors échelle reste visible sans aiguille.",
  ],
  labelValue: [
    "Libellé et valeur",
    4,
    { title: "Millésime", body: "2019" },
    "",
    { body: "Valeur affichée" },
  ],
  table: [
    "Tableau triable",
    4,
    {
      title: "Cave",
      lines: "Cuvée | Millésime | Stock\nGivre | 2019 | 12\nSillage | 2022 | 4",
    },
    matrix,
  ],
  activityFeed: [
    "Fil d’activité",
    4,
    {
      title: "Activité",
      lines:
        "2026-12-14 | Louise | a relu | la notice\n2026-12-13 | Maxime | a ouvert | le carnet",
    },
    "Date | Personne | Action | Objet. " + event,
  ],
  groupedList: [
    "Liste par groupe",
    4,
    {
      title: "Carnets",
      lines: "Voyage | Kyoto\nVoyage | Paris\nLecture | Sciences",
    },
    "Groupe | Élément.",
  ],
  statusTracker: [
    "Suivi par étapes",
    4,
    { lines: "Réception\nPréparation\nLivraison", value: "2" },
    "Une étape par ligne. La première porte le numéro 1.",
    { value: "Étape en cours" },
  ],
  timeline: [
    "Frise chronologique",
    4,
    {
      title: "Montage",
      lines:
        "2026-12-10 | Assemblage | Pose du cadran\n2026-12-11 | Essai | Contrôle du mouvement",
    },
    "Date | Titre | Description. " + event,
  ],
  changelog: [
    "Historique des versions",
    4,
    {
      title: "Modifications",
      lines:
        "2026-12-13 | Alice | Quantité | 12 | 16\n2026-12-14 | Lou | Quantité | 16 | 21",
    },
    "Date | Auteur | Champ | Avant | Après. " + event,
  ],
  stepper: [
    "Étapes numérotées",
    0,
    { lines: "Choisir\nPersonnaliser\nContrôler", value: "1" },
    "Une étape par ligne, numérotée à partir de 1.",
    { value: "Étape initiale" },
  ],
  message: [
    "Message",
    1,
    { body: "Les modifications restent sur cet appareil." },
  ],
  statusBox: [
    "Statut détaillé",
    3,
    {
      title: "Lecture terminée",
      body: "Les trois parties du dossier ont été parcourues.",
    },
  ],
  emptyState: [
    "Aucun résultat",
    1,
    { title: "Aucun favori", body: "Ajoutez une fiche depuis votre carnet." },
  ],
  codeBlock: [
    "Extrait de code",
    1,
    { body: 'const heure = "18:42"' },
    "Texte affiché sans exécution.",
    { body: "Code" },
  ],
  card: ["Carte de contenu", 1, titleBody],
  panel: [
    "Panneau",
    1,
    { title: "À retenir", body: "La température varie avec l’altitude." },
  ],
  chip: ["Pastille", 1, { title: "Lecture" }],
  avatar: [
    "Avatar",
    1,
    { title: "Léa Martin" },
    "Les initiales proviennent du nom.",
    { title: "Nom" },
  ],
  comparison: [
    "Comparatif",
    4,
    {
      title: "Scénarios",
      lines:
        "Scénario | Ventes | Marge\nBudget | 310 | 98\nRéalisé | 302 | 102",
    },
    matrix + " Deux scénarios au minimum.",
  ],
  anomalyAlert: [
    "Écart constaté",
    4,
    { title: "Stock", value: "94", reference: "100" },
    "",
    { value: "Constat", reference: "Attendu" },
  ],
  waterfall: [
    "Graphique en cascade",
    4,
    {
      title: "Écart au budget",
      lines: "Budget | 100\nVolumes | 25\nCoûts | -15",
    },
    "Première ligne au format Départ | Valeur. Puis une variation signée par ligne. Total calculé.",
  ],
  areaChart: [
    "Aire sous la courbe",
    4,
    { title: "Mesures", lines: sample },
    series,
  ],
  scatterChart: [
    "Nuage de points",
    4,
    { title: "Durée et distance", lines: "2 | 8\n4 | 15\n6 | 19\n7 | 28" },
    "Une paire numérique X | Y par ligne.",
  ],
  funnelChart: [
    "Entonnoir",
    4,
    { title: "Parcours", lines: "Visites | 520\nEssais | 180\nAbonnés | 71" },
    series + " Valeurs décroissantes positives.",
  ],
  heatmap: [
    "Carte de chaleur",
    4,
    {
      title: "Charge",
      lines:
        "Équipe | Lun | Mar | Mer\nJour | 35 | 46 | 72\nSoir | 26 | 38 | 45",
    },
    matrix + " Valeurs numériques hors première colonne.",
  ],
  radarChart: [
    "Radar",
    4,
    {
      title: "Dégustation",
      lines: "Fruit | 83\nAcidité | 60\nCorps | 76\nLongueur | 68",
    },
    series + " De 3 à 10 axes sur 100.",
  ],
  qrCode: [
    "Code QR",
    2,
    { body: "ATELIER-014" },
    "Texte simple, 240 octets au maximum.",
    { body: "Contenu" },
  ],
  barcode: [
    "Code-barres",
    2,
    { body: "ATELIER-014" },
    "Code 128, 1 à 32 caractères ASCII imprimables.",
    { body: "Contenu" },
  ],
  divider: ["Séparateur légendé", 0, { title: "Deuxième partie" }],
  caption: ["Légende", 1, { body: "Observation du 14 décembre 2026." }],
};
export const essentials = Object.fromEntries(
  Object.entries(list).map(
    ([name, [label, group, fields, hint = "", labels = {}]]) => [
      "ui_" + name,
      {
        name,
        label,
        group,
        fields,
        hint,
        labels: {
          ...("reference" in fields ? { reference: "Maximum" } : {}),
          ...labels,
        },
      },
    ],
  ),
);
export const addedKit = Object.fromEntries(
  Object.entries(essentials).map(([key, b]) => [
    key,
    [b.label, b.group, b.fields],
  ]),
);
export const addedCore = Object.fromEntries(
  Object.entries(essentials).map(([key, b]) => [key, b.name]),
);
// A native range rounds to its step on load. Align both the configured
// value and the upper bound with a grid starting at zero.
export function sliderStep(value, maximum) {
  const decimalPlaces = (number) => {
    const [digits, exponent = "0"] = String(number).split("e");
    return (digits.split(".")[1]?.length ?? 0) - Number(exponent);
  };
  const places = Math.max(0, decimalPlaces(value), decimalPlaces(maximum));
  return Math.max(Number.MIN_VALUE, Number(`1e-${places}`));
}

const date = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const localMarkup = (value) => {
  if (typeof value !== "string" || value.length > 8000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) return false;
  const remainder = value.replace(/<\/?(?:p|br|strong|b|em|i|u|h1|h2|h3|ul|ol|li|blockquote|code)>/gi, "");
  return !/[<>]/.test(remainder);
};
// Chromium may resolve decode() for a damaged IDAT and paint transparent pixels.
// Check each PNG chunk before accepting it, including its type in the CRC-32.
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
  return n;
});
function validPng(bytes) {
  if (!bytes.startsWith("\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR")) return false;
  const u32 = i => bytes.charCodeAt(i) * 0x1000000 + (bytes.charCodeAt(i + 1) << 16) +
    (bytes.charCodeAt(i + 2) << 8) + bytes.charCodeAt(i + 3);
  let hasData = false;
  for (let start = 8; start + 12 <= bytes.length;) {
    const length = u32(start);
    const end = start + length + 8;
    if (end + 4 > bytes.length) return false;
    let crc = 0xffffffff;
    for (let i = start + 4; i < end; i++)
      crc = (crc >>> 8) ^ crcTable[(crc ^ bytes.charCodeAt(i)) & 255];
    if ((~crc >>> 0) !== u32(end)) return false;
    const type = bytes.slice(start + 4, start + 8);
    if (type === "IDAT" && length) hasData = true;
    if (type === "IEND") return hasData && !length && end + 4 === bytes.length;
    start = end + 4;
  }
  return false;
}

// Container checks cannot verify the pixels or the meaning of an image.
export function isLocalRaster(uri) {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(uri);
  if (!match || match[2].length % 4 || match[2].length > 2800000) return false;
  const bytes = atob(match[2]);
  if (match[1] === "png") return validPng(bytes);
  if (match[1] === "jpeg")
    return bytes.startsWith("\xff\xd8\xff") && bytes.includes("\xff\xda") && bytes.endsWith("\xff\xd9");
  return bytes.startsWith("RIFF") && bytes.slice(8, 15) === "WEBPVP8" &&
    new DataView(Uint8Array.from(bytes.slice(4, 8), c => c.charCodeAt(0)).buffer)
      .getUint32(0, true) === bytes.length - 8;
}

export function problem(x, r, num) {
  const d = essentials[x.type];
  if (!d) return "";
  const k = d.name,
    v = num(x.value),
    m = num(x.reference),
    n = r.length;
  const invalid = () => d.hint || "Données invalides";
  const numeric = (a) => Number.isFinite(num(a)) && Math.abs(num(a)) <= 1e15;
  if (k === "progress") {
    const observations = observationValue(x.value);
    if (observations === null || !numeric(x.reference) || m <= 0) return invalid();
    const current = Array.isArray(observations)
      ? observations.reduce((latest, point) => point.t > latest.t ? point : latest).v
      : observations;
    return current >= 0 && current <= m ? "" : invalid();
  }
  if (k === "gps") {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    const decimal = s => /^-?\d+(?:[.,]\d+)?$/.test(s) && numeric(s);
    if (!visible(x.title) || [...x.title].length > 80 || !visible(x.body) || [...x.body].length > 120 ||
        !decimal(x.value) || num(x.value) < 0 || num(x.value) > 100000 || n !== 1 || r[0].length !== 2 ||
        !r[0].every(decimal) || Math.abs(num(r[0][0])) > 90 || Math.abs(num(r[0][1])) > 180)
      return invalid();
    return "";
  }
  if (k === "crud") {
    const visible = (s, max) => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      !!s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim() && [...s].length <= max;
    const portable = s => /^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(s);
    if (!visible(x.title, 80) || n < 1 || n > 30 ||
        r.some(row => row.length !== 4 || !portable(row[0]) || !visible(row[1], 80) ||
          !["draft", "active", "archived"].includes(row[2]) || !visible(row[3], 160)) ||
        new Set(r.map(row => row[0].toLowerCase())).size !== n)
      return invalid();
    return "";
  }
  if (["page", "pageLayout", "tour"].includes(k)) {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    const portable = s => /^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(s);
    const canonical = s => s.normalize("NFC")
      .replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim().replace(/\s+/gu, " ").toLowerCase();
    if (!visible(x.title) || [...x.title].length > 80) return invalid();
    if (k === "page")
      return visible(x.body) && [...x.body].length <= 1200 ? "" : invalid();
    if (n < 2 || n > 8) return invalid();
    const ids = r.map(([id]) => id);
    if (new Set(ids).size !== n || r.some(row => row.length !== (k === "pageLayout" ? 4 : 3)))
      return invalid();
    if (k === "pageLayout") {
      const labels = r.map(([, label]) => canonical(label));
      return ids.includes(x.body) && new Set(labels).size === n &&
        r.every(([id, label, icon, content]) => portable(id) && visible(label) &&
          [...label].length <= 60 && /^[a-z][a-z0-9_]{0,39}$/.test(icon) &&
          visible(content) && [...content].length <= 500) ? "" : invalid();
    }
    const titles = r.map(([, title]) => canonical(title));
    return new Set(titles).size === n && r.every(([id, title, content]) =>
      portable(id) && visible(title) && [...title].length <= 80 &&
      visible(content) && [...content].length <= 500) ? "" : invalid();
  }
  if (["commandPalette", "predictiveChart", "invoiceTemplate"].includes(k)) {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || [...x.title].length > 80) return invalid();
    if (k === "commandPalette") {
      if (!visible(x.body) || [...x.body].length > 120 || n < 2 || n > 12 ||
          r.some(row => row.length !== 5)) return invalid();
      const ids = r.map(([id]) => id);
      return new Set(ids).size === n && r.every(([id, label, description, category, shortcut]) =>
        /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(id) && visible(label) && [...label].length <= 60 &&
        (!description || (visible(description) && [...description].length <= 120)) &&
        (!category || (visible(category) && [...category].length <= 40)) &&
        (!shortcut || (visible(shortcut) && [...shortcut].length <= 16))) ? "" : invalid();
    }
    if (k === "predictiveChart") {
      if (!numeric(x.body) || n < 4 || n > 80) return invalid();
      const historical = r.filter(([kind]) => kind === "history");
      const predicted = r.filter(([kind]) => kind === "prediction");
      if (historical.length < 2 || predicted.length < 2 ||
          historical.length + predicted.length !== n ||
          historical.some(row => row.length !== 3 || !numeric(row[1]) || !numeric(row[2])) ||
          predicted.some(row => row.length !== 5 || row.slice(1).some(value => !numeric(value))))
        return invalid();
      const increasing = data => data.every((row, i) => !i || num(row[1]) > num(data[i - 1][1]));
      return increasing(historical) && increasing(predicted) &&
        num(predicted[0][1]) > num(historical.at(-1)[1]) &&
        predicted.every(([, , y, low, high]) => num(low) <= num(y) && num(y) <= num(high))
        ? "" : invalid();
    }
    const header = String(x.body).split("|").map(value => value.trim());
    const decimal = /^\d{1,12}(?:[.,]\d{1,4})?$/;
    const money = /^\d{1,12}(?:[.,]\d{1,2})?$/;
    if (header.length !== 3 || !/^[A-Za-z0-9][A-Za-z0-9_./-]{0,47}$/.test(header[0]) ||
        !date(header[1]) || !money.test(header[2]) || num(header[2]) > 100 ||
        n < 3 || n > 32 || r[0]?.[0] !== "issuer" || r[1]?.[0] !== "client" ||
        r[0].length !== 2 || r[1].length !== 2 || !visible(r[0][1]) || !visible(r[1][1]) ||
        [...r[0][1]].length > 240 || [...r[1][1]].length > 240) return invalid();
    const lines = r.slice(2);
    if (lines.some(row => row.length !== 4 || row[0] !== "line" || !visible(row[1]) ||
        [...row[1]].length > 120 || !decimal.test(row[2]) || num(row[2]) <= 0 ||
        !money.test(row[3]) || num(row[3]) > 1e9)) return invalid();
    return lines.reduce((total, [, , quantity, price]) => total + num(quantity) * num(price), 0) <= 1e12
      ? "" : invalid();
  }
  if (k === "markdown") {
    const visible = s => typeof s === "string" &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    return visible(x.title) && visible(x.body) && !/!\s*\[/.test(x.body)
      ? ""
      : invalid();
  }
  if (k === "transition") {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    const canonical = s => s.normalize("NFC")
      .replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim().replace(/\s+/gu, " ").toLowerCase();
    const titles = r.map(([title]) => canonical(title));
    return visible(x.title) && ["fade", "shimmer", "border", "grid"].includes(x.body) &&
      r.length >= 2 && r.length <= 6 && r.every(row => row.length === 2 && row.every(visible) &&
        [...row[0]].length <= 80 && [...row[1]].length <= 500) &&
      new Set(titles).size === titles.length ? "" : invalid();
  }
  if (["addressInput", "notificationCenter", "filePreview"].includes(k)) {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || [...x.title].length > 80) return invalid();
    if (k === "addressInput") {
      if (!["single", "fields"].includes(x.body) || n !== 1 || r[0].length !== 4)
        return invalid();
      const [line1, line2, postal, city] = r[0];
      return visible(line1) && [...line1].length <= 120 &&
        (!line2 || (visible(line2) && [...line2].length <= 120)) &&
        /^\d{5}$/.test(postal) && visible(city) && [...city].length <= 80 ? "" : invalid();
    }
    if (k === "notificationCenter") {
      if (n < 1 || n > 20 || r.some(row => row.length !== 6)) return invalid();
      const ids = r.map(([id]) => id);
      const timestamp = s => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(s) &&
        Number.isFinite(Date.parse(s)) && new Date(s).toISOString().replace(".000Z", "Z") === s;
      return new Set(ids).size === ids.length && r.every(([id, type, at, read, title, message]) =>
        /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(id) &&
        ["info", "success", "warning", "error"].includes(type) && timestamp(at) &&
        ["read", "unread"].includes(read) && visible(title) && [...title].length <= 80 &&
        visible(message) && [...message].length <= 300) ? "" : invalid();
    }
    const mimeExt = {
      "text/plain": "txt",
      "text/markdown": "md",
      "text/typescript": "ts",
      "application/json": "json",
    };
    const filename = x.title;
    const clean = typeof x.lines === "string" && x.lines.length >= 1 && x.lines.length <= 20000 &&
      !/\p{Cc}/u.test(x.lines.replace(/[\n\t]/g, ""));
    if (!Object.hasOwn(mimeExt, x.body) ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(filename) || filename.includes("..") ||
        !filename.toLowerCase().endsWith("." + mimeExt[x.body]) || !clean) return invalid();
    if (x.body === "application/json") {
      try { JSON.parse(x.lines); } catch { return invalid(); }
    }
    return "";
  }
  if (["nfcBadge", "free", "streamingText", "theme", "fab", "toast"].includes(k)) {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || [...x.title].length > 80) return invalid();
    if (k === "nfcBadge")
      return ["default", "primary", "success"].includes(x.body) ? "" : invalid();
    if (k === "free")
      return visible(x.body) && [...x.body].length <= 1000 ? "" : invalid();
    if (k === "theme") {
      const labels = r[0] ?? [];
      const canonical = s => s.normalize("NFC").trim().replace(/\s+/gu, " ").toLowerCase();
      return ["toggle", "select"].includes(x.body) && n === 1 && labels.length === 2 &&
        labels.every(label => visible(label) && [...label].length <= 60) &&
        canonical(labels[0]) !== canonical(labels[1]) ? "" : invalid();
    }
    if (k === "fab")
      return ["bottom-right", "bottom-left", "top-right", "top-left"].includes(x.body) &&
        n === 1 && r[0].length === 1 && visible(r[0][0]) && [...r[0][0]].length <= 300
        ? "" : invalid();
    if (k === "toast")
      return ["info", "success", "warning", "error"].includes(x.body) &&
        n === 1 && r[0].length === 1 && visible(r[0][0]) && [...r[0][0]].length <= 300
        ? "" : invalid();
    const cleanLines = typeof x.lines === "string" ? x.lines.replace(/\n/g, "") : "";
    return ["markdown", "plain"].includes(x.body) && n >= 2 && n <= 12 &&
      x.lines.split("\n").length === n && !/\p{Cc}/u.test(cleanLines) &&
      !/!\s*\[/.test(x.lines) && r.every(row => row.length === 1 && visible(row[0]) &&
        [...row[0]].length <= 300) && [...x.lines].length <= 2000 ? "" : invalid();
  }
  if (k === "topNav" || k === "contextMenu") {
    const visible = s => typeof s === "string" && s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || typeof x.lines !== "string" ||
        /\p{Cc}/u.test(x.title + x.lines.replace(/\n/g, "")) ||
        n < 2 || n > 12 || n !== x.lines.split("\n").length ||
        !r.every(row => row.length === 2 && row.every(visible))) return invalid();
    const names = r.map(([label]) => label.normalize().toLowerCase());
    return new Set(names).size === n ? "" : invalid();
  }
  if (k === "offlineIndicator" || k === "signaturePad") {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    return visible(x.title) && visible(x.body) ? "" : invalid();
  }
  if (k === "commentThread" || k === "promptInput") {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || !visible(x.body) || typeof x.value !== "string" ||
        !/^(0|[1-9]\d{0,3})$/.test(x.value)) return invalid();
    return (k === "commentThread" ? v <= 3 : v >= 1 && v <= 4000) ? "" : invalid();
  }
  if (k === "alarmPanel" || k === "modelSelector") {
    const visible = s => s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || /\p{Cc}/u.test(x.title + x.lines.replace(/\n/g, "")) ||
        !n || new Set(r.map(([id]) => id.toLowerCase())).size !== n ||
        !r.every(row => /^[a-zA-Z0-9_-]{1,40}$/.test(row[0]) && row.every(visible)))
      return invalid();
    if (k === "alarmPanel")
      return n <= 30 && r.every(row => {
        const [, severity, utc, status] = row;
        return row.length === 5 && ["critical", "high", "medium", "low", "info"].includes(severity) &&
          ["active", "acknowledged"].includes(status) &&
          /^[1-9]\d{3}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(utc) &&
          Number.isFinite(Date.parse(utc)) && new Date(utc).toISOString() === utc.replace("Z", ".000Z");
      }) ? "" : invalid();
    return n >= 2 && n <= 20 && r.every(row => row.length === 3) &&
      r.some(([id]) => id === x.body) &&
      new Set(r.map(([, label, provider]) => (label + "|" + provider).normalize().toLowerCase())).size === n
      ? "" : invalid();
  }
  if (k === "printLayout" || k === "reportPage") {
    const visible = s => s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (![x.title, x.body].every(s => visible(s) && !/\p{Cc}/u.test(s)) ||
        /\p{Cc}/u.test(x.lines.replace(/\n/g, "")) || !n) return invalid();
    if (k === "printLayout")
      return ["portrait", "landscape"].includes(x.body) && n <= 250 &&
        visible(x.lines) && visible(x.alt) && !/\p{Cc}/u.test(x.alt) ? "" : invalid();
    return n <= 20 && r.every(row =>
      row.every(visible) && (row[0] === "kpi" ? row.length === 3 :
        ["heading", "text"].includes(row[0]) && row.length === 2)) ? "" : invalid();
  }
  if (r.some((row) => row.some((s) => !s))) return invalid();
  if ("lines" in d.fields && !n) return invalid();
  if (
    ("value" in d.fields && !numeric(x.value)) ||
    ("reference" in d.fields && !numeric(x.reference))
  )
    return "Nombre attendu";
  if (
    ["button", "modal", "drawer", "confirmModal"].includes(k) &&
    x.title.length > 64
  )
    return "Libellé limité à 64 caractères.";
  if (k === "container" && (!Number.isInteger(v) || v < 0 || v > 48))
    return invalid();
  if (
    k === "scrollContainer" &&
    (!Number.isInteger(v) ||
      v < 96 ||
      v > 640 ||
      r.some((row) => row.length !== 1))
  )
    return invalid();
  if (["column", "grid", "treeview"].includes(k)) {
    if (r.some((row) => row.length !== 2)) return invalid();
    if (
      k !== "treeview" &&
      (!Number.isInteger(v) || v < 1 || v > Math.min(4, n))
    )
      return invalid();
    const keys = r.map((row) =>
      JSON.stringify(k === "grid" ? row[0] : row)
        .normalize("NFC")
        .toLowerCase(),
    );
    if (k !== "column" && new Set(keys).size !== n) return invalid();
  }
  if (["masterDetail", "filterPanel"].includes(k)) {
    if (n > 100 || r.some((row) => row.length !== 2 || row.some((s) => s.length > 200)) ||
      new Set(r.map(([name]) => name.normalize("NFC").toLowerCase())).size !== n)
      return invalid();
    if (k === "filterPanel" && new Set(r.map(([, category]) => category)).size > 12)
      return invalid();
  }
  if (k === "audio" || k === "video") {
    if (!x.title.trim() || !x.alt.trim()) return "Titre et description du média requis.";
    return localMedia(x.type, x.media) ? "" : invalid();
  }
  if (k === "pdfViewer") {
    if (!x.title.trim() || !/^\d+$/.test(x.value) || v < 280 || v > 800) return invalid();
    return localMedia(x.type, x.media) ? "" : invalid();
  }
  if (k === "aircraftMarker" || k === "flightInstruments") {
    const visible = s => !/\p{Cc}/u.test(s) && s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || !visible(x.body)) return invalid();
    const within = (s, min, max) => /^[+-]?\d+$/.test(s) && num(s) >= min && num(s) <= max;
    if (k === "aircraftMarker")
      return ["jet", "propeller", "helicopter", "drone"].includes(x.body) &&
        within(x.value, 0, 359) ? "" : invalid();
    const limits = [[-90, 90], [-180, 180], [0, 359], [-9999, 99999], [0, 9999], [-9999, 9999]];
    return n === 1 && r[0].length === limits.length &&
      limits.every(([min, max], i) => within(r[0][i], min, max)) ? "" : invalid();
  }
  if (k === "image") {
    if (!x.title.trim() || !x.alt.trim() || !/^[1-9]\d{1,3}$/.test(x.value) || v < 32 || v > 1600)
      return invalid();
    if (!isLocalRaster(x.image)) return "Image PNG, JPEG ou WebP intégrée requise.";
    return "";
  }
  if (k === "fileUploader")
    return x.title.trim() && ["txt", "md", "csv"].includes(x.body) &&
      /^[1-9]\d?$/.test(x.value) && v <= 64 ? "" : invalid();
  if (k === "flightProfile") {
    if (!x.title.trim() || n < 2 || n > 50) return invalid();
    const seen = new Set();
    let previous = -1;
    for (const [i, row] of r.entries()) {
      const [name, minute, altitude] = row;
      const key = name.normalize("NFC").replace(/\p{Default_Ignorable_Code_Point}/gu, "")
        .trim().replace(/\s+/gu, " ").toLowerCase();
      if (row.length !== 3 || !key || [...name].length > 40 || seen.has(key) ||
          !/^\d+$/.test(minute) || !/^-?\d+$/.test(altitude) ||
          num(minute) <= previous || num(minute) > 99999 ||
          num(altitude) < -9999 || num(altitude) > 99999)
        return "Point " + (i + 1) + " · " + invalid();
      seen.add(key);
      previous = num(minute);
    }
    return "";
  }
  if (k === "relationGraph") {
    if (!x.title.trim() || n > 12) return invalid();
    const nodes = new Map(), pairs = new Set();
    for (const row of r) {
      if (row.length !== 3 || row.some(s => s.length > 48 || !/[\p{L}\p{N}]/u.test(s))) return invalid();
      const [from, , to] = row;
      for (const name of [from, to]) {
        const id = name.normalize("NFC").toLowerCase().replace(/\s+/g, " ");
        if (nodes.has(id) && nodes.get(id) !== name) return invalid();
        nodes.set(id, name);
      }
      // Opposite arrows would cover the same segment in this SVG.
      const key = JSON.stringify([from, to].sort());
      if (from === to || pairs.has(key) || nodes.size > 8) return invalid();
      pairs.add(key);
    }
    return "";
  }
  if (["moonPhase", "celestialBody", "celestialScene", "galaxyView", "orbitalSystem", "solarSystem"].includes(k)) {
    if (!x.title.trim()) return invalid();
    const decimal = s => /^-?\d+(?:[.,]\d+)?$/.test(s) && numeric(s);
    const color = s => /^#[0-9a-f]{6}$/i.test(s);
    const kind = s => ["star", "planet", "ringed", "moon", "asteroid", "black-hole"].includes(s);
    if (k === "moonPhase")
      return /^(0([.,]\d{1,8})?|1([.,]0{1,8})?)$/.test(x.value) &&
        ["north", "south"].includes(x.body) ? "" : invalid();
    if (k === "celestialBody")
      return n === 1 && r[0].length === 1 && color(r[0][0]) && kind(x.body) &&
        decimal(x.value) && Math.abs(v) <= 90 &&
        (!v || x.body === "ringed" || x.body === "black-hole") ? "" : invalid();
    if (k === "galaxyView") {
      if (!["spiral", "barred", "elliptical", "irregular"].includes(x.body) || n !== 1 || r[0].length !== 7)
        return invalid();
      const [arms, stars, radius, twist, thickness, seed, palette] = r[0];
      const colors = palette.split(",").map(item => item.trim());
      return /^\d+$/.test(arms) && num(arms) >= 1 && num(arms) <= 12 &&
        /^\d+$/.test(stars) && num(stars) >= 50 && num(stars) <= 2000 &&
        decimal(radius) && num(radius) >= 20 && num(radius) <= 200 &&
        decimal(twist) && num(twist) >= 0 && num(twist) <= 12 &&
        decimal(thickness) && num(thickness) >= 0 && num(thickness) <= Math.min(50, num(radius)) &&
        /^\d+$/.test(seed) && num(seed) <= 1e9 && colors.length >= 1 && colors.length <= 6 && colors.every(color)
        ? "" : invalid();
    }
    if (k === "orbitalSystem") {
      if (!decimal(x.body) || n < 2 || n > 10) return invalid();
      const ids = new Set();
      for (const [index, row] of r.entries()) {
        if (row.length !== 11) return invalid();
        const [id, label, type, parent, axis, eccentricity, period, inclination, phase, tint, radius] = row;
        if (!/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(id) || ids.has(id) || !label.trim() ||
            [...label].length > 40 || !kind(type) || !color(tint) || !decimal(radius) ||
            num(radius) < 2 || num(radius) > 40) return invalid();
        if (index === 0) {
          if (parent !== "-" || [axis, eccentricity, period, inclination, phase].some(value => value !== "-"))
            return invalid();
        } else if (!ids.has(parent) || ![axis, eccentricity, period, inclination, phase].every(decimal) ||
            num(axis) <= 0 || num(axis) > 10000 || num(eccentricity) < 0 || num(eccentricity) > 0.95 ||
            num(period) <= 0 || num(period) > 1e9 || Math.abs(num(inclination)) > 180 || Math.abs(num(phase)) > 1e9)
          return invalid();
        ids.add(id);
      }
      return "";
    }
    if (k === "solarSystem")
      return ["schematic", "relative"].includes(x.body) && decimal(x.value) && v >= 0.1 && v <= 100 &&
        n === 1 && r[0].length === 2 && ["all", "inner"].includes(r[0][0]) && decimal(r[0][1])
        ? "" : invalid();
    const names = new Set(), points = new Set();
    if (n > 12) return invalid();
    for (const row of r) {
      const [name, type, a, b, c, tint] = row;
      const coords = [a, b, c];
      const id = name.normalize("NFC").toLowerCase();
      if (row.length !== 6 || name.length > 16 || names.has(id) || !kind(type) ||
          !color(tint) || !coords.every(decimal)) return invalid();
      const xyz = coords.map(num);
      if (Math.hypot(...xyz) > 80 || points.has(xyz.join("|"))) return invalid();
      names.add(id);
      points.add(xyz.join("|"));
    }
    return "";
  }
  if (["map", "mapView", "cartographicMap", "geofence", "locationField", "routePlanner"].includes(k)) {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    const decimal = s => /^-?\d+(?:[.,]\d+)?$/.test(s) && numeric(s);
    const portable = s => /^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(s);
    const color = s => /^#[0-9a-f]{6}$/i.test(s);
    const points = (text, order) => {
      const parsed = String(text).split(";").map(pair => pair.split(",").map(item => item.trim()));
      if (parsed.length < 3 || parsed.some(pair => pair.length !== 2 || !pair.every(decimal))) return null;
      const values = parsed.map(pair => pair.map(num));
      const geographic = k !== "mapView" || x.body === "geographic";
      if (geographic && values.some(pair => Math.abs(pair[order === "latlon" ? 0 : 1]) > 90 ||
          Math.abs(pair[order === "latlon" ? 1 : 0]) > 180)) return null;
      if (!geographic && values.some(pair => pair.some(value => Math.abs(value) > 10000))) return null;
      if (new Set(values.map(pair => pair.join(","))).size < 3) return null;
      return values;
    };
    if (!visible(x.title) || [...x.title].length > 80 || !/^\d+$/.test(x.value) ||
        v < 280 || v > 600 || n < 1 || n > (["map"].includes(k) ? 1 : ["geofence", "locationField"].includes(k) ? 20 : 30)) return invalid();
    if (k === "map")
      return n === 1 && r[0].length === 2 && r[0].every(decimal) &&
        Math.abs(num(r[0][0])) <= 90 && Math.abs(num(r[0][1])) <= 180 ? "" : invalid();
    if (k === "locationField") {
      if (!visible(x.body) || [...x.body].length > 160 || (n !== 1 && (n < 3 || n > 20))) return invalid();
      return r.every(row => row.length === 2 && row.every(decimal) && Math.abs(num(row[0])) <= 90 && Math.abs(num(row[1])) <= 180) &&
        new Set(r.map(row => row.map(num).join(","))).size === n ? "" : invalid();
    }
    if (k === "routePlanner") {
      if (n < 2 || n > 20) return invalid();
      const ids = new Set();
      for (const [id, label, lat, lon, ...rest] of r) {
        if (rest.length || !portable(id) || ids.has(id) || !visible(label) || [...label].length > 60 ||
            !decimal(lat) || !decimal(lon) || Math.abs(num(lat)) > 90 || Math.abs(num(lon)) > 180) return invalid();
        ids.add(id);
      }
      return "";
    }
    if (k === "mapView" && !["geographic", "simple"].includes(x.body)) return invalid();
    if (k === "cartographicMap" && !["geographic", "mercator"].includes(x.body)) return invalid();
    const ids = new Set();
    for (const row of r) {
      const type = k === "geofence" ? "polygon" : row[0];
      const offset = k === "geofence" ? 0 : 1;
      const [id, label, tint] = row.slice(offset, offset + 3);
      if (!portable(id) || ids.has(id) || !visible(label) || [...label].length > 60 || !color(tint)) return invalid();
      if (type === "marker" || type === "point") {
        if (k === "geofence" || row.length !== 6 || ![row[4], row[5]].every(decimal)) return invalid();
        const a = num(row[4]), b = num(row[5]);
        if (k === "mapView" && x.body === "simple") {
          if (Math.abs(a) > 10000 || Math.abs(b) > 10000) return invalid();
        } else if (Math.abs(type === "marker" ? a : b) > 90 || Math.abs(type === "marker" ? b : a) > 180) return invalid();
      } else if (type === "polygon") {
        const source = row[offset + 3];
        if (row.length !== offset + 4 || !points(source, k === "cartographicMap" ? "lonlat" : "latlon")) return invalid();
      } else return invalid();
      ids.add(id);
    }
    return "";
  }
  if (["liveChart", "flightMap", "mapLayerControl"].includes(k)) {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    const decimal = s => /^-?\d+(?:[.,]\d+)?$/.test(s) && numeric(s);
    const portable = s => /^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(s);
    if (!visible(x.title) || [...x.title].length > 80) return invalid();
    if (k === "liveChart") {
      if (!visible(x.body) || [...x.body].length > 20 || !/^\d+$/.test(x.value) ||
          v < 10 || v > 3600 || (x.alt !== "-" && (!decimal(x.alt) || Math.abs(num(x.alt)) > 1e9)) ||
          n < 2 || n > 30 || r.some(row => row.length !== 2)) return invalid();
      let previous = -Infinity;
      for (const [offset, value] of r) {
        if (!/^-?\d+$/.test(offset) || num(offset) < -v || num(offset) > 0 ||
            num(offset) <= previous || !decimal(value) || Math.abs(num(value)) > 1e9)
          return invalid();
        previous = num(offset);
      }
      return "";
    }
    if (k === "flightMap") {
      if (!visible(x.body) || [...x.body].length > 160 || !/^\d+$/.test(x.value) ||
          v < 280 || v > 600 || n < 1 || n > 20 || r.some(row => row.length !== 6))
        return invalid();
      const ids = new Set();
      for (const [id, label, lat, lon, heading, color] of r) {
        if (!portable(id) || ids.has(id) || !visible(label) || [...label].length > 60 ||
            !decimal(lat) || Math.abs(num(lat)) > 90 || !decimal(lon) || Math.abs(num(lon)) > 180 ||
            !/^\d+$/.test(heading) || num(heading) > 359 || !/^#[0-9a-f]{6}$/i.test(color))
          return invalid();
        ids.add(id);
      }
      return "";
    }
    if (!["yes", "no"].includes(x.body) || n < 1 || n > 20 || r.some(row => row.length !== 4))
      return invalid();
    const ids = new Set();
    for (const [id, label, shown, opacity] of r) {
      if (!portable(id) || ids.has(id) || !visible(label) || [...label].length > 60 ||
          !["true", "false"].includes(shown) || !decimal(opacity) || num(opacity) < 0 || num(opacity) > 1)
        return invalid();
      ids.add(id);
    }
    return "";
  }
  if (["chat", "chatInterface", "aiQueryBar", "assistantPanel"].includes(k)) {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || [...x.title].length > 80) return invalid();
    if (k === "chat") {
      if (!visible(x.body) || [...x.body].length > 120 || n < 1 || n > 12 || r.some(row => row.length !== 2))
        return invalid();
      const questions = new Set();
      for (const [question, answer] of r) {
        const key = question.normalize("NFKC").trim().toLocaleLowerCase("fr");
        if (!visible(question) || [...question].length > 120 || questions.has(key) ||
            !visible(answer) || [...answer].length > 1000)
          return invalid();
        questions.add(key);
      }
      return "";
    }
    if (k === "chatInterface") {
      if (!visible(x.body) || [...x.body].length > 120 || !/^\d+$/.test(x.value) ||
          v < 280 || v > 600 || n < 1 || n > 30 || r.some(row => row.length !== 2))
        return invalid();
      for (const [role, content] of r)
        if (!["system", "user", "assistant"].includes(role) || !visible(content) || [...content].length > 500)
          return invalid();
      return "";
    }
    if (k === "aiQueryBar") {
      if (!visible(x.body) || [...x.body].length > 120 || n < 1 || n > 12 || r.some(row => row.length !== 2))
        return invalid();
      const questions = new Set();
      for (const [question, answer] of r) {
        const key = question.normalize("NFKC").trim().toLocaleLowerCase("fr");
        if (!visible(question) || [...question].length > 120 || questions.has(key) ||
            !visible(answer) || [...answer].length > 1000)
          return invalid();
        questions.add(key);
      }
      return "";
    }
    if (n !== 4 || r.some(row => row.length !== 2)) return invalid();
    const answers = new Set();
    for (const [index, answer] of r) {
      if (!/^[1-4]$/.test(index) || answers.has(index) || !visible(answer) || [...answer].length > 1000)
        return invalid();
      answers.add(index);
    }
    return answers.size === 4 ? "" : invalid();
  }
  if (["plotlyChart", "altairChart", "scheduler", "skyMap"].includes(k)) {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    const decimal = s => /^-?\d+(?:[.,]\d+)?$/.test(s) && numeric(s);
    if (!visible(x.title) || [...x.title].length > 80) return invalid();
    if (["plotlyChart", "altairChart"].includes(k)) {
      const kinds = k === "altairChart" ? ["line", "bar", "point"] : ["line", "bar", "scatter"];
      if (!kinds.includes(x.body) || !/^\d+$/.test(x.value) ||
          v < 240 || v > 600 || n < 2 || n > 30 || r.some(row => row.length !== 2))
        return invalid();
      const labels = r.map(([label]) => label.normalize("NFC").trim().toLowerCase());
      return new Set(labels).size === labels.length && r.every(([label, value]) =>
        visible(label) && [...label].length <= 60 && decimal(value) && Math.abs(num(value)) <= 1e9)
        ? "" : invalid();
    }
    if (k === "scheduler") {
      if (!["day", "week", "month"].includes(x.body) || !/^\d+$/.test(x.value) ||
          !/^\d+$/.test(x.alt) || v < 0 || v > 22 || num(x.alt) <= v || num(x.alt) > 23 ||
          n < 1 || n > 20 || r.some(row => row.length !== 6)) return invalid();
      const ids = new Set(), clock = /^([01]\d|2[0-3]):([0-5]\d)$/;
      const maxDay = x.body === "day" ? 0 : x.body === "week" ? 7 : 28;
      for (const [day, title, start, end, resource, color] of r) {
        const startMatch = start.match(clock), endMatch = end.match(clock);
        const dayNumber = num(day);
        const minDay = x.body === "day" ? 0 : 1;
        const id = [day, title, start].join("|").normalize("NFC").toLowerCase();
        if (!/^\d+$/.test(day) || dayNumber < minDay || dayNumber > maxDay ||
            !visible(title) || [...title].length > 80 || !visible(resource) || [...resource].length > 60 ||
            !startMatch || !endMatch || start >= end || Number(start.slice(0, 2)) < v ||
            Number(end.slice(0, 2)) > num(x.alt) ||
            (Number(end.slice(0, 2)) === num(x.alt) && end.slice(3) !== "00") ||
            !/^#[0-9a-f]{6}$/i.test(color) || ids.has(id))
          return invalid();
        ids.add(id);
      }
      return "";
    }
    if (!["degrees", "hours"].includes(x.body) || !/^\d+$/.test(x.value) ||
        v < 280 || v > 600 || n < 1 || n > 30 || r.some(row => row.length !== 4)) return invalid();
    const ids = new Set();
    for (const [id, label, ra, dec] of r) {
      if (!/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(id) || ids.has(id) ||
          !visible(label) || [...label].length > 60 || !decimal(ra) || !decimal(dec) ||
          num(ra) < 0 || num(ra) > (x.body === "hours" ? 24 : 360) || Math.abs(num(dec)) > 90)
        return invalid();
      ids.add(id);
    }
    return "";
  }
  if (["html", "richTextEditor", "emailComposer"].includes(k)) {
    const text = s => typeof s === "string" && s.trim() && !/[\r\n\u0000-\u001f]/.test(s);
    if (!text(x.title) || [...x.title].length > 80 || !localMarkup(x.lines)) return invalid();
    if (k === "html") return x.lines.trim() ? "" : invalid();
    if (k === "richTextEditor")
      return text(x.body) && [...x.body].length <= 120 ? "" : invalid();
    return text(x.body) && [...x.body].length <= 254 && text(x.alt) && [...x.alt].length <= 120
      ? "" : invalid();
  }
  if (k === "pivotTable" || k === "dataExplorer" || k === "exportButton") {
    const fold = s => s.normalize("NFC").toLowerCase();
    const headers = r[0];
    const width = headers.length;
    if (n < 2 || n > 201 || r.some(row => row.length !== width) ||
        new Set(headers.map(fold)).size !== width) return invalid();
    if (k === "exportButton") {
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,47}$/.test(x.body) ||
          /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(x.body)) return invalid();
      if (width > 12 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x.lines) ||
          headers.some(h => ["__proto__", "constructor", "prototype"].includes(fold(h)))) return invalid();
      return "";
    }
    if (k === "dataExplorer") {
      return width >= 2 && width <= 12 && /^[1-9]\d?$/.test(x.value) && v <= 50 ? "" : invalid();
    }
    if (width !== 3 || !["sum", "avg", "min", "max"].includes(x.body) ||
        headers.some(h => fold(h) === "total")) return invalid();
    const groups = new Map(), columns = new Map(), pairs = new Set();
    function register(axis, label) {
      const key = fold(label);
      if (key === "total" || (axis.has(key) && axis.get(key) !== label)) return false;
      axis.set(key, label);
      return true;
    }
    for (const [group, column, value] of r.slice(1)) {
      if (!register(groups, group) || !register(columns, column) ||
          !/^[+-]?\d+$/.test(value) || Math.abs(Number(value)) > 1e9) return invalid();
      pairs.add(JSON.stringify([group, column]));
    }
    if (groups.size > 30 || columns.size > 12) return invalid();
    // Core's sum displays zero for absent cells. Never infer a zero observation.
    if (x.body === "sum" && groups.size * columns.size !== pairs.size)
      return "Somme impossible avec des couples absents. Compléter les mesures sans inventer de zéro.";
    return "";
  }
  if (k === "airportBoard") {
    const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    const seen = new Set();
    if (!date(x.body) || x.body.startsWith("0000") || n > 20) return invalid();
    for (const row of r) {
      if (row.length !== 7) return invalid();
      const [way, number, city, time, estimate, gate, status] = row;
      const key = way + number.toUpperCase().replace(/\s/g, "");
      if (!["A", "D"].includes(way) || !/^[a-z0-9]+(?: [a-z0-9]+)*$/i.test(number) ||
          number.length > 12 || seen.has(key) || city === "-" || city.length > 40 ||
          !clock.test(time) || (estimate !== "-" && !clock.test(estimate)) ||
          gate.length > 12 || status.length > 40) return invalid();
      seen.add(key);
    }
    return "";
  }
  if (k === "seatMap") {
    if (!["simple", "multiple"].includes(x.body) || n > 12 || new Set(r.map(row => row[0])).size !== n)
      return invalid();
    for (const [id, ...cells] of r) {
      if (!/^[1-9]\d?$/.test(id) || cells.length > 9) return invalid();
      const labels = new Set();
      for (const cell of cells) {
        if (cell === "_") continue;
        if (!/^[A-Z][+x-]$/.test(cell) || labels.has(cell[0])) return invalid();
        labels.add(cell[0]);
      }
      if (!labels.size) return invalid();
    }
    return "";
  }
  if (k === "gantt") {
    const seen = new Set(), ends = new Map();
    if (n > 12) return invalid();
    for (const [label, start, end, progress, previous, extra] of r) {
      const key = label.normalize("NFC").toLowerCase();
      if (extra !== undefined || label.length > 40 || seen.has(key) ||
          !date(start) || !date(end) || end < start ||
          !/^\d{1,3}(?:[.,]\d{1,2})?$/.test(progress) || num(progress) > 100 ||
          (previous && (!ends.has(previous) || ends.get(previous) > start))) return invalid();
      seen.add(key);
      ends.set(label, end);
    }
    const span = Math.max(...r.map(row => Date.parse(row[2]))) - Math.min(...r.map(row => Date.parse(row[1])));
    return span <= 366 * 86400000 ? "" : invalid();
  }
  if (k === "approvalFlow") {
    const roles = r.map(([role]) => role.normalize("NFC").toLowerCase());
    return n >= 2 && n <= 6 && new Set(roles).size === n &&
      r.every(row => row.length === 1 && row[0].length <= 40)
      ? "" : invalid();
  }
  if (k === "wizardForm") {
    const distinct = labels => new Set(labels.map(s => s.normalize("NFC").toLowerCase())).size === labels.length;
    return n >= 2 && n <= 5 && distinct(r.map(row => row[0])) &&
      r.every(([label, ...choices]) => label.length <= 28 && choices.length >= 2 &&
        choices.length <= 8 && distinct(choices) && choices.every(s => s.length <= 60))
      ? "" : invalid();
  }
  if (["splitView", "flowDiagram", "stateMachine", "decisionTree"].includes(k)) {
    const fold = s => s.normalize("NFC").toLowerCase();
    if (k === "splitView") {
      if (n !== 2 || r.some(row => row.length !== 2 || row.some(s => s.length > 80)) ||
          fold(r[0][0]) === fold(r[1][0])) return invalid();
      return "";
    }
    if (n > 10 || r.some(row => row.length !== 3)) return invalid();
    const reached = new Map(), outgoing = new Map();
    for (const [i, [from, action, to]] of r.entries()) {
      if (["recommencer", "restart"].includes(fold(action))) return invalid();
      if (from.length > 28 || to.length > 28 || action.length > 36) return invalid();
      if (!i) reached.set(fold(from), from);
      if (reached.get(fold(from)) !== from || from === to ||
          (reached.has(fold(to)) && reached.get(fold(to)) !== to)) return invalid();
      if (k === "decisionTree" && reached.has(fold(to))) return invalid();
      if (k === "flowDiagram" && (reached.has(fold(to)) || (i && r[i-1][2] !== from)))
        return invalid();
      const edges = outgoing.get(from) || [];
      if (edges.some(edge => edge.to === to || fold(edge.action) === fold(action)))
        return invalid();
      edges.push({ action, to });
      outgoing.set(from, edges);
      reached.set(fold(to), to);
    }
    if (k === "decisionTree" && [...outgoing.values()].some(edges => edges.length < 2))
      return invalid();
    return reached.size <= 6 ? "" : invalid();
  }
  if (k === "orgChart" || k === "drillDown") {
    const org = k === "orgChart";
    if (n > (org ? 30 : 100) || (org && n < 2) ||
        r.some(row => row.length !== 3 || row.some(s => s.length > (org ? 48 : 80))))
      return invalid();
    const fold = s => s.normalize("NFC").toLowerCase();
    const names = new Set();
    if (org) {
      // Requiring the parent first rules out orphans and cycles without recursion.
      const depths = new Map([["—", 0]]);
      for (const [name, , parent] of r) {
        if (name === "—" || names.has(fold(name)) || !depths.has(parent) ||
            (parent === "—" && names.size) || depths.get(parent) >= 5)
          return invalid();
        depths.set(name, depths.get(parent) + 1);
        names.add(fold(name));
      }
    } else {
      const groups = new Map();
      for (const [group, item] of r) {
        const key = JSON.stringify([group, fold(item)]);
        const canonical = fold(group);
        if (names.has(key) || (groups.has(canonical) && groups.get(canonical) !== group))
          return invalid();
        groups.set(canonical, group);
        names.add(key);
      }
    }
  }
  if (k === "machineStatus" && !["running", "idle", "fault", "unknown"].includes(x.body))
    return invalid();
  if (k === "plcConnector") {
    const visible = s => typeof s === "string" && !/\p{Cc}/u.test(s) &&
      s.replace(/\p{Default_Ignorable_Code_Point}/gu, "").trim();
    if (!visible(x.title) || [...x.title].length > 80 ||
        !["modbus-tcp", "opc-ua", "mqtt", "ethernet-ip"].includes(x.body) ||
        n < 2 || n > 21 || r[0]?.[0] !== "endpoint" || r.slice(1).some(row => row[0] !== "topic") ||
        r.some(row => row.length !== 2 || !visible(row[1]) || [...row[1]].length > 160) ||
        /^(?:https?|wss?):\/\//i.test(r[0]?.[1] ?? ""))
      return invalid();
    const topics = r.slice(1).map(([, topic]) => topic.normalize("NFC").toLowerCase());
    if (new Set(topics).size !== topics.length) return invalid();
  }
  if (["mapLegend", "sensorGrid", "treemap"].includes(k)) {
    if (r.some(([name]) => name.length > 64) ||
        new Set(r.map(([name]) => name.normalize("NFC").toLowerCase())).size !== n)
      return invalid();
    if (k === "mapLegend" && (n > 20 || r.some(row =>
      row.length !== 3 || !/^#[a-fA-F0-9]{6}$/.test(row[1]) ||
      !["point", "line", "area"].includes(row[2])))) return invalid();
    if (k === "sensorGrid" && (n > 12 || r.some(row =>
      row.length !== 4 || row[2].length > 24 ||
      (row[3] === "offline" ? row[1] !== "—" :
        !["ok", "warning", "error"].includes(row[3]) ||
        !/^[+-]?\d{1,12}([.,]\d{1,8})?$/.test(row[1]))))) return invalid();
    if (k === "treemap") {
      if (n < 2 || n > 10 || r.some(row =>
        row.length !== 2 || !/^[1-9]\d{0,6}$/.test(row[1]) || num(row[1]) > 1e6))
        return invalid();
      const total = r.reduce((sum, row) => sum + num(row[1]), 0);
      if (r.some(row => num(row[1]) * 20 < total)) return invalid();
    }
  }
  if (k === "jsonEditor") {
    try { JSON.parse(x.body); } catch { return invalid(); }
  }
  if (k === "jsonViewer") {
    try {
      const data = JSON.parse(x.body);
      const deep = (node, level) =>
        node &&
        typeof node === "object" &&
        (level > 12 ||
          Object.values(node).some((child) => deep(child, level + 1)));
      if (!data || typeof data !== "object" || deep(data, 1)) return invalid();
    } catch {
      return invalid();
    }
  }
  if (
    k === "diffViewer" &&
    [x.title, x.body].some((s) => s.split("\n").length > 100)
  )
    return invalid();
  if (k === "loadingBar" && (v < 0 || v > 100)) return invalid();
  const max = { titleBpm: 4, skeleton: 8, pagination: 20 }[k];
  if (max && (!Number.isInteger(v) || v < 1 || v > max)) return invalid();
  if (
    ["autocomplete", "breadcrumb", "breadcrumbs", "pagination"].includes(k) &&
    (r.some((row) => row.length !== 1) || (k !== "pagination" && n < 2))
  )
    return invalid();
  if (
    k === "autocomplete" &&
    new Set(r.map(([a]) => a.toLowerCase())).size !== n
  )
    return invalid();
  if (["checkbox", "toggle"].includes(k) && ![0, 1].includes(v))
    return invalid();
  if (
    ["slider", "progressRing"].includes(k) &&
    (m <= 0 || v < 0 || v > m)
  )
    return invalid();
  if (k === "liveGauge" && m <= 0) return invalid();
  if (k === "rating" && (!Number.isInteger(v) || v < 0 || v > 5))
    return invalid();
  if (k === "colorPicker" && !/^#[a-f\d]{6}$/i.test(x.body)) return invalid();
  if (k === "barcode" && !/^[ -~]{1,32}$/.test(x.body)) return invalid();
  if (k === "qrCode" && new TextEncoder().encode(x.body).length > 240)
    return invalid();
  if (["stepper", "statusTracker", "radioGroup", "selectbox"].includes(k)) {
    if (
      n < 2 ||
      new Set(r.map((a) => a[0])).size !== n ||
      r.some((a) => a.length !== 1)
    )
      return invalid();
    if ("value" in d.fields && (!Number.isInteger(v) || v < 1 || v > n))
      return invalid();
  }
  if (
    ["accordion", "tabs", "groupedList"].includes(k) &&
    (r.some((a) => a.length !== 2) || (k === "tabs" && n < 2))
  )
    return invalid();
  if (["table", "comparison", "heatmap"].includes(k)) {
    const w = r[0].length;
    if (
      n < (k === "comparison" ? 3 : 2) ||
      w < 2 ||
      w > 16 ||
      r.some((a) => a.length !== w) ||
      new Set(r[0]).size !== w
    )
      return invalid();
    if (k === "heatmap" && r.slice(1).some((a) => !a.slice(1).every(numeric)))
      return invalid();
  }
  if (
    ["activityFeed", "timeline", "changelog"].includes(k) &&
    r.some(
      (a) =>
        a.length !== { activityFeed: 4, timeline: 3, changelog: 5 }[k] ||
        !date(a[0]),
    )
  )
    return invalid();
  if (
    [
      "sparkline",
      "areaChart",
      "scatterChart",
      "waterfall",
      "radarChart",
      "funnelChart",
    ].includes(k)
  ) {
    if (
      n < 2 ||
      n > 80 ||
      r.some(
        (a) =>
          a.length !== 2 ||
          !numeric(a[1]) ||
          (k === "scatterChart" && !numeric(a[0])),
      )
    )
      return invalid();
    if (
      k === "radarChart" &&
      (n < 3 || n > 10 || r.some((a) => num(a[1]) < 0 || num(a[1]) > 100))
    )
      return invalid();
    if (
      k === "funnelChart" &&
      r.some(
        (a, i) => num(a[1]) <= 0 || (i > 0 && num(a[1]) > num(r[i - 1][1])),
      )
    )
      return invalid();
  }
  return "";
}

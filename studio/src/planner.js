import { describe, select, version } from "@blueprint-modular/core/selection";
import {
  kit,
  core,
  block,
  blank,
  sample,
  validate,
  targets,
  auditProduct,
  metricHint,
  lineChartHint,
} from "./engine.js";
import { portableKit, syncHint } from "./portableKit.js";
import { essentials } from "./essentials.js";
const links = new Map(Object.entries(core).map(([k, v]) => ["bpm." + v, k]));
for (const name of links.keys())
  if (!describe(name)) throw Error("Référence Core absente · " + name);
const object = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const simulated = new Set([
  "ui_airportBoard",
  "ui_seatMap",
  "ui_approvalFlow",
  "ui_flowDiagram",
  "ui_stateMachine",
  "ui_machineStatus",
  "ui_sensorGrid",
  "ui_confirmModal",
  "ui_spinner",
  "ui_spinnerDot",
  "ui_loadingBar",
  "ui_skeleton",
  "syncStatus",
  "conflictResolver",
  "passwordField",
  "creationMenu",
  "undoNotice",
  "errorSummary",
]);
function binding(name) {
  const type = links.get(name);
  if (!type)
    return {
      mode: "reference_only",
      entry: "@blueprint-modular/core",
      insertable: false,
    };
  const detailed = essentials[type];
  const mode = detailed
    ? "essentials"
    : Object.hasOwn(portableKit, type)
      ? "portable"
      : "artifact";
  return {
    mode,
    ...(detailed
      ? { guidance: detailed.hint, fieldLabels: detailed.labels }
      : {}),
    ...(type === "syncStatus" ? { guidance: syncHint } : {}),
    ...(type === "metric" ? { guidance: metricHint } : {}),
    ...(type === "lineChart" ? { guidance: lineChartHint } : {}),
    type,
    insertable: true,
    label: kit[type][0],
    fields: { ...kit[type][2] },
    sampleOnly: simulated.has(type),
    entry: "@blueprint-modular/core/" + mode,
  };
}
function studioInfo(item) {
  const result = { ...item, studio: binding(item.name) };
  if (item.name === "bpm.liveGauge") {
    result.meaning = "Jauge locale d’une mesure et de son plafond. Une valeur hors échelle reste visible.";
    result.constraints = "Mesure fournie et plafond strictement positif. Les seuils de couleur de Core et l’acquisition en direct ne sont pas configurables dans Studio.";
  }
  if (item.name === "bpm.signaturePad") {
    result.meaning = "Ardoise de dessin temporaire. Aucun enregistrement, envoi ou acte de signature.";
    if ("use" in result) result.use = "Dessiner et effacer dans la vue.";
    if ("constraints" in result) result.constraints = "Aucun enregistrement, envoi ou acte de signature.";
    if ("example" in result) result.example = 'bpm.signaturePad({ practice: "fr" })';
  }
  if (item.name === "bpm.offlineIndicator") {
    result.meaning = "Signal du navigateur et consigne locale. Aucun test serveur, accès à la file ou envoi.";
    if ("use" in result) result.use = "Afficher l’état déclaré par le navigateur.";
    if ("constraints" in result) result.constraints = "Aucun test serveur, accès à la file ou envoi.";
    if ("example" in result) result.example = 'bpm.offlineIndicator({ signal: "fr" })';
  }
  if (item.name === "bpm.nfcBadge") {
    result.meaning = "Statut NFC déclaré. Aucun accès au matériel, aucune lecture ni écriture.";
    if ("use" in result) result.use = "Afficher un libellé de compatibilité fourni par l’application.";
    if ("constraints" in result) result.constraints = "Aucun accès au matériel, aucune lecture ni écriture NFC.";
    if ("example" in result) result.example = 'bpm.nfcBadge({ label: "Compatible NFC", variant: "default" })';
  }
  if (item.name === "bpm.theme") {
    result.meaning = "Choix clair ou sombre enregistré dans ce navigateur uniquement.";
    if ("use" in result) result.use = "Modifier localement l’apparence de la vue.";
    if ("constraints" in result) result.constraints = "Aucun compte ni synchronisation entre appareils.";
    if ("example" in result) result.example = 'bpm.theme({ variant: "select", lightLabel: "Clair", darkLabel: "Sombre" })';
  }
  if (item.name === "bpm.fab") {
    result.meaning = "Bouton flottant relié à un résultat visible strictement local.";
    if ("use" in result) result.use = "Démontrer une action principale dans la vue.";
    if ("constraints" in result) result.constraints = "Aucune création, suppression, transmission ou modification métier.";
    if ("example" in result) result.example = 'bpm.fab({ label: "Ajouter un repère", position: "bottom-right" })';
  }
  if (item.name === "bpm.toast") {
    result.meaning = "Message temporaire refermable affiché localement.";
    if ("use" in result) result.use = "Prévisualiser un retour bref dans la vue.";
    if ("constraints" in result) result.constraints = "Aucune livraison, notification distante, persistance ni historique.";
    if ("example" in result) result.example = 'bpm.toast({ message: "Aperçu local", type: "info" })';
  }
  if (item.name === "bpm.addressInput") {
    result.meaning = "Formulaire d’adresse française saisi localement.";
    if ("use" in result) result.use = "Saisir et vérifier visuellement une adresse dans la vue.";
    if ("constraints" in result) result.constraints = "Aucun géocodage, suggestion, API, envoi ni sauvegarde.";
    if ("example" in result) result.example = 'bpm.addressInput({ mode: "fields", value: { line1: "12 rue des Ateliers", postal: "75011", city: "Paris" } })';
  }
  if (item.name === "bpm.notificationCenter") {
    result.meaning = "Liste de notifications déclarées, modifiable seulement dans la vue.";
    if ("use" in result) result.use = "Essayer lecture et suppression sur un jeu local fourni.";
    if ("constraints" in result) result.constraints = "Aucun push, compte, synchronisation, livraison ni historique distant.";
    if ("example" in result) result.example = "bpm.notificationCenter({ notifications, onMarkRead })";
  }
  if (item.name === "bpm.filePreview") {
    result.meaning = "Aperçu d’un texte embarqué dans le projet.";
    if ("use" in result) result.use = "Lire un fichier texte local sans chemin ni chargement distant.";
    if ("constraints" in result) result.constraints = "Texte, Markdown, TypeScript ou JSON seulement ; aucun chemin, URL, PDF ou image.";
    if ("example" in result) result.example = 'bpm.filePreview({ url: "data:text/plain,…", filename: "notes.txt" })';
  }
  if (item.name === "bpm.commandPalette") {
    result.meaning = "Palette modale de choix parmi des actions locales fournies.";
    if ("use" in result) result.use = "Rechercher et sélectionner une action dont le résultat reste visible dans la vue.";
    if ("constraints" in result) result.constraints = "Aucune commande système, navigation, API, autorisation ou action métier.";
    if ("example" in result) result.example = "bpm.commandPalette({ commands, isOpen, onClose })";
  }
  if (item.name === "bpm.predictiveChart") {
    result.meaning = "Graphique de valeurs historiques et prédites déjà calculées, avec intervalle fourni.";
    if ("use" in result) result.use = "Afficher des nombres fournis et distinguer l’historique de la prévision.";
    if ("constraints" in result) result.constraints = "Aucun modèle, apprentissage, inférence, jugement, collecte ou flux en direct.";
    if ("example" in result) result.example = "bpm.predictiveChart({ historical, predicted, confidenceLower, confidenceUpper })";
  }
  if (item.name === "bpm.invoiceTemplate") {
    result.meaning = "Brouillon A4 local avec additions, multiplication et TVA fournies.";
    if ("use" in result) result.use = "Prévisualiser des parties, des lignes et des totaux calculés localement.";
    if ("constraints" in result) result.constraints = "Aucune conformité juridique ou comptable, émission, paiement, envoi, signature ou archivage.";
    if ("example" in result) result.example = "bpm.invoiceTemplate({ issuer, client, lines, taxRate })";
  }
  if (item.name === "bpm.page") {
    result.meaning = "Conteneur de largeur bornée pour un titre et un texte locaux.";
    if ("use" in result) result.use = "Organiser un contenu de lecture déjà fourni.";
    if ("constraints" in result) result.constraints = "Aucune publication, navigation, injection HTML, donnée distante ni effet métier.";
    if ("example" in result) result.example = "bpm.page({ children: contenuLocal })";
  }
  if (item.name === "bpm.pageLayout") {
    result.meaning = "Structure d’application avec rubriques et contenu fournis, navigable dans la vue.";
    if ("use" in result) result.use = "Essayer une navigation locale entre plusieurs rubriques déclarées.";
    if ("constraints" in result) result.constraints = "Aucune route, URL, permission, compte, synchronisation ou donnée distante.";
    if ("example" in result) result.example = "bpm.pageLayout({ items, currentItem, onNavigate, children })";
  }
  if (item.name === "bpm.tour") {
    result.meaning = "Visite temporaire de cibles locales générées dans la vue.";
    if ("use" in result) result.use = "Parcourir des explications déjà fournies et fermer la visite.";
    if ("constraints" in result) result.constraints = "Aucun sélecteur libre, analytics, suivi, persistance, navigation ou envoi.";
    if ("example" in result) result.example = "bpm.tour({ steps, isActive, onClose })";
  }
  if (item.name === "bpm.galaxyView") {
    result.meaning = "Galaxie procédurale déterministe construite localement à partir de paramètres fournis.";
    if ("use" in result) result.use = "Illustrer une morphologie et des repères fictifs ou pédagogiques.";
    if ("constraints" in result) result.constraints = "Aucun catalogue stellaire, mesure, position observée, flux ou chargement distant.";
    if ("example" in result) result.example = "bpm.galaxyView({ morphology, seed, starCount })";
  }
  if (item.name === "bpm.orbitalSystem") {
    result.meaning = "Système orbital local calculé depuis une hiérarchie et des éléments fournis.";
    if ("use" in result) result.use = "Explorer un modèle orbital fictif ou pédagogique au temps du modèle.";
    if ("constraints" in result) result.constraints = "Aucune date astronomique, éphéméride, observation, télémétrie ou position en temps réel.";
    if ("example" in result) result.example = "bpm.orbitalSystem({ bodies, defaultTime })";
  }
  if (item.name === "bpm.solarSystem") {
    result.meaning = "Préréglage illustratif du système solaire aux tailles symboliques.";
    if ("use" in result) result.use = "Comparer une vue interne ou complète avec distances schématiques ou relatives.";
    if ("constraints" in result) result.constraints = "Aucune position datée, éphéméride, observation ou donnée en temps réel.";
    if ("example" in result) result.example = 'bpm.solarSystem({ distanceScale: "schematic", region: "all" })';
  }
  if (item.name === "bpm.plcConnector") {
    result.meaning = "Brouillon local de paramètres d’automate, sans transport ni état matériel vérifié.";
    if ("use" in result) result.use = "Préparer et relire un protocole, un point de terminaison et des tags/topics fournis.";
    if ("constraints" in result) result.constraints = "Aucun transport, test, connexion, lecture, écriture, surveillance, broker ou état matériel.";
    if ("example" in result) result.example = "bpm.plcConnector({ configurationOnly: true, initialProtocol, initialEndpoint, initialTopics })";
    result.studio.operationalContract = "local-plc-configuration-v1";
  }
  if (item.name === "bpm.plotlyChart") {
    result.meaning = "Graphique interactif local construit uniquement depuis des traces fournies.";
    if ("use" in result) result.use = "Afficher des séries déjà calculées et explorer leurs points dans la vue.";
    if ("constraints" in result) result.constraints = "Aucune iframe, URL, donnée distante, prévision, modèle ou inférence.";
    if ("example" in result) result.example = "bpm.plotlyChart({ data: tracesFournies, layout })";
    // The descriptive registry entry still needs human curation. This marker
    // only records the narrower, executable Studio contract validated here.
    result.studio.operationalContract = "local-supplied-traces-v1";
  }
  if (item.name === "bpm.altairChart") {
    result.meaning = "Graphique Altair construit localement depuis une spécification déclarative restreinte et des valeurs fournies.";
    if ("use" in result) result.use = "Afficher une série fournie avec une marque barres, ligne ou points.";
    if ("constraints" in result) result.constraints = "Aucune URL, iframe, donnée distante, transformation, expression, signal, extension, prévision ou inférence.";
    if ("example" in result) result.example = "bpm.altairChart({ spec: specificationLocaleRestreinte, height })";
    result.studio.operationalContract = "local-restricted-vegalite-v1";
  }
  if (item.name === "bpm.scheduler") {
    result.meaning = "Agenda relatif à la période affichée, composé d’événements fournis localement.";
    if ("use" in result) result.use = "Explorer une vue jour, semaine ou mois sans quitter le projet.";
    if ("constraints" in result) result.constraints = "Aucun compte, invitation, notification, synchronisation ou persistance.";
    if ("example" in result) result.example = "bpm.scheduler({ view, events, onEventClick, onSlotClick })";
  }
  if (item.name === "bpm.skyMap") {
    result.meaning = "Carte équatoriale tout-ciel de coordonnées d’observations déjà fournies.";
    if ("use" in result) result.use = "Placer et sélectionner des ascensions droites et déclinaisons relevées.";
    if ("constraints" in result) result.constraints = "Aucun catalogue distant, lieu, date, visibilité, éphéméride ou position courante.";
    if ("example" in result) result.example = "bpm.skyMap({ points, raUnit })";
  }
  if (item.name === "bpm.mapView") {
    result.meaning = "Carte locale de marqueurs et polygones construite uniquement depuis des coordonnées fournies.";
    if ("use" in result) result.use = "Afficher et explorer des objets géométriques fournis sans fond cartographique.";
    if ("constraints" in result) result.constraints = "Aucun fond, tuile, WMS, GPS, géocodage, réseau, donnée en direct ou fiabilité déduite.";
    if ("example" in result) result.example = "bpm.mapView({ center, markers, polygons, baseLayer: false })";
    result.studio.operationalContract = "local-supplied-map-features-v1";
  }
  if (item.name === "bpm.pdfViewer") {
    result.meaning = "Lecteur d’un document PDF déjà fourni et embarqué localement dans le projet.";
    if ("use" in result) result.use = "Relire un document PDF local dans une vue isolée.";
    if ("constraints" in result) result.constraints = "PDF local data:application/pdf seulement ; aucun téléchargement, OCR, indexation, validation, provenance ou chargement distant.";
    if ("example" in result) result.example = "bpm.pdfViewer({ src: pdfLocal, title, height })";
    result.studio.operationalContract = "local-supplied-pdf-v1";
  }
  if (item.name === "bpm.map") {
    result.meaning = "Repère cartographique schématique construit localement depuis une coordonnée fournie.";
    if ("use" in result) result.use = "Afficher un point fourni sans fond cartographique.";
    if ("constraints" in result) result.constraints = "Aucune tuile, géocodage, GPS, suivi, routage, trafic, serveur, réseau, précision ou provenance déduite.";
    if ("example" in result) result.example = "bpm.map({ lat, lng, baseLayer: false })";
    result.studio.operationalContract = "local-supplied-coordinate-v1";
  }
  if (item.name === "bpm.cartographicMap") {
    result.meaning = "Carte cartographique locale construite depuis des objets GeoJSON fournis.";
    if ("use" in result) result.use = "Explorer une pile locale de points et polygones fournis.";
    if ("constraints" in result) result.constraints = "Aucune URL, tuile, WMS, image, source distante, donnée en direct ou fiabilité déduite.";
    if ("example" in result) result.example = "bpm.cartographicMap({ layers: couchesGeoJSONFournies })";
    result.studio.operationalContract = "local-supplied-geojson-v1";
  }
  if (item.name === "bpm.geofence") {
    result.meaning = "Éditeur temporaire de zones géographiques construites depuis des sommets fournis.";
    if ("use" in result) result.use = "Sélectionner et modifier localement des périmètres fournis.";
    if ("constraints" in result) result.constraints = "Aucun fond, GPS, surveillance, alerte, serveur, réseau, effet métier ou fiabilité déduite.";
    if ("example" in result) result.example = "bpm.geofence({ zones, center, baseLayer: false })";
    result.studio.operationalContract = "local-supplied-zones-v1";
  }
  if (item.name === "bpm.locationField") {
    result.meaning = "Champ de lieu local construit depuis un point ou un contour fourni.";
    if ("use" in result) result.use = "Relire et modifier temporairement des coordonnées déjà fournies.";
    if ("constraints" in result) result.constraints = "Aucun fond, géocodage, GPS, serveur, réseau, persistance ou fiabilité déduite.";
    if ("example" in result) result.example = "bpm.locationField({ value, onChange, geocoding: false, baseLayer: false })";
    result.studio.operationalContract = "local-supplied-place-v1";
  }
  if (item.name === "bpm.gps") {
    result.meaning = "Coordonnée GPS déjà fournie, affichée localement avec une précision déclarée.";
    if ("use" in result) result.use = "Relire un point fourni sans solliciter le capteur ni une permission.";
    if ("constraints" in result) result.constraints = "Aucune lecture GPS, permission, carte, tuile, suivi, serveur, provenance ou fiabilité déduite.";
    if ("example" in result) result.example = "bpm.gps({ providedLocation, allowGeolocation: false, showMap: false })";
    result.studio.operationalContract = "local-supplied-gps-v1";
  }
  if (item.name === "bpm.crud") {
    result.meaning = "Registre fourni, modifiable temporairement dans la vue.";
    if ("use" in result) result.use = "Essayer localement création, modification et suppression d’éléments fournis.";
    if ("constraints" in result) result.constraints = "Aucun endpoint, API, compte, serveur, réseau, base distante, synchronisation ou sauvegarde ; les mutations disparaissent avec la vue.";
    if ("example" in result) result.example = "bpm.crud({ mode: 'local', initialData, columns, fields })";
    result.studio.operationalContract = "local-ephemeral-crud-v1";
  }
  if (item.name === "bpm.chat") {
    result.meaning = "Démonstration locale qui restitue seulement des réponses fournies avec le projet.";
    if ("use" in result) result.use = "Essayer une petite conversation fermée sans exécuter de modèle.";
    if ("constraints" in result) result.constraints = "Aucun modèle, Ollama, API, serveur, réseau, compte, historique distant ou réponse inventée ; toute question inconnue produit une abstention.";
    if ("example" in result) result.example = "bpm.chat({ mode: 'demo', demoAnswers: reponsesFournies })";
    result.studio.operationalContract = "local-supplied-chat-demo-v1";
  }
  if (item.name === "bpm.routePlanner") {
    result.meaning = "Réorganisation locale d’arrêts fournis avec distances orthodromiques entre segments.";
    if ("use" in result) result.use = "Essayer l’ordre d’une liste de points déjà fournis.";
    if ("constraints" in result) result.constraints = "Aucun fond, graphe routier, optimisation, trafic, navigation, serveur, réseau ou fiabilité déduite.";
    if ("example" in result) result.example = "bpm.routePlanner({ stops, onReorder, baseLayer: false })";
    result.studio.operationalContract = "local-supplied-stop-order-v1";
  }
  if (item.name === "bpm.html") {
    result.meaning = "Bloc de contenu local limité à un petit sous-ensemble HTML inactif.";
    if ("use" in result) result.use = "Afficher titres, paragraphes, listes, citations et emphases déjà fournis.";
    if ("constraints" in result) result.constraints = "Aucun attribut, URL, script, style, formulaire, iframe, SVG ou contenu embarqué.";
    if ("example" in result) result.example = 'bpm.html({ html: "<p>Contenu local</p>" })';
    result.studio.operationalContract = "local-safe-html-v1";
  }
  if (item.name === "bpm.richTextEditor") {
    result.meaning = "Éditeur d’un brouillon enrichi conservé uniquement dans la vue.";
    if ("use" in result) result.use = "Mettre en forme un texte local avec titres, listes et emphases.";
    if ("constraints" in result) result.constraints = "Aucun lien, image, collage riche, sauvegarde, collaboration ou chargement distant.";
    if ("example" in result) result.example = "bpm.richTextEditor({ defaultHtml, onChange })";
    result.studio.operationalContract = "local-rich-draft-v1";
  }
  if (item.name === "bpm.emailComposer") {
    result.meaning = "Formulaire local de préparation d’un brouillon de message.";
    if ("use" in result) result.use = "Relire destinataire indicatif, objet et corps sans déclencher d’envoi.";
    if ("constraints" in result) result.constraints = "Aucun envoi, compte, SMTP, API, suivi, pièce jointe, modèle distant ou sauvegarde.";
    if ("example" in result) result.example = "bpm.emailComposer({ to, subject, body })";
    result.studio.operationalContract = "local-email-draft-v1";
  }
  if (item.name === "bpm.liveChart") {
    result.meaning = "Graphique local d’une série temporelle et d’un seuil déjà fournis.";
    if ("use" in result) result.use = "Explorer des mesures horodatées relativement à l’ouverture de la vue.";
    if ("constraints" in result) result.constraints = "Aucune connexion, collecte, prédiction, interprétation ou actualisation distante.";
    if ("example" in result) result.example = "bpm.liveChart({ data, bufferDuration, thresholds })";
    result.studio.operationalContract = "local-supplied-series-v1";
  }
  if (item.name === "bpm.flightMap") {
    result.meaning = "Carte aérienne hors ligne construite depuis des positions déjà fournies.";
    if ("use" in result) result.use = "Afficher et sélectionner des aéronefs sur une projection locale.";
    if ("constraints" in result) result.constraints = "Aucune API, géolocalisation, radar, trafic ou position en direct.";
    if ("example" in result) result.example = "bpm.flightMap({ flights })";
    result.studio.operationalContract = "local-supplied-flight-positions-v1";
  }
  if (item.name === "bpm.mapLayerControl") {
    result.meaning = "Contrôle local de visibilité, opacité et ordre de métadonnées de calques fournies.";
    if ("use" in result) result.use = "Essayer une pile de calques applicatifs sans afficher de carte.";
    if ("constraints" in result) result.constraints = "Aucun fond, rendu, téléchargement WMS, tuile, source distante ou actualisation.";
    if ("example" in result) result.example = "bpm.mapLayerControl({ layers, state, onChange })";
    result.studio.operationalContract = "local-layer-state-v1";
  }
  if (item.name === "bpm.chatInterface") {
    result.meaning = "Conversation locale construite depuis des messages fournis, avec ajout temporaire des saisies de l’utilisateur.";
    if ("use" in result) result.use = "Relire un échange embarqué et essayer la saisie dans la vue.";
    if ("constraints" in result) result.constraints = "Aucun modèle, API, serveur, compte, synchronisation, historique distant ou réponse inventée.";
    if ("example" in result) result.example = "bpm.chatInterface({ messages: messagesFournis, onSend: ajoutLocal })";
    result.studio.operationalContract = "local-supplied-conversation-v1";
  }
  if (item.name === "bpm.aiQueryBar") {
    result.meaning = "Barre de questions locale qui restitue uniquement les réponses fournies avec le projet.";
    if ("use" in result) result.use = "Interroger une petite table locale de questions et réponses déclarées.";
    if ("constraints" in result) result.constraints = "Aucune IA, API, recherche, base de données, inférence ou réponse inventée ; toute question inconnue produit une abstention.";
    if ("example" in result) result.example = "bpm.aiQueryBar({ suggestions, onQuery: rechercheLocale })";
    result.studio.operationalContract = "local-supplied-answers-v1";
  }
  if (item.name === "bpm.assistantPanel") {
    result.meaning = "Panneau de démonstration fermé au départ, avec quatre réponses statiques fournies.";
    if ("use" in result) result.use = "Présenter des réponses explicites à quatre questions fixes sans accès extérieur.";
    if ("constraints" in result) result.constraints = "Aucun modèle, API, serveur, streaming, outil, base de données ou autorisation distante.";
    if ("example" in result) result.example = "bpm.assistantPanel({ demoAnswers: reponsesFournies, demo: false })";
    result.studio.operationalContract = "local-supplied-assistant-answers-v1";
  }
  return result;
}
export function info(name) {
  const d = describe(name);
  if (!d || name !== d.name) throw Error("Nom bpm.* canonique requis.");
  return studioInfo(d);
}
// Exact Studio labels are first-class search terms. Never expand a substring
// of a longer request: the extra words may specify an unsupported service.
const labelKey = text => text.normalize("NFC").trim().toLowerCase().replace(/\s+/g," ");
const labelIndex = new Map();
for (const [name,type] of links) {
  const key=labelKey(kit[type][0]);
  labelIndex.set(key,labelIndex.has(key)?null:name);
}
export function find(query, target) {
  const result = rank(query,target);
  const name = typeof query==="string" && labelIndex.get(labelKey(query));
  if (!name || result.candidates[0]?.name===name) return result;
  const exact = rank(name,target).candidates[0];
  if (!exact || exact.name!==name) return result;
  // A conflicting suggestion or a previously unsupported phrase requires
  // confirmation. It is unsafe to silently turn a label into a capability.
  return {
    ...result,
    status:"ambiguous",
    candidates:[
      {...exact,reason:"Libellé exact du Studio. Confirmez le composant et ses limites."},
      ...result.candidates.filter(c=>c.name!==name),
    ].slice(0,5),
  };
}
function rank(query, target) {
  const r = select(query, { target, limit: 5 });
  // Document renderers cannot send, publish or control a printer. Do not
  // substitute an unrelated local control for the requested side effect.
  const text = String(query).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  // A live chart or a sample seat map cannot reserve inventory. Do not
  // let "real time" override a request for a transaction.
  const booking = /\b(?:reserv(?:er|ez|e|ation|ations)|book(?:ing|ings)?|reserve)\b/;
  const seats = /\b(?:sieges?|places?|billets?|vols?|seats?|tickets?|flights?|seatmap)\b/;
  const live = /\b(?:temps reel|en direct|live|real[ -]?time)\b/;
  if (seats.test(text) && booking.test(text.replace(/\b(?:sans|without|no)\s+(?:reservation|booking)\b/g,"")))
    return { ...r, status:"unmatched", candidates:[],
      limitation:"Une réservation demande un service de disponibilité et de confirmation. Le plan de sièges local est un exemple." };
  if (seats.test(text) && live.test(text) && /\b(?:horaires?|arrivees?|departs?|schedules?|arrivals?|departures?|disponibilites?|availability)\b/.test(text))
    return { ...r, status:"unmatched", candidates:[],
      limitation:"Les horaires et disponibilités en direct nécessitent une source externe." };
  if (/^(?:choisir|selectionner) (?:une|la) couleur (?:dans|sur) (?:une|la) palette$/.test(text)) {
    const choices=["bpm.swatchPicker","bpm.colorPicker"].map(name=>select(name,{target,limit:1}).candidates[0]).filter(Boolean);
    return { ...r, status:"ambiguous", candidates:choices.map(studioInfo) };
  }
  // A noun alone can point at an invoice template or an offline badge.
  // For these complete requests, ask about the task instead.
  const explicitTask = [
      [/^(?:(?:donne[- ]moi|afficher|ajouter|je veux) )?(?:un |le )?(?:selecteur|champ|choix) d['’]heure(?: pour (?:mon|un|le) rendez[- ]vous)?$/, "bpm.timeInput"],
      [/^(?:saisir|choisir|selectionner) (?:une |la )?(?:date|echeance) (?:de paiement|de reglement)(?: dans un calendrier)?$/, "bpm.dateInput"],
      [/^(?:afficher|lister|presenter) (?:des |les )?factures (?:restant a payer |impayees |echues )?(?:sous forme de|dans un|en) tableau$/, "bpm.table"],
      [/^(?:ouvrir|lire|visualiser|afficher) (?:un |le )?(?:fichier |document )?pdf (?:fourni |fourni localement |local )sans reseau$/, "bpm.pdfViewer"],
  ].find(([re])=>re.test(text.trim()));
  if (explicitTask) {
    const option=select(explicitTask[1],{target,limit:1}).candidates[0];
    if(option?.name===explicitTask[1])
      return { ...r, status:"ambiguous", candidates:[studioInfo(option)] };
  }
  const deniedRemote = /\b(server|serveur|remote|distant\w*|api|webhook|sync\w*|synchron\w*)\b/;
  const deniedTracking = /\b(analytics?|tracking|track\w*|suivi|mesur\w*|telemetr\w*|progression persist\w*)\b/;
  const negated = /\b(sans|without|no)\s+(?:analytics?|tracking|track\w*|suivi|mesur\w*|server|serveur|remote|distant\w*)\b/.test(text);
  const celestialNegated = /\b(sans|without|no)\s+(?:catalog\w*|mesur\w*|observ\w*|ephemer\w*|live|temps reel|real[ -]?time|server|serveur|remote|distant\w*)\b/.test(text);
  const plotlyNegated = /\b(sans|without|no)\s+(?:iframe|url|chargement|load\w*|remote|distant\w*|api|prevision\w*|forecast\w*|modele|model|ia|ai)\b/.test(text);
  const schedulerNegated = /\b(sans|without|no)\s+(?:compte|account|invit\w*|notif\w*|sync\w*|synchron\w*|persist\w*|server|serveur|remote|distant\w*)\b/.test(text);
  const skyNegated = /\b(sans|without|no)\s+(?:calcul\w* (?:du )?ciel|ciel visible|visible sky|catalog\w*|lieu|location|date|visibil\w*|ephemer\w*|position\w* courante\w*|current position|live|temps reel|real[ -]?time|remote|distant\w*)\b/.test(text);
  const contentNegated = /\b(sans|without|no)\s+(?:script\w*|iframe\w*|url\w*|lien\w*|link\w*|image\w*|envoi\w*|send\w*|smtp\w*|api\w*|suivi\w*|track\w*|piece\w* jointe\w*|attachment\w*|sauvegard\w*|persist\w*|collabor\w*|remote\w*|distant\w*)\b/.test(text);
  const suppliedLocal = /\b(fourn\w*|supplied|already provided|deja fourni\w*)\b/.test(text) &&
    /\b(local\w*|hors ligne|offline|sans|without|no)\b/.test(text);
  const localMapSafe = suppliedLocal && /\b(sans|without|no)\s+(?:fond|basemap|tuile\w*|tiles?|wms|gps|geolocal\w*|reseau|network|service\w*|source\w*|remote|distant\w*)\b/.test(text);
  const localPdfSafe = suppliedLocal && /\b(?:pdf|document)\b/.test(text) &&
    /\b(sans|without|no)\s+(?:telecharg\w*|download\w*|ocr|index\w*|recherch\w*|search\w*|analyse\w*|server|serveur|remote|distant\w*|reseau|network)\b/.test(text);
  const localAINegated = /\b(sans|without|no)\s+(?:modele|model|ia|ai|api|serveur|server|reseau|network|stream\w*|outil|tool|base de donnees|database)\b/.test(text);
  const liveRequested = /\b(capteur\w*|sensor\w*|connect\w*|brancher|collect\w*|stream\w*|websocket\w*|temps reel|real[ -]?time|en direct|live data|api|server|serveur|remote|distant\w*|predict\w*|prevision\w*|forecast\w*|modele|model|\bia\b|\bai\b)\b/.test(text);
  const plcNamed = /\bbpm\.plcconnector\b|\b(?:automate|plc|modbus|opc[ -]?ua|ethernet[ -]?ip|mqtt)\b/.test(text);
  const plcUnsafe = /\b(connect\w*|connexion|test(?:er)?|lire|lecture|read\w*|ecrire|écrire|write\w*|registre\w*|surveill\w*|monitor\w*|temps reel|real[ -]?time|en direct|broker|publ\w*|abonn\w*|subscribe\w*|transport)\b/.test(text);
  const plcNegated = /\b(sans|without|no)\s+(?:transport|test|connexion|connect\w*|lecture|read\w*|ecriture|écriture|write\w*|surveill\w*|monitor\w*|broker|publication|abonn\w*|reseau|network)\b/.test(text);
  const gpsNamed = /\bbpm\.gps\b|\b(?:position|coordonnee) gps\b/.test(text);
  const gpsSupplied = /\b(fourn\w*|supplied|deja fourni\w*|already provided|saisi\w*)\b/.test(text);
  const gpsUnsafe = /\b(position actuelle|current position|telephone|phone|permission|autorisation|capteur|sensor|openstreetmap|osm|tuile\w*|tiles?|carte|map|arriere-plan|background|suiv\w*|track\w*|serveur|server|envoy\w*|send\w*|certif\w*|fiable|reliable|precise|précise)\b/.test(text);
  const gpsNegated = /\b(sans|without|no)\s+(?:lecture|capteur|sensor|permission|autorisation|carte|map|tuile\w*|tiles?|reseau|network|geolocal\w*|suivi|tracking|serveur|server)\b/.test(text);
  const crudNamed = /\bbpm\.crud\b|\b(?:registre|tableau) crud\b|\bcrud local\b/.test(text);
  const crudUnsafe = /\b(endpoint|api|serveur|server|reseau|network|base de donnees|database|persist\w*|sauvegard\w*|save\w*|sync\w*|synchron\w*|compte|account|distant\w*|remote\w*)\b/.test(text);
  const crudNegated = /\b(sans|without|no)\s+(?:endpoint|api|serveur|server|reseau|network|base de donnees|database|persistance|sauvegarde|sync\w*|synchron\w*|compte|account|stockage|storage)\b/.test(text);
  const crudLocal = /\b(local\w*|temporaire\w*|ephemere\w*|éphémère\w*|brouillon\w*)\b/.test(text);
  const chatNamed = /\bbpm\.chat\b(?!interface)|\bdemonstration de chat\b|\bchat local\b/.test(text);
  const chatUnsafe = /\b(ollama|localhost|modele|model|\bia\b|\bai\b|api|serveur|server|reseau|network|distant\w*|remote\w*|compte|account|historique|gener\w*|inference|stream\w*)\b/.test(text);
  const chatNegated = /\b(sans|without|no)\s+(?:modele|model|ollama|ia|ai|api|serveur|server|reseau|network|compte|account|historique)\b/.test(text);
  if (crudNamed && crudUnsafe && !crudNegated)
    return { ...r, status: "unmatched", candidates: [] };
  if (chatNamed && chatUnsafe && !chatNegated)
    return { ...r, status: "unmatched", candidates: [] };
  // Check capabilities of the inferred component too. A user asking
  // for a feed or a phone fix need not mention the renderer by name.
  const inferred=r.candidates[0]?.name;
  if ((gpsNamed || inferred==="bpm.gps") &&
      ((gpsUnsafe && !(gpsSupplied && gpsNegated)) ||
       /\b(?:en continu|continuously|temps reel|real[ -]?time|en direct|live location)\b/.test(text)))
    return { ...r, status:"unmatched", candidates:[],
      limitation:"Le composant affiche des coordonnées fournies. Il ne lit pas le GPS du téléphone." };
  if (inferred==="bpm.liveChart" && (liveRequested || live.test(text) ||
      /\b(?:actualiser|recuperer|refresh|fetch|synchronis\w*|banque|bank|erp)\b/.test(text)) &&
      (!suppliedLocal || live.test(text) || /\b(?:depuis|brancher|websocket|mqtt|api)\b/.test(text)))
    return { ...r, status:"unmatched", candidates:[],
      limitation:"Le graphique utilise des relevés fournis. Une alimentation en direct nécessite une source externe." };
  if (plcNamed && plcUnsafe && !plcNegated)
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.altairchart\b/.test(text) || /\bgraphique altair\b/.test(text)) &&
      /\b(iframe|url|api|serveur|server|remote|distant\w*|transform\w*|expression\w*|signal\w*|plugin\w*|extension\w*|fetch\w*|telecharg\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.livechart\b/.test(text) || /\bgraphique (?:temporel|en direct|live)\b/.test(text)) &&
      liveRequested && !suppliedLocal)
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.mapview\b/.test(text) || /\bcarte locale\b/.test(text)) && !localMapSafe &&
      /\b(tuile\w*|tiles?|openstreetmap|internet|wms|gps|geolocal\w*|api|reseau|network|remote|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.cartographicmap\b/.test(text) || /\bcarte cartographique\b/.test(text)) && !localMapSafe &&
      /\b(wms|tuile\w*|tiles?|telecharg\w*|download\w*|url|api|source distante|remote)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.geofence\b/.test(text) || /\b(?:editeur|edition) local\w* de zones?\b/.test(text)) && !localMapSafe &&
      /\b(gps|geolocal\w*|arriere-plan|background|surveill\w*|track\w*|alerte\w*|serveur|server|api|remote|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  const flightOffline = /\b(hors ligne|offline)\b/.test(text) && /\b(fourn\w*|supplied)\b/.test(text);
  if ((/\bbpm\.flightmap\b/.test(text) || /\bcarte de vols?\b/.test(text)) && !flightOffline &&
      /\b(api|radar|trafic|traffic|temps reel|real[ -]?time|en direct|live|telecharg\w*|download\w*|gps|geolocal\w*|remote|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  const layerLocal = /\b(local\w*|fourn\w*|supplied)\b/.test(text) &&
    /\b(sans|without|no)\b/.test(text);
  if ((/\bbpm\.maplayercontrol\b/.test(text) || /\b(?:pile|controle) de calques?\b/.test(text)) && !layerLocal &&
      /\b(wms|tuile\w*|tiles?|telecharg\w*|download\w*|fetch\w*|api|actualis\w*|update\w*|en ligne|online|remote|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.chatinterface\b/.test(text) || /\bconversation locale\b/.test(text)) &&
      !localAINegated &&
      /\b(modele|model|\bia\b|\bai\b|api|serveur|server|distant\w*|remote|envoy\w*|send\w*|sync\w*|synchron\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.aiquerybar\b/.test(text) || /\bbarre de questions? locale\b/.test(text)) &&
      !localAINegated &&
      /\b(modele|model|\bia\b|\bai\b|api|recherch\w*|search\w*|base de donnees|database|invent\w*|serveur|server|distant\w*|remote)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.assistantpanel\b/.test(text) || /\bpanneau assistant\b/.test(text)) &&
      !localAINegated &&
      /\b(modele|model|\bia\b|\bai\b|api|stream\w*|serveur|server|outil|tool|base de donnees|database|distant\w*|remote)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.html\b/.test(text) || /\bbloc html\b/.test(text)) && !contentNegated &&
      /\b(script\w*|iframe\w*|url\w*|remote\w*|distant\w*|fetch\w*|api\w*|formulaire\w*|form\w*|svg\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.richtexteditor\b/.test(text) || /\bediteur riche\b/.test(text)) && !contentNegated &&
      /\b(lien\w*|link\w*|image\w*|upload\w*|cloud\w*|sauvegard\w*|persist\w*|collabor\w*|remote\w*|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.emailcomposer\b/.test(text) || /\bcomposeur d.?email\b/.test(text)) && !contentNegated &&
      /\b(envoy\w*|send\w*|smtp\w*|api\w*|track\w*|suivi\w*|ouverture\w*|piece\w* jointe\w*|attachment\w*|compte\w*|account\w*|sauvegard\w*|persist\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  const safeContentName = contentNegated && (
    /\bbloc html local\b/.test(text) ? "bpm.html" :
      /\bbrouillon de texte enrichi local\b/.test(text) ? "bpm.richTextEditor" :
        /\bbrouillon d.?email local\b/.test(text) ? "bpm.emailComposer" : null
  );
  if (safeContentName) {
    const option = select(safeContentName, { target, limit: 1 }).candidates[0];
    r.status = "suggested";
    r.candidates = option ? [option] : [];
  }
  const safeOperationName =
    plcNamed && /\b(?:brouillon|fiche|parametres?|configuration)\b/.test(text) && /\b(local\w*|fourn\w*|supplied)\b/.test(text) && plcNegated ? "bpm.plcConnector" :
    crudNamed && crudLocal && crudNegated ? "bpm.crud" :
    gpsNamed && gpsSupplied && gpsNegated ? "bpm.gps" :
    suppliedLocal && /\bgraphique altair local\b/.test(text) && /\b(?:barres?|ligne|points?)\b/.test(text) && /\bsans (?:reseau|network)\b/.test(text) ? "bpm.altairChart" :
    localPdfSafe && /\blecteur pdf local\b/.test(text) && /\b(?:document|pdf)\b/.test(text) ? "bpm.pdfViewer" :
      localMapSafe && /\bcarte locale simple\b/.test(text) && /\bcoordonnees?\b/.test(text) && !/\bmarqueur\w*|polygone\w*/.test(text) ? "bpm.map" :
    localMapSafe && /\bcarte locale\b/.test(text) && /\bmarqueur\w*|polygone\w*/.test(text) ? "bpm.mapView" :
      localMapSafe && /\bcarte cartographique\b/.test(text) ? "bpm.cartographicMap" :
        localMapSafe && /\b(?:editeur|edition) local\w* de zones?\b/.test(text) ? "bpm.geofence" :
          suppliedLocal && /\bchamp de lieu local\b/.test(text) && /\b(?:coordonnees?|contour)\b/.test(text) ? "bpm.locationField" :
            suppliedLocal && /\bordre local d.?arrets?\b/.test(text) && /\bdistance orthodromique\b/.test(text) ? "bpm.routePlanner" :
    suppliedLocal && /\bgraphique temporel local\b/.test(text) ? "bpm.liveChart" :
      flightOffline && /\bcarte de vols?\b/.test(text) ? "bpm.flightMap" :
        layerLocal && /\b(?:pile|controle) de calques?\b/.test(text) ? "bpm.mapLayerControl" : null;
  if (safeOperationName) {
    const option = select(safeOperationName, { target, limit: 1 }).candidates[0];
    r.status = "suggested";
    r.candidates = option ? [option] : [];
  }
  const safeAIName =
    chatNamed && /\b(demonstration|demo)\b/.test(text) && /\b(fourn\w*|supplied)\b/.test(text) && chatNegated ? "bpm.chat" :
    suppliedLocal && /\bconversation locale\b/.test(text) ? "bpm.chatInterface" :
      suppliedLocal && /\bbarre de questions? locale\b/.test(text) ? "bpm.aiQueryBar" :
        suppliedLocal && /\bpanneau assistant de demonstration\b/.test(text) ? "bpm.assistantPanel" : null;
  if (safeAIName) {
    const option = select(safeAIName, { target, limit: 1 }).candidates[0];
    r.status = "suggested";
    r.candidates = option ? [option] : [];
  }
  if (/\bcalculer\b.*\bitineraire\b|\bitineraire\b.*\btrafic\b/.test(text)) {
    const option = select("bpm.routePlanner", { target, limit: 1 }).candidates[0];
    r.status = "suggested";
    r.candidates = option ? [option] : [];
  }
  if ((/\bbpm\.plotlychart\b/.test(text) || /\bplotly\b/.test(text)) && !plotlyNegated &&
      /\b(iframe|url|charg\w*|load\w*|fetch\w*|api|server|serveur|remote|distant\w*|prevision\w*|forecast\w*|predict\w*|modele|model|ia|ai|inference)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.scheduler\b/.test(text) || /\b(agenda|scheduler|calendrier)\b/.test(text)) && !schedulerNegated &&
      /\b(compte|account|invit\w*|notif\w*|sync\w*|synchron\w*|persist\w*|sauvegard\w*|server|serveur|remote|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (/\bbpm\.scheduler\b/.test(text) && /\b(date\w* invalide\w*|invalid date\w*|corrig\w* automatiquement|auto(?:matic)?(?:ally)? correct)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.skymap\b/.test(text) || /\b(carte equatoriale|sky map)\b/.test(text)) && !skyNegated &&
      /\b(ciel visible|visible sky|ce soir|tonight|depuis [a-z]|from [a-z]|catalog\w*|actualis\w*|lieu|location|datee?s?|dated|visibil\w*|ephemer\w*|position\w* courante\w*|current position|live|temps reel|real[ -]?time|api|server|serveur|remote|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (!celestialNegated && /\b(?:bpm\.galaxyview|galax\w*)\b/.test(text) &&
      /\b(catalog\w*|mesur\w*|observ\w*|live|direct|real[ -]?time|temps reel|api|server|serveur|remote|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (!celestialNegated && /\b(?:bpm\.orbitalsystem|orbital system|systeme orbital|orbites? personnalisees?)\b/.test(text) &&
      /\b(ephemer\w*|datee?s?|dated|exact\w*|astronom\w*|observ\w*|live|real[ -]?time|temps reel|telemetr\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (!celestialNegated && /\b(?:bpm\.solarsystem|solar system|systeme solaire)\b/.test(text) &&
      /\b(ephemer\w*|datee?s?|dated|exact\w*|observ\w*|live|real[ -]?time|temps reel|position\w* (?:reelles?|exactes?))\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (/\bbpm\.page\b/.test(text) && !/\bbpm\.pagelayout\b/.test(text) &&
      /\b(publi\w*|deploy\w*|deploi\w*|internet|online|en ligne|route|redirect\w*|html|script)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.pagelayout\b/.test(text) || /\b(application shell|app shell)\b/.test(text)) &&
      (/\b(route|redirect\w*|url|navigation externe|external navigation)\b/.test(text) || deniedRemote.test(text)))
    return { ...r, status: "unmatched", candidates: [] };
  if ((/\bbpm\.tour\b/.test(text) || /\b(visite guidee|guided tour)\b/.test(text)) &&
      !negated && (deniedTracking.test(text) || deniedRemote.test(text)))
    return { ...r, status: "unmatched", candidates: [] };
  if (/\b(command\w*|commande\w*|palette)\b/.test(text) &&
      /\b(systeme|system|shell|terminal|process\w*|execute\w*|lancer|launch|script|api|navigation|route|redirect\w*|autorisation|permission|metier|business|server|serveur|remote|distant\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (/\b(prevision\w*|prediction\w*|predict\w*|forecast\w*|modele|model)\b/.test(text) &&
      /\b(ia|ai|modele|model|entrain\w*|train\w*|inference|calculer|compute|generer|generate|produire|create|creer|live|direct|temps reel|stream\w*|api|server|serveur|telecharg\w*|download)\b/.test(text) &&
      !/\b(deja|already|fourn\w*|supplied|precalcul\w*|precomputed|sans (?:modele|ia|ai)|without (?:model|ai))\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (/\b(facture\w*|invoice\w*)\b/.test(text) &&
      /\b(legal\w*|juridique|conforme|compliance|comptable|accounting|emettre|emission|issue|envoy\w*|send|email|mail|paiement|payment|prelev\w*|debit\w*|encaisser|sign\w*|archiv\w*|e-?factur\w*)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (/\b(theme|apparence|mode (?:clair|sombre))\b/.test(text) &&
      /\b(account|compte|sync\w*|synchron\w*|server|serveur|remote|distant\w*|cross[ -]?device|across devices|appareils?|mobile|cloud)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (/\b(adresse|address)\b/.test(text) &&
      /\b(autocomplete\w*|autocomplet\w*|suggest\w*|geocod\w*|nominatim|api|server|serveur|remote|distant\w*|online|en ligne|send|envoy\w*|submit|sauvegard\w*|persist\w*)\b/.test(text) &&
      !/\b(sans|without|no) (?:autocomplete\w*|autocomplet\w*|suggest\w*|geocod\w*|api|server|serveur|remote|reseau|network)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (/\b(a4|rapports?|reports?|print layout|feuille|sheet)\b/.test(text) &&
      /\b(printer|imprimante|copies|queue|publier|publish|public|intranet|portail|portal|inbox|recevoir|envoyer|send|email|mail|piece jointe)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  // A drawing exercise cannot fulfill a request to capture a signature.
  if (r.candidates[0]?.name === "bpm.signaturePad" && query !== "bpm.signaturePad") {
    const [option, ...rest] = r.candidates;
    return {
      ...r, status: "ambiguous",
      candidates: [{ ...option, reason: "Dessin temporaire uniquement. Aucun enregistrement ni signature. Confirmer avec bpm.signaturePad." }, ...rest]
        .map(studioInfo),
    };
  }
  // The registry also describes the application's sync queue. This export only
  // reads navigator.onLine. Require confirmation before selecting it by intent.
  if (r.candidates[0]?.name === "bpm.offlineIndicator" && query !== "bpm.offlineIndicator") {
    const [option, ...rest] = r.candidates;
    return {
      ...r,
      status: "ambiguous",
      candidates: [{ ...option, reason: "Signal du navigateur uniquement. Aucun test serveur, accès à la file ou envoi. Confirmer avec bpm.offlineIndicator." }, ...rest]
        .map(studioInfo),
    };
  }
  if (r.candidates[0]?.name === "bpm.nfcBadge" && query !== "bpm.nfcBadge") {
    const [option, ...rest] = r.candidates;
    return {
      ...r,
      status: "ambiguous",
      candidates: [{ ...option, reason: "Statut déclaré uniquement. Aucun accès au matériel, aucune lecture ni écriture NFC. Confirmer avec bpm.nfcBadge." }, ...rest]
        .map(studioInfo),
    };
  }
  if (r.candidates[0]?.name === "bpm.theme" &&
      /\b(account|compte|sync\w*|synchron\w*|server|serveur|remote|distant\w*|cross[ -]?device|appareils?|mobile|cloud)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  if (["bpm.fab", "bpm.toast"].includes(r.candidates[0]?.name) &&
      query !== r.candidates[0].name) {
    const [option, ...rest] = r.candidates;
    const limitation = option.name === "bpm.fab"
      ? "Démonstration locale uniquement. Aucun effet métier. Confirmer avec bpm.fab."
      : "Affichage local uniquement. Aucune livraison ni historique. Confirmer avec bpm.toast.";
    return {
      ...r,
      status: "ambiguous",
      candidates: [{ ...option, reason: limitation }, ...rest].map(studioInfo),
    };
  }
  if (["bpm.addressInput", "bpm.notificationCenter", "bpm.filePreview"].includes(r.candidates[0]?.name) &&
      query !== r.candidates[0].name) {
    const [option, ...rest] = r.candidates;
    const limitation = option.name === "bpm.addressInput"
      ? "Saisie locale uniquement. Aucun géocodage, suggestion, envoi ou sauvegarde. Confirmer avec bpm.addressInput."
      : option.name === "bpm.notificationCenter"
        ? "Liste locale uniquement. Aucun push, compte, synchronisation ou historique distant. Confirmer avec bpm.notificationCenter."
        : "Texte embarqué uniquement. Aucun chemin, URL, PDF, image ou chargement distant. Confirmer avec bpm.filePreview.";
    return {
      ...r,
      status: "ambiguous",
      candidates: [{ ...option, reason: limitation }, ...rest].map(studioInfo),
    };
  }
  if (["bpm.commandPalette", "bpm.predictiveChart", "bpm.invoiceTemplate"].includes(r.candidates[0]?.name) &&
      query !== r.candidates[0].name) {
    const [option, ...rest] = r.candidates;
    const limitation = option.name === "bpm.commandPalette"
      ? "Sélection locale uniquement. Aucune commande système, navigation, API ou action métier. Confirmer avec bpm.commandPalette."
      : option.name === "bpm.predictiveChart"
        ? "Valeurs déjà calculées uniquement. Aucun modèle, apprentissage, inférence, jugement ou flux en direct. Confirmer avec bpm.predictiveChart."
        : "Brouillon arithmétique local uniquement. Aucune conformité, émission, transmission ou comptabilisation. Confirmer avec bpm.invoiceTemplate.";
    return {
      ...r,
      status: "ambiguous",
      candidates: [{ ...option, reason: limitation }, ...rest].map(studioInfo),
    };
  }
  // These selectors only change local text. Withhold ambiguous or external actions.
  if (["bpm.topNav", "bpm.contextMenu"].includes(r.candidates[0]?.name) &&
      (/\b(ou|or)\b/i.test(String(query).normalize()) ||
       /\b(links?|liens?|url|https?|extern\w*|tabs?|onglets?|redirect\w*|routage|routing|server|serveur|remote|api|sync\w*|delete\w*|supprim\w*|copy|copier|clipboard|presse-papiers|send|envoy\w*|e-?mail|publish\w*|publi\w*)\b/.test(text)))
    return { ...r, status: "unmatched", candidates: [] };
  // A local draft or thread cannot publish, persist, identify a user or invoke a model.
  if (["bpm.commentThread", "bpm.promptInput", "bpm.streamingText"].includes(r.candidates[0]?.name) &&
      /\b(ou|or|publi\w*|post|synchron\w*|sync|server|serveur|remote|send|envoy\w*|partag\w*|share|account|compte|keep|restart|reload|persist\w*|sauvegard\w*|enregistr\w*|generat\w*|generer|inference|api|webhook|mod[eè]le|model|tokens?|appeler|call)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  // These two controls only change local view state. A topical match is
  // insufficient when the caller requests a service or offers alternatives.
  if (["bpm.alarmPanel", "bpm.modelSelector"].includes(r.candidates[0]?.name) &&
      /\b(ou|or|serveur|server|remote|distant\w*|sms|email|mail|notifications?|envoi\w*|envoy\w*|send|push|webhook|api|synchron\w*|inference|generer?|generate|execute\w*|appeler|invoke|factur\w*|billing)\b/.test(text))
    return { ...r, status: "unmatched", candidates: [] };
  // These render supplied snapshots. No sensor, stream or live data binding.
  if (["bpm.aircraftMarker", "bpm.flightInstruments", "bpm.flightProfile"].includes(r.candidates[0]?.name)) {
    const words = String(query).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    if (/\b(live|real[ -]?time|temps reel|en direct|stream\w*|websocket\w*|gps|telemetr\w*|capteurs?|sensors?|connect\w*|brancher|synchron\w*|flux|mqtt)\b/.test(words))
      return { ...r, status: "unmatched", candidates: [] };
  }
  // Missing context is a request for a human decision, never permission to substitute a control.
  if (["unmatched", "ambiguous"].includes(r.status)) {
    const words = String(query)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const possible = [
      [/^(?:comparer|confronter) (?:les? |des? )?(?:ventes|charges|depenses|resultats?|realise)(?: realisee?s?)? (?:au|avec le) budget$/, "bpm.comparison"],
      [/^(?:afficher|visualiser|suivre) (?:le |un )?taux (?:de realisation|de progression|d['’]avancement)$/, "bpm.progress"],
      [/^(?:creer |afficher )?(?:une |la )?liste de controle(?: avant (?:le |un )?(?:depart|demarrage|montage|envoi))?$/, "bpm.checklist"],
      [/^(?:afficher |consulter )?(?:les )?horaires (?:des |de )vols?(?: fournis)?$/, "bpm.airportBoard"],
      [/^(?:afficher|suivre|tracer|visualiser) (?:une |la )?serie (?:chronologique|temporelle)$/, "bpm.lineChart"],
      [
        /^(?:reveler|montrer|afficher|devoiler) (?:la |une )?correction(?: apres (?:reflexion|la question|la reponse|un essai))?$/,
        "bpm.reviewCard",
      ],
      [
        /^(?:visualiser|montrer|suivre|tracer) (?:la |une )?(?:derive|variation|tendance) (?:au fil du temps|sur la semaine|jour par jour)$/,
        "bpm.lineChart",
      ],
      [
        /^(?:comparer|observer|examiner) (?:le )?(?:dessin|trace|rendu) (?:de |des )?(?:deux |plusieurs )?(?:caracteres|lettres|glyphes)$/,
        "bpm.fontSpecimen",
      ],
    ].find(([re]) => re.test(words));
    if (possible) {
      const option = select(possible[1], { target, limit: 1 }).candidates[0];
      r.status = "ambiguous";
      r.candidates = [
        { ...option, reason: "Piste à confirmer selon le contexte." },
        ...r.candidates.filter((c) => c.name !== option.name),
      ].slice(0, 5);
    }
  }
  return {
    ...r,
    candidates: r.candidates.map(studioInfo),
  };
}
const pdfCapabilities = "url|telecharg\\w*|download\\w*|fetch\\w*|serveur|server|remote|distant\\w*|ocr|extraire?\\w*|extract\\w*|index\\w*|recherch\\w*|search\\w*|analys\\w*";
const mapCapabilities = "openstreetmap|osm|tuile\\w*|tiles?|trafic|traffic|temps reel|real[ -]?time|en direct|live|suiv\\w*|track\\w*|gps|geolocal\\w*|geocod\\w*|rout\\w*|itineraire\\w*";
const chatCapabilities = "en direct|live|conseiller|humain|human|ollama|localhost|modele|model|api|serveur|server|sync\\w*|synchron\\w*|compte|account|historique|gener\\w*|inference";

const routeServices =
  "(?:eviter|contourner) (?:les? )?(?:bouchons?|embouteillages?)|" +
  "(?:avoid(?:ing)?|bypass(?:ing)?) (?:the )?(?:congestion|gridlock|traffic jams?)|" +
  "(?:itineraire|trajet|service) routier\\w*|road routing|trafic (?:en direct|en temps reel)|" +
  "(?:live|real[ -]?time) traffic|routier\\w*|routag\\w*|road|routing|" +
  "optimis\\w*|optimiz\\w*|trafic|traffic|navigation|temps reel|real[ -]?time|en direct|live";

const straightLineRoute = /\b(?:itineraire|trajet|distance|route|path)\s+(?:a vol d['’]oiseau|as the crow flies)\b/g;
export const ROUTE_SERVICE_UNAVAILABLE = "route-service-unavailable";

function requestsCapability(words, capabilities, otherExclusions) {
  const term = `(?:${capabilities}|${otherExclusions})\\b`;
  // A denial covers the named item and an explicit "ni/nor" list. An
  // affirmative request elsewhere in the sentence still needs integration.
  const denied = new RegExp(
    `\\b(?:sans|without|no)\\s+${term}(?:(?:\\s*,\\s*${term})*(?:\\s*,?\\s+(?:ni|nor)\\s+${term})+)?`,
    "g",
  );
  return new RegExp(`\\b(?:${capabilities})\\b`).test(words.replace(denied, " "));
}

// No local component can perform an external action. Check the requested
// operation independently of the component the search engine happens to rank.
// Keep named controls, negated requirements and component-specific diagnostics.
function externalAction(words) {
  const clean=words.replace(/\bbpm\.\w+\b/g," ");
  const denied="connexion|reseau|network|serveur|server|api|collecte|lecture|capteur|sensor|permission|tracking|suivi";
  if (requestsCapability(clean,
      "envoi(?:s)?|envoy\\w*|send(?:ing)?|expedi\\w*|transmett\\w*|smtp|webhook|publier|publish(?:ing)?",denied))
    return "L’envoi ou la publication demande un service externe. Le rendu local ne transmet rien.";
  if (requestsCapability(clean,
      "(?:(?:trafic|flux|donnees?|mesures?) (?:en )?)?(?:temps reel|en direct)|real[ -]?time|live data|websocket\\w*|depuis (?:le |un |mon )?(?:serveur|cloud|erp)|from (?:a |the )?(?:server|cloud|erp)",denied))
    return "La lecture d’une source distante ou en direct demande une intégration. Studio peut représenter des données déjà fournies.";
  if (requestsCapability(clean,
      "(?:(?:eviter|contourner) (?:les? )?|(?:tenir|tenant) compte des? )" +
      "(?:bouchons?|embouteillages?)|(?:avoid|bypass) (?:the )?traffic jams?|" +
      "trafic routier|road traffic|road routing|itineraire routier",denied))
    return "Les temps de trajet et le trafic nécessitent un service de routage.";
}
// A gauge has a supplied reading and a ceiling. Color thresholds and live
// acquisition require separate integration. Match explicit requests only.
function gaugeRequirement(words) {
  const limits = /\b(?:warningabove|criticalabove|seuils?(?:\s+(?:critiques?|d[’']alerte|de couleur))?|(?:(?:colou?r(?:ed)?|alarm|warning|critical)\s+)?thresholds?|(?:flux\s+en\s+)?temps reel|real[ -]?time|en direct)\b/g;
  let ambiguous = false;
  for (const match of words.matchAll(limits)) {
    const prefix = words.slice(0, match.index);
    if (/\b(?:sans|without|no|ni|nor)(?:\s+(?:aucun|aucune|de|les?|des))?\s+$/.test(prefix))
      continue;
    if (/^(?:seuils?|thresholds?)$/.test(match[0])) {
      ambiguous = true;
      continue;
    }
    return {
      action: "integrate",
      limitation: /temps reel|real[ -]?time|en direct/.test(match[0])
        ? "Studio attend une mesure fournie. L’acquisition en direct demande une intégration."
        : "Studio ne configure pas les seuils d’alerte ou de couleur de la jauge. Leur rendu demande une intégration.",
    };
  }
  if (ambiguous) return {
    action: "review",
    limitation: "Précisez le maximum de l’échelle ou un seuil d’alerte distinct.",
  };
}

export function plan(intents, target) {
  if (!Array.isArray(intents) || !intents.length || intents.length > 12)
    throw Error("Une à douze intentions attendues.");
  const steps = intents.map((query) => {
    const r = find(query, target),
      top = r.candidates[0];
    const words = String(query).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const pdfGap = top?.name === "bpm.pdfViewer" &&
      requestsCapability(words, pdfCapabilities, "reseau|network");
    const mapGap = top?.name === "bpm.map" &&
      requestsCapability(words, mapCapabilities, "fond|basemap|reseau|network");
    const chatGap = top?.name === "bpm.chat" &&
      requestsCapability(words, chatCapabilities, "ia|ai|reseau|network");
    const routeGap = top?.name === "bpm.routePlanner" && requestsCapability(
      // A qualified local phrase does not also qualify a separate route request.
      words.replace(straightLineRoute, "."),
      /\b(orthodromique|great[ -]?circle)\b/.test(words)
        ? routeServices
        : `${routeServices}|route|itineraire`,
      "reseau|network",
    );
    const gauge = top?.name === "bpm.liveGauge" && r.status !== "ambiguous"
      ? gaugeRequirement(words) : undefined;
    const capabilityGap = pdfGap || mapGap ||
      chatGap || routeGap ||
      (top?.name === "bpm.mapLayerControl" && /\bitineraire\b/.test(words)) ||
      (top?.name === "bpm.locationField" && /\b(gps|geolocal\w*|arriere-plan|background|suiv\w*|track\w*)\b/.test(words));
    const action = gauge?.action ?? (!top
      ? "unmatched"
      : capabilityGap
        ? "integrate"
      : r.status === "ambiguous" ||
          (top.review === "needs-curation" && !top.studio.operationalContract)
        ? "review"
        : !top.studio.insertable
          ? "integrate"
          : top.studio.sampleOnly
            ? "sample"
            : "ready");
    const external = action==="ready" ? externalAction(words) : undefined;
    if (external) return { query, action:"integrate", status:"unmatched", candidates:[], limitation:external };
    return {
      query,
      action,
      ...(routeGap && { reason: ROUTE_SERVICE_UNAVAILABLE }),
      ...(gauge ? { limitation: gauge.limitation } : r.limitation ? { limitation:r.limitation } : {}),
      status: r.status,
      candidates: r.candidates.slice(0, 3),
    };
  });
  return {
    target,
    version,
    steps,
    components: steps.every((x) => x.action === "ready")
      ? steps.map((x) => ({ name: x.candidates[0].name }))
      : null,
  };
}
export function compose({ target, title, components }) {
  if (
    typeof target !== "string" ||
    !Object.hasOwn(targets, target) ||
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 60 ||
    !Array.isArray(components) ||
    !components.length ||
    components.length > 58
  )
    throw Error(
      "Vérifiez le support, le titre (1 à 60 caractères) et la liste (1 à 58 composants).",
    );
  const p = blank(target, sample(target));
  p.name = p.pages[0].blocks[1].title = title.trim();
  for (const item of components) {
    if (
      !object(item) ||
      Object.keys(item).some((k) => !["name", "fields"].includes(k))
    )
      throw Error("Nom et champs attendus.");
    const { name, fields = {} } = item,
      b = info(name).studio;
    if (!b.insertable) throw Error(name + " · intégration React requise.");
    if (
      !object(fields) ||
      Object.entries(fields).some(
        ([k, v]) => !Object.hasOwn(b.fields, k) || typeof v !== "string",
      )
    )
      throw Error(name + " · champs Studio inconnus ou non textuels.");
    if (name === "bpm.crud" && Object.keys(fields).length && Object.keys(b.fields).some(k => !Object.hasOwn(fields, k)))
      throw Error(name + " · Fournir tous les champs ou conserver l’exemple complet.");
    if (["bpm.gps", "bpm.aircraftMarker", "bpm.flightInstruments", "bpm.printLayout", "bpm.reportPage", "bpm.alarmPanel", "bpm.modelSelector", "bpm.commentThread", "bpm.promptInput", "bpm.topNav", "bpm.contextMenu", "bpm.offlineIndicator", "bpm.signaturePad", "bpm.addressInput", "bpm.notificationCenter", "bpm.filePreview", "bpm.commandPalette", "bpm.predictiveChart", "bpm.invoiceTemplate", "bpm.page", "bpm.pageLayout", "bpm.tour", "bpm.html", "bpm.richTextEditor", "bpm.emailComposer", "bpm.pdfViewer", "bpm.map", "bpm.mapView", "bpm.cartographicMap", "bpm.geofence", "bpm.locationField", "bpm.routePlanner", "bpm.liveChart", "bpm.flightMap", "bpm.mapLayerControl", "bpm.chat", "bpm.chatInterface", "bpm.aiQueryBar", "bpm.assistantPanel", "bpm.altairChart"].includes(name) &&
        Object.keys(fields).length && Object.keys(b.fields).some(k => !Object.hasOwn(fields, k)))
      throw Error(name + " · Fournir tous les champs ou conserver l’exemple complet.");
    if (name === "bpm.metric" && fields.direction && fields.direction !== "none" &&
        ["title", "value", "unit"].some(k => !fields[k]?.trim()))
      throw Error(metricHint);
    if (name === "bpm.lineChart" && fields.direction && fields.direction !== "none" &&
        ["axis", "title", "lines", "unit"].some(k => !fields[k]?.trim()))
      throw Error("Courbe · préciser l’axe, le titre, les points et l’unité avant toute comparaison.");
    if (name === "bpm.progress" && fields.direction && fields.direction !== "none" &&
        ["title", "value", "reference"].some(k => !fields[k]?.trim()))
      throw Error("Progression · préciser le titre, le relevé et le maximum avant toute comparaison.");
    if (["bpm.audio", "bpm.video"].includes(name) &&
        Object.hasOwn(fields, "media") && !fields.alt?.trim())
      throw Error(name + " · décrire le nouveau média dans alt.");
    if (name === "bpm.image" && Object.hasOwn(fields, "image") && !fields.alt?.trim())
      throw Error("bpm.image · décrire la nouvelle image dans alt.");
    p.pages[0].blocks.push(block(b.type, fields));
  }
  const errors = auditProduct(validate(p));
  if (errors.length) throw Error(errors.map((e) => e.msg).join(" · "));
  return p;
}

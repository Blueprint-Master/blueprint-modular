// Positive, human-authored retrieval terms only. Negative guidance stays out of the index.
export const vocabulary = `
metric|indicateur clé|kpi|chiffre affaires|écart objectif|valeur cible|valeur variation|key figure|single metric|revenue delta|valeur delta
table|tableau triable|tableau données|trier colonnes|liste triable|tableau commandes|sortable table|sort rows|data table|trier tableau|colonnes triables|table with sorting
title|titre principal|main heading|page title
title1|titre niveau 1|h1|heading level 1
title2|titre niveau 2|sous titre|h2|heading level 2
title3|titre niveau 3|h3|heading level 3
title4|titre niveau 4|h4|heading level 4
text|texte courant|paragraphe|texte simple|body copy|paragraph
caption|légende image|texte secondaire|note discrète|image caption
badge|pastille statut|badge statut|étiquette état|status badge
progress|barre progression|pourcentage avancement|progress bar
skeleton|chargement squelette|contenu fantôme|loading skeleton|skeleton loader
jsonViewer|visualiser json|lire json|arbre json|inspect json|json viewer
avatar|photo profil|portrait utilisateur|profile picture
panel|panneau information|info panel
tabs|onglets|changer panneau|tabbed navigation|tab bar|changer onglet|passer onglet|navigation onglets
expander|bloc repliable|déplier détail|collapsible section
accordion|accordéon|faq|sections repliables|questions fréquentes|expandable sections
card|carte contenu|fiche visuelle|content card
highlightBox|mise en avant|encart numéroté|highlight box
divider|séparateur horizontal|ligne séparation|horizontal divider
grid|grille adaptative|grille responsive|responsive grid
column|colonnes mise page|multi colonnes|column layout
emptyState|aucun résultat|état vide|aucune donnée|liste vide|no results|empty state|empty list
container|grouper contenu|conteneur|content container
empty|message vide minimal|minimal placeholder
popover|bulle interactive|panneau flottant|click popover
button|bouton principal|bouton action|valider formulaire|primary button|submit button
theme|mode sombre|thème clair|thème sombre|changer thème|dark mode|light dark|theme switch
selectbox|liste déroulante|menu déroulant|sélecteur déroulant|dropdown|select box|menu déroulant formulaire|dropdown list
numberInput|nombre décimal|saisie numérique|saisir montant|numeric input|decimal number|enter amount|saisir prix|entrer prix|saisir nombre|entrer montant|enter a price|price input
input|champ texte|saisir nom|texte court|text field|single line
textarea|texte multiligne|plusieurs lignes|commentaire long|multiline|long text|saisir commentaire|write comment
checkbox|case cocher|consentement|accepter conditions|checkbox|accept terms
radioGroup|boutons radio|choix unique|groupe radio|radio buttons|radio group
slider|curseur|glissière|régler volume|range slider|volume control
dateInput|choisir date|date unique|saisie date|date picker|single date|date échéance|sélectionner date|renseigner date|due date|pick date
dateRangePicker|plage dates|intervalle dates|période début fin|deux dates|date range|start end date|dates séjour|date arrivée départ|période deux dates|début fin séjour|sélectionner période|range of dates
timeInput|choisir heure|saisie heure|saisir horaire|time picker|enter time|régler heure|heure départ|choisir horaire|set time|saisir heure
rating|notation étoiles|note étoiles|noter étoiles|star rating|évaluer étoiles
fileUploader|joindre fichier|déposer fichier|importer fichier|joindre document|téléverser|file upload|upload attachments|drag drop files
colorPicker|couleur libre|couleur personnalisée|choisir couleur|roue chromatique|color picker|custom colour|choisir teinte libre
chip|jeton filtre|pastille filtre|filter chip
message|bandeau information|bandeau erreur|inline message|inline alert
spinner|roue chargement|attente tournante|loading spinner
loadingBar|barre chargement|chargement indéterminé|loading bar
tooltip|infobulle|info bulle|aide survol|hover hint
statusBox|encadré statut|boîte statut|status box
anomalyAlert|anomalie|alerte écart|écart attendu réel|anomaly detection|anomaly alert|écart anormal|signaler anomalie
breadcrumb|fil ariane|chemin navigation|breadcrumb trail
stepper|étapes numérotées|indicateur étapes|step indicator
audio|lecteur audio|écouter musique|audio player|play sound
video|lecteur vidéo|lire vidéo|video player
html|html brut|intégrer html|raw html
lineChart|courbe évolution|évolution temporelle|série temporelle|courbe temps|courbe ventes|tendance mensuelle|évolution chiffre affaires|line chart|time series|trend over time|courbe
barChart|histogramme|graphique barres|comparer catégories|barres verticales|barres horizontales|bar chart|column chart|compare categories|barres
areaChart|graphique aires|courbe remplie|area chart|filled area
scatterChart|nuage points|corrélation|scatter plot|scatterplot|correlation
modal|fenêtre modale|boîte dialogue|dialogue modal|dialog box|modal window|pop up
codeBlock|extrait code|copier code|bloc code|code snippet|code block
topNav|navigation supérieure|menu haut|barre navigation haute|top navigation|header navigation
fab|bouton flottant|action flottante|bouton plus flottant|floating action button
treeview|arborescence|arbre dossiers|répertoires imbriqués|folder tree|tree view
timeline|frise chronologique|chronologie événements|event timeline|event history
flowDiagram|diagramme flux|flowchart|flow diagram
statusTracker|suivi livraison|statut commande|suivi étapes|order status|delivery tracking
activityFeed|fil activité|activités récentes|activity feed|recent activity
liveGauge|jauge seuils|cadran vitesse|compteur vitesse|demi cercle|speedometer|gauge
approvalFlow|circuit validation|approbation|valider rejeter|approval workflow|approve reject
orgChart|organigramme|hiérarchie équipe|org chart|reporting lines
masterDetail|liste détail|liste fiche|master detail|list and detail
wizardForm|formulaire étapes|assistant étapes|formulaire plusieurs étapes|multi step form|wizard
commandPalette|palette commandes|palette actions|ctrl k|raccourci commandes|recherche actions|command palette|keyboard commands
image|afficher image|illustration|image alternative|display picture
pdfViewer|lire pdf|lecteur pdf|afficher pdf|aperçu pdf|pdf viewer|view pdf
autocomplete|autocomplétion|saisie suggestions|prédiction saisie|suggestions frappe|typeahead|autocomplete|input suggestions
plotlyChart|graphique plotly|plotly
map|carte intégrée|iframe carte|openstreetmap|embedded map
altairChart|vega lite|altair
barcode|code barres|ean 13|ean13|code 128|barcode
qrCode|qr code|code qr|qrcode|vcard
nfcBadge|nfc|étiquette sans contact|contactless tag
drawer|tiroir latéral|panneau latéral|side drawer|side panel
pagination|pagination|numéros pages|page suivante|page numbers
filterPanel|filtres multiples|panneau filtres|filtres combinés|multi critères filtres|filter panel|filter by category
confirmModal|confirmer suppression|confirmation destructive|avant supprimer|confirmer effacement|validation irréversible|confirmation suppression|confirm deletion|confirm delete|before deleting
toast|notification éphémère|notification temporaire|message fugitif|transient notification|toast
pageLayout|structure page|menu latéral repliable|page layout|collapsible sidebar
scrollContainer|zone défilante|défilement interne|scrollable container
labelValue|libellé valeur|paire clé valeur|key value pair
spinnerDot|points chargement|trois points|loading dots
titleBpm|titre configurable|dynamic heading
markdown|markdown|texte md
codeEditor|modifier code|éditeur code|source editor|edit code
crud|crud|créer modifier supprimer|gestion fiches|create update delete
gps|position actuelle|coordonnées gps|géolocalisation|localisation téléphone|current location|gps
jsonEditor|éditer json|modifier json|valider json|json editor|edit json
notificationCenter|notifications non lues|centre notifications|boîte notifications|notification center|unread notifications
filePreview|aperçu fichier|prévisualiser fichier|file preview
dataExplorer|explorateur données|explorer données|data explorer
chatInterface|conversation messages|messagerie|interface chat|chat interface|chat messages
promptInput|saisir prompt|invite ia|prompt input|ai prompt
streamingText|texte flux|réponse progressive|token par token|streaming text|stream tokens
diffViewer|différences texte|diff fichiers|comparer fichiers|comparer versions|avant après texte|text diff|compare revisions
modelSelector|choix modèle ia|sélecteur modèle|choisir llm|model selector|select llm
addressInput|adresse postale|rue code postal|adresse livraison|street address|postal address
aiQueryBar|interroger données|requête langage naturel|natural language query
aircraftMarker|marqueur avion|aircraft marker
airportBoard|tableau départs|tableau arrivées|aéroport vols|airport departures|flight board
alarmPanel|alarmes industrielles|panneau alarmes|alarm panel
assistantPanel|assistant latéral|assistant ia|ai assistant panel
breadcrumbs|fil ariane personnalisé|séparateur ariane|custom breadcrumbs
cartographicMap|couches geojson|carte geojson|fond vectoriel|carte multicouche|carte thématique|carte calques|geojson layers|layered map|geojson
celestialBody|astre isolé|dessiner planète|single planet|celestial body
celestialScene|scène céleste|scène astronomique|celestial scene|star scene
changelog|journal modifications|historique changements|historique modifications|change log|field history
chat|ollama|chat local
checklist|liste tâches|liste cocher|cocher tâches|cases cocher progression|todo list|task list|liste vérification|cocher étapes|liste préparatifs|valider étapes|tick off tasks
commentThread|fil commentaires|répondre commentaire|commentaires imbriqués|comment thread|nested replies
comparison|tableau comparatif|comparer offres|comparaison multicritère|tableau comparaison|comparison table|compare plans|comparer scénarios|comparaison scénarios|comparer produits|compare scenarios|compare products
conflictResolver|conflit versions|conflit synchronisation|conserver deux versions|choisir version locale distante|version appareil serveur|résoudre conflit|version conflict|merge conflict|keep both|sync conflict
contextMenu|menu contextuel|clic droit|right click|context menu
copyField|copier référence|copier valeur|copier lien|presse papiers|copier identifiant|copier adresse|copy field|copy link|clipboard|copier
creationMenu|menu création|choisir création|choix création|à la main ou avec ia|manuel ia|bouton plus choix|créer avec ia|choisir mode création|creation menu|create by hand|manual ai
decisionTree|arbre décision|questions branches|decision tree|branching questions
drillDown|navigation niveaux|explorer hiérarchie|drill down
emailComposer|rédiger mail|composer courriel|écrire email|compose email|email editor
errorSummary|résumé erreurs|liste erreurs|erreurs formulaire|champs invalides|regrouper erreurs|error summary|validation errors|invalid fields
exportButton|export données|exporter csv|télécharger tableau|download csv|export menu
flightInstruments|horizon artificiel|instruments vol|flight instruments
flightMap|carte aérienne|trajet avion|carte vol|flight map
flightProfile|profil vol|courbe altitude|altitude distance|flight profile
fontSpecimen|épreuve typographique|spécimen police|tester police|comparer polices|police titre texte chiffres|aperçu police|chiffres typographie|type specimen|font preview|font sample|typographie|police caractères
free|zone libre|isolated slot
funnelChart|entonnoir conversion|tunnel conversion|funnel chart|conversion funnel
galaxyView|galaxie|voie lactée|milky way|galaxy
gantt|gantt|planning dépendances|dépendances tâches|project dependencies
geofence|zone géographique|périmètre carte|clôture virtuelle|geofencing|geofence
groupedList|liste groupée|regrouper éléments|grouped list
heatmap|carte chaleur|matrice couleur|heat map|heatmap
inlineEdit|modifier sur place|édition directe|éditer cellule|edit in place|inline edit
invoiceTemplate|facture|éditer facture|facture a4|invoice
liveChart|courbe temps réel|flux continu|fenêtre glissante|live chart|real time chart
locationField|rechercher ville|recherche lieu|chercher lieu|chercher ville|nom lieu|place search|city search
machineStatus|état machine|état ligne production|machine status
mapLayerControl|contrôle calques|masquer calque|afficher couches|layer switcher|layer control
mapLegend|légende carte|légende cartographique|map legend
mapView|carte interactive|carte marqueurs|leaflet|marqueurs carte|interactive map|map pins
metricRow|indicateurs|plusieurs indicateurs|indicateurs groupés|rangée indicateurs|plusieurs kpi|ligne kpi|kpi row|multiple metrics
moonPhase|phase lune|phase lunaire|croissant lune|moon phase
offlineIndicator|hors ligne|perte connexion|absence réseau|sans réseau|offline indicator|no connection|offline
orbitalSystem|orbites personnalisées|système orbital|orbital system|custom orbits
page|conteneur page|page container
passwordField|mot passe|afficher masquer secret|œil mot passe|password|password reveal
pivotTable|tableau croisé|tcd|agréger lignes colonnes|pivot table|cross tab
plcConnector|automate industriel|modbus|opc ua|plc connection
predictiveChart|prévision|historique prévision|projection ventes|forecast|predictive chart
printLayout|impression a4|mise page imprimable|print layout|printable page
progressRing|anneau progression|progression circulaire|cercle progression|progression rond|progress ring|circular progress|progression anneau|anneau avancement|circular meter
quantityStepper|modifier quantité|quantité boutons|ajuster quantité|nombre exemplaires|incrémenter|plus moins|quantité entière|compteur quantité|quantity stepper|increase quantity|increment decrement|augmenter nombre|diminuer nombre|augmenter quantité|réduire quantité|increase number|decrease quantity
radarChart|graphique radar|toile araignée|radar chart|spider chart
relationGraph|graphe relations|réseau liens|graphe relationnel|relationship graph|node network
reportPage|rapport sections|rapport structuré|report page
reviewCard|question puis réponse|carte révision|question avant réponse|révéler réponse|rappel actif|fiche mémorisation|cacher réponse|flashcard|flash card|reveal answer|active recall|réviser fiche|réviser cartes|masquer réponse|question explication|réponse cachée|self testing
richTextEditor|texte riche|éditeur enrichi|mise forme texte|wysiwyg|rich text editor
routePlanner|planifier itinéraire|calcul trajet|itinéraire étapes|route planner|waypoints
scheduler|agenda|rendez vous|planning semaine|calendrier|calendar|meeting schedule
searchField|champ recherche|barre recherche|filtrer liste|recherche effaçable|recherche texte|chercher liste|search field|search bar|filter list|retrouver note|rechercher texte|search notes|filtrage de liste
seatMap|plan cabine|choisir siège|seat map|airplane seats
segmentedControl|contrôle segmenté|boutons segmentés|choix exclusif visible|options visibles|choix segmenté|segmented control|segmented buttons
sensorGrid|grille capteurs|capteurs mesures|sensor grid
signaturePad|signature manuscrite|signer doigt|signature tactile|dessiner signature|signature pad|handwritten signature
skyMap|carte ciel|voûte céleste|carte étoiles|constellations|star chart|sky map
solarSystem|système solaire|solar system
sparkline|mini courbe|courbe miniature|tendance compacte|tendance cellule|sparkline|tiny trend
splitView|volets redimensionnables|séparateur mobile|split view|resizable panes
stateMachine|machine états|graphe transitions|state machine
suggestionCard|suggestion ia|proposition assistant|ai suggestion
swatchPicker|choisir couleur nuancier|choisir dans nuancier|couleur nuancier|nuancier|couleurs imposées|teintes nommées|couleurs prédéfinies|palette fermée|choisir couleur charte|color swatches|preset colours|swatch picker|teinte charte|sélectionner encre|encres prédéfinies
syncStatus|état synchronisation|échec synchronisation|réessayer synchronisation|synchro échouée|en attente envoi|synchronisation appareil|sync status|sync failed|retry sync|synchronisation
tagEditor|étiquettes|étiquettes libres|ajouter étiquettes|éditer tags|mots clés|supprimer tags|tags|tag editor|editable tags
toggle|interrupteur|activer désactiver|bascule binaire|on off|switch|interrupteur réglage|enable disable
tour|visite guidée|guide interactif|onboarding|guided tour|walkthrough
transition|transition animée|animation écrans|animated transition
treemap|treemap|rectangles imbriqués|carte hiérarchique|nested rectangles
undoNotice|annuler suppression|annuler archivage|rétablir action|action réversible|annuler dernière action|undo delete|undo action|undo
waterfall|cascade|pont ebitda|pont résultat|waterfall chart|profit bridge|variation EBITDA|décomposer variation|pont marge|expliquer évolution résultat|margin bridge
worldClock|horloge mondiale|heure mondiale|heures monde|fuseaux horaires|heure plusieurs villes|heure paris tokyo|décalage horaire|world clock|time zones|timezone
`
  .trim()
  .split("\n")
  .map((line) => line.split("|"));

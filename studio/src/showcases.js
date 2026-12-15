// Exemples pédagogiques. Aucun code, fichier utilisateur ou jeu de données d'une app installée.
const c = (name, fields) => ({ name: "bpm." + name, fields });
const list = (name, title, lines) =>
  c(name, { title, lines: lines.split("/").join("\n") });
const choose = (t, s) => list("segmentedControl", t, s);
const find = (t, s) => list("searchField", t, s);
const todo = (t, s) => list("checklist", t, s);
const note = (title, body) => c("textarea", { title, body });
const card = (title, body) => c("reviewCard", { title, body });
const slider = (title, value, reference) =>
  c("slider", { title, value: String(value), reference: String(reference) });
const date = (title) => c("dateInput", { title });
const rate = (title) => c("rating", { title, value: "3" });
const count = (title, value, reference) =>
  c("quantityStepper", {
    title,
    value: String(value),
    reference: String(reference),
  });
const swatch = (title, colors) => list("swatchPicker", title, colors);
const line = (title, unit, values) =>
  c("lineChart", { title, unit, lines: values.split("/").join("\n") });
const entry = (id, name, fr, en, theme, items, limit, target = "app") => ({
  id,
  name,
  fr,
  en,
  theme,
  limit,
  plan: { target, title: fr, components: items },
});
export const showcases = [
  entry(
    "kizanami",
    "Kizanami",
    "Comparer les fuseaux",
    "Compare time zones",
    "Encre",
    [
      c("worldClock", {
        lines:
          "Paris | Europe/Paris\nTokyo | Asia/Tokyo\nGenève | Europe/Zurich",
      }),
      c("timeInput", { title: "Heure de la montre" }),
      note("Carnet de réglage", "Position et écart constaté"),
    ],
    "La dérive n’est pas calculée.",
  ),
  entry(
    "memomaki",
    "Mémomaki",
    "Réviser une notion",
    "Review a concept",
    "Argile",
    [
      card(
        "Pourquoi la Lune change-t-elle de forme ?",
        "Depuis la Terre, la fraction visible de l’hémisphère éclairé change au cours de l’orbite de la Lune.",
      ),
      todo("À retenir", "La position du Soleil/La position de la Terre"),
      note("Dans mes mots", "Comment expliquerais-tu un croissant ?"),
    ],
    "La programmation des révisions reste à relier.",
  ),
  entry(
    "mojinobi",
    "Mojinobi",
    "Éprouver une police",
    "Proof a typeface",
    "Épicéa",
    [
      c("fontSpecimen", { body: "Éclats de givre, 125 nuances." }),
      swatch("Encre", "Cobalt | #274466/Cuivre | #a05139/Graphite | #30343c"),
      rate("Lisibilité"),
    ],
    "L’épreuve n’exporte pas de fichier de police.",
    "desktop",
  ),
  entry(
    "shimobana",
    "Shimobana",
    "Lire une tendance météo",
    "Read a weather trend",
    "Azur",
    [
      find("Rechercher un lieu", "Annecy/Lyon/Nantes"),
      line(
        "Température · exemple",
        "°C",
        "6 h | 3/9 h | 5/12 h | 8/15 h | 9/18 h | 6",
      ),
      choose("Horizon", "Aujourd’hui/Demain"),
    ],
    "Aucune prévision en direct.",
  ),
  entry(
    "shiotoki",
    "Shiotoki",
    "Observer une marée",
    "Explore a tide",
    "Encre",
    [
      find("Choisir un port", "Brest/Granville/La Rochelle"),
      line("Hauteur fictive", "m", "0 h | 2/3 h | 4/6 h | 6/9 h | 4/12 h | 2"),
      date("Jour à consulter"),
    ],
    "Simulation sans valeur pour la navigation.",
  ),
  entry(
    "hoshilo",
    "Hoshilo",
    "Préparer une observation",
    "Plan a night outside",
    "Minuit",
    [
      find("Objet céleste", "Vénus/Orion/Saturne/Pléiades"),
      c("timeInput", { title: "Heure du rendez-vous" }),
      todo("Dans le sac", "Jumelles/Carnet/Lampe rouge"),
    ],
    "Le calcul des positions célestes reste à intégrer.",
  ),
  entry(
    "nidovino",
    "Nidovino",
    "Noter une dégustation",
    "Record a tasting",
    "Épicéa",
    [
      find("Dans la cave", "Chenin blanc/Gamay/Syrah"),
      rate("Impression"),
      note("Dégustation", "Arômes, texture et longueur"),
    ],
    "Le stock reste inchangé.",
  ),
  entry(
    "hadanami",
    "Hadanami",
    "Composer un haïku",
    "Write a haiku",
    "Encre",
    [
      note("Trois vers", "Sur la vitre froide…"),
      choose("Saison", "Hiver/Printemps/Été/Automne"),
      swatch("Papier", "Lin | #efe7d3/Brume | #c0d0da/Nuit | #20354a"),
    ],
    "Le carnet et le partage restent à connecter.",
  ),
  entry(
    "utsuriga",
    "Utsuriga",
    "Laisser une trace",
    "Leave a trace",
    "Argile",
    [
      swatch("Soie", "Nacre | #dfbdaf/Rose | #a05d62/Prune | #5b3547"),
      note("Un mot", "Pour plus tard"),
      c("timeInput", { title: "Découverte souhaitée" }),
    ],
    "Sans écriture NFC ni transmission.",
  ),
  entry(
    "mizarelie",
    "Mizarelie",
    "Choisir une application",
    "Choose an app",
    "Épicéa",
    [
      choose("Espace", "Copies/Applications"),
      find("Applications", "Agenda/Notes/Calculatrice"),
      c("input", { title: "Nom du dossier", body: "Création" }),
    ],
    "Aucun profil Android n’est modifié.",
  ),
  entry(
    "tokikoto",
    "Tokikoto",
    "Retenir une idée",
    "Capture an idea",
    "Encre",
    [
      note("À garder", "Une idée pour samedi"),
      c("tagEditor", { title: "Étiquettes", lines: "Maison\nProjet" }),
      date("À revoir le"),
    ],
    "Le rappel système reste à programmer.",
  ),
  entry(
    "kazuseki",
    "Kazuseki",
    "Conserver un calcul",
    "Save a calculation",
    "Obsidienne",
    [
      c("copyField", { title: "12 × 7,5", body: "90" }),
      list(
        "table",
        "Historique",
        "Expression | Résultat/18 × 4 | 72/12 × 7,5 | 90",
      ),
      note("Mémo", "Contexte du calcul"),
    ],
    "Résultats d’exemple, sans moteur de calcul.",
  ),
  entry(
    "laptiko",
    "Laptiko",
    "Régler une durée",
    "Set a duration",
    "Épicéa",
    [
      choose("Mode", "Chronomètre/Minuteur"),
      count("Minutes", 5, 60),
      c("toggle", { title: "Signal à la fin", value: "1" }),
    ],
    "Aucune alarme n’est déclenchée.",
  ),
  entry(
    "togemichi",
    "Togemichi",
    "Relire un trajet",
    "Review a trip",
    "Minuit",
    [
      line(
        "Allure fictive",
        "km/h",
        "Départ | 0/Pont | 27/Place | 18/Arrivée | 0",
      ),
      choose("Période", "Jour/Semaine"),
      note("Remarque", "Après le trajet"),
    ],
    "Aucune mesure GPS ni aide à la conduite.",
  ),
  entry(
    "zazigo",
    "Zazigo",
    "Suivre les étapes",
    "Follow the journey",
    "Azur",
    [
      c("stepper", { lines: "Maison\nPont\nForêt\nChalet", value: "2" }),
      todo("À repérer par la fenêtre", "Un clocher/Un tracteur/Un tunnel"),
      c("progressRing", {
        title: "Trajet fictif",
        value: "40",
        reference: "100",
      }),
    ],
    "Les étapes et le temps sont simulés.",
  ),
  entry(
    "mecamemo",
    "MecaMemo",
    "Documenter un montage",
    "Record an assembly",
    "Encre",
    [
      c("input", { title: "Pièce", body: "Façade en bois" }),
      todo(
        "Démontage",
        "Photographier la façade/Classer les vis/Repérer les pièces",
      ),
      note("Pour le remontage", "Position et repères"),
    ],
    "Aucun appareil photo ni export PDF.",
  ),
  entry(
    "beauparleur",
    "Beauparleur",
    "Retrouver une station",
    "Find a radio station",
    "Argile",
    [
      find("Stations", "Fip/France Musique/France Culture"),
      slider("Volume", 32, 100),
      note("Carnet d’écoute", "Titre et interprète"),
    ],
    "Le flux audio n’est pas lancé.",
    "desktop",
  ),
  entry(
    "afitune",
    "Afitune",
    "Choisir un accordage",
    "Choose a tuning",
    "Minuit",
    [
      choose("Instrument", "Guitare/Basse/Ukulélé"),
      list("selectbox", "Référence", "440 Hz/442 Hz/432 Hz"),
      todo("Cordes graves", "Mi/La/Ré"),
    ],
    "Sans accès au microphone.",
  ),
  entry(
    "ticadence",
    "Ticadence",
    "Préparer un tempo",
    "Set the beat",
    "Argile",
    [
      slider("Tempo en BPM", 96, 220),
      choose("Mesure", "3 temps/4 temps/6 temps"),
      c("toggle", { title: "Accentuer le premier temps", value: "1" }),
    ],
    "Le moteur audio reste à raccorder.",
  ),
  entry(
    "larsen",
    "Larsen",
    "Travailler une gamme",
    "Practise a scale",
    "Épicéa",
    [
      list("selectbox", "Tonalité", "La mineur/Mi mineur/Sol majeur"),
      slider("Tempo", 76, 180),
      todo(
        "Improvisation",
        "Jouer deux notes/Laisser un silence/Répondre à la phrase",
      ),
    ],
    "Sans accompagnement audio.",
  ),
  entry(
    "riff",
    "Riff",
    "Répéter une phrase",
    "Practise a phrase",
    "Obsidienne",
    [
      choose("Séance", "Improviser/Solos/Motifs"),
      count("Répétitions", 4, 16),
      note("À retravailler", "Mesure et doigté"),
    ],
    "Aucun extrait musical inclus.",
  ),
  entry(
    "sosta",
    "Sosta",
    "Préparer une prise de vue",
    "Plan a photograph",
    "Encre",
    [
      list("selectbox", "Sensibilité", "ISO 100/ISO 200/ISO 400/ISO 800"),
      choose("Lumière", "Ombre/Soleil/Intérieur"),
      note("Carnet de terrain", "Ouverture et vitesse"),
    ],
    "Sans lecture du capteur.",
  ),
  entry(
    "painted-hands",
    "Painted Hands",
    "Choisir une palette",
    "Choose a palette",
    "Azur",
    [
      swatch("Crayons", "Cerise | #b13e52/Citron | #ebc551/Menthe | #3c8767"),
      slider("Épaisseur du trait", 6, 32),
      choose("Support", "Écran/Papier"),
    ],
    "Pas de conversion d’image.",
  ),
  entry(
    "calque",
    "Calque",
    "Préparer un tracé",
    "Set up tracing",
    "Encre",
    [
      slider("Opacité", 55, 100),
      c("toggle", { title: "Verrouiller le dessin", value: "1" }),
      choose("Orientation", "Portrait/Paysage"),
    ],
    "Les commandes ne modifient aucune image.",
  ),
  entry(
    "ouf",
    "Ouf.",
    "Choisir une pause",
    "Choose a break",
    "Épicéa",
    [
      choose("Ambiance", "Silence/Son"),
      count("Minutes", 3, 10),
      note("Journal", "Comment te sens-tu ?"),
    ],
    "Aucun appel ni suivi médical.",
  ),
  entry(
    "family-mode",
    "Family Mode",
    "Réserver un moment",
    "Make time together",
    "Minuit",
    [
      c("timeInput", { title: "Début de la pause" }),
      count("Minutes ensemble", 20, 90),
      choose("Mode", "Solo/Duo"),
    ],
    "Aucun verrouillage du téléphone.",
  ),
  entry(
    "toilet-mode",
    "Toilet Mode",
    "Limiter une session",
    "Limit a session",
    "Azur",
    [
      count("Minutes", 4, 15),
      c("toggle", { title: "Rappel discret", value: "1" }),
      choose("Signal", "Vibration/Son"),
    ],
    "Sans contrôle du temps système.",
  ),
  entry(
    "loustic",
    "Loustic",
    "Lire le carnet de croissance",
    "Read a growth record",
    "Azur",
    [
      date("Date de la mesure"),
      line("Taille · série fictive", "cm", "Mars | 104/Juin | 106/Sept. | 107"),
      note("Carnet", "Observations"),
    ],
    "Données fictives, aucune interprétation médicale.",
  ),
  entry(
    "recettes",
    "Recettes de la maison",
    "Préparer une recette",
    "Prepare a recipe",
    "Argile",
    [
      count("Personnes", 4, 12),
      todo("Pâte à crêpes", "Farine/Œufs/Lait"),
      note("Tour de main", "Repos et cuisson"),
    ],
    "Les portions ne recalculent pas les quantités.",
  ),
  entry(
    "amiens",
    "Amiens 1900",
    "Explorer un quartier",
    "Explore a district",
    "Encre",
    [
      find("Lieux", "Saint-Leu/La cathédrale/Les hortillonnages"),
      choose("Vue", "Hier/Aujourd’hui"),
      note("Carnet de visite", "Ce qui a changé"),
    ],
    "Aucune archive historique reproduite.",
    "site",
  ),
  entry(
    "batisseurs",
    "Bâtisseurs du savoir",
    "Résoudre un défi",
    "Solve a challenge",
    "Épicéa",
    [
      card(
        "Combien font trois rangées de huit pierres ?",
        "3 × 8 = 24 pierres.",
      ),
      todo("Construire le pont", "Compter les pierres/Dessiner le passage"),
      c("progress", { title: "Étape", value: "1", reference: "3" }),
    ],
    "La progression du jeu n’est pas conservée.",
  ),
  entry(
    "linatlas",
    "Linatlas",
    "Consulter une phase lunaire",
    "Explore a lunar phase",
    "Minuit",
    [
      date("Date d’observation"),
      choose("Repère", "Soleil/Lune"),
      card(
        "Que signifie gibbeuse ?",
        "Plus de la moitié de la face visible est éclairée, sans atteindre la pleine lune.",
      ),
    ],
    "Le calcul astronomique reste à intégrer.",
  ),
  entry(
    "maker",
    ".Maker",
    "Décrire un outil",
    "Describe a tool",
    "Azur",
    [
      note("Besoin", "Quel problème voulez-vous résoudre ?"),
      choose("Support", "Site/Application/Logiciel"),
      todo("Avant de créer", "Décrire le public/Définir la première action"),
    ],
    "Ne déclenche aucune génération distante.",
    "desktop",
  ),
  entry(
    "mind",
    ".Mind",
    "Comparer des pistes",
    "Compare ideas",
    "Obsidienne",
    [
      note("Question", "Quel choix reste ouvert ?"),
      list(
        "comparison",
        "Options fictives",
        "Option | Délai | Effort/Pilote | 2 j | Faible/Version complète | 8 j | Fort",
      ),
      note("Décision", "Le critère décisif"),
    ],
    "Aucun modèle externe interrogé.",
    "desktop",
  ),
  entry(
    "modular",
    ".modular",
    "Contrôler un écran",
    "Check a screen",
    "Encre",
    [
      choose("Format", "Site/Application/Extension"),
      todo(
        "Contrôles",
        "Navigation au clavier/Lisibilité/Retour à l’écran précédent",
      ),
      note("Décision", "Que faut-il encore vérifier ?"),
    ],
    "Les contrôles de cet exemple sont manuels.",
    "desktop",
  ),
];

// Keep the public model URL stable if the presentation order changes.
const keys = ["kizanami","memomaki","mojinobi","shimobana","shiotoki","hoshilo","nidovino","hadanami","utsuriga","mizarelie","tokikoto","kazuseki","laptiko","togemichi","zazigo","mecamemo","beauparleur","afitune","ticadence","larsen","riff","sosta","painted-hands","calque","ouf","family-mode","toilet-mode","loustic","recettes","amiens","batisseurs","linatlas","maker","mind","modular"];
export function exerciseId(s) {
  const index = keys.indexOf(s.id);
  if (index < 0) throw Error("Exercice sans identifiant");
  return "exercise-" + String(index + 1).padStart(2, "0");
}
export function exercise(s) {
  const { fr, en, limit, theme, plan: { target, components } } = s;
  return { id: exerciseId(s), name: fr, fr, en, limit, theme, plan: { target, title: fr, components } };
}

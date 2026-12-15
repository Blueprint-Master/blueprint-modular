// Only a sample. No remote state is read or written by this control.
export const syncStates = {
  local: "Sur cet appareil",
  queued: "En attente de synchronisation",
  syncing: "Synchronisation en cours",
  synced: "Synchronisé",
  failed: "Échec de synchronisation",
};
export const syncHint =
  "Simulation sans service connecté. État fixe au choix · " +
  Object.keys(syncStates).join(", ") +
  ".";

export const portableKit = {
  reviewCard: [
    "Carte de révision",
    1,
    {
      title: "Dans quel sens tourne la Terre ?",
      body: "D’ouest en est, ce qui explique le lever du Soleil à l’est.",
    },
  ],
  swatchPicker: [
    "Nuancier",
    3,
    {
      title: "Encre",
      lines: "Nuit | #153758\nCuivre | #a65c31\nMousse | #3c634a",
    },
  ],
  checklist: [
    "Liste à cocher",
    3,
    {
      title: "Avant de partir",
      lines: "Charger la batterie\nEmporter le trépied\nVérifier la météo",
    },
  ],
  worldClock: [
    "Heure mondiale",
    2,
    {
      lines:
        "Paris | Europe/Paris\nTokyo | Asia/Tokyo\nNew York | America/New_York",
    },
  ],
  searchField: [
    "Recherche filtrée",
    3,
    { title: "Rechercher un lieu", lines: "Paris\nLyon\nMontréal\nCopenhague" },
  ],
  segmentedControl: [
    "Choix segmenté",
    3,
    { title: "Période", lines: "Jour\nSemaine\nMois" },
  ],
  tagEditor: [
    "Éditeur d’étiquettes",
    3,
    { title: "Mes thèmes", lines: "Nature\nHorlogerie" },
  ],
  quantityStepper: [
    "Quantité",
    3,
    { title: "Exemplaires", value: "1", reference: "12" },
  ],
  copyField: ["Champ à copier", 3, { title: "Référence", body: "ATELIER-014" }],
  passwordField: ["Mot de passe", 3, { title: "Mot de passe" }],
  errorSummary: [
    "Résumé des erreurs",
    3,
    { lines: "Prénom | Saisissez votre prénom.\nVille | Indiquez la ville." },
  ],
  undoNotice: [
    "Suppression réversible",
    3,
    { title: "Note du jour", body: "Note supprimée" },
  ],
  syncStatus: ["État de synchronisation", 4, { state: "local" }],
  conflictResolver: [
    "Versions concurrentes",
    4,
    { title: "Version du carnet", body: "Version du bureau" },
  ],
  creationMenu: [
    "Menu de création",
    3,
    { title: "Créer", lines: "Note\nDossier\nListe" },
  ],
  fontSpecimen: [
    "Spécimen de police",
    1,
    { body: "Éclat de givre, à l’aube." },
  ],
};

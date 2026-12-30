import test from "node:test";
import assert from "node:assert/strict";
import { names } from "@blueprint-modular/core/selection";
import { info, plan } from "../src/planner.js";
import { targets } from "../src/engine.js";

for (const target of Object.keys(targets)) {
  test("Each Studio label points first to its own component · "+target,()=>{
    for (const name of names) {
      const item=info(name);
      if(!item.studio.insertable) continue;
      const label=item.studio.label;
      const result=plan([label],target);
      assert.equal(result.steps[0].candidates[0]?.name,name,label);
      if (result.components) assert.equal(result.components[0].name,name,label);
    }
  });
}
test("a conflicting or ambiguous label requires confirmation and never adds another component",()=>{
  for (const [label,name] of [["Indicateur","bpm.metric"],["Tableau des vols","bpm.airportBoard"],["Étiquette","bpm.badge"]]) {
    const result=plan([label],"desktop");
    assert.equal(result.components,null);
    assert.equal(result.steps[0].action,"review");
    assert.equal(result.steps[0].candidates[0].name,name);
  }
  assert.equal(plan(["Statut NFC déclaré avec écriture NFC"],"desktop").components,null);
  assert.equal(plan(["verser un paiement par carte bancaire"],"app").components,null);
});

test("live wording cannot turn a booking into an unrelated local chart",()=>{
  for(const target of Object.keys(targets)){
    for(const text of [
      "Réserver un siège dans un avion en temps réel","Réservation de places",
      "Book a flight in real time","Reserve two seats","Live flight schedules",
      "Horaires des vols en direct","Disponibilité des billets en temps réel",
    ]){
      const result=plan(["bpm.metric",text],target);
      assert.equal(result.components,null);
      assert.equal(result.steps[1].action,"unmatched");
      assert.deepEqual(result.steps[1].candidates,[]);
      assert.ok(result.steps[1].limitation);
    }
    assert.equal(plan(["bpm.seatMap"],target).steps[0].action,"sample");
  }
});
test("specific local wording offers a choice without silently creating an app",()=>{
  for(const [text,name] of [
    ["Comparer les ventes réalisées au budget","bpm.comparison"],
    ["Suivre le taux d’avancement","bpm.progress"],
    ["Liste de contrôle avant départ","bpm.checklist"],
    ["Afficher les horaires des vols","bpm.airportBoard"],
    ["Suivre une série chronologique","bpm.lineChart"],
    ["Choisir une couleur dans une palette","bpm.swatchPicker"],
  ]){
    const result=plan([text],"desktop");
    assert.equal(result.components,null,text);
    assert.equal(result.steps[0].candidates[0]?.name,name,text);
  }
  assert.equal(plan(["Tracer la série temporelle"],"desktop").steps[0].candidates[0].name,"bpm.lineChart");
  assert.equal(plan(["Choisir une couleur dans une palette"],"desktop").steps[0].candidates[1].name,"bpm.colorPicker");
});
test("an inferred local renderer cannot provide a feed or read a sensor",()=>{
  for(const target of Object.keys(targets)){
    for(const text of [
      "Actualiser les soldes bancaires en temps réel depuis ma banque",
      "Mettre à jour la position du véhicule en continu avec le GPS du téléphone",
      "GPS tracking from phone","Live chart from a remote server",
    ]){
      assert.equal(plan([text],target).components,null,text);
    }
    for(const name of ["bpm.liveChart","bpm.gps"])
      assert.equal(plan([name],target).components?.[0].name,name);
  }
  for(const [text,name] of [
    ["Afficher les factures échues en tableau","bpm.table"],
    ["Saisir une échéance de paiement dans un calendrier","bpm.dateInput"],
    ["Lire un fichier PDF fourni localement sans réseau","bpm.pdfViewer"],
  ])assert.equal(plan([text],"desktop").steps[0].candidates[0]?.name,name,text);
});
test("an unrelated local proposal cannot satisfy a remote operation",()=>{
  for (const target of Object.keys(targets)){
    for(const text of [
      "Envoyer mon devis en PDF par courriel",
      "Lire le chiffre d’affaires en temps réel depuis le serveur de production",
      "Trouver le chemin le plus rapide en tenant compte des bouchons",
      "bpm.metric en direct","bpm.slider with real-time updates",
      "bpm.metric sans réseau puis envoyer le résultat par mail",
    ]){
      assert.equal(plan([text],target).components,null,text);
    }
    const picker=plan(["Un sélecteur d’heure pour mon rendez-vous"],target);
    assert.equal(picker.steps[0].candidates[0]?.name,"bpm.timeInput");
    assert.equal(picker.components,null);
  }
});
test("denied traffic stays local but a later affirmative request does not",()=>{
  const text="carte de vols hors ligne à partir de positions fournies sans trafic en direct";
  assert.equal(plan([text],"app").components?.[0].name,"bpm.flightMap");
  assert.equal(plan([text+" puis envoyer le rapport"],"app").components,null);
});
test("congestion as a label or an exclusion is not a request for routing",()=>{
  for (const suffix of ["titre « Bouchons »","sans éviter les bouchons","sans réseau ni éviter les embouteillages"]) {
    const local=plan(["bpm.routePlanner distance orthodromique "+suffix],"desktop");
    assert.equal(local.components?.[0].name,"bpm.routePlanner",suffix);
  }
  assert.equal(plan(["Chemin le plus court en tenant compte des bouchons"],"desktop").components,null);
});

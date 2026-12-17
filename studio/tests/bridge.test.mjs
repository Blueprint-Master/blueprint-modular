import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalogue, prepare, check, release } from "../src/bridge.js";
import { brief } from "../src/assistant.js";
import { recipes } from "../src/recipes.js";
const size = (x) => Buffer.byteLength(JSON.stringify(x));
test("La version et les mêmes identifiants sont servis au Studio et au catalogue", () => {
  const c = catalogue();
  assert.equal(
    release.studio,
    JSON.parse(readFileSync("package.json")).version,
  );
  assert.equal(c.components.length, 188);
  assert.deepEqual(
    c.components.filter((x) => x.insertable).map((x) => x.name),
    brief("site").controls.map((x) => x.name),
  );
});
for (const target of catalogue().targets) {
  for (const { title, components } of recipes)
    test(target + " · " + title + " · sélection ciblée et retour", () => {
      const a = prepare(
        target,
        components.map((x) => x.name),
      );
      if (title === "Carnet de montage") {
        assert.equal(a.example, null);
        assert.equal(a.steps[1].action, "review");
        assert.equal(
          check({ target, title, components }).items[1].review,
          "needs-curation",
        );
        return;
      }
      assert.deepEqual(
        a.example.components.map((c) => c.name),
        components.map((c) => c.name),
      );
      assert.ok(size(a) < size(brief(target)) * 0.35);
      assert.equal(check({ target, title, components }).valid, true);
    });
}
test("Ne pas joindre les mots de la recherche ni déduire un service", () => {
  const r = prepare("app", [
    "télécharger les prévisions météo de Paris",
    "bpm.metric",
  ]);
  assert.equal(r.example, null);
  assert.ok(!JSON.stringify(r).includes("prévisions météo de Paris"));
  assert.deepEqual(
    r.steps.map((s) => s.action),
    ["unmatched", "ready"],
  );
});
test("Arbitrages, exemples et références nécessitant du code", () => {
  const r = prepare("app", ["carte", "bpm.skyMap", "bpm.syncStatus"]);
  assert.equal(r.example, null);
  assert.deepEqual(
    r.steps.map((s) => s.action),
    ["review", "integrate", "sample"],
  );
});
test("Une fiche par composant, deux blocs dans le bon ordre et les valeurs implicites visibles", () => {
  const a = prepare("app", ["bpm.metric", "bpm.metric"]);
  assert.equal(a.controls.length, 1);
  assert.equal(check(a.example).items.length, 2);
  assert.ok(check(a.example).items[0].defaults.includes("value"));
});
test("Refus d’un format, d’une clé ou d’un champ inconnu", () => {
  for (const a of [
    [],
    [null],
    [" "],
    ["a".repeat(241)],
    Array(13).fill("bpm.metric"),
  ])
    assert.throws(() => prepare("site", a));
  assert.throws(() => prepare("other", ["a"]));
  const p = prepare("site", ["bpm.metric"]).example;
  assert.throws(() => check({ ...p, action: "send" }));
  assert.throws(() =>
    check({
      ...p,
      components: [{ name: "bpm.metric", fields: { onClick: "a" } }],
    }),
  );
});
for (const [query, name] of [
  ["révéler la correction après réflexion", "bpm.reviewCard"],
  ["visualiser la dérive au fil du temps", "bpm.lineChart"],
  ["comparer le dessin de deux caractères", "bpm.fontSpecimen"],
]) {
  test("Faire confirmer · " + query, () => {
    const r = prepare("app", [query]);
    assert.equal(r.example, null);
    assert.equal(r.steps[0].action, "review");
    assert.equal(r.steps[0].options[0].name, name);
    assert.ok(prepare("app", [name]).example);
  });
}

test("syncStatus · le choix modifie la simulation sans promettre de synchronisation", () => {
  const name = "bpm.syncStatus";
  for (const target of catalogue().targets) {
    const prepareResult = prepare(target, [name]);
    assert.equal(prepareResult.steps[0].action, "sample");
    assert.equal(prepareResult.example, null);
    const item = (fields) => check({ target, title: "Test", components: [{name, fields}] }).items[0];
    assert.deepEqual(item({}).defaults, ["state"]);
    for (const state of ["local", "queued", "syncing", "synced", "failed"]) {
      const row = item({ state });
      assert.equal(row.sampleOnly, true);
      assert.deepEqual(row.defaults, []);
    }
    for (const state of ["", "synced ", "SYNCED", "other", null, 1, false])
      assert.throws(() => item({ state }));
    assert.throws(() => item({ onRetry: "reload" }));
  }
});

test("approvalFlow never offers remote approval or accepts supplied outcomes", () => {
  const name = "bpm.approvalFlow";
  for (const target of catalogue().targets) {
    const proposal = prepare(target, [name]);
    assert.equal(proposal.steps[0].action, "sample");
    assert.equal(proposal.example, null);
    assert.deepEqual(proposal.controls, []);
    const item = fields => check({ target, title: "Test", components: [{ name, fields }] }).items[0];
    const fields = { title: "Projet", lines: "Édition\nProduction" };
    assert.equal(item(fields).sampleOnly, true);
    for (const lines of ["A", "A\n a ", "É\ne\u0301", "A|approved\nB", "A\nB\nC\nD\nE\nF\nG", "A\n"+"B".repeat(41)])
      assert.throws(() => item({ ...fields, lines }));
    for (const key of ["status", "onApprove", "onReject", "steps"])
      assert.throws(() => item({ ...fields, [key]: "approved" }));
  }
});

test("gantt accepts explicit dates and keeps human review for recommendations", () => {
  const name = "bpm.gantt";
  for (const target of catalogue().targets) {
    const result = prepare(target, [name]);
    assert.equal(result.steps[0].action, "review");
    assert.equal(result.example, null);
    const item = lines => check({ target, title: "Test", components: [{ name, fields: { lines } }] }).items[0];
    const valid = "É|2024-02-29|2024-03-01|0";
    const row = "B|2024-03-01|2024-03-01|99,75|É";
    assert.equal(item(valid + "\n" + row).sampleOnly, false);
    for (const lines of [
      valid.replace("2024-02", "2023-02"), valid.replace("29", "30"), valid.replace("02", "04"),
      valid.replace("2024-03", "2026-03"), valid + "\n" + valid.replace("É", "e\u0301"), row,
      valid + "\n" + row.replace("É", "B"), valid + "\n" + row.replace("03-01", "02-29"),
      valid + "\n" + row + "|extra", valid.slice(0, -2),
      ...["-1", "101", "NaN", "1e2", "0x10", "100.01"].map(v => valid.slice(0, -1) + v),
    ]) assert.throws(() => item(lines), lines);
  }
});

test("seatMap requires explicit local availability and cannot book a seat", () => {
  const name = "bpm.seatMap";
  for (const target of catalogue().targets) {
    const proposal = prepare(target, [name]);
    assert.equal(proposal.steps[0].action, "sample");
    assert.equal(proposal.example, null);
    assert.deepEqual(proposal.controls, []);
    const item = fields => check({ target, title: "Test", components: [{ name, fields }] }).items[0];
    const fields = { title: "Cabine", lines: "1 | A+ | Bx | _ | C-\n2 | A+", body: "multiple" };
    assert.equal(item(fields).sampleOnly, true);
    for (const lines of ["1|A", "1|A+|Ax", "1|_", "0|A+", "1|A?", "1|Ax\n1|B+", "1|A+||C-",
      "1|A+|B+|C+|D+|E+|F+|G+|H+|I+|J+", Array.from({length: 13}, (_, i) => (i+1)+"|A+").join("\n")])
      assert.throws(() => item({ ...fields, lines }));
    for (const extra of [{body: "auto"}, {onSelectionChange: "book"}, {selectedSeatIds: ["1B"]}])
      assert.throws(() => item({ ...fields, ...extra }));
  }
});

test("airportBoard keeps UTC explicit, rejects conflicting flights and never offers live tracking", () => {
  const name = "bpm.airportBoard";
  for (const target of catalogue().targets) {
    const proposal = prepare(target, [name]);
    assert.equal(proposal.steps[0].action, "sample");
    assert.equal(proposal.example, null);
    assert.deepEqual(proposal.controls, []);
    const item = fields => check({ target, title: "Test", components: [{ name, fields }] }).items[0];
    const row = "D|EX 12|Oslo|00:00|23:59|-|-";
    const fields = { title: "Terminal", lines: row, body: "2024-02-29" };
    assert.equal(item({ ...fields, lines: row + "\n" + row.replace("D|","A|") }).sampleOnly, true);
    for (const lines of [row.replace("D|","X|"), row.replace("Oslo","-"), row.replace("Oslo",""),
      row.replace("00:00","24:00"), row.replace("23:59","23:60"), row+"|wrong", row.slice(0,-2),
      row+"\n"+row.replace("EX 12","ex12"), Array.from({length:21},(_,i)=>row.replace("EX 12","EX "+i)).join("\n")])
      assert.throws(() => item({ ...fields, lines }));
    for (const extra of [{body:"2025-02-29"},{body:"0000-01-01"},{onFlightSelect:"book"},{timezone:"local"}])
      assert.throws(() => item({ ...fields, ...extra }));
  }
});

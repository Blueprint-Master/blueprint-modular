import { test } from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import actual from "../app.spec.json" with { type: "json" };
import { fixture as spec } from "./fixture.mjs";
import { check } from "../src/check.js";
import {
  compose,
  audit,
  contrast,
  critique,
  currentScreen,
  dataset,
  grade,
  reorder,
  summary,
  visibleScreens,
} from "../src/model.js";
import { projectArchive } from "../src/export.js";

test("le fichier livré respecte son contrat et les bornes des séries sont calculées", () => {
  check(actual);
  check(spec);
  const d = dataset(spec);
  assert.equal(summary(d, "first"), d.rows[0].value);
  assert.equal(summary(d, "last"), d.rows.at(-1).value);
  d.rows.forEach((row, index) => assert.equal(row.value, index));
});
test("trois publics par intention et modèles métier distincts", () => {
  const cash = check(compose(spec, "Trésorerie sur 13 semaines"));
  assert.equal(cash.activeData, "cash");
  assert.equal(dataset(cash).rows.length, 13);
  assert.equal(summary(dataset(cash), "last"), null);
  for (const intent of [
    "gérer mes interventions",
    "suivi des ventes",
    "stocks",
    "mes apprentissages sur 6 mois",
  ]) {
    const next = check(compose(spec, intent));
    assert.equal(visibleScreens(next).length, 3);
    assert.equal(next.intent, intent);
  }
  assert.equal(
    currentScreen(compose(spec, "interventions")).blocks[0].role,
    "records",
  );
  assert.throws(() => compose(spec, "trésorerie sur 999 semaines"));
  assert.throws(() => compose(spec, ""));
});
test("la critique traite les trois pertes les plus importantes sans altérer la source", () => {
  const before = JSON.stringify(spec),
    c = critique(spec, spec.activeScreen);
  const ordered = audit(spec, currentScreen(spec)).sort(
    (a, b) => a.score - b.score,
  );
  assert.deepEqual(
    c.fixes.map((f) => f.id),
    ordered.slice(0, 3).map((r) => r.id),
  );
  assert.equal(JSON.stringify(spec), before);
  check(c.after);
  assert.equal(grade(audit(c.after, currentScreen(c.after))), 100);
  assert.equal(critique(c.after, c.after.activeScreen).fixes.length, 0);
});
test("les six règles détectent chacune un défaut et le corrigent", () => {
  const good = critique(spec, spec.activeScreen).after;
  const issues = {
    focus: (s) => s.blocks.forEach((b) => (b.focal = false)),
    density: (s) => {
      s.rowLimit = 13;
      s.density = "compact";
    },
    grid: (s) => {
      s.blocks.at(-1).span = 1;
    },
    rhythm: (s) => {
      s.gap = 13;
    },
    contrast: (_, d) => {
      d.theme.dark.text = d.theme.dark.surface;
    },
    meaning: (s) => {
      s.blocks.find((b) => b.role === "trend").component = "bpm.table";
    },
  };
  for (const [id, corrupt] of Object.entries(issues)) {
    const doc = structuredClone(good);
    corrupt(currentScreen(doc), doc);
    const score = (d) =>
      audit(d, currentScreen(d)).find((r) => r.id === id).score;
    assert.ok(score(doc) < 100, id);
    assert.ok(score(critique(doc, doc.activeScreen).after) > score(doc), id);
  }
  assert.equal(contrast("#ffffff", "#000000"), 21);
});
test("les gestes conservent les identifiants et modifient l’ordre exporté", () => {
  const doc = structuredClone(spec),
    s = currentScreen(doc),
    first = s.blocks[0].id;
  reorder(s, 0, 3);
  assert.equal(s.blocks[3].id, first);
  const entries = unzipSync(
    projectArchive({ "src/example.js": "export default 1" }, doc),
  );
  assert.deepEqual(JSON.parse(strFromU8(entries["app.spec.json"])), doc);
  assert.ok(entries["src/example.js"]);
});
test("une nouvelle intention ne réutilise pas des montants confidentiels saisis dans une autre", () => {
  const old = compose(spec, "trésorerie société A sur 2 semaines");
  dataset(old).rows[0].value = 47;
  dataset(old).kind = "entered";
  const next = compose(old, "trésorerie société B sur 2 semaines");
  assert.equal(dataset(next).rows[0].value, null);
});
test("le schéma refuse les références inconnues, les doublons et les types de données erronés", () => {
  for (const corrupt of [
    (d) => {
      d.activeScreen = "absent";
    },
    (d) => {
      d.screens.push(d.screens[0]);
    },
    (d) => {
      dataset(d).rows[0].value = "inconnu";
    },
    (d) => {
      currentScreen(d).blocks[0].component = "bpm.imaginaire";
    },
  ]) {
    const bad = structuredClone(spec);
    corrupt(bad);
    assert.throws(() => check(bad));
  }
});

test("un nouvel onglet, un bloc imbriqué et un champ se déclarent exclusivement en JSON", () => {
  const doc = structuredClone(spec);
  const node = {
    component: "bpm.card",
    props: { title: "Mandat" },
    children: [
      { component: "bpm.text", props: { children: { $bind: "intent" } } },
    ],
  };
  doc.shell.views.push({ id: "mandat", label: "Mandat", sections: [node] });
  const s = structuredClone(currentScreen(doc));
  s.id = "autre";
  s.blocks.push({ ...s.blocks[0], id: "cadre", component: "bpm.card", node });
  doc.screens.push(s);
  dataset(doc).fields.push({
    key: "texte",
    label: "Commentaire",
    type: "string",
  });
  check(doc);
  node.props.fake = true;
  assert.throws(() => check(doc));
});

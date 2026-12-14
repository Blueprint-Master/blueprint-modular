import {
  select,
  describe,
  names,
  version,
} from "../../packages/core/bin/selection.mjs";
import { vocabulary } from "../../packages/core/bin/vocabulary.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
let prompts = readFileSync(
  new URL(
    process.argv.includes("--products")
      ? "./products.txt"
      : process.argv.includes("--extra")
        ? "./unseen.txt"
        : "./cases.txt",
    import.meta.url,
  ),
  "utf8",
)
  .trim()
  .split("\n")
  .map((line) => line.split("|"));
const scores = {
  version,
  ids: 0,
  aliases: 0,
  aliasTop3: 0,
  intents: 0,
  top1: 0,
  top3: 0,
  ambiguous: 0,
  abstentions: 0,
  unsafe: 0,
  errors: [],
};
for (const name of names) {
  const r = select(name);
  assert.equal(r.status, "exact");
  assert.equal(r.candidates[0].name, name);
  assert.ok(describe(name).example);
  scores.ids++;
}
for (const [id, ...terms] of vocabulary) {
  for (const term of terms) {
    scores.aliases++;
    if (
      select(term)
        .candidates.slice(0, 3)
        .some((x) => x.name === "bpm." + id)
    )
      scores.aliasTop3++;
  }
}
for (const [id, q] of prompts) {
  const a = select(q),
    keys = a.candidates.map((c) => c.name.slice(4));
  if (id === "stage" || id === "none") {
    const expected = id === "stage" ? "ambiguous" : "unmatched";
    if (a.status !== expected) {
      scores.unsafe++;
      scores.errors.push([id, q, a.status, keys]);
    } else if (id === "stage") scores.ambiguous++;
    else scores.abstentions++;
    continue;
  }
  scores.intents++;
  if (keys[0] === id && a.status !== "ambiguous") scores.top1++;
  else scores.errors.push([id, q, a.status, keys]);
  if (keys.slice(0, 3).includes(id)) scores.top3++;
}
console.log(JSON.stringify(scores, null, 2));
assert.ok(
  scores.top1 / scores.intents >= 0.9 &&
    scores.top3 / scores.intents >= 0.97 &&
    !scores.unsafe &&
    scores.aliasTop3 === scores.aliases,
);

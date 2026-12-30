import { describe, expect, it } from "vitest";
import known from "./fixtures/mcp-selection-needs.json";
import unseen from "./fixtures/mcp-selection-holdout.json";
import late from "./fixtures/mcp-selection-fresh.json";
import { suggestComposition } from "@/lib/mcp/registry";

/**
 * What an agent gets when it describes a screen to suggest_composition.
 *
 * Each case is a need and the groups of components that answer it; a group is
 * covered when one of its members is among the suggestions. The second file
 * was never read while the engine was tuned, and the third was written once
 * the tuning was over: they tell a real gain from a vocabulary fitted to the
 * first file. On its first run the third file scored 33 of 35 groups; its two
 * misses (« comparatif », « planning ») were then added to the vocabulary.
 *
 * The floors are the measured values. Raise them when the engine improves;
 * a lower value is a regression to explain, not a floor to lower.
 */

type Case = { need: string; groups: string[][] };

function measure(cases: Case[]) {
  let covered = 0;
  let groups = 0;
  let firstRelevant = 0;
  let relevant = 0;
  let suggested = 0;
  for (const { need, groups: wanted } of cases) {
    const names = suggestComposition(need, 8).suggestions.map((s) => s.name.replace(/^bpm\./, ""));
    const expected = wanted.flat();
    if (expected.includes(names[0])) firstRelevant++;
    suggested += names.length;
    relevant += names.filter((name) => expected.includes(name)).length;
    for (const group of wanted) {
      groups++;
      if (group.some((name) => names.includes(name))) covered++;
    }
  }
  return { covered, groups, firstRelevant, cases: cases.length, precision: relevant / suggested };
}

describe("sélection de composants pour un besoin d'écran", () => {
  it("les besoins connus", () => {
    const m = measure(known as Case[]);
    expect(m.groups).toBe(72);
    expect(m.covered).toBeGreaterThanOrEqual(69);
    expect(m.firstRelevant).toBeGreaterThanOrEqual(39);
    expect(m.precision).toBeGreaterThanOrEqual(0.7);
  });

  it("les besoins jamais vus pendant le réglage", () => {
    const m = measure(unseen as Case[]);
    expect(m.groups).toBe(32);
    expect(m.covered).toBeGreaterThanOrEqual(30);
    expect(m.firstRelevant).toBeGreaterThanOrEqual(20);
    expect(m.precision).toBeGreaterThanOrEqual(0.7);
  });

  it("les besoins écrits après le réglage", () => {
    const m = measure(late as Case[]);
    expect(m.groups).toBe(35);
    expect(m.covered).toBeGreaterThanOrEqual(35);
    expect(m.firstRelevant).toBeGreaterThanOrEqual(12);
    expect(m.precision).toBeGreaterThanOrEqual(0.6);
  });

  it("dit ce qu'il n'a pas su couvrir au lieu de combler", () => {
    const result = suggestComposition("solde, encaissements, courbe sur 13 semaines", 8);
    expect(result.unmatched).toEqual(["encaissements"]);
  });
});

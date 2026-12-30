import { describe, expect, it } from "vitest";
import { DEMO_PROMPT, FALLBACK_RESULT } from "@/lib/built-for-ai/types";
import { getComponent, suggestComposition } from "@/lib/mcp/registry";

/** The answer shown when the demo route is unreachable must be the one the tool gives today. */
function liveDemo() {
  const r = suggestComposition(DEMO_PROMPT, 8);
  return {
    need: r.need,
    count: r.count,
    suggestions: r.suggestions.map((s) => ({
      name: s.name,
      slug: s.name.replace(/^bpm\./, "").toLowerCase(),
      category: s.category,
      description: s.description,
      why: s.why,
      verified: Boolean(getComponent(s.name)),
      meaning: s.meaning ?? null,
    })),
  };
}

describe("démonstration Built for AI", () => {
  it("la réponse de repli est celle de l'outil", () => {
    if (process.env.PRINT_DEMO) console.log("DEMOJSON" + JSON.stringify(liveDemo()));
    expect(JSON.parse(JSON.stringify(FALLBACK_RESULT))).toEqual(JSON.parse(JSON.stringify(liveDemo())));
  });
});

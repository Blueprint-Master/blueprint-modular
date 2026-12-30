import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");
const tokens = (css: string) => [...css.matchAll(/(--bpm-[\w-]+)\s*:/g)].map((m) => m[1]);

test("the light public site restates every colour the dark app theme changes", () => {
  const shell = read("app/studio-site.css").match(/\.site-shell\.studioSite\{([^}]*)\}/)?.[1] ?? "";
  const restated = new Set(tokens(shell));
  const dark = ["app/globals.css", "app/planotheque.css"].flatMap((file) =>
    [...read(file).matchAll(/^(?:html)?\[data-theme="dark"\] \{([^}]*)\}/gm)].flatMap((m) => tokens(m[1])));
  expect(dark).toContain("--bpm-code-bg");
  // The public pages render neither the app sidebar nor its focus ring token.
  const missing = dark.filter((t) => !restated.has(t) && !/^--bpm-(sidebar|focus-ring|radius)/.test(t));
  expect([...new Set(missing)]).toEqual([]);
});

test("palette swatches carry no border, which would repeat their gradient at the edge", () => {
  const rule = read("studio/src/work.css").match(/\.atelier \.palettes span \{[^}]*border-radius[^}]*\}/)?.[0] ?? "";
  expect(rule).toContain("inset");
  expect(rule).not.toMatch(/\bborder:/);
});

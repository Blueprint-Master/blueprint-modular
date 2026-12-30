import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");
// Android paints the bottom bar from the installed package: the web must follow it.
const system = JSON.parse(read("android/twa-manifest.json")).navigationColor.toLowerCase();

test("the Studio bars continue the Android system bars without a colour break", () => {
  expect(read("studio/index.html")).toContain(`name="theme-color" content="${system}"`);
  const css = read("studio/src/work.css");
  const bottom = css.match(/\.atelier \.mobile \{\s*display:grid;[^}]*background:(#[0-9a-f]{6})/);
  const top = css.match(/\.atelier \.bar \{[^}]*background:(#[0-9a-f]{6})/);
  expect([top?.[1], bottom?.[1]]).toEqual([system, system]);
});

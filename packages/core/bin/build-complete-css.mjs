/**
 * complete.css: everything the components need in a project without Tailwind.
 *
 * The components are written with Tailwind utilities. style.css holds only their
 * own rules, for hosts that already compile Tailwind; alone, it leaves a blank
 * project unstyled. This file adds the utilities the sources use, compiled once.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwind from "tailwindcss";

const here = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(here, "dist");
const style = readFileSync(resolve(dist, "style.css"), "utf8");
const content = ["../../components/bpm/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"].map((glob) => resolve(here, glob));

const [base, utilities] = await Promise.all(
  ["@tailwind base;", "@tailwind components; @tailwind utilities;"].map(async (css) =>
    (await postcss([tailwind({ content, theme: { extend: {} }, plugins: [] })]).process(css, { from: undefined })).css),
);
// The reset first, the components' own rules next, the utilities last: the order of a Tailwind host.
const [, imports, rules] = /^((?:@import[^;]+;)*)([\s\S]*)$/.exec(style);
const compact = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*\{/g, "{");
writeFileSync(resolve(dist, "complete.css"), imports + compact(base) + rules + compact(utilities));

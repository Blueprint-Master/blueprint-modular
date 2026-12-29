import { core, block, sample, validate, mode, swap, targets } from "./engine.js";

// Links describe a selection, never a project, executable code or user data.
const types = new Map(Object.entries(core).map(([type, name]) => [name, type]));
export function trial(key, en = false) {
  if (typeof key !== "string" || key.length > 200) return null;
  const [prefix, target, tone, ...names] = key.split(":");
  if (prefix !== "trial" || !Object.hasOwn(targets, target) ||
      !["light","dark"].includes(tone) || names.length < 1 || names.length > 3 ||
      names.some(name => !types.has(name)) || new Set(names).size !== names.length) return null;
  const p = sample(target, en);
  if (mode(p) !== tone) Object.assign(p, swap(p));
  p.name = names.length === 1 ? "bpm." + names[0] : en ? "My composition" : "Ma composition";
  p.pages = [{ id: "trial", name: en ? "Preview" : "Aperçu",
    blocks: names.map((name, i) => block(types.get(name), {}, "trial" + i)) }];
  return validate(p);
}

import { core, block, sample, validate, mode, swap, targets } from "./engine.js";
import { weekSample, weekCount } from "./week.js";

// Links describe a selection, never a project, executable code or user data.
const types = new Map(Object.entries(core).map(([type, name]) => [name, type]));
export function trial(key, en = false) {
  if (typeof key !== "string" || key.length > 200) return null;
  const [prefix, target, tone, ...names] = key.split(":");
  const stopped = names[0] === "~stop";
  if (stopped) names.shift();
  if (prefix !== "trial" || !Object.hasOwn(targets, target) ||
      !["light","dark"].includes(tone) || names.length < 1 || names.length > 3 ||
      names.some(name => !types.has(name)) || new Set(names).size !== names.length) return null;
  const count = weekCount(names);
  const linked = count >= 2;
  if (stopped && !linked) return null;
  const fields = linked ? weekSample(en, stopped).fields : {};
  const p = sample(target, en);
  if (mode(p) !== tone) Object.assign(p, swap(p));
  p.name = names.length === 1 ? "bpm." + names[0] : en ? "My composition" : "Ma composition";
  if (linked && count === names.length)
    p.name = stopped ? (en ? "Wednesday shutdown" : "Arrêt du mercredi")
      : (en ? "Workshop output" : "Production de l’atelier");
  p.pages = [{ id: "trial", name: en ? "Preview" : "Aperçu",
    blocks: names.map((name, i) => block(types.get(name), fields[name] ?? {}, "trial" + i)) }];
  return validate(p);
}

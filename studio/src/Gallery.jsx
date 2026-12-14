import React, { useState } from "react";
import { download } from "./export.js";
import { showcases } from "./showcases.js";
import { compose } from "./planner.js";
import { palettes, sample, targets } from "./engine.js";
import { Download, Plus, ChevronDown } from "lucide-react";
export function specimen(name, en = false) {
  if (!name) return null;
  if (Object.hasOwn(targets, name)) return sample(name, en);
  const entry = showcases.find((s) => s.id === name);
  if (!entry) return null;
  const p = compose(entry.plan);
  p.colors = [...palettes[entry.theme]];
  p.pages[0].name = entry.fr;
  p.pages[0].blocks[1].title = entry.fr;
  p.pages[0].blocks[1].over = "";
  return p;
}
export function Gallery({ Frame, activate }) {
  const [[id, p], pick] = useState(() => [
    showcases[0].id,
    specimen(showcases[0].id),
  ]);
  const s = showcases.find((t) => t.id === id);

  return (
    <div className="examples">
      <div className="caseMenu">
        <label>
          Exemple d’application
          <span className="select">
            <select
              value={id}
              onChange={(e) => pick([e.target.value, specimen(e.target.value)])}
            >
              {showcases.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <ChevronDown />
          </span>
        </label>
        <h3>{s.fr}</h3>
        <div>
          {s.plan.components.map((b, i) => (
            <code key={i}>{b.name}</code>
          ))}
        </div>
        <p>Exemple adapté avec des données fictives. {s.limit}</p>
        <button className="primary" onClick={() => activate(p)}>
          <Plus />
          Créer une copie
        </button>
        <button
          className="border"
          onClick={() =>
            download(
              s.id + "-plan.json",
              JSON.stringify(s.plan, null, 2),
              "application/json",
            )
          }
        >
          <Download />
          Plan pour une IA
        </button>
      </div>
      <div className="casePreview">
        <Frame key={id} p={p} mode="auto" full />
      </div>
    </div>
  );
}

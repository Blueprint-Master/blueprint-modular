import React, { useState } from "react";
import { download } from "./export.js";
import { showcases, exerciseId } from "./showcases.js";
import { applications, rights, previewLabel } from "./applications.js";
import { compose } from "./planner.js";
import { palettes, sample, targets } from "./engine.js";
import { Download, Plus, ChevronDown } from "lucide-react";

export function specimen(name, en = false) {
  if (!name) return null;
  if (Object.hasOwn(targets, name)) return sample(name, en);
  // Old bookmarks still open the anonymous exercise.
  const entry = showcases.find((s) => s.id === name || exerciseId(s) === name);
  if (!entry) return null;
  const p = compose(entry.plan);
  p.colors = [...palettes[entry.theme]];
  p.pages[0].name = entry.fr;
  p.pages[0].blocks[1].title = entry.fr;
  p.pages[0].blocks[1].over = "";
  return p;
}

export function Gallery({ Frame, activate }) {
  const [id, pick] = useState(showcases[0].id);
  const [failedPreviews, setFailedPreviews] = useState(() => new Set());
  const [preview, show] = useState(null);
  const s = showcases.find((t) => t.id === id);
  const product = applications[id];
  const page = "https://blueprint-modular.com/galerie#" + id;
  return (
    <div className="examples">
      <div className="caseMenu">
        <label>
          Application
          <span className="select">
            <select value={id} onChange={(e) => {
              pick(e.target.value);
              show(null);
            }}>
              {showcases.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
            <ChevronDown />
          </span>
        </label>
        {product.icon && <img key={id} alt="" width="56" height="56" style={{borderRadius: 13}}
          src={"https://blueprint-modular.com" + product.icon} referrerPolicy="no-referrer"
          onError={e => {e.currentTarget.hidden = true;}} />}
        <h3>{s.name}</h3>
        <p>{product.summary}</p>
        <a href={product.url || page} target="_blank" rel="noopener noreferrer">
          {product.url ? "Ouvrir le site du produit" : "Voir la fiche publique"}
        </a>
        {product.image && !failedPreviews.has(id) ? (
          <figure style={{margin: "16px 0"}}>
            <img alt={"Aperçu de " + s.name} referrerPolicy="no-referrer"
              src={"https://blueprint-modular.com" + product.image} style={{display: "block", maxWidth: "100%", maxHeight: 240, margin: "0 auto"}}
              onError={() => setFailedPreviews(previous => new Set(previous).add(id))} />
            <figcaption><small>{previewLabel(product)}</small></figcaption>
          </figure>
        ) : <p><small>{product.image
          ? "Impossible de charger l’aperçu."
          : "Aperçu de version vérifié non disponible."}</small></p>}
        <p><small>{rights.fr}</small></p>
      </div>
      <div className="caseMenu" key={id}>
        <h3>Exercice · {s.fr}</h3>
        <p>Données fictives. {s.limit}</p>
        {s.plan.components.map((b, i) => <code key={i}>{b.name}</code>)}
        {preview && <div className="casePreview"><Frame p={preview} mode="auto" full /></div>}
        <button className="border" aria-expanded={!!preview}
          onClick={() => show(preview ? null : specimen(id))}>
          {preview ? "Fermer l’aperçu" : "Essayer l’exercice"}
        </button>
        <button className="primary" onClick={() => activate(specimen(id))}>
          <Plus /> Créer un projet à partir de l’exercice
        </button>
        <button className="border" onClick={() =>
          download(exerciseId(s) + ".json", JSON.stringify(s.plan, null, 2), "application/json")
        }>
          <Download /> Plan de l’exercice pour une IA
        </button>
      </div>
    </div>
  );
}

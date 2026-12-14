import React, { useState } from "react";
import { recipes } from "./recipes.js";
import { info } from "./planner.js";
export function Recipes({ insert }) {
  const [id, pick] = useState(recipes[0].id);
  const r = recipes.find((item) => item.id === id);
  const items = r.components.map((i) => ({
    ...i,
    studio: info(i.name).studio,
    review: info(i.name).review,
  }));
  return (
    <section className="recipes">
      <div className="recipe-list">
        {recipes.map((item) => (
          <button
            key={item.id}
            aria-pressed={id === item.id}
            onClick={() => pick(item.id)}
          >
            {item.title}
            <small>{item.components.length} blocs</small>
          </button>
        ))}
      </div>
      <div className="recipe-body">
        <h3>{r.title}</h3>
        <p>{r.summary}</p>
        <ol>
          {items.map((i) => (
            <li key={i.name}>
              <strong>{i.fields.title || i.studio.label}</strong>
              <code>{i.name}</code>
              {i.review === "needs-curation" && <small>Usage à arbitrer</small>}
            </li>
          ))}
        </ol>
        <p>
          Exemple local. Les données saisies pendant l’essai disparaissent à la
          fermeture de la vue.
        </p>
        <button
          className="primary"
          onClick={() =>
            insert(
              items.map((i) => ({ type: i.studio.type, fields: i.fields })),
            )
          }
        >
          Ajouter les {items.length} blocs
        </button>
      </div>
    </section>
  );
}

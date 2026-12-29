import React from "react";
import { info, plan } from "./planner.js";
const messages = {
  unmatched: "Aucune correspondance fiable. Essayez un verbe et un objet.",
  review:
    "Plusieurs choix possibles ou fiche à arbitrer. Vérifiez l’usage avant d’ajouter.",
  integrate: "Intégration React requise",
  ready: "Prêt à ajouter",
  sample: "Exemple local à raccorder",
};
function Choice({ c, add, action, limited }) {
  const d = info(c.name),
    b = c.studio;
  return (
    <article>
      <div>
        <h4>{b.label || c.name}</h4>
        {b.insertable && !limited ? (
          action !== "integrate" && (
            <button onClick={() => add(b.type)}>
              Ajouter{b.sampleOnly ? " l’exemple" : ""}
            </button>
          )
        ) : (
          <small>{limited ? "À résoudre" : "Référence React"}</small>
        )}
      </div>
      <code>
        {b.insertable ? c.name + " · " : ""}
        {b.mode === "reference_only"
          ? "Code requis"
          : b.entry.split("/").at(-1)}
      </code>
      <p>{c.meaning}</p>
      {c.constraints && <p>{c.constraints}</p>}
      <details>
        <summary>Usage, limites et code</summary>
        <p>{d.use}</p>
        {b.guidance && <p>{b.guidance}</p>}
        {d.avoid && (
          <p>
            <b>À éviter</b> · {d.avoid}
          </p>
        )}
        <p>Correspondance · {c.reason}</p>
        <pre>{d.example}</pre>
        <pre>{d.props}</pre>
        {b.insertable && (
          <>
            <b>Champs Studio</b>
            <pre>
              {JSON.stringify({ name: d.name, fields: b.fields }, null, 2)}
            </pre>
          </>
        )}
        {d.related?.length > 0 && <p>Associations · {d.related.join(", ")}</p>}
      </details>
    </article>
  );
}
export function Intent({ q, set, target, add, insert }) {
  const intents = q
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!intents.length)
    return (
      <div className="try">
        <span>Essayez</span>
        {[
          "Question avant la réponse",
          "Heure mondiale",
          "Nuancier",
          "Liste à cocher",
        ].map((s) => (
          <button key={s} onClick={() => set(s)}>
            {s}
          </button>
        ))}
      </div>
    );
  if (intents.length > 12)
    return <p>Précisez jusqu’à douze besoins à la fois.</p>;
  const result = plan(intents, target);
  return (
    <section className="intent">
      <div className="compose">
        <span role="status">
          {intents.length > 1
            ? intents.length + " besoins"
            : "Recherche par usage"}{" "}
          · Core {result.version}
        </span>
        {result.components && intents.length > 1 && (
          <button
            className="primary"
            onClick={() =>
              insert(result.steps.map((s) => s.candidates[0].studio.type))
            }
          >
            Ajouter les {intents.length} blocs
          </button>
        )}
      </div>
      {result.steps.map(({ query, candidates, action, limitation }, i) => (
        <section key={i + query}>
          <h3>{query}</h3>
          <p>{limitation || messages[action]}</p>
          {candidates.map((c) => (
            <Choice key={c.name} c={c} add={add} action={action} limited={Boolean(limitation)} />
          ))}
        </section>
      ))}
    </section>
  );
}

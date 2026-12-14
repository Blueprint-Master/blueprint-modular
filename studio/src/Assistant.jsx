import React, { useState, useRef } from "react";
import { brief, readPlan, samplePlan } from "./assistant.js";
import { prepare, check } from "./bridge.js";
import { download } from "./export.js";
import { targets } from "./engine.js";
const labels = {
  ready: "Prêt",
  review: "Choix nécessaire",
  unmatched: "Besoin non couvert",
  integrate: "Code React requis",
  sample: "Exemple à raccorder",
};
const serialize = (o) => JSON.stringify(o, null, 2);
const bytes = (o) => new TextEncoder().encode(JSON.stringify(o)).length;
export function Assistant({ target, activate, Frame }) {
  const [format, setFormat] = useState(target),
    [need, setNeed] = useState(""),
    [raw, setRaw] = useState(""),
    [ready, setReady] = useState(null),
    [err, warn] = useState(""),
    [notice, tell] = useState("");
  const result = useRef(),
    box = useRef();
  const full = React.useMemo(() => brief(format), [format]);
  const requests = need
    .split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  let job = full,
    issue = "";
  if (requests.length)
    try {
      job = prepare(format, requests);
    } catch (e) {
      issue = e.message;
    }
  const blocked = !!issue || !job.example;
  const change = (s) => {
    setRaw(s);
    setReady(null);
    warn("");
    tell("");
  };
  const inspect = () => {
    try {
      const r = readPlan(raw);
      const plan = JSON.parse(
        raw.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, "$1"),
      );
      if (r.project.target !== format)
        throw Error(
          "Le plan vise le format « " +
            targets[r.project.target] +
            " ». Sélectionnez ce format ou corrigez target.",
        );
      const diagnosis = check(plan);
      if (
        requests.length &&
        (!job.example ||
          JSON.stringify(r.entries.map((e) => e.name)) !==
            JSON.stringify(job.example.components.map((c) => c.name)))
      ) {
        throw Error(
          "Le plan ne reprend pas les composants demandés dans le même ordre. Corrigez-le ou effacez les besoins pour examiner cette autre proposition.",
        );
      }
      setReady({ ...r, diagnosis });
      warn("");
      requestAnimationFrame(() => {
        result.current?.focus();
        result.current?.scrollIntoView({ block: "start" });
      });
    } catch (e) {
      warn(e.message);
      setReady(null);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(job));
      tell("Fiches copiées. Joignez-les à votre demande.");
    } catch {
      tell("Copie indisponible. Téléchargez le fichier.");
    }
  };
  const example = () =>
    change(serialize(requests.length ? job.example : samplePlan(format)));
  return (
    <div className="aiBrief">
      <section>
        <div className="between">
          <h3>1. Choisir les fiches</h3>
          <select
            aria-label="Format du plan"
            value={format}
            onChange={(e) => {
              setFormat(e.target.value);
              change(raw);
            }}
          >
            {Object.entries(targets).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <p>
          Un besoin par ligne. Laissez vide pour transmettre les{" "}
          {full.controls.length} fiches. Le fichier exclut vos recherches et vos
          projets.
        </p>
        <textarea
          aria-label="Besoins à couvrir"
          rows={2}
          placeholder="Heure mondiale&#10;Liste à cocher"
          value={need}
          maxLength={3000}
          onChange={(e) => {
            setNeed(e.target.value);
            change(raw);
          }}
        />
        <div className="picks">
          {[
            [
              "Révision",
              "Question avant la réponse; Liste à cocher; bpm.textarea",
            ],
            ["Horlogerie", "Heure mondiale; bpm.lineChart; bpm.timeInput"],
            ["Typographie", "bpm.fontSpecimen; Nuancier; bpm.rating"],
          ].map(([label, v]) => (
            <button
              key={label}
              onClick={() => {
                setNeed(v.split("; ").join("\n"));
                change(raw);
              }}
            >
              {label}
            </button>
          ))}
          {need && (
            <button
              onClick={() => {
                setNeed("");
                change(raw);
              }}
            >
              Effacer
            </button>
          )}
        </div>
        {issue && <p role="alert">{issue}</p>}
        {job.steps && !blocked && (
          <details className="resolved">
            <summary>
              {job.steps.length}{" "}
              {job.steps.length === 1 ? "besoin résolu" : "besoins résolus"}
            </summary>
            {job.steps.map((s) => (
              <p key={s.position}>
                <code>{s.options[0].name}</code> · {s.options[0].meaning}
              </p>
            ))}
          </details>
        )}
        {blocked &&
          job.steps?.map((s, i) => (
            <div className="need" key={i}>
              <strong>
                {s.position} · {labels[s.action]}
              </strong>
              {s.options.map((c) =>
                s.action === "review" &&
                c.available &&
                c.review !== "needs-curation" ? (
                  <button
                    className="border"
                    key={c.name}
                    onClick={() => {
                      setNeed(
                        requests
                          .map((v, j) => (i === j ? c.name : v))
                          .join("\n"),
                      );
                      change(raw);
                    }}
                  >
                    {c.name} · {c.meaning}
                  </button>
                ) : (
                  <span key={c.name}>
                    {c.name} · {c.meaning}
                  </span>
                ),
              )}
            </div>
          ))}
        {blocked ? (
          <p role="status">
            Précisez les besoins signalés avant d’envoyer les fiches. Les
            composants qui demandent du code doivent être traités séparément.
          </p>
        ) : (
          <>
            <p className="weight">
              {job.controls.length}{" "}
              {job.controls.length === 1 ? "fiche" : "fiches"} sur{" "}
              {full.controls.length} · {bytes(job).toLocaleString("fr-FR")}{" "}
              octets{" "}
              {bytes(job) < bytes(full) &&
                " · " +
                  Math.round((1 - bytes(job) / bytes(full)) * 100) +
                  " % de données en moins"}
            </p>
            <div className="picks">
              <button className="border" onClick={copy}>
                Copier les fiches
              </button>
              <button
                className="border"
                onClick={() =>
                  download(
                    "Modular-IA-" + format + ".json",
                    JSON.stringify(job),
                    "application/json",
                  )
                }
              >
                Télécharger les fiches pour l’IA
              </button>
            </div>
          </>
        )}
        {notice && <p role="status">{notice}</p>}
      </section>
      <section>
        <h3>2. Vérifier la proposition</h3>
        <p>
          Joignez les fiches à votre demande dans l’assistant de votre choix.
          Collez le plan reçu ici.
        </p>
        <textarea
          aria-label="Plan JSON de l’assistant"
          ref={box}
          rows={5}
          maxLength={500000}
          value={raw}
          onChange={(e) => change(e.target.value)}
          placeholder="Plan JSON"
        />
        <div className="picks">
          <button onClick={example} disabled={blocked}>
            Essayer un exemple
          </button>
          <button className="primary" disabled={!raw.trim()} onClick={inspect}>
            Vérifier le plan
          </button>
        </div>
        {err && <p role="alert">{err}</p>}
      </section>
      {ready && (
        <section className="proposed">
          <h3 ref={result} tabIndex={-1}>
            {ready.project.name} · {targets[ready.project.target]}
          </h3>
          <div className="trial">
            <Frame
              key={ready.project.id}
              p={ready.project}
              pageId={ready.project.pages[0].id}
              mode={
                format === "app"
                  ? "phone"
                  : format === "extension"
                    ? "popup"
                    : "auto"
              }
              go={() => {}}
            />
          </div>
          <ol>
            {ready.entries.map((d, i) => {
              const a = ready.diagnosis.items[i];
              return (
                <li key={i}>
                  <strong>{d.studio.label}</strong> <code>{d.name}</code>
                  {a.sampleOnly && " · Exemple à raccorder"}
                  {a.review === "needs-curation" && " · À arbitrer"}
                  {a.defaults.length > 0 && (
                    <small>
                      Valeurs d’exemple conservées · {a.defaults.join(", ")}
                    </small>
                  )}
                  {a.limits && <small>{a.limits}</small>}
                </li>
              );
            })}
          </ol>
          <p>
            Les saisies de cet essai sont temporaires. Le projet en cours sera
            conservé.
          </p>
          <div className="picks">
            <button
              onClick={() => {
                box.current?.focus();
                box.current?.scrollIntoView({ block: "center" });
              }}
            >
              Modifier le plan
            </button>
            <button className="primary" onClick={() => activate(ready.project)}>
              Ouvrir en nouveau projet
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

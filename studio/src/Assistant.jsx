import {
  Copy,
  Download,
  ClipboardPaste,
  ChevronDown,
  Check,
  X,
} from "lucide-react";
import React, { useState, useRef } from "react";
import { brief, compactBrief, readPlan, samplePlan } from "./assistant.js";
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
  const feedbackId = React.useId();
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
  const packet = compactBrief(job);
  const blocked = !!issue || !job.example;
  const guidance = job.steps?.find((s) => s.guidance)?.guidance;
  const generated = useRef(null);
  const change = (s, isExample = false) => {
    generated.current = isExample ? s : null;
    setRaw(s);
    setReady(null);
    warn("");
    tell("");
  };
  const inspect = (input = raw) => {
    try {
      const r = readPlan(input);
      const plan = JSON.parse(
        input.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, "$1"),
      );
      if (r.project.target !== format)
        throw Error(
          "Le plan vise le format « " +
            targets[r.project.target] +
            " ». Sélectionnez ce format ou corrigez target.",
        );
      const diagnosis = check(plan);
      if (guidance) {
        throw Error(guidance.title + ". " + guidance.recovery);
      }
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
      await navigator.clipboard.writeText(JSON.stringify(packet));
      tell("Fiches copiées. Joignez-les à votre demande.");
    } catch {
      tell("Copie indisponible. Téléchargez le fichier.");
    }
  };
  const example = () =>
    change(serialize(requests.length ? job.example : samplePlan(format)), true);
  return (
    <div className="aiBrief">
      <section>
        <div className="between">
          <h3>
            <span>1</span>Choisir les fiches
          </h3>
          <span className="select">
            <select
              aria-label="Format du plan"
              value={format}
              onChange={(e) => {
                setFormat(e.target.value);
                change(generated.current === raw ? "" : raw);
              }}
            >
              {Object.entries(targets).map(([v, n]) => (
                <option key={v} value={v}>
                  {n}
                </option>
              ))}
            </select>
            <ChevronDown />
          </span>
        </div>
        <p>
          Décrivez un besoin par ligne. Laissez le champ vide pour obtenir
          toutes les fiches.
        </p>
        <textarea
          aria-label="Besoins à couvrir"
          rows={2}
          placeholder="Heure mondiale&#10;Liste à cocher"
          value={need}
          maxLength={3000}
          onChange={(e) => {
            setNeed(e.target.value);
            change(generated.current === raw ? "" : raw);
          }}
        />
        <div className="picks presets">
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
              aria-pressed={need === v.split("; ").join("\n")}
              onClick={() => {
                setNeed(v.split("; ").join("\n"));
                change(generated.current === raw ? "" : raw);
              }}
            >
              {label}
            </button>
          ))}
          {need && (
            <button
              onClick={() => {
                setNeed("");
                change(generated.current === raw ? "" : raw);
              }}
            >
              <X />
              Effacer
            </button>
          )}
        </div>
        {issue && <p role="alert">{issue}</p>}
        {job.steps && !blocked && !raw.trim() && (
          <button type="button" className="primary" onClick={()=>{
            const demo = serialize({...job.example,title:"Exemple · données fictives"});
            change(demo, true);
            inspect(demo);
          }}>Voir un exemple local sans IA</button>
        )}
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
                {s.position} · {s.guidance?.title ?? labels[s.action]}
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
                      change(generated.current === raw ? "" : raw);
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
              {s.limitation && <span>{s.limitation}</span>}
              {s.guidance && <span>{s.guidance.recovery}</span>}
            </div>
          ))}
        {blocked ? (
          <p role="status">
            Précisez les besoins signalés avant d’envoyer les fiches.
            {job.steps?.some((s) => s.action === "integrate" && !s.guidance) &&
              " Les composants qui demandent du code doivent être traités séparément."}
          </p>
        ) : (
          <>
            <p className="weight">
              {job.controls.length}{" "}
              {job.controls.length === 1 ? "fiche" : "fiches"} sur{" "}
              {full.controls.length} · {bytes(packet).toLocaleString("fr-FR")}{" "}
              octets{" "}
              {bytes(packet) < bytes(full) &&
                " · " +
                  Math.round((1 - bytes(packet) / bytes(full)) * 100) +
                  " % de données en moins que le catalogue complet"}
            </p>
            <div className="picks aiActions">
              <button className="border" onClick={copy}>
                <Copy />
                Copier les fiches
              </button>
              <button
                className="border"
                aria-label="Télécharger les fiches pour l’IA"
                onClick={() =>
                  download(
                    "Modular-IA-" + format + ".json",
                    JSON.stringify(packet),
                    "application/json",
                  )
                }
              >
                <Download />
                Télécharger
              </button>
            </div>
          </>
        )}
        {notice && <p role="status">{notice}</p>}
      </section>
      <section>
        <div className="between">
          <h3>
            <span>2</span>Vérifier le plan
          </h3>
          <button
            className="paste"
            onClick={async () => {
              try {
                const text = await navigator.clipboard.readText();
                if (!text.trim() || text.length > 500000) throw Error();
                change(text);
              } catch {
                warn(
                  "Collez le plan dans le champ « Plan JSON de l’assistant ».",
                );
                box.current?.focus();
              }
            }}
          >
            <ClipboardPaste />
            Coller
          </button>
        </div>
        <p>
          Envoyez les fiches à votre assistant avec votre demande, puis collez
          sa réponse ici.
        </p>
        <textarea
          aria-label="Plan JSON de l’assistant"
          aria-describedby={err ? feedbackId : undefined}
          ref={box}
          rows={5}
          maxLength={500000}
          value={raw}
          onChange={(e) => change(e.target.value)}
          placeholder="Plan JSON de l’assistant"
        />
        <div className="picks aiActions">
          <button className="border" onClick={example} disabled={blocked}>
            Essayer un exemple
          </button>
          <button className="primary" disabled={!raw.trim()} onClick={() => inspect()}>
            <Check />
            Vérifier le plan
          </button>
        </div>
        {err && (
          <p id={feedbackId} role="alert">
            {err}
          </p>
        )}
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

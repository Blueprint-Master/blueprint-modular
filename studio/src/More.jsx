import React, { useState, useRef } from "react";
import { rows } from "./engine.js";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Star,
  Calendar,
  Bookmark,
  Copy,
  Search,
} from "lucide-react";
export function More({ x, p, move, t, store }) {
  const ref = useRef(),
    r = rows(x.lines || "");
  const [i, choose] = useState(0),
    [s, set] = useState(""),
    [msg, say] = useState("");
  const answer = r[i] || [],
    n = r.length;
  switch (x.type) {
    case "cover":
      return (
        <article className="coverbox">
          <div>
            <small>{x.over}</small>
            <h1>{x.title}</h1>
            <p>{x.body}</p>
            <button className="solid" onClick={() => move(x.to)}>
              {x.action}
            </button>
          </div>
          {x.image && <img src={x.image} alt={x.alt} />}
        </article>
      );
    case "dialog":
      return (
        <>
          <button className="solid" onClick={() => ref.current.showModal()}>
            {x.action}
          </button>
          <dialog ref={ref} aria-label={x.title}>
            <h2>{x.title}</h2>
            <p>{x.body}</p>
            <form method="dialog">
              <button className="solid">{t("Fermer", "Close")}</button>
            </form>
          </dialog>
        </>
      );
    case "timeline":
      return (
        <>
          <h2>{x.title}</h2>
          <ol className="tl">
            {r.map(([a, b], j) => (
              <li key={j}>
                <b>{a}</b>
                <p>{b}</p>
              </li>
            ))}
          </ol>
        </>
      );
    case "directory":
      return (
        <>
          <h2>{x.title}</h2>
          <label className="pair">
            <Search />
            <input
              placeholder={t("Filtrer…", "Filter…")}
              aria-label={t("Filtrer", "Filter")}
              value={s}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          {r
            .filter((l) => l.join(" ").toLowerCase().includes(s.toLowerCase()))
            .map(([a, b], j) => (
              <details key={j}>
                <summary>{a}</summary>
                <p>{b}</p>
              </details>
            ))}
          {!r.some((l) =>
            l.join(" ").toLowerCase().includes(s.toLowerCase()),
          ) && t("Aucun résultat", "No match")}
        </>
      );
    case "copy":
      return (
        <aside>
          <pre style={{ whiteSpace: "pre-wrap" }}>{x.body}</pre>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(x.body);
                say(t("Copié", "Copied"));
              } catch {
                say(
                  t("Sélectionnez le texte pour le copier", "Select to copy"),
                );
              }
            }}
          >
            <Copy />
            {x.action}
          </button>
          <span role="status">{msg}</span>
        </aside>
      );
    case "flash":
      return (
        <aside>
          <small>
            {x.title} · {i + 1} / {n}
          </small>
          <h2>{answer[0]}</h2>
          {s && <p>{answer[1]}</p>}
          <button
            className="solid"
            onClick={() => {
              if (!s) set("yes");
              else {
                choose((i + 1) % Math.max(n, 1));
                set("");
              }
            }}
          >
            {s ? t("Suivante", "Next") : x.action}
          </button>
        </aside>
      );
    case "steps":
      return (
        <>
          <h2>{x.title}</h2>
          <progress max={n || 1} value={i + 1} />
          <h3>{answer[0]}</h3>
          <p>{answer[1]}</p>
          <div className="pair">
            <button disabled={i === 0} onClick={() => choose(i - 1)}>
              {t("Précédent", "Back")}
            </button>
            <button onClick={() => choose((i + 1) % Math.max(n, 1))}>
              {i + 1 >= n ? t("Recommencer", "Restart") : t("Suivant", "Next")}
            </button>
          </div>
        </>
      );
    case "date":
      return (
        <label>
          {x.title}
          <input type="date" value={s} onChange={(e) => set(e.target.value)} />
          {s &&
            new Date(s + "T12:00:00").toLocaleDateString(p.lang, {
              dateStyle: "full",
            })}
        </label>
      );
    case "rating":
      return (
        <fieldset>
          <legend>{x.title}</legend>
          <div className="center">
            {[1, 2, 3, 4, 5].map((j) => (
              <button
                key={j}
                aria-label={j + " / 5"}
                aria-pressed={i === j}
                onClick={() => choose(j)}
              >
                <Star fill={i >= j ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
        </fieldset>
      );
    case "radio":
      return (
        <fieldset>
          <legend>{x.title}</legend>
          {r.map(([l], j) => (
            <label className="pair" key={j}>
              {l}
              <input
                name={x.id}
                type="radio"
                checked={i === j}
                onChange={() => choose(j)}
              />
            </label>
          ))}
        </fieldset>
      );
    case "empty":
      return (
        <aside className="focus">
          <Bookmark />
          <h2>{x.title}</h2>
          <p>{x.body}</p>
          <button className="solid" onClick={() => move(x.to)}>
            {x.action}
          </button>
        </aside>
      );
    case "counter":
      return (
        <aside>
          <h2>{x.title}</h2>
          <div className="center">
            <button
              className="solid"
              onClick={() => choose(i - 1)}
              aria-label={t("Diminuer", "Decrease")}
            >
              −
            </button>
            <time>
              {i} {x.unit}
            </time>
            <button
              className="solid"
              onClick={() => choose(i + 1)}
              aria-label={t("Augmenter", "Increase")}
            >
              +
            </button>
          </div>
        </aside>
      );
  }
}

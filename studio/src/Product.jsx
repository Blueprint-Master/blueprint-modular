import { Analysis } from "./Analysis.jsx";
import { analyse, parseSheet } from "./sheet.js";
import { readEntries, saveEntries } from "./entryStore.js";
import { Essential } from "./Essential.jsx";
import { essentials } from "./essentials.js";
import { Portable } from "./Portable.jsx";
import { portableKit } from "./portableKit.js";
import { More } from "./More.jsx";
import React, { useState, useEffect, useRef } from "react";
import { bpm } from "@blueprint-modular/core/artifact";
import { BpmI18nProvider } from "@blueprint-modular/core/essentials";
import {
  Sun,
  Moon,
  Globe2,
  Clock3,
  Trash2,
  Check,
  Plus,
  Menu,
  X,
  Settings2,
  BookOpen,
  Timer,
  MapPin,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import { Dial, Landscape, parts } from "./Dial.jsx";
import { rows, number, validUrl, zoneOk, metricProblem, metricComparisonBasis, comparisonExplanation, lineChartComparisonBasis, metricValue, numericProblem } from "./engine.js";
import { civilChartRows } from "./observations.js";
function useTime() {
  const [now, set] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}
function ClockFace({ x, hero, move, t }) {
  const now = useTime(),
    time = parts(now, x.zone);
  if (!time) return <aside role="status">{t("Fuseau horaire inconnu", "Unknown time zone")}</aside>;
  const watch = <Dial zone={x.zone} time={time} />;
  if (hero)
    return (
      <div className="hero" data-light={time.hour < 6 || time.hour >= 20
        ? "night" : time.hour < 8 || time.hour >= 17 ? "amber" : "day"}>
        <Landscape />
        <div className="intro">
          <small>{x.over}</small>
          <h1>{x.title}</h1>
          <p>{x.body}</p>
          <button className="solid" onClick={() => move(x.to)}>
            {x.action}
          </button>
        </div>
        <div className="chronometer">
          {watch}
          <div className="dialCaption">
            <span>{x.zone.split("/").pop().replaceAll("_", " ")}</span>
            <time>{time.hour}:{time.minute}:{time.second}</time>
          </div>
        </div>
      </div>
    );
  return (
    <div className="focus">
      {watch}
      <h1>{x.title}</h1>
      <time>
        {time.hour} : {time.minute} : {time.second}
      </time>
    </div>
  );
}
function Cities({ x, lang }) {
  const now = useTime();
  return (
    <>
      <h2>{x.title}</h2>
      <div className="cities">
        {rows(x.lines).map(([name, z], i) => {
          const time = parts(now, z);
          if (!time) return <div key={i}>{name} · {lang === "en" ? "Unknown time zone" : "Fuseau horaire inconnu"}</div>;
          const night = time.hour >= 19 || time.hour < 7,
            Icon = night ? Moon : Sun;
          return (
            <div key={i}>
              <div className="pair">
                <span>{name}</span>
                <Icon size={20} />
              </div>
              <time>
                {time.hour}:{time.minute}
              </time>
              <div>
                {zoneOk(z) &&
                  now.toLocaleDateString(lang, {
                    day: "numeric",
                    month: "long",
                    weekday: "short",
                    timeZone: z,
                  })}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
function Stopwatch({ x, t }) {
  const [started, start] = useState(null),
    [elapsed, set] = useState(0),
    [total, commit] = useState(0);
  useEffect(() => {
    if (started === null) return;
    const tick = () => set(performance.now() - started);
    tick();
    const id = setInterval(tick, 41);
    return () => clearInterval(id);
  }, [started]);
  const n = Math.floor((elapsed + total) / 10),
    two = (x) => String(x).padStart(2, "0");
  return (
    <div className="focus">
      <h2>{x.title}</h2>
      <time>
        {two(Math.floor(n / 6000))}:{two(Math.floor(n / 100) % 60)}.
        {two(n % 100)}
      </time>
      <div className="center">
        <button
          onClick={() => {
            start(null);
            set(0);
            commit(0);
          }}
          aria-label={t("Réinitialiser", "Reset")}
        >
          <RotateCcw />
        </button>
        <button
          className="solid"
          onClick={() => {
            if (started === null) start(performance.now());
            else {
              commit(total + performance.now() - started);
              set(0);
              start(null);
            }
          }}
        >
          {started === null ? (
            <>
              <Play />
              {t("Démarrer", "Start")}
            </>
          ) : (
            <>
              <Pause />
              Pause
            </>
          )}
        </button>
      </div>
    </div>
  );
}
function Insights({x,t,source}) {
  const [alternate,change] = useState(false);
  const en=t(false,true);
  try {
    analyse(source,x.analysis,en,alternate);
    return <>
      <Analysis source={source} settings={x.analysis} en={en} alternate={alternate} change={change}/>
      <small>{t("La simulation porte sur tout le tableau. La recherche filtre uniquement les lignes ci-dessous.",
        "The simulation uses the whole table. Search only filters the rows below.")}</small>
    </>;
  } catch (e) {
    return <aside role="alert">{e.message}</aside>;
  }
}
function Grid({ x, t }) {
  const [sort, set] = useState([-1, 1]),
    [q, search] = useState("");
  const en=t(false,true);
  // One normalized source for the chart, rows and sorting, even when CSV was
  // pasted directly into a block. Keep malformed drafts visible for repair.
  const {source,error}=React.useMemo(()=>{
    if (!x.analysis) return {};
    try { return {source:parseSheet(x.lines,en)}; }
    catch (e) { return {error:e.message}; }
  },[x.analysis,x.lines,en]);
  const [header = [], ...data] = rows(source?.lines ?? x.lines);
  // The source may already be chronological. Sorting is an explicit choice.
  const list = data.filter(l => l.join(" ").toLowerCase().includes(q.toLowerCase()));
  if (sort[0] >= 0 && sort[0] < header.length) {
    const index=sort[0];
    const collator=new Intl.Collator(undefined,{numeric:true});
    const byText=(a,b)=>collator.compare(String(a[index]),String(b[index]));
    let compare=byText;
    if (source) {
      const {kind,order}=source;
      const field=order.indexOf(index);
      if (field!==(kind==="invoices"?0:-1)) {
        const key=field===(kind==="invoices"?1:0)
          ? row=>Date.parse(row[index].replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$2-$1"))
          : row=>Number(row[index].replace(/\s/g,"").replace(",","."));
        compare=(a,b)=>key(a)-key(b);
      }
    }
    list.sort((a,b)=>sort[1]*compare(a,b));
  }
  return (
    <>
      {error && <aside role="alert">{error}</aside>}
      {source && <Insights key={x.analysis.base+"|"+source.lines} x={x} t={t} source={source}/>}
      <h2>{x.title}</h2>
      <input
        placeholder={t("Rechercher…", "Search…")}
        aria-label={t("Rechercher", "Search")}
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {header.map((l, i) => (
                <th
                  key={i}
                  aria-sort={
                    sort[0] === i
                      ? sort[1] === 1
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    onClick={() => set(sort[0] !== i ? [i, 1] : sort[1] === 1 ? [i, -1] : [-1, 1])}
                  >
                    {l}
                    {sort[0] === i ? (sort[1] === 1 ? " ↑" : " ↓") : ""}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((line, i) => (
              <tr key={i}>
                {line.map((l, j) => (
                  <td key={j}>{l}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!list.length && t("Aucun résultat", "No results")}
    </>
  );
}
function useStore(store, key, type, initial) {
  const [state, update] = useState(() => readEntries(store, key, type, initial));
  function save(value) {
    const next = saveEntries(store, key, type, state, value);
    update(next);
    return !next.issue;
  }
  return [state.value, save, state.issue];
}

function StorageAlert({ issue, t, preferences }) {
  if (!issue) return null;
  const message = {
    invalid: t("Données locales illisibles. Copie conservée, modification bloquée.", "Unreadable local data. Original kept, editing blocked."),
    read: t("Lecture locale impossible. Vérifiez le stockage puis rechargez.", "Cannot read local data. Check storage and reload."),
    input: t("Valeur ou total invalide. Corrigez la saisie.", "Invalid value or total. Correct your input."),
    conflict: t("Les données ont changé. Cette vue peut être périmée. Copiez votre saisie puis rechargez la page.", "Data changed. This view may be out of date. Copy your input and reload."),
    write: preferences
      ? t("Enregistrement de l’affichage non confirmé. L’aperçu reste visible.", "Display settings could not be verified. The preview is still visible.")
      : t("Enregistrement local non confirmé. Réessayez sans quitter la page.", "Local save could not be verified. Try again on this page."),
  };
  return (
    <p className="storage-warning" role="alert">
      {preferences && <strong>{t("Affichage", "Display")} · </strong>}
      {message[issue]}
    </p>
  );
}

function Entries({ x, t, store, p }) {
  const task = x.type === "tasks",
    ledger = x.type === "ledger",
    form = x.type === "form";
  const [list, set, issue] = useStore(
    store,
    x.id,
    x.type,
    task ? rows(x.lines).map(([label]) => ({ label })) : [],
  );
  const [q, filter] = useState("");
  const fields = form
    ? rows(x.lines).map((l) => l[0])
    : [
        task
          ? t("Nouvelle tâche", "New task")
          : ledger
            ? t("Intitulé", "Label")
            : t("Nouvelle note", "New note"),
      ];
  const locked = Boolean(issue && issue !== "input" && issue !== "write");
  if (!list) return <div className="entries"><h2>{x.title}</h2><StorageAlert issue={issue} t={t} /></div>;
  const visible = list
    .map((l, i) => ({ ...l, i }))
    .filter((l) => l.label.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="entries">
      <h2>{x.title}</h2>
      <StorageAlert issue={issue} t={t} />
      {ledger && (
        <time>
          {list
            .reduce((a, l) => a + l.n, 0)
            .toLocaleString(p.lang, { maximumFractionDigits: 2 })}{" "}
          {x.unit}
        </time>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.target),
            values = f.getAll("val").map((v) => v.trim());
          if (values.some((v) => !v)) return;
          if (!set([
            {
              label: values
                .map((v, i) => (form ? fields[i] + " · " + v : v))
                .join("\n"),
              n: Number(f.get("amount")),
            },
            ...list,
          ])) return;
          filter("");
          e.target.reset();
        }}
      >
        {fields.map((label, i) => (
          <label key={i}>
            {label}
            {x.type === "notes" ? (
              <textarea name="val" required maxLength={4000} />
            ) : (
              <input name="val" required maxLength={250} pattern=".*\S.*" />
            )}
          </label>
        ))}
        {ledger && (
          <label>
            {t("Montant", "Amount")} ({x.unit})
            <input name="amount" type="number" step=".01" required />
          </label>
        )}
        <button className="solid" disabled={locked}>
          <Plus />
          {x.action || t("Ajouter", "Add")}
        </button>
      </form>
      {list.length > 0 && (
        <input
          type="search"
          value={q}
          aria-label={t("Filtrer", "Filter")}
          placeholder={t("Filtrer…", "Filter…")}
          onChange={(e) => filter(e.target.value)}
        />
      )}
      {!locked && !visible.length && (
        <p>
          {q
            ? t("Aucun résultat", "No results")
            : t("Aucune entrée", "No entries")}
        </p>
      )}
      {visible.map(({ label, n, done, i }) => (
        <div key={i} className="entry">
          {task && (
            <input
              type="checkbox"
              disabled={locked}
              checked={!!done}
              aria-label={label}
              onChange={() =>
                set(list.map((l, j) => (i === j ? { ...l, done: !done } : l)))
              }
            />
          )}
          <span style={{ textDecoration: done ? "line-through" : "" }}>
            {label}
          </span>
          {ledger && (
            <strong>
              {n} {x.unit}
            </strong>
          )}
          <button
            disabled={locked}
            aria-label={t("Supprimer ", "Delete ") + label}
            onClick={() => set(list.filter((_, j) => i !== j))}
          >
            <Trash2 />
          </button>
        </div>
      ))}
    </div>
  );
}
function Piece({ x, p, move, page, t, store, prefs, change, prefsLocked }) {
  const [active, set] = useState(0),
    [menu, toggle] = useState(false);
  const r = rows(x.lines || ""),
    items = p.pages.map((q, i) => {
      const Icon = q.blocks.some((b) => b.type === "timer")
        ? Timer
        : q.blocks.some((b) => b.type === "settings")
          ? Settings2
          : q.blocks.some((b) => b.type === "dial")
            ? Clock3
            : BookOpen;
      return (
        <button
          key={q.id}
          aria-current={page.id === q.id ? "page" : undefined}
          onClick={() => {
            toggle(false);
            move(q.id);
          }}
        >
          {x.type === "nav" && <Icon />}
          {q.name}
        </button>
      );
    });
  const fault = numericProblem(x, r);
  if (fault)
    return <aside role="status">{t(fault, "Check the decimal values and columns")}</aside>;
  switch (x.type) {
    default:
      if (Object.hasOwn(essentials, x.type))
        return <Essential key={JSON.stringify(x)} {...{ x, p, t }} />;
      if (Object.hasOwn(portableKit, x.type))
        return <Portable key={JSON.stringify(x)} {...{ x, p, t }} />;
      return <More {...{ x, p, move, t, store }} />;
    case "mast":
      if (p.pages.length === 1)
        return <header><span className="word">{p.name}</span></header>;
      return (
        <header>
          <button className="word" onClick={() => move(p.pages[0].id)}>
            <span className="emblem" /> {p.name}
          </button>
          {!page.blocks.some((b) => b.type === "nav") && (
            <>
              <button
                aria-label="Menu"
                aria-expanded={menu}
                className="burger"
                onClick={() => toggle(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
              <nav className={menu ? "open" : ""}>{items}</nav>
            </>
          )}
        </header>
      );
    case "nav":
      return <nav className="bottom">{items}</nav>;
    case "hero":
    case "dial":
      return <ClockFace x={x} hero={x.type === "hero"} move={move} t={t} />;
    case "clocks":
      return <Cities x={x} lang={p.lang} />;
    case "timer":
      return <Stopwatch x={x} t={t} />;
    case "heading":
      return (
        <>
          <small>{x.over}</small>
          <h1>{x.title}</h1>
        </>
      );
    case "text":
      return <p>{x.body}</p>;
    case "quote":
      return (
        <blockquote>
          {x.body}
          <footer>{x.title}</footer>
        </blockquote>
      );
    case "notice":
      return (
        <aside>
          <strong>{x.title}</strong>
          <p>{x.body}</p>
        </aside>
      );
    case "footer":
      return <footer>{x.body}</footer>;
    case "rule":
      return <hr />;
    case "picture":
      return x.image ? (
        <figure>
          <img src={x.image} alt={x.alt} />
          <figcaption>{x.body}</figcaption>
        </figure>
      ) : (
        <aside>{t("Choisissez une image", "Select an image")}</aside>
      );
    case "cards":
      return (
        <div className="cities">
          {r.map(([a, b], i) => (
            <div key={i}>
              <h2>{a}</h2>
              <p>{b}</p>
            </div>
          ))}
        </div>
      );
    case "faq":
      return r.map(([a, b], i) => (
        <details key={i}>
          <summary>{a}</summary>
          <p>{b}</p>
        </details>
      ));
    case "action":
      return (
        <button className="solid" onClick={() => move(x.to)}>
          {x.action}
        </button>
      );
    case "external":
      return (
        <a
          className="solid"
          target="_blank"
          rel="noopener noreferrer"
          href={validUrl(x.body) ? x.body : undefined}
        >
          {x.action}
        </a>
      );
    case "tabs":
      return (
        <>
          <nav>
            {r.map(([a], i) => (
              <button
                key={i}
                aria-pressed={i === active}
                onClick={() => set(i)}
              >
                {a}
              </button>
            ))}
          </nav>
          <p>{r[active]?.[1]}</p>
        </>
      );
    case "settings":
      return (
        <aside>
          <h2>{x.title}</h2>
          {[
            ["zoom", t("Agrandir le texte", "Larger text")],
            ["contrast", t("Contraste renforcé", "High contrast")],
          ].map(([k, l]) => (
            <label className="pair" key={k}>
              {l}
              <input
                type="checkbox"
                disabled={prefsLocked}
                checked={!!prefs[k]}
                onChange={() => change({ ...prefs, [k]: !prefs[k] })}
              />
            </label>
          ))}
        </aside>
      );
    case "range":
      return (
        <label>
          {x.title} · {active || x.value} {x.unit}
          <input
            type="range"
            min="0"
            max="100"
            step="any"
            value={active || number(x.value)}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      );
    case "picker":
      return (
        <label>
          {x.title}
          <select>
            {r.map(([s], i) => (
              <option key={i}>{s}</option>
            ))}
          </select>
        </label>
      );
    case "form":
    case "ledger":
    case "notes":
    case "tasks":
      return <Entries {...{ x, t, store, p }} />;
    case "progress":
      return (
        <label>
          {x.title} · {x.value} / {x.reference} {x.unit}
          <progress
            value={number(x.value)}
            max={number(x.reference)}
          />
        </label>
      );
    case "badge":
      return bpm.badge({ children: x.title });
    case "table":
      return <Grid x={x} t={t} />;
    case "metric": {
      if (metricProblem(x))
        return <aside role="status">{t("Indicateur à corriger", "Check metric inputs")}</aside>;
      const basis = metricComparisonBasis(x);
      const value = metricValue(x.value);
      const locale = p.lang === "en" ? "en-US" : "fr-FR";
      const format = s => number(s).toLocaleString(locale, { maximumSignificantDigits: 17 });
      const reference = Number.isFinite(number(x.reference)) ? [
        t("Repère", "Reference") + " · " + format(x.reference),
        x.referenceUnit?.trim() ?? (basis.status === "abstain" ? "" : x.unit),
      ].filter(Boolean).join(" ") : "";
      const label = x.title + " · " + x.unit;
      if (basis.status === "disabled" || basis.status === "abstain") {
        return (
          <div data-judgment={basis.status === "abstain" ? "abstain" : undefined}>
            {bpm.metric({
              label, value: Array.isArray(value) ? value : format(x.value),
              valueLocale: locale, currency: "",
              subtext: [reference, comparisonExplanation(basis.reason, t) ?? t("Sans jugement", "No judgment")].filter(Boolean).join(" · "),
            })}
          </div>
        );
      }
      const direction = x.direction === "lower_is_better"
        ? t("Plus bas est préférable", "Lower is better")
        : t("Plus haut est préférable", "Higher is better");
      return bpm.metric({
        label,
        value,
        valueLocale: locale,
        context: { reference: number(x.reference), direction: x.direction, neutralBand: 0 },
        judgmentUnit: x.unit.trim() === "%" ? "pt" : x.unit,
        subtext: reference + " · " + direction + (basis.status === "legacy"
          ? " · " + t("Bases non renseignées", "Comparison basis not supplied") : ""),
      });
    }
    case "metrics":
      return bpm.metricRow({
        children: r.map(([label, n, u], i) => (
          <React.Fragment key={i}>
            {bpm.metric({ label, value: n + " " + (u || "") })}
          </React.Fragment>
        )),
      });
    case "barChart":
    case "lineChart": {
      const points = x.type === "lineChart" && x.axis === "date" ? civilChartRows(r) : r;
      const basis = x.type === "lineChart" ? lineChartComparisonBasis(x) : { status: "disabled" };
      return (
        <figure>
          <h2>
            {x.title} · {x.unit}
          </h2>
          <div className="graph" data-judgment={basis.status === "abstain" ? "abstain" : undefined}>
            {bpm[x.type]({
              data: points.map(([x, v]) => ({ x, y: number(v) })),
              color: "var(--accent)",
              height: 200,
              width: 560,
              ...(basis.status === "comparable" ? {
                context: { reference: number(x.reference), direction: x.direction, neutralBand: 0 },
              } : {}),
            })}
          </div>
          {basis.status === "abstain" && (
            <p role="status">{t("Comparaison indisponible", "Comparison unavailable")} · {comparisonExplanation(basis.reason, t)}</p>
          )}
          {basis.status === "comparable" && (
            <p>{t("Repère", "Reference")} · {x.reference} {x.referenceUnit.trim()}</p>
          )}
          {points.length <= 7 && (
            <div className="graph-key">
              {points.map(([l, n], i) => (
                <span key={i}>
                  {l}
                  <b>{n}</b>
                </span>
              ))}
            </div>
          )}
          <details>
            <summary>{t("Voir les valeurs", "Show data")}</summary>
            <p>{x.lines}</p>
          </details>
        </figure>
      );
    }
  }
}
// Keep failures local to the offending block, including in an offline export.
export class BlockBoundary extends React.Component {
  state = { broken: false, block: this.props.block };
  static getDerivedStateFromProps(props, state) {
    return props.block !== state.block ? { block: props.block, broken: false } : null;
  }
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    const { block, t, select } = this.props;
    return <div role="alert" className="blockFailure">
      <strong>{block.title || block.type}</strong>
      <p>{t("Impossible d’afficher ce bloc.", "This block could not be displayed.")}</p>
      <button type="button" onClick={() => this.setState({broken:false})}>
        {t("Réessayer","Retry")}</button>
      {select && <button type="button" onClick={() => select(block.id)}>
        {t("Modifier le bloc","Edit block")}</button>}
    </div>;
  }
}
export function Product({ p, screen, onGo, store, select, selected }) {
  const [local, go] = useState(() => globalThis.location?.hash.slice(1) || "");
  const page = p.pages.find((q) => q.id === (screen || local)) || p.pages[0],
    t = (a, b) => (p.lang === "en" ? b : a);
  useEffect(() => {
    if (onGo) return;
    const pop = () => go(location.hash.slice(1));
    window.addEventListener("hashchange", pop);
    return () => window.removeEventListener("hashchange", pop);
  }, [onGo]);
  const move = (to) => {
    if (onGo) return onGo(to);
    window.location.assign("#" + to);
    go(to);
    window.scrollTo(0, 0);
  };
  const [savedPrefs, savePrefs, issue] = useStore(store, "prefs", "prefs", {});
  const [temporary, preview] = useState(null);
  const prefs = temporary ?? savedPrefs ?? {};
  function change(value) {
    if (!savePrefs(value)) preview(value);
  }
  // Keep the editable mast in the project even when the visible title suffices.
  const repeatedTitle = !select && p.pages.length === 1 &&
    page.blocks[0]?.type === "mast" && page.blocks[1]?.type === "heading" &&
    page.blocks[1].title === p.name;
  return (
    <main
      className={
        p.target +
        (prefs.zoom ? " large" : "") +
        (prefs.contrast ? " strong" : "")
      }
    >
      <StorageAlert issue={issue} t={t} preferences />
      {page.blocks.map((x, index) => (
        <section
          hidden={repeatedTitle && index === 0}
          key={page.id + "-" + x.id + "-" + (x.type === "tasks" ? x.lines : "")}
          className={x.type + (selected === x.id ? " selected" : "")}
          onClick={(e) => {
            if (
              select &&
              !e.target.closest("button,a,input,select,textarea,summary,label,audio,video")
            )
              select(x.id);
          }}
        >
          <BlockBoundary block={x} t={t} select={select}>
            <BpmI18nProvider locale={p.lang}>
              <Piece {...{ x, p, page, move, t, prefs, change, store, prefsLocked: Boolean(issue) }} />
            </BpmI18nProvider>
          </BlockBoundary>
        </section>
      ))}
    </main>
  );
}

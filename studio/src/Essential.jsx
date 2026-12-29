import React, { useState } from "react";
import {
  Archive, ChartNoAxesColumn, ChevronLeft, ChevronRight, Circle, ClipboardCheck,
  FileText, House, LayoutDashboard, Moon, Settings, Sun, Users,
} from "lucide-react";
import { bpm, BpmI18nProvider } from "@blueprint-modular/core/essentials";
import { essentials, problem, sliderStep } from "./essentials.js";
import { comparisonExplanation, number, progressComparisonBasis, rows } from "./engine.js";
import { observationValue } from "./observations.js";
// A change of rows remounts this local preview, so old selections never
// acquire a different meaning. IDs keep long names clear of the SVG edges.
function LocalSteps({ rows, linear, t }) {
  const names = [...new Set(rows.flatMap(([from, , to]) => [from, to]))];
  const id = name => String(names.indexOf(name) + 1);
  const states = names.map(id);
  const [current, setCurrent] = useState("1");
  const transitions = rows.map(([from, label, to]) => ({ from: id(from), label, to: id(to) }));
  const next = transitions.find(edge => edge.from === current);
  function onTransition(from, to) {
    if (transitions.some(edge => edge.from === from && edge.to === to))
      setCurrent(active => active === from ? to : active);
  }
  const props = { currentState: current, onTransition };
  return (
    <div className="local-steps">
      <div className="steps-key">
        <p role="status">{t("Simulation locale", "Local simulation")} · {names[Number(current) - 1]}</p>
        <ol>
          {names.map(name => <li key={name} aria-current={id(name) === current ? "step" : undefined}>{name}</li>)}
        </ol>
        <details>
          <summary>{t("Voir les transitions", "View transitions")}</summary>
          <ul>
            {rows.map(([from, action, to], i) => <li key={i}>{from} → {to} · {action}</li>)}
          </ul>
        </details>
      </div>
      <div className="steps-actions">
        {linear ? <>
          {bpm.flowDiagram({
            ...props,
            direction: "vertical",
            states: states.map(value => ({ value, label: value, terminal: value === states.at(-1) })),
            transitions: transitions.map(edge => ({ ...edge, label: "" })),
          })}
          {next && <button type="button" onClick={() => onTransition(current, next.to)}>{next.label}</button>}
        </> : bpm.stateMachine({ ...props, states, transitions, width: 260, height: 260 })}
        <button type="button" onClick={() => setCurrent("1")}>{t("Recommencer", "Restart")}</button>
      </div>
    </div>
  );
}

function LocalGraph({ rows, t }) {
  const names = [...new Set(rows.flatMap(([from, , to]) => [from, to]))];
  const id = name => String(names.indexOf(name) + 1);
  const [focus, select] = useState("");
  const [revision, reset] = useState(0);
  const links = rows.filter(([from, , to]) => !focus || id(from) === focus || id(to) === focus);
  const visible = new Set(links.flatMap(([from, , to]) => [from, to]));
  return <div className="relations">
    <div className="relations-controls">
      <label>{t("Liens de", "Links for")}
        <select value={focus} onChange={event => select(event.target.value)}>
          <option value="">{t("Tous les éléments", "All items")}</option>
          {names.map(name => <option key={name} value={id(name)}>{id(name)} · {name}</option>)}
        </select>
      </label>
      <button type="button" onClick={() => { select(""); reset(v => v + 1); }}>
        {t("Rétablir la vue", "Reset view")}
      </button>
    </div>
    <div aria-hidden="true" key={revision + ":" + focus}>
      {bpm.relationGraph({
        layout: "circular", width: 280, height: 280,
        nodes: names.filter(name => visible.has(name)).map(name => ({
          id: id(name), label: id(name), width: 32, height: 32,
        })),
        edges: links.map(([from, , to]) => ({ from: id(from), to: id(to) })),
      })}
    </div>
    <p role="status">{t("Liens déclarés", "Declared links")} · {links.length} / {rows.length}</p>
    <ul>
      {links.map(([from, relation, to]) => <li key={JSON.stringify([from, to])}>
        <strong>{id(from)} · {from}</strong> {relation} → <strong>{id(to)} · {to}</strong>
      </li>)}
    </ul>
  </div>;
}

function GuidedChoice({ rows, t }) {
  const root = rows[0][0];
  const [current, select] = useState(root);
  const nodes = [root, ...rows.map(row => row[2])].map(id => {
    const branches = rows.filter(([from]) => from === id)
      .map(([, label, targetId]) => ({ label, targetId }));
    return { id, label: id, branches, kind: branches.length ? "question" : "result" };
  });
  const path = [current];
  while (path[0] !== root) {
    const [parent, choice] = rows.find(row => row[2] === path[0]);
    path.unshift(parent, choice);
  }
  return <div className="guided">
    <p>{t("Explorer les choix sans déclencher d’action.", "Explore choices without running actions.")}</p>
    <p role="status">{path.join(" → ")}</p>
    {bpm.decisionTree({
      nodes, rootId: root, currentNodeId: current,
      onNodeClick: (id, branch) => select(branch?.targetId ?? id),
    })}
    <button type="button" disabled={current === root} onClick={() => select(root)}>
      {t("Recommencer", "Restart")}
    </button>
  </div>;
}

function LocalWizard({ rows, t }) {
  const group = React.useId();
  const [answers, setAnswers] = useState(() => rows.map(() => ""));
  const [finished, finish] = useState(false);
  const steps = rows.map(([title, ...options], i) => ({
    title,
    validate: () => options.includes(answers[i]) || t("Choisir une option.", "Select an option."),
    content: <fieldset>
      <legend>{title}</legend>
      {options.map(option => <label key={option}>
        <input type="radio" name={group} value={option} checked={answers[i] === option}
          onChange={() => setAnswers(old => old.map((v, j) => i === j ? option : v))} />
        {option}
      </label>)}
    </fieldset>,
  }));
  return <div className="guided">
    <p>{t("Choix locaux, sans envoi ni sauvegarde.", "Local choices, not sent or saved.")}</p>
    {finished ? <>
      <p role="status">{t("Récapitulatif", "Summary")}</p>
      <dl>{rows.map(([label], i) => <div key={label}><dt>{label}</dt><dd>{answers[i]}</dd></div>)}</dl>
      <button type="button" onClick={() => { setAnswers(rows.map(() => "")); finish(false); }}>
        {t("Recommencer", "Restart")}
      </button>
    </> : bpm.wizardForm({ steps, onComplete: () => finish(true) })}
  </div>;
}

function LocalBoard({ rows, title, day, t }) {
  const [direction, setDirection] = useState("all");
  const optional = value => value === "-" ? undefined : value;
  const flights = rows.map(([way, flightNumber, destination, scheduledTime, estimate, gate, status]) => ({
    id: way + flightNumber, flightNumber, destination, scheduledTime,
    direction: way === "D" ? "departure" : "arrival",
    expectedTime: optional(estimate), gate: optional(gate), status: optional(status),
  }));
  return <div className="local-board">
    <label>{t("Afficher", "Show")}
      <select value={direction} onChange={event => setDirection(event.target.value)}>
        <option value="all">{t("Tous les vols", "All flights")}</option>
        <option value="departure">{t("Départs", "Departures")}</option>
        <option value="arrival">{t("Arrivées", "Arrivals")}</option>
      </select>
    </label>
    {bpm.airportBoard({ title, flights, direction,
      timezoneLabel: day + " UTC · " + t("Exemple statique, sans suivi en direct", "Static example, no live updates") })}
  </div>;
}

function LocalApproval({ rows, t }) {
  // Core owns eligibility. Only local outcomes can be recorded in this example.
  const [results, setResults] = useState([]);
  const steps = rows.map(([approver], i) => ({
    id: String(i), approver, status: results[i] ?? "pending",
  }));
  const decide = status => id => setResults(previous =>
    id === String(previous.length) && !previous.includes("rejected")
      ? [...previous, status] : previous);
  return <div className="local-approval">
    <p>{t("Simulation locale · aucun envoi ni sauvegarde", "Local simulation · nothing sent or saved")}</p>
    {bpm.approvalFlow({
      steps, direction: "vertical", showCommentInput: false,
      onApprove: decide("approved"), onReject: decide("rejected"),
    })}
    <p role="status">{results.length === steps.length && !results.includes("rejected")
      ? t("Simulation terminée", "Simulation complete") : ""}</p>
    <button type="button" disabled={!results.length} onClick={() => setResults([])}>
      {t("Recommencer", "Restart")}
    </button>
  </div>;
}

function LocalSchedule({ rows, t }) {
  const tasks = rows.map(([label, start, end, progress, previous], i) => ({
    id: String(i), label, start, end, progress: number(progress),
    dependencies: previous ? [String(rows.findIndex(row => row[0] === previous))] : [],
  }));
  const [index, select] = useState(0);
  const task = tasks[index];
  const previous = tasks[task.dependencies[0]];
  return <div className="local-schedule">
    {bpm.gantt({
      tasks, viewMode: "day", todayLine: false,
      onTaskClick: item => select(Number(item.id)),
    })}
    <p role="status">
      <strong>{task.label}</strong> · {task.start === task.end
        ? t("Jalon", "Milestone") + " " + task.start
        : task.start + " → " + task.end + t(" (fin exclue)", " (end excluded)")}
      <br />{t("Avancement déclaré", "Reported progress")} · {task.progress}%
      {previous && <><br />{t("Après", "After")} · {previous.label}</>}
    </p>
  </div>;
}

function LocalAlarms({ rows, t }) {
  const [marked, setMarked] = useState([]);
  const alarms = rows.map(([id, severity, utc, status, title]) => ({
    id, severity, title, timestamp: Date.parse(utc), message: id + " · " + utc,
    acknowledged: status === "acknowledged" || marked.includes(id),
  }));
  return <>
    <p>{t("Acquittement local à cette vue. Aucun envoi ni résolution.",
      "Acknowledgement for this view only. Nothing sent or resolved.")}</p>
    {bpm.alarmPanel({ alarms, onAcknowledge: id =>
      setMarked(prev => prev.includes(id) ? prev : [...prev, id]) })}
    <p role="status">{t("Acquittements locaux", "Local acknowledgements")} · {marked.length}</p>
    <button type="button" disabled={!marked.length} onClick={() => setMarked(prev => prev.slice(0, -1))}>
      {t("Annuler le dernier acquittement", "Undo last acknowledgement")}
    </button>
  </>;
}

function LocalModels({ rows, initial, t }) {
  const [selected, select] = useState(initial);
  const models = rows.map(([id, label, provider]) => ({ id, label, provider }));
  const current = models.find(m => m.id === selected);
  return <>
    <p>{t("Choix local à cette vue. Aucun appel de modèle.",
      "Choice for this view only. No model is called.")}</p>
    {bpm.modelSelector({ models, selected, onChange: select })}
    <p role="status">{current.provider} · {current.label} · {current.id}</p>
  </>;
}

function LocalTransition({ rows, variant, t }) {
  const [index, setIndex] = useState(0);
  const views = rows.map(([title, text]) => (
    <section className="local-transition-pane" key={title} aria-label={title}>
      <h3>{title}</h3>
      <p>{text}</p>
    </section>
  ));
  return <div className="local-transition">
    <p>{t("Navigation locale · aucune page ni action externe",
      "Local navigation · no page or external action")}</p>
    {bpm.transition({ activeIndex: index, variant, duration: 240, children: views })}
    <p role="status">{rows[index][0]} · {index + 1} / {rows.length}</p>
    <div className="local-transition-actions">
      <button type="button" disabled={index === 0}
        onClick={() => setIndex(value => Math.max(0, value - 1))}>
        {t("Précédent", "Previous")}
      </button>
      <button type="button" disabled={index === rows.length - 1}
        onClick={() => setIndex(value => Math.min(rows.length - 1, value + 1))}>
        {t("Suivant", "Next")}
      </button>
    </div>
  </div>;
}

function LocalStream({ fragments, markdown, t }) {
  const [count, setCount] = useState(1);
  const active = count < fragments.length;
  const content = fragments.slice(0, count).join("\n");
  return <div className="local-stream">
    <p>{t("Simulation locale · aucun modèle ni réseau",
      "Local simulation · no model or network")}</p>
    {bpm.streamingText({ content, isStreaming: active, renderMarkdown: markdown })}
    <p role="status">{count} / {fragments.length}</p>
    <div className="local-stream-actions">
      <button type="button" disabled={!active}
        onClick={() => setCount(value => Math.min(fragments.length, value + 1))}>
        {t("Afficher la suite", "Show next")}
      </button>
      <button type="button" disabled={count === 1} onClick={() => setCount(1)}>
        {t("Recommencer", "Restart")}
      </button>
    </div>
  </div>;
}

function LocalFab({ label, position, outcome, t }) {
  const [count, setCount] = useState(0);
  return <div className="local-fab-stage">
    <p>{t("Démonstration locale · aucune donnée métier modifiée",
      "Local demonstration · no business data changed")}</p>
    {bpm.fab({ label, position, onClick: () => setCount(value => value + 1) })}
    <p role="status">{count ? `${outcome} · ${count}` : t("Aucune action locale", "No local action")}</p>
  </div>;
}

function LocalToast({ title, type, message, t }) {
  const [visible, setVisible] = useState(true);
  return <div className="local-toast">
    <p>{t("Affichage local · aucune livraison ni historique",
      "Local display · no delivery or history")}</p>
    {visible
      ? bpm.toast({ message, type, title, pageName: null, pageIcon: null, onClose: () => setVisible(false) })
      : <button type="button" onClick={() => setVisible(true)}>
        {t("Afficher le message", "Show message")}
      </button>}
    <p role="status">{visible ? t("Message visible", "Message visible") : t("Message fermé", "Message closed")}</p>
  </div>;
}

function LocalAddress({ title, mode, values, t }) {
  const initial = { line1: values[0], line2: values[1], postal: values[2], city: values[3] };
  const [current, setCurrent] = useState(initial);
  return <div className="local-address">
    <p>{t("Saisie locale · aucun géocodage ni envoi",
      "Local entry · no geocoding or submission")}</p>
    <h3>{title}</h3>
    {bpm.addressInput({ mode, value: initial, onChange: setCurrent })}
    <p role="status">{[current.line1, current.line2, current.postal, current.city].filter(Boolean).join(" · ")}</p>
  </div>;
}

function LocalNotifications({ items, t }) {
  const [notifications, setNotifications] = useState(items);
  const unread = notifications.filter(item => !item.read).length;
  return <div className="local-notifications">
    <p>{t("Liste locale · aucun push, compte ni historique distant",
      "Local list · no push, account or remote history")}</p>
    {bpm.notificationCenter({
      notifications,
      maxVisible: 20,
      maxWidth: "100%",
      onMarkRead: id => setNotifications(list => list.map(item => item.id === id ? { ...item, read: true } : item)),
      onMarkAllRead: () => setNotifications(list => list.map(item => ({ ...item, read: true }))),
      onDismiss: id => setNotifications(list => list.filter(item => item.id !== id)),
    })}
    <p role="status">{t("Non lues", "Unread")} · {unread} / {notifications.length}</p>
  </div>;
}

function LocalFilePreview({ filename, mimeType, content, t }) {
  const url = `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`;
  return <div className="local-file-preview">
    <p>{t("Fichier texte embarqué · aucun chemin ni réseau",
      "Embedded text file · no path or network")}</p>
    {bpm.filePreview({ url, filename, mimeType, height: 224, showDownload: false })}
    <p role="status">{filename} · {content.length} {t("caractères", "characters")}</p>
  </div>;
}

function LocalCommandPalette({ title, placeholder, rows, t }) {
  const [open, setOpen] = useState(false);
  const [selected, select] = useState("");
  const commands = rows.map(([id, label, description, category, shortcut]) => ({
    id, label,
    description: description || undefined,
    category: category || undefined,
    shortcut: shortcut || undefined,
    action: () => select(label),
  }));
  return <div className="local-command-palette">
    <p>{t("Sélection locale · aucune commande système, navigation ou action métier",
      "Local selection · no system command, navigation or business action")}</p>
    <button type="button" onClick={() => setOpen(true)}>
      {t("Ouvrir la palette", "Open command palette")} · {title}
    </button>
    {bpm.commandPalette({
      commands, isOpen: open, onClose: () => setOpen(false),
      onRequestOpen: () => setOpen(true), placeholder,
    })}
    <p role="status">{selected
      ? `${t("Commande choisie", "Selected command")} · ${selected}`
      : t("Aucune action locale", "No local action")}</p>
  </div>;
}

function LocalPredictive({ rows, todayX, t }) {
  const historical = rows.filter(([kind]) => kind === "history")
    .map(([, x, y]) => ({ x: number(x), y: number(y) }));
  const supplied = rows.filter(([kind]) => kind === "prediction");
  const predicted = supplied.map(([, x, y]) => ({ x: number(x), y: number(y) }));
  const confidenceLower = supplied.map(([, x, , low]) => ({ x: number(x), y: number(low) }));
  const confidenceUpper = supplied.map(([, x, , , high]) => ({ x: number(x), y: number(high) }));
  const last = historical.at(-1), end = predicted.at(-1);
  const fmt = n => n.toLocaleString(t("fr-FR","en-US"), {maximumSignificantDigits:15});
  return <div className="local-predictive">
    <div className="readout">
      <div>{t("Dernier constat", "Last observed")}<strong>{fmt(last.y)}</strong></div>
      <div>{t("Prévision finale","Final forecast")}<strong>{fmt(end.y)}</strong></div>
      <div>{t("Bornes fournies", "Supplied bounds")}<strong>{fmt(confidenceLower.at(-1).y)} – {fmt(confidenceUpper.at(-1).y)}</strong></div>
    </div>
    <p>{t("Valeurs fournies uniquement · aucun modèle, inférence, jugement ou flux en direct",
      "Supplied values only · no model, inference, judgment or live feed")}</p>
    {bpm.predictiveChart({ historical, predicted, confidenceLower, confidenceUpper, todayX })}
    <details>
      <summary>{t("Lire la série et les bornes", "Read series and bounds")}</summary>
      <ol>{rows.map(([kind, x, y, low, high],i) =>
        <li key={i}>{kind === "history" ? t("Constat","Observed") : t("Prévision","Forecast")} · {x} → {y}
          {low !== undefined && <> [{low} – {high}]</>}</li>)}</ol>
    </details>
    <p role="status">{t("Historique", "History")} · {historical.length}
      {" · "}{t("Prévisions fournies", "Supplied predictions")} · {predicted.length}</p>
  </div>;
}

function LocalInvoice({ title, header, rows, t }) {
  const [invoiceNo, date, taxPercent] = header.split("|").map(value => value.trim());
  const [, issuer] = rows[0];
  const [, client] = rows[1];
  const lines = rows.slice(2).map(([, label, qty, unitPrice]) => ({
    label, qty: number(qty), unitPrice: number(unitPrice),
  }));
  return <div className="local-invoice">
    <p>{t("Brouillon arithmétique local · aucune conformité, émission, transmission ou comptabilisation",
      "Local arithmetic draft · no compliance, issuance, transmission or accounting")}</p>
    {bpm.invoiceTemplate({
      title, invoiceNo, date, issuer, client, lines, taxRate: number(taxPercent) / 100,
    })}
  </div>;
}

function LocalPage({ title, content, t }) {
  return bpm.page({ children: <section className="local-page-content">
    <h2>{title}</h2>
    <p>{content}</p>
    <small>{t("Conteneur local · aucune publication ni injection HTML",
      "Local container · no publishing or HTML injection")}</small>
  </section> });
}

const pageLayoutIcons = new Map([
  ["assessment", ChartNoAxesColumn],
  ["chevron_left", ChevronLeft],
  ["chevron_right", ChevronRight],
  ["dashboard", LayoutDashboard],
  ["dark_mode", Moon],
  ["description", FileText],
  ["fact_check", ClipboardCheck],
  ["home", House],
  ["inventory_2", Archive],
  ["light_mode", Sun],
  ["people", Users],
  ["settings", Settings],
]);

function renderPageLayoutIcon(name, size) {
  const Icon = pageLayoutIcons.get(name) ?? Circle;
  return <Icon size={size} aria-hidden="true" focusable="false" />;
}

function LocalPageLayout({ title, initial, rows, t }) {
  const [current, navigate] = useState(initial);
  const active = rows.find(([id]) => id === current) ?? rows[0];
  const items = rows.map(([key, label, icon]) => ({ key, label, icon }));
  return <div className="local-page-layout">
    {bpm.pageLayout({
      title,
      items,
      currentItem: active[0],
      onNavigate: key => rows.some(([id]) => id === key) && navigate(key),
      defaultCollapsed: false,
      renderIcon: renderPageLayoutIcon,
      children: <section className="local-page-layout-content">
        <h2>{active[1]}</h2>
        <p>{active[3]}</p>
        <p role="status">{t("Navigation locale", "Local navigation")} · {active[0]}</p>
      </section>,
    })}
  </div>;
}

function LocalTour({ label, rows, t }) {
  const [active, setActive] = useState(false);
  const prefix = React.useId().replace(/:/g, "");
  const steps = rows.map(([id, title, content]) => ({
    target: `#${prefix}-${id}`,
    title,
    content,
  }));
  return <div className="local-tour">
    <p>{t("Progression temporaire · aucune mesure, transmission ni navigation",
      "Temporary progress · no measurement, transmission or navigation")}</p>
    <button type="button" onClick={() => setActive(true)}>{label}</button>
    <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
      {rows.map(([id, title, content]) => <section id={`${prefix}-${id}`} key={id}
        style={{ border: "1px solid var(--bpm-border)", borderRadius: 10, padding: 16 }}>
        <h3>{title}</h3><p>{content}</p>
      </section>)}
    </div>
    {bpm.tour({ steps, isActive: active, onClose: () => setActive(false) })}
    <p role="status">{active ? t("Visite ouverte", "Tour open") : t("Visite fermée", "Tour closed")}</p>
  </div>;
}

function LocalPlotly({ title, kind, height, rows, t }) {
  const trace = {
    type: kind === "bar" ? "bar" : "scatter",
    ...(kind === "bar" ? {} : { mode: kind === "line" ? "lines+markers" : "markers" }),
    x: rows.map(([label]) => label),
    y: rows.map(([, value]) => number(value)),
    name: title,
  };
  return <div className="local-plotly">
    <p>{t("Traces fournies · aucun chargement distant, calcul prédictif ou iframe",
      "Supplied traces · no remote loading, predictive computation or iframe")}</p>
    {bpm.plotlyChart({
      data: [trace], height, layout: { title: { text: title } },
      config: { displayModeBar: false, responsive: true },
    })}
    <p role="status">{t("Points fournis", "Supplied points")} · {rows.length}</p>
  </div>;
}

function LocalAltair({ title, mark, height, rows, t }) {
  const spec = {
    title,
    mark,
    data: { values: rows.map(([label, value]) => ({ label, value: number(value) })) },
    encoding: {
      x: { field: "label", type: "nominal" },
      y: { field: "value", type: "quantitative" },
    },
  };
  return <div className="local-altair">
    <p>{t("Spécification déclarative locale restreinte · aucune URL, transformation ou extension",
      "Restricted local declarative specification · no URL, transform or extension")}</p>
    {bpm.altairChart({ spec, height })}
    <p role="status">{t("Valeurs fournies", "Supplied values")} · {rows.length}</p>
  </div>;
}

function LocalScheduler({ title, view, startHour, endHour, rows, t }) {
  const [selected, select] = useState("");
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const dateFor = day => view === "day"
    ? new Date(now.getFullYear(), now.getMonth(), now.getDate())
    : view === "week"
      ? new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + number(day) - 1)
      : new Date(now.getFullYear(), now.getMonth(), number(day));
  const atTime = (day, time) => {
    const date = dateFor(day), [hour, minute] = time.split(":").map(Number);
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  };
  const resources = [...new Set(rows.map(([, , , , resource]) => resource))]
    .map((label, index) => ({ id: String(index + 1), label }));
  const resourceId = label => resources.find(item => item.label === label).id;
  const events = rows.map(([day, eventTitle, start, end, resource, color], index) => ({
    id: String(index + 1), title: eventTitle, start: atTime(day, start), end: atTime(day, end),
    resourceId: resourceId(resource), color,
  }));
  return <div className="local-scheduler">
    <h3>{title}</h3>
    <p>{t("Agenda relatif à la période affichée · aucun compte, invitation ou synchronisation",
      "Schedule relative to the displayed period · no account, invitation or synchronization")}</p>
    {bpm.scheduler({
      view, events, resources, startHour, endHour, locale: t("fr-FR", "en-US"),
      onEventClick: event => select(`${t("Événement", "Event")} · ${event.title}`),
      onSlotClick: (date, hour) => select(`${t("Créneau", "Slot")} · ${date.toLocaleDateString()} · ${hour}:00`),
    })}
    <p role="status">{selected || `${t("Événements fournis", "Supplied events")} · ${events.length}`}</p>
  </div>;
}

function LocalSkyMap({ title, unit, height, rows, t }) {
  const [selected, select] = useState("");
  const points = rows.map(([id, label, ra, dec]) => ({ id, label, ra: number(ra), dec: number(dec) }));
  return <div className="local-sky-map">
    <p>{t("Coordonnées équatoriales fournies · aucune visibilité, position courante ou donnée distante",
      "Supplied equatorial coordinates · no visibility, current position or remote data")}</p>
    {bpm.skyMap({
      title, points, raUnit: unit, height,
      onPointClick: (_index, point) => select(point.label || point.id || ""),
    })}
    <p role="status">{selected
      ? `${t("Observation choisie", "Selected observation")} · ${selected}`
      : `${t("Observations fournies", "Supplied observations")} · ${points.length}`}</p>
  </div>;
}

const coordinatePairs = value => String(value).split(";").map(pair => pair.split(",").map(number));

function LocalMapView({ title, projection, height, rows, t }) {
  const markers = rows.filter(([type]) => type === "marker").map(([, id, label, , lat, lon], index) => ({
    id, label, position: [number(lat), number(lon)], number: index + 1,
  }));
  const polygons = rows.filter(([type]) => type === "polygon").map(([, id, , color, points]) => ({
    id, color, positions: coordinatePairs(points), fillOpacity: 0.2,
  }));
  const center = markers[0]?.position ?? polygons[0].positions[0];
  return <section className="local-map-view">
    <h2>{title}</h2>
    <p>{t("Coordonnées fournies · aucun fond, tuile, WMS, GPS, géocodage ou réseau",
      "Supplied coordinates · no basemap, tiles, WMS, GPS, geocoding or network")}</p>
    {bpm.mapView({ center, zoom: projection === "simple" ? 0 : 13, height, markers, polygons,
      baseLayer: false, projection })}
    <p role="status">{t("Objets fournis", "Supplied objects")} · {markers.length + polygons.length}</p>
  </section>;
}

function LocalCartographicMap({ title, projection, height, rows, t }) {
  const layers = rows.map(([type, id, label, color, a, b]) => {
    const geometry = type === "point"
      ? { type: "Point", coordinates: [number(a), number(b)] }
      : (() => { const ring = coordinatePairs(a); return { type: "Polygon", coordinates: [[...ring, ring[0]]] }; })();
    return {
      id, label, kind: "geojson", visible: true, interactive: true, labelField: "label", labels: "hover",
      style: { color, fillColor: color, fillOpacity: 0.2, radius: 7 },
      data: { type: "FeatureCollection", features: [{ type: "Feature", id, properties: { label }, geometry }] },
    };
  });
  const first = rows[0], center = first[0] === "point"
    ? [number(first[5]), number(first[4])]
    : coordinatePairs(first[4])[0].slice().reverse();
  return <section className="local-cartographic-map">
    <p>{t("GeoJSON fourni · aucune URL, tuile, WMS, image ou source distante",
      "Supplied GeoJSON · no URL, tile, WMS, image or remote source")}</p>
    {bpm.cartographicMap({ title, projection, height, center, zoom: 13, layers,
      showLayerControl: true, showLegend: true, defaultInteractive: false })}
    <p role="status">{t("Objets GeoJSON fournis", "Supplied GeoJSON objects")} · {rows.length}</p>
  </section>;
}

function LocalGeofence({ title, height, rows, t }) {
  const initial = rows.map(([id, name, color, points]) => ({ id, name, color, positions: coordinatePairs(points) }));
  const [zones, setZones] = useState(initial);
  const center = zones[0].positions[0];
  return <section className="local-geofence">
    <h2>{title}</h2>
    <p>{t("Zones fournies, modification temporaire · aucun fond, GPS, suivi, alerte, serveur ou réseau",
      "Supplied zones, temporary editing · no basemap, GPS, tracking, alert, server or network")}</p>
    {bpm.geofence({ zones, onZonesChange: setZones, center, zoom: 14, height, baseLayer: false })}
    <p role="status">{t("Zones fournies", "Supplied zones")} · {zones.length} · {zones.reduce((sum, zone) => sum + zone.positions.length, 0)} {t("points", "points")}</p>
  </section>;
}

function LocalLocationField({ title, address, height, rows, t }) {
  const points = rows.map(([lat, lon]) => [number(lat), number(lon)]);
  const initial = points.length === 1
    ? { address, lat: points[0][0], lng: points[0][1] }
    : { address, polygon: points };
  const [place, setPlace] = useState(initial);
  return <section className="local-location-field">
    <h2>{title}</h2>
    <p>{t("Coordonnées fournies et modification temporaire · aucun fond, géocodage, GPS, serveur ou réseau",
      "Supplied coordinates and temporary editing · no basemap, geocoding, GPS, server or network")}</p>
    {bpm.locationField({ value: place, onChange: setPlace, height, geocoding: false, baseLayer: false })}
    <p role="status">{place.polygon?.length ?? (place.lat == null ? 0 : 1)} {t("point(s) local(aux)", "local point(s)")}</p>
  </section>;
}

function LocalSimpleMap({ title, height, rows, t }) {
  const [lat, lng] = rows[0].map(number);
  return <section className="local-simple-map">
    <h2>{title}</h2>
    <p>{t("Coordonnée fournie sur un repère schématique · aucun fond, tuile, géocodage, GPS, serveur ou réseau",
      "Supplied coordinate on a schematic marker · no basemap, tiles, geocoding, GPS, server or network")}</p>
    {bpm.map({ lat, lng, height, baseLayer: false })}
  </section>;
}

function LocalRoutePlanner({ title, height, rows, t }) {
  const initial = rows.map(([id, label, lat, lon]) => ({ id, label, position: [number(lat), number(lon)] }));
  const [stops, setStops] = useState(initial);
  return <section className="local-route-planner">
    <h2>{title}</h2>
    <p>{t("Ordre et distances orthodromiques des arrêts fournis · aucun fond, calcul routier, trafic, navigation ou réseau",
      "Order and great-circle distances for supplied stops · no basemap, road routing, traffic, navigation or network")}</p>
    {bpm.routePlanner({ stops, onReorder: setStops, mapHeight: height, baseLayer: false })}
    <p role="status">{t("Arrêts fournis", "Supplied stops")} · {stops.length}</p>
  </section>;
}

function LocalLiveChart({ title, unit, bufferDuration, threshold, rows, t }) {
  const now = Date.now();
  const data = rows.map(([offset, value]) => ({
    timestamp: now + number(offset) * 1000,
    value: number(value),
  }));
  const thresholds = threshold === "-" ? [] : [{ value: number(threshold), label: threshold + " " + unit }];
  // Studio accepts whole-second offsets from -bufferDuration through 0.
  // Leave one sampling step for the child render to read its own clock.
  // Validation already rejects offsets outside the requested window.
  const previewDuration = bufferDuration + 1;
  return <section className="local-live-chart">
    <h2>{title}</h2>
    <p>{t("Mesures déjà fournies · aucune connexion, collecte, prédiction ou actualisation distante",
      "Previously supplied measurements · no connection, collection, prediction or remote updates")}</p>
    <div className="readout">
      <div>{t("Dernier relevé fourni","Last supplied reading")}<strong>{rows.at(-1)[1]} {unit}</strong></div>
      <div>{t("Décalage","Offset")}<strong>{rows.at(-1)[0]} s</strong></div>
      {threshold !== "-" && <div>{t("Seuil","Threshold")}<strong>{threshold} {unit}</strong></div>}
    </div>
    {bpm.liveChart({ data, bufferDuration: previewDuration, thresholds, width: 720, height: 260 })}
    <details>
      <summary>{t("Consulter les relevés","View readings")}</summary>
      <ol>{rows.map(([offset,value])=><li key={offset}>{offset} s · {value} {unit}</li>)}</ol>
    </details>
    <p role="status">{t("Mesures fournies", "Supplied measurements")} · {data.length} · {unit}
      {" · "}{t("Fenêtre", "Window")} · {bufferDuration} s</p>
  </section>;
}

function LocalFlightMap({ title, caption, height, rows, t }) {
  const flights = rows.map(([id, label, lat, lon, heading, color]) => ({
    id, label, lat: number(lat), lon: number(lon), heading: number(heading), color,
  }));
  return <section className="local-flight-map">
    <p>{t("Positions fournies uniquement · aucune API, géolocalisation, radar ou donnée en direct",
      "Supplied positions only · no API, geolocation, radar or live data")}</p>
    {bpm.flightMap({ title, caption, height, flights })}
    <p role="status">{t("Positions fournies", "Supplied positions")} · {flights.length}</p>
  </section>;
}

function LocalLayerControl({ title, reorderable, rows, t }) {
  const layers = rows.map(([id, label, visible, opacity]) => ({
    id, label, kind: "custom", visible: visible === "true", opacity: number(opacity),
  }));
  const [layerState, setLayerState] = useState(() => ({
    visible: Object.fromEntries(layers.map(layer => [layer.id, layer.visible])),
    opacity: Object.fromEntries(layers.map(layer => [layer.id, layer.opacity])),
  }));
  const visibleCount = layers.filter(layer => layerState.visible?.[layer.id] !== false).length;
  return <section className="local-layer-control">
    <p>{t("État local fourni · aucun fond, rendu, téléchargement WMS, tuile ou donnée distante",
      "Supplied local state · no basemap, rendering, WMS download, tile or remote data")}</p>
    {bpm.mapLayerControl({ layers, state: layerState, onChange: setLayerState, title, reorderable })}
    <p role="status">{t("Calques visibles", "Visible layers")} · {visibleCount} / {layers.length}</p>
  </section>;
}

function LocalChatInterface({ title, placeholder, height, rows, t }) {
  const [messages, setMessages] = useState(() => rows.map(([role, content], index) => ({
    id: "provided-" + index, role, content,
  })));
  function onSend(content) {
    setMessages(current => [...current, { id: "local-" + current.length, role: "user", content }]);
  }
  return <section className="local-chat-interface">
    <p>{t("Messages fournis et saisie locale · aucun modèle, serveur, compte, synchronisation ou historique distant",
      "Supplied messages and local input · no model, server, account, synchronisation or remote history")}</p>
    {bpm.chatInterface({ messages, onSend, title, placeholder, height: height + "px" })}
    <p role="status">{t("Messages locaux", "Local messages")} · {messages.length}</p>
  </section>;
}

function LocalAIQueryBar({ title, placeholder, rows, t }) {
  const normal = value => String(value).normalize("NFKC").trim().toLocaleLowerCase("fr");
  const answers = new Map(rows.map(([question, answer]) => [normal(question), answer]));
  const abstain = t("Aucune réponse locale fournie pour cette question.", "No local answer was supplied for this question.");
  return <section className="local-ai-query-bar">
    <h2>{title}</h2>
    <p>{t("Réponses fournies uniquement · aucune IA, API, recherche ou base de données",
      "Supplied answers only · no AI, API, search or database")}</p>
    {bpm.aiQueryBar({
      placeholder,
      suggestions: rows.map(([question]) => question),
      onQuery: async question => answers.get(normal(question)) ?? abstain,
    })}
    <p role="status">{t("Réponses locales fournies", "Supplied local answers")} · {rows.length}</p>
  </section>;
}

function LocalAssistantPanel({ title, rows, t }) {
  const questions = [
    t("Pourquoi mon TRS est-il en baisse cette semaine ?", "Why is my OEE dropping this week?"),
    t("Quelle ligne a le plus mauvais TRS ?", "Which line has the worst OEE?"),
    t("Mes pertes matière sont-elles normales ?", "Are my material losses normal?"),
    t("Que me recommandes-tu pour améliorer la performance ?", "What do you recommend to improve performance?"),
  ];
  const supplied = new Map(rows.map(([index, answer]) => [Number(index) - 1, answer]));
  const demoAnswers = Object.fromEntries(questions.map((question, index) => [question, supplied.get(index)]));
  return <section className="local-assistant-panel">
    <p>{t("Quatre réponses statiques fournies · aucun modèle, serveur, flux, outil ou base de données",
      "Four supplied static answers · no model, server, stream, tool or database")}</p>
    {bpm.assistantPanel({ title, demoAnswers, demo: false })}
    <p role="status">{t("Réponses statiques fournies", "Supplied static answers")} · {rows.length}</p>
  </section>;
}

function LocalHtml({ title, html, t }) {
  return <section className="local-html">
    <h2>{title}</h2>
    <p>{t("Sous-ensemble HTML local · aucun attribut, script, lien ni contenu distant",
      "Local HTML subset · no attributes, scripts, links or remote content")}</p>
    {bpm.html({ html })}
  </section>;
}

function LocalRichDraft({ title, placeholder, initial, t }) {
  const [summary, setSummary] = useState("");
  return <section className="local-rich-draft">
    <h2>{title}</h2>
    <p>{t("Brouillon temporaire · aucun lien, image, envoi, partage ou sauvegarde",
      "Temporary draft · no links, images, sending, sharing or saving")}</p>
    {bpm.richTextEditor({ defaultHtml: initial, placeholder,
      onChange: ({ markdown }) => setSummary(`${markdown.length} ${t("caractères", "characters")}`) })}
    <p role="status">{summary || t("Brouillon local prêt", "Local draft ready")}</p>
  </section>;
}

function LocalEmailDraft({ title, to, subject, body, t }) {
  return <section className="local-email-draft">
    <h2>{title}</h2>
    <p>{t("Préparation locale uniquement · aucun compte, envoi, suivi, pièce jointe ou sauvegarde",
      "Local preparation only · no account, sending, tracking, attachment or saving")}</p>
    {bpm.emailComposer({ to, subject, body, useRichText: true })}
    <p role="status">{t("Brouillon non envoyé", "Draft not sent")}</p>
  </section>;
}

export function Essential({ x, p, t }) {
  const [state, set] = useState(null);
  const d = essentials[x.type],
    k = d.name,
    r = rows(x.lines || ""),
    fail = problem(x, r, number);
  if (fail) return <aside role="status">{fail}</aside>;
  const label = x.title,
    body = x.body,
    options = r.map((a) => a[0]),
    v = number(x.value),
    m = number(x.reference),
    index = (state ?? v) - 1;
  const control = { label, onChange: set },
    columnKey = (i) => "field" + i;
  const values = r.map((a) => number(a[1]));
  function series() {
    return r.map(([s, n]) => ({
      x: k === "scatterChart" ? number(s) : s,
      y: number(n),
    }));
  }
  const wrap = (child, details = false) => (
    <>
      <h2>{label}</h2>
      {child}
      {details && (
        <details>
          <summary>{t("Lire les données", "Read the data")}</summary>
          <dl>
            {r.map(([name, ...nums], i) => (
              <div key={i}>
                <dt>{name}</dt>
                <dd>{nums.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </>
  );
  function view() {
    switch (k) {
      case "audio":
      case "video":
        return wrap(<LocalMedia key={x.media} kind={k} x={x} t={t} />);
      case "pdfViewer":
        return wrap(<LocalPdf key={x.media} x={x} height={v} t={t} />);
      case "image":
        return wrap(<LocalImage key={x.image} x={x} width={v} t={t} />);
      case "fileUploader":
        return wrap(<LocalTextFile key={JSON.stringify([label, body, v])} extension={body} limit={v} t={t} />);
      case "signaturePad":
        return wrap(<div key={JSON.stringify([label, body])}>
          <p>{body}</p>
          <p>{t("Dessin temporaire. Aucun enregistrement ni signature.",
            "Temporary drawing. Nothing is saved or signed.")}</p>
          {bpm.signaturePad({ practice: p.lang === "en" ? "en" : "fr", width: 640, height: 300 })}
        </div>);
      case "offlineIndicator":
        return wrap(<div className="network-advice">
          {bpm.offlineIndicator({ signal: p.lang === "en" ? "en" : "fr" })}
          <p><strong>{t("Consigne", "Guidance")}</strong> · {body}</p>
        </div>);
      case "topNav":
      case "contextMenu":
        return wrap(<LocalSections key={JSON.stringify([k, label, x.lines])} kind={k} rows={r} t={t} />);
      case "commentThread":
        return wrap(<LocalThread key={JSON.stringify([label, body, v])} alias={body} depth={v} t={t} />);
      case "promptInput":
        return wrap(<LocalPrompt key={JSON.stringify([label, body, v])} hint={body} limit={v} t={t} />);
      case "alarmPanel":
        return wrap(<LocalAlarms key={x.lines} rows={r} t={t} />);
      case "modelSelector":
        return wrap(<LocalModels key={JSON.stringify([x.lines, body])} rows={r} initial={body} t={t} />);
      case "printLayout":
        return bpm.printLayout({
          embedded: true, orientation: body, header: <h2>{label}</h2>, footer: x.alt,
          children: <div style={{ whiteSpace: "pre-wrap" }}>{x.lines}</div>,
        });
      case "reportPage":
        return bpm.reportPage({
          title: label, subtitle: body, exportable: false,
          sections: r.map(([type, text, value]) => {
            if (type === "kpi") return { type, label: text, value };
            if (type === "heading") return { type, text };
            return { type, content: text };
          }),
        });
      case "aircraftMarker":
        return wrap(<>
          {bpm.aircraftMarker({ kind: body, heading: v, label, size: 94, color: "currentColor" })}
          <p>{t("Repère statique · Cap", "Static marker · Heading")} {v}°</p>
        </>);
      case "flightInstruments": {
        const [pitch, roll, heading, altitude, airspeed, verticalSpeed] = r[0].map(number);
        return bpm.flightInstruments({
          title: label, caption: body, pitch, roll, heading, altitude, airspeed, verticalSpeed,
          altitudeUnit: "m", speedUnit: "km/h", verticalSpeedUnit: "m/min",
          children: <span>{t("Relevé statique · Assiette", "Static reading · Pitch")} {pitch}°
            {" · "}{t("Roulis", "Roll")} {roll}°</span>,
        });
      }
      case "flightProfile":
        return (
          <div key={x.lines} className="flight-profile">
            {bpm.flightProfile({
              title: label, xUnit: "min", altitudeUnit: "m",
              xLabel: t("Temps", "Time"),
              points: r.map(([name, minute, altitude], i) => ({
                id: String(i), label: name, x: number(minute), altitude: number(altitude),
              })),
            })}
            <details>
              <summary>{t("Lire les données", "Read the data")}</summary>
              <ol>{r.map(([name, minute, altitude], i) =>
                <li key={i}>{name} · {minute} min · {altitude} m</li>)}</ol>
            </details>
          </div>
        );
      case "relationGraph":
        return wrap(<LocalGraph key={x.lines} rows={r} t={t} />);
      case "moonPhase":
        return wrap(<div className="phase-disc">
          {bpm.moonPhase({ label, phase: v, hemisphere: body, size: 184 })}
          <p>{t("Fraction du cycle", "Cycle fraction")} · {x.value} · {body === "south" ?
            t("Hémisphère sud", "Southern hemisphere") : t("Hémisphère nord", "Northern hemisphere")}</p>
        </div>);
      case "celestialBody":
        return wrap(<div className="body-disc">
          {bpm.celestialBody({ label, size: 200, kind: body === "ringed" ? "planet" : body,
            rings: body === "ringed", color: r[0][0], tilt: v })}
        </div>);
      case "celestialScene":
        return <div key={x.lines} className="sky-frame">
          {bpm.celestialScene({
            title: label, height: "auto",
            caption: t("Schéma local · positions fournies, tailles symboliques",
              "Local diagram · supplied positions, symbolic sizes"),
            objects: r.map(([name, type, a, b, c, color], i) => ({
              id: String(i + 1), label: name, x: number(a), y: number(b), z: number(c),
              kind: type === "ringed" ? "planet" : type, rings: type === "ringed", color,
              radius: 25, description: "X " + a + " · Y " + b + " · Z " + c,
            })),
          })}
        </div>;
      case "galaxyView": {
        const [arms, starCount, radius, twist, thickness, seed, palette] = r[0];
        return <div key={JSON.stringify([label, body, x.lines])} className="sky-frame">
          {bpm.galaxyView({
            title: label,
            morphology: body,
            arms: number(arms),
            starCount: number(starCount),
            radius: number(radius),
            twist: number(twist),
            thickness: number(thickness),
            seed: number(seed),
            palette: palette.split(",").map(item => item.trim()),
            scene: { height: 360, caption: t("Génération locale illustrative · aucune mesure stellaire",
              "Illustrative local generation · no stellar measurement") },
          })}
        </div>;
      }
      case "orbitalSystem": {
        const bodies = r.map(([id, name, kind, parent, axis, eccentricity, period, inclination, phase, color, radius]) => ({
          id, label: name, kind: kind === "ringed" ? "planet" : kind, rings: kind === "ringed",
          color, radius: number(radius),
          ...(parent === "-" ? {} : {
            parentId: parent,
            orbit: { semiMajorAxis: number(axis), eccentricity: number(eccentricity), period: number(period),
              inclination: number(inclination), phase: number(phase) },
          }),
        }));
        return <div key={JSON.stringify([label, body, x.lines])} className="sky-frame">
          {bpm.orbitalSystem({
            title: label, bodies, defaultTime: number(body), speed: 12, showPlayback: true,
            scene: { height: 360, caption: t("Temps du modèle · éléments orbitaux fournis",
              "Model time · supplied orbital elements") },
          })}
        </div>;
      }
      case "solarSystem":
        return <div key={JSON.stringify([label, body, x.value, x.lines])} className="sky-frame">
          {bpm.solarSystem({
            title: label, distanceScale: body, region: r[0][0],
            options: { defaultTime: number(r[0][1]), speed: v, showPlayback: true,
              scene: { height: 360 } },
          })}
        </div>;
      case "plotlyChart":
        return <LocalPlotly key={JSON.stringify([label, body, x.value, x.lines])}
          title={label} kind={body} height={v} rows={r} t={t} />;
      case "altairChart":
        return <LocalAltair key={JSON.stringify([label, body, x.value, x.lines])}
          title={label} mark={body} height={v} rows={r} t={t} />;
      case "scheduler":
        return <LocalScheduler key={JSON.stringify([label, body, x.value, x.alt, x.lines])}
          title={label} view={body} startHour={v} endHour={number(x.alt)} rows={r} t={t} />;
      case "skyMap":
        return <LocalSkyMap key={JSON.stringify([label, body, x.value, x.lines])}
          title={label} unit={body} height={v} rows={r} t={t} />;
      case "mapView":
        return <LocalMapView key={JSON.stringify([label, body, x.value, x.lines])}
          title={label} projection={body} height={v} rows={r} t={t} />;
      case "cartographicMap":
        return <LocalCartographicMap key={JSON.stringify([label, body, x.value, x.lines])}
          title={label} projection={body} height={v} rows={r} t={t} />;
      case "geofence":
        return <LocalGeofence key={JSON.stringify([label, x.value, x.lines])}
          title={label} height={v} rows={r} t={t} />;
      case "map":
        return <LocalSimpleMap key={JSON.stringify([label, x.value, x.lines])}
          title={label} height={v} rows={r} t={t} />;
      case "locationField":
        return <LocalLocationField key={JSON.stringify([label, body, x.value, x.lines])}
          title={label} address={body} height={v} rows={r} t={t} />;
      case "gps":
        return bpm.gps({
          label,
          showMap: false,
          allowGeolocation: false,
          providedLocation: { lat: number(r[0][0]), lng: number(r[0][1]), accuracy: v },
        });
      case "crud":
        return <React.Fragment key={JSON.stringify([label, x.lines])}>{bpm.crud({
          title: label,
          mode: "local",
          initialData: r.map(([id, name, status, note]) => ({ id, name, status, note })),
          columns: [
            { key: "name", label: t("Nom", "Name") },
            { key: "status", label: t("État", "Status"), type: "badge" },
            { key: "note", label: t("Note", "Note") },
          ],
          fields: [
            { key: "name", label: t("Nom", "Name"), type: "text", required: true },
            { key: "status", label: t("État", "Status"), type: "select", required: true, options: [
              { value: "draft", label: t("Brouillon", "Draft") },
              { value: "active", label: t("Actif", "Active") },
              { value: "archived", label: t("Archivé", "Archived") },
            ] },
            { key: "note", label: t("Note", "Note"), type: "textarea", required: true },
          ],
        })}</React.Fragment>;
      case "chat":
        return <React.Fragment key={JSON.stringify([label, body, x.lines])}>{bpm.chat({
          title: label,
          placeholder: body,
          mode: "demo",
          demoAnswers: Object.fromEntries(r),
        })}</React.Fragment>;
      case "routePlanner":
        return <LocalRoutePlanner key={JSON.stringify([label, x.value, x.lines])}
          title={label} height={v} rows={r} t={t} />;
      case "liveChart":
        return <LocalLiveChart key={JSON.stringify([label, body, x.value, x.alt, x.lines])}
          title={label} unit={body} bufferDuration={v} threshold={x.alt} rows={r} t={t} />;
      case "flightMap":
        return <LocalFlightMap key={JSON.stringify([label, body, x.value, x.lines])}
          title={label} caption={body} height={v} rows={r} t={t} />;
      case "mapLayerControl":
        return <LocalLayerControl key={JSON.stringify([label, body, x.lines])}
          title={label} reorderable={body === "yes"} rows={r} t={t} />;
      case "chatInterface":
        return <LocalChatInterface key={JSON.stringify([label, body, x.value, x.lines])}
          title={label} placeholder={body} height={v} rows={r} t={t} />;
      case "aiQueryBar":
        return <LocalAIQueryBar key={JSON.stringify([label, body, x.lines])}
          title={label} placeholder={body} rows={r} t={t} />;
      case "assistantPanel":
        return <LocalAssistantPanel key={JSON.stringify([label, x.lines])}
          title={label} rows={r} t={t} />;
      case "html":
        return <LocalHtml key={JSON.stringify([label, x.lines])} title={label} html={x.lines} t={t} />;
      case "richTextEditor":
        return <LocalRichDraft key={JSON.stringify([label, body, x.lines])}
          title={label} placeholder={body} initial={x.lines} t={t} />;
      case "emailComposer":
        return <LocalEmailDraft key={JSON.stringify([label, body, x.alt, x.lines])}
          title={label} to={body} subject={x.alt} body={x.lines} t={t} />;
      case "decisionTree":
        return wrap(<GuidedChoice key={x.lines} rows={r} t={t} />);
      case "airportBoard":
        return <LocalBoard key={JSON.stringify([label, x.lines, body])} rows={r} title={label} day={body} t={t} />;
      case "seatMap":
        return <div key={JSON.stringify([label, x.lines, body])} className="local-cabin">
          <p>{t("Simulation locale sans réservation.", "Local simulation. No booking.")}</p>
          {bpm.seatMap({
            title: label,
            multiple: body === "multiple",
            rows: r.map(([id, ...cells]) => ({
              id, label: id,
              seats: cells.map(cell => cell === "_" ? null : {
                id: id + cell[0], label: id + cell[0],
                status: cell[1] === "+" ? "available" : cell[1] === "x" ? "occupied" : "blocked",
              }),
            })),
          })}
        </div>;
      case "gantt":
        return wrap(<LocalSchedule key={x.lines} rows={r} t={t} />);
      case "approvalFlow":
        return wrap(<LocalApproval key={JSON.stringify([label, x.lines])} rows={r} t={t} />);
      case "wizardForm":
        return wrap(<LocalWizard key={x.lines} rows={r} t={t} />);
      case "exportButton": {
        const [headers, ...rows] = r;
        const data = rows.map(row => Object.fromEntries(headers.map((h, i) => [h, row[i]])));
        return wrap(<div className="local-export" key={JSON.stringify([body, x.lines])}>
          <p>{t("Tableau inclus uniquement", "Included table only")} · {rows.length} × {headers.length} · {body}</p>
          <details>
            <summary>{t("Vérifier les données", "Review data")}</summary>
            <div role="region" aria-label={label} tabIndex={0}>
              <table>
                <thead><tr>{headers.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
                <tbody>{rows.map((row, i) => <tr key={i}>
                  {row.map((cell, j) => <td key={headers[j]}>{cell}</td>)}
                </tr>)}</tbody>
              </table>
            </div>
          </details>
          <p>{t("CSV avec point-virgule et BOM. Une apostrophe précède les formules potentielles. JSON conserve le texte.",
            "CSV uses semicolons and a BOM. Potential formulas receive a leading apostrophe. JSON preserves text.")}</p>
          {bpm.exportButton({ data, filename: body, inline: true, protectCsvText: true,
            columns: headers.map(header => ({ key: header, header })) })}
        </div>);
      }
      case "dataExplorer": {
        const columns = r[0].map((label, i) => ({ key: columnKey(i), label, type: "text", sortable: true }));
        return wrap(<React.Fragment key={JSON.stringify([x.lines, v])}>
          {bpm.dataExplorer({
            columns, pageSize: v, searchable: true, exportable: true,
            data: r.slice(1).map(row => Object.fromEntries(row.map((s, i) => [columnKey(i), s]))),
          })}
        </React.Fragment>);
      }
      case "pivotTable": {
        const [rowKey, colKey, valueKey] = r[0];
        const operation = { sum: t("Somme", "Sum"), avg: t("Moyenne", "Mean"),
          min: "Minimum", max: "Maximum" }[body];
        return wrap(<React.Fragment key={JSON.stringify([x.lines, body])}>
          <p>{operation} · {valueKey} · {t("par", "by")} {colKey}</p>
          {bpm.pivotTable({
            rowKey, colKey, valueKey, agg: body,
            data: r.slice(1).map(([row, col, value]) => ({
              [rowKey]: row, [colKey]: col, [valueKey]: Number(value),
            })),
          })}
        </React.Fragment>);
      }
      case "empty":
        return bpm.empty({ children: label });
      case "splitView": {
        const pane = ([title, text]) => <div className="split-pane"><strong>{title}</strong><p>{text}</p></div>;
        return wrap(bpm.splitView({ left: pane(r[0]), right: pane(r[1]) }));
      }
      case "flowDiagram":
      case "stateMachine":
        return wrap(<LocalSteps key={x.lines} rows={r} linear={k === "flowDiagram"} t={t} />);
      case "orgChart":
        return wrap(<React.Fragment key={x.lines}>
          {bpm.orgChart({
            nodes: r.map(([name, role, parent]) => ({
              id: name, name, role, parentId: parent === "—" ? null : parent,
            })),
            expandable: true,
          })}
        </React.Fragment>);
      case "drillDown": {
        const groups = new Map();
        for (const [group, item, detail] of r) {
          if (!groups.has(group)) groups.set(group, []);
          groups.get(group).push({ item, detail });
        }
        const selected = state?.source === x.lines ? state.group : null;
        return wrap(bpm.drillDown({
          levels: [
            {
              key: "groups", label: t("Groupes", "Groups"),
              columns: [{ key: "group", label: t("Groupe", "Group") },
                        { key: "count", label: t("Éléments", "Items") }],
              items: Array.from(groups, ([group, items]) => ({ group, count: items.length })),
            },
            {
              key: "details", label: selected,
              columns: [{ key: "item", label: t("Élément", "Item") },
                        { key: "detail", label: t("Détail", "Detail") }],
              items: groups.get(selected) ?? [],
            },
          ],
          currentLevel: selected ? 1 : 0,
          onDrill: ({ group }) => set({ source: x.lines, group }),
          onBack: () => set(null),
        }));
      }
      case "machineStatus":
        return bpm.machineStatus({
          title: label, state: body,
          detail: t("État déclaré · sans connexion machine", "Declared state · no machine connection"),
        });
      case "plcConnector":
        return bpm.plcConnector({
          title: label,
          initialProtocol: body,
          initialEndpoint: r[0][1],
          initialTopics: r.slice(1).map(([, topic]) => topic),
          configurationOnly: true,
        });
      case "sensorGrid":
        return wrap(<>
          <small>{t("Relevés saisis · états déclarés", "Manual readings · declared states")}</small>
          {bpm.sensorGrid({
            columns: 1,
            sensors: r.map(([name, value, unit, status]) => ({
              id: name, label: name, value, unit, status,
            })),
          })}
        </>);
      case "mapLegend":
        return bpm.mapLegend({
          title: label,
          items: r.map(([name, color, shape]) => ({ id: name, label: name, color, shape })),
        });
      case "treemap":
        return wrap(<>
          {bpm.treemap({
            data: r.map(([, value], i) => ({ name: String(i + 1), value: number(value) })),
          })}
          <ol>{r.map(([name, value]) => <li key={name}>{name} · {value}</li>)}</ol>
        </>);
      case "jsonEditor":
        return wrap(bpm.jsonEditor({ value: state ?? body, onChange: (value) => set(value), height: 224 }));
      case "codeEditor":
        return wrap(bpm.codeEditor({ value: state ?? body, onChange: set, height: 180, placeholder: label }));
      case "markdown":
        return wrap(bpm.markdown({ text: body }));
      case "transition":
        return wrap(<LocalTransition key={JSON.stringify([x.lines, body])}
          rows={r} variant={body} t={t} />);
      case "nfcBadge":
        return wrap(<>
          {bpm.nfcBadge({ label, variant: body })}
          <p>{t("Statut déclaré · aucune lecture ou écriture NFC",
            "Declared status · no NFC read or write")}</p>
        </>);
      case "free":
        return bpm.free({ name: label, children: <section className="local-free">
          <h2>{label}</h2><p>{body}</p>
        </section> });
      case "streamingText":
        return wrap(<LocalStream key={JSON.stringify([x.lines, body])}
          fragments={r.map(([fragment]) => fragment)} markdown={body === "markdown"} t={t} />);
      case "theme":
        return wrap(<div className="local-theme">
          {bpm.theme({ variant: body, label, lightLabel: r[0][0], darkLabel: r[0][1] })}
          <p>{t("Préférence enregistrée uniquement dans ce navigateur",
            "Preference saved only in this browser")}</p>
        </div>);
      case "fab":
        return wrap(<LocalFab key={JSON.stringify([label, body, x.lines])}
          label={label} position={body} outcome={r[0][0]} t={t} />);
      case "toast":
        return wrap(<LocalToast key={JSON.stringify([label, body, x.lines])}
          title={label} type={body} message={r[0][0]} t={t} />);
      case "addressInput":
        return wrap(<LocalAddress key={JSON.stringify([label, body, x.lines])}
          title={label} mode={body} values={r[0]} t={t} />);
      case "notificationCenter":
        return wrap(<LocalNotifications key={JSON.stringify([label, x.lines])}
          items={r.map(([id, type, timestamp, read, title, message]) => ({
            id, type, timestamp, read: read === "read", title, message,
          }))} t={t} />);
      case "filePreview":
        return wrap(<LocalFilePreview key={JSON.stringify([label, body, x.lines])}
          filename={label} mimeType={body} content={x.lines} t={t} />);
      case "commandPalette":
        return wrap(<LocalCommandPalette key={JSON.stringify([label, body, x.lines])}
          title={label} placeholder={body} rows={r} t={t} />);
      case "predictiveChart":
        return wrap(<LocalPredictive key={JSON.stringify([label, body, x.lines])}
          rows={r} todayX={number(body)} t={t} />);
      case "invoiceTemplate":
        return <LocalInvoice key={JSON.stringify([label, body, x.lines])}
          title={label} header={body} rows={r} t={t} />;
      case "page":
        return <LocalPage key={JSON.stringify([label, body])}
          title={label} content={body} t={t} />;
      case "pageLayout":
        return wrap(<LocalPageLayout key={JSON.stringify([label, body, x.lines])}
          title={label} initial={body} rows={r} t={t} />);
      case "tour":
        return wrap(<LocalTour key={JSON.stringify([label, x.lines])}
          label={label} rows={r} t={t} />);
      case "masterDetail": {
        const items = r.map(([name, description]) => ({ id: name, name, description }));
        return wrap(bpm.masterDetail({
          items,
          columns: [{ key: "name", label: t("Nom", "Name") }],
          selectedId: state ?? undefined,
          onSelect: (item) => set(item.id),
          renderDetail: (item) => <><h3>{item.name}</h3><p>{item.description}</p></>,
          searchable: true,
        }));
      }
      case "filterPanel": {
        const values = state ?? {};
        const categories = [...new Set(r.map(([, category]) => category))];
        const query = (values.query ?? "").trim().toLowerCase();
        const selected = values.category ?? [];
        const shown = r.filter(([name, category]) => name.toLowerCase().includes(query) && (!selected.length || selected.includes(category)));
        return wrap(<>
          {bpm.filterPanel({
            filters: [
              { key: "query", label: t("Nom", "Name"), type: "text" },
              { key: "category", label: t("Catégories", "Categories"), type: "multiselect", options: categories.map((v) => ({ label: v, value: v })) },
            ],
            values,
            onChange: (key, value) => set((previous) => ({ ...previous, [key]: value })),
            onReset: () => set(null),
            orientation: "horizontal",
          })}
          <output role="status">{shown.length} {t("résultat(s)", "result(s)")}</output>
          <ul>{shown.map(([name, category]) => <li key={name}>{name} · {category}</li>)}</ul>
        </>);
      }
      case "title":
        return bpm.title({ children: label });
      case "container":
        return bpm.container({
          style: { padding: v },
          children: (
            <>
              <h2>{label}</h2>
              <p>{body}</p>
            </>
          ),
        });
      case "scrollContainer":
        return wrap(
          bpm.scrollContainer({
            maxHeight: v,
            children: (
              <ol>
                {options.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ol>
            ),
          }),
        );
      case "column":
        return wrap(
          bpm.column({
            columns: v,
            children: r.map(([title, text], i) => (
              <div key={i}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            )),
          }),
        );
      case "grid":
        return wrap(
          bpm.grid({
            cols: v,
            children: r.map(([key, text]) => (
              <dl key={key}>
                <dt>{key}</dt>
                <dd>{text}</dd>
              </dl>
            )),
          }),
        );
      case "treeview": {
        const groups = new Map();
        for (const [group, item] of r) {
          if (!groups.has(group)) groups.set(group, []);
          groups
            .get(group)
            .push({ id: JSON.stringify([group, item]), label: item });
        }
        const nodes = Array.from(groups, ([name, children]) => ({
          id: JSON.stringify([name]),
          label: name,
          children,
          defaultOpen: true,
        }));
        return wrap(
          <>
            {bpm.treeview({
              nodes,
              selectedId: state,
              onSelect: (node) => set(node.id),
            })}
            <output>{state && JSON.parse(state).join(" / ")}</output>
          </>,
        );
      }
      case "button":
        return (
          <>
            {bpm.button({
              children: label,
              size: "large",
              onClick: () => set(!state),
            })}
            <output>{state && body}</output>
          </>
        );
      case "drawer":
      case "modal":
      case "confirmModal": {
        const open = state === "open";
        const onClose = () => set(null);
        return (
          <>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => set("open")}
            >
              {label}
            </button>
            {k === "drawer" &&
              bpm.drawer({ open, onClose, title: label, children: body })}
            {k === "modal" &&
              bpm.modal({
                isOpen: open,
                onClose,
                title: label,
                children: body,
              })}
            {k === "confirmModal" && (
              <>
                {bpm.confirmModal({
                  isOpen: open,
                  title: label,
                  message: body,
                  variant: "info",
                  onCancel: () => set("cancel"),
                  onConfirm: () => set("confirm"),
                })}
                <output>
                  {state === "confirm"
                    ? t("Confirmé localement", "Confirmed locally")
                    : state === "cancel"
                      ? t("Annulé", "Cancelled")
                      : ""}
                </output>
              </>
            )}
          </>
        );
      }
      case "title1":
      case "title2":
      case "title3":
      case "title4":
        return bpm[k]({ children: label });
      case "titleBpm":
        return bpm.titleBpm({ children: label, level: v });
      case "text":
        return bpm.text({ children: body });
      case "jsonViewer":
        return wrap(bpm.jsonViewer({ data: JSON.parse(body), maxHeight: 320 }));
      case "highlightBox":
        return bpm.highlightBox({ title: label, value: v, label: body });
      case "spinner":
        return bpm.spinner({ text: label });
      case "spinnerDot":
        return (
          <div role="status">
            {bpm.spinnerDot({ size: "small" })} {label}
          </div>
        );
      case "loadingBar":
        return wrap(
          bpm.loadingBar({ variant: "iso", value: v, "aria-label": label }),
        );
      case "skeleton":
        return (
          <div role="status">
            {label}
            {bpm.skeleton({ variant: "text", lines: v })}
          </div>
        );
      case "tooltip":
        return bpm.tooltip({
          children: (
            <button type="button" aria-label={label + " · " + body}>
              {label}
            </button>
          ),
          text: body,
        });
      case "popover":
        return bpm.popover({
          trigger: <button type="button">{label}</button>,
          children: body,
        });
      case "autocomplete":
        return bpm.autocomplete({
          ...control,
          value: state ?? "",
          options: options.map((value) => ({ value, label: value })),
        });
      case "breadcrumb":
      case "breadcrumbs":
        return bpm[k]({ items: options.map((label) => ({ label })) });
      case "pagination": {
        const totalPages = Math.ceil(options.length / v);
        const page = Math.min(state ?? 1, totalPages);
        const start = (page - 1) * v;
        return wrap(
          <>
            <ol start={start + 1} aria-live="polite">
              {options.slice(start, start + v).map((text, i) => (
                <li key={start + i}>{text}</li>
              ))}
            </ol>
            {bpm.pagination({ page, totalPages, onPageChange: set })}
          </>,
        );
      }
      case "inlineEdit":
        return wrap(bpm.inlineEdit({ value: state ?? body, onSave: set }));
      case "suggestionCard":
        return bpm.suggestionCard({
          title: label,
          description: body,
          actions: [
            {
              label: state
                ? t("Retirer de la sélection", "Deselect")
                : t("Retenir", "Select"),
              onClick: () => set(!state),
              variant: state ? "secondary" : "primary",
            },
          ],
        });
      case "diffViewer":
        return bpm.diffViewer({
          original: label,
          modified: body,
          mode: "unified",
        });
      case "accordion":
        return bpm.accordion({
          sections: r.map(([title, content]) => ({ title, content })),
        });
      case "tabs":
        return bpm.tabs({
          tabs: r.map(([label, content]) => ({ label, content })),
        });
      case "expander":
        return bpm.expander({ title: label, children: body });
      case "input":
        return bpm.input({ ...control, value: state ?? "", placeholder: body });
      case "numberInput":
        return bpm.numberInput({ ...control, value: state ?? v });
      case "textarea":
        return bpm.textarea({
          ...control,
          value: state ?? "",
          placeholder: body,
          rows: 4,
        });
      case "checkbox":
        return bpm.checkbox({ ...control, checked: state ?? Boolean(v) });
      case "toggle":
        return bpm.toggle({ ...control, value: state ?? Boolean(v) });
      case "selectbox":
        return bpm.selectbox({
          ...control,
          options,
          value: state ?? options[0],
        });
      case "slider":
        return bpm.slider({ ...control, value: state ?? v, min: 0, max: m, step: sliderStep(v, m) });
      case "rating":
        return wrap(bpm.rating({ value: state ?? v, onChange: set }));
      case "dateInput":
        return bpm.dateInput({ ...control, value: state });
      case "timeInput":
        return bpm.timeInput({ ...control, value: state });
      case "dateRangePicker":
        return bpm.dateRangePicker({
          label,
          start: state?.[0] ?? null,
          end: state?.[1] ?? null,
          onChange: (a, b) => set([a, b]),
        });
      case "colorPicker":
        return bpm.colorPicker({ ...control, value: state ?? body });
      case "radioGroup":
        return bpm.radioGroup({
          ...control,
          options,
          value: state ?? options[0],
          name: "choice-" + x.id,
        });
      case "progress": {
        const basis = progressComparisonBasis(x);
        const context = basis.status === "comparable"
          ? { reference: number(x.comparisonTarget), direction: x.direction, neutralBand: 0 }
          : undefined;
        const bar = bpm.progress({ value: observationValue(x.value), max: m, label, showValue: true, context });
        if (basis.status === "disabled") return bar;
        return (
          <div data-judgment={basis.status === "abstain" ? "abstain" : undefined}>
            {bar}
            {basis.status === "abstain"
              ? <p role="status">{t("Comparaison indisponible", "Comparison unavailable")} · {basis.reason === "reference" ? t("Objectif décimal positif ou nul requis", "A non-negative numeric target is required") : comparisonExplanation(basis.reason, t)}</p>
              : <p>{t("Objectif", "Target")} · {x.comparisonTarget} {x.referenceUnit.trim()}</p>}
          </div>
        );
      }
      case "progressRing": {
        const separator = t(",", ".");
        return wrap(
          <div className="gauge">
            {bpm.progressRing({ value: v, max: m, size: 104, label })}
            <span>
              {String(v).replace(".", separator)} / {String(m).replace(".", separator)}
            </span>
          </div>,
        );
      }
      case "sparkline":
        return wrap(bpm.sparkline({ values, width: 240, height: 56 }), true);
      case "liveGauge": {
        const separator = t(",", ".");
        return wrap(
          <div className="gauge">
            {bpm.liveGauge({ value: v, min: 0, max: m })}
            <span>
              {String(v).replace(".", separator)} / {String(m).replace(".", separator)}
            </span>
          </div>,
        );
      }
      case "labelValue":
        return bpm.labelValue({ label, value: body, valueStyle: "bold" });
      case "table":
      case "comparison": {
        // These columns carry untyped text. Keep codes, years, percentages
        // and decimal precision verbatim. Table sorts the underlying values.
        const columns = r[0].map((s, i) => ({
          key: columnKey(i), label: s, render: value => String(value),
        }));
        const data = r
          .slice(1)
          .map((row) =>
            Object.fromEntries(
              row.map((s, i) => [
                columnKey(i),
                k === "comparison" && i > 0 && /^(-?[1-9]\d{0,12}|0)$/.test(s) ? Number(s) : s,
              ]),
            ),
          );
        return wrap(
          <div
            className="scrollData"
            tabIndex={0}
            role="region"
            aria-label={label}
          >
            {k === "table"
              ? bpm.table({ columns, data, striped: true })
              : bpm.comparison({
                  items: data,
                  highlightBest: false,
                  dimensions: columns.map((c) => c.key),
                  labels: Object.fromEntries(
                    columns.map((c) => [c.key, c.label]),
                  ),
                })}
          </div>,
        );
      }
      case "activityFeed":
        return wrap(
          bpm.activityFeed({
            activities: r.map(([date, actor, action, target], i) => ({
              id: String(i),
              timestamp: date + "T12:00:00",
              actor,
              action,
              target,
            })),
          }),
        );
      case "groupedList":
        return wrap(
          bpm.groupedList({
            items: r.map(([group, name]) => ({ group, name })),
            groupBy: "group",
            renderItem: (i) => i.name,
            collapsible: true,
          }),
        );
      case "statusTracker":
        return bpm.statusTracker({
          direction: "vertical",
          stages: options.map((label, i) => ({
            label,
            status:
              i < index ? "completed" : i === index ? "current" : "pending",
          })),
        });
      case "timeline":
        return wrap(
          bpm.timeline({
            events: r.map(([date, title, description]) => ({
              date: date + "T12:00:00",
              title,
              description,
            })),
          }),
        );
      case "changelog":
        return wrap(
          bpm.changelog({
            changes: r.map(([date, actor, field, before, after]) => ({
              date: date + "T12:00:00",
              actor,
              field,
              before,
              after,
            })),
          }),
        );
      case "stepper":
        return bpm.stepper({
          direction: "vertical",
          steps: options.map((label) => ({ label })),
          currentStep: index,
          onStepClick: (i) => set(i + 1),
        });
      case "message":
        return bpm.message({ type: "info", children: body });
      case "statusBox":
        return bpm.statusBox({ label, state: "complete", children: body });
      case "emptyState":
        return bpm.emptyState({ title: label, description: body });
      case "codeBlock":
        return bpm.codeBlock({ code: body });
      case "card":
        return bpm.card({ title: label, children: body });
      case "panel":
        return bpm.panel({ title: label, children: body });
      case "chip":
        return bpm.chip({ label });
      case "avatar":
        return (
          <div className="gauge">
            {bpm.avatar({
              name: label,
              initials: label
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((s) => Array.from(s)[0])
                .join("")
                .toUpperCase(),
            })}
            <span>{label}</span>
          </div>
        );
      case "anomalyAlert":
        return bpm.anomalyAlert({
          title: label,
          expected: m,
          actual: v,
          severity: "warning",
        });
      case "waterfall": {
        const total = values.reduce((a, b) => a + b, 0);
        return wrap(
          <>
            <div
              className="scrollData"
              role="region"
              aria-label={label}
              tabIndex={0}
            >
              {bpm.waterfall({
                width: Math.max(360, 80 * (r.length + 1)),
                data: [
                  ...r.map(([label, n], i) => ({
                    label,
                    value: number(n),
                    type: i ? "delta" : "start",
                  })),
                  { label: "Total", type: "total", value: total },
                ],
              })}
            </div>
            <output>
              Total ·{" "}
              {Number(total.toPrecision(14)).toLocaleString(p.lang, {
                maximumFractionDigits: 12,
              })}
            </output>
          </>,
          true,
        );
      }
      case "areaChart":
        return wrap(bpm.areaChart({ data: series() }), true);
      case "scatterChart":
        return wrap(bpm.scatterChart({ data: series() }), true);
      case "funnelChart":
        return wrap(
          bpm.funnelChart({
            stages: r.map(([label, n]) => ({ label, value: number(n) })),
            showPercentage: true,
          }),
          true,
        );
      case "heatmap":
        return wrap(
          <div
            className="scrollData"
            tabIndex={0}
            role="region"
            aria-label={label}
          >
            {bpm.heatmap({
              data: r.slice(1).map((row) => row.slice(1).map(number)),
              xLabels: r[0].slice(1),
              yLabels: options.slice(1),
              colorScale: { min: "#e9f4f9", max: "#18527b" },
              showValues: true,
            })}
          </div>,
          true,
        );
      case "radarChart":
        return wrap(bpm.radarChart({ axes: options, values, max: 100 }), true);
      case "qrCode":
        return (
          <figure>
            {bpm.qrCode({
              value: body,
              size: 160,
              fgColor: "#111111",
              bgColor: "#ffffff",
            })}
            <figcaption>{body}</figcaption>
          </figure>
        );
      case "barcode":
        return (
          <figure>
            {bpm.barcode({ value: body, format: "CODE128", height: 70 })}
            <figcaption>{body}</figcaption>
          </figure>
        );
      case "divider":
        return bpm.divider({ label });
      case "caption":
        return bpm.caption({ children: body });
      default:
        throw Error("Composant sans liaison · " + k);
    }
  }
  return (
    <div className="essential" data-core={"bpm." + k}>
      <BpmI18nProvider locale={p.lang}>{view()}</BpmI18nProvider>
    </div>
  );
}

function LocalMedia({ kind, x, t }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure style={{ margin: 0 }} onErrorCapture={() => setFailed(true)}>
      {failed ? (
        <aside role="status">{t("Média illisible. Remplacez le fichier.", "Cannot play media. Replace the file.")}</aside>
      ) : bpm[kind]({ src: x.media, controls: true, className: "local-media" })}
      <figcaption>{x.alt}</figcaption>
    </figure>
  );
}

function LocalPdf({ x, height, t }) {
  const [failed, setFailed] = useState(false);
  if (globalThis.location?.protocol === "chrome-extension:" &&
      /^documents\/\d+-\d+\.pdf$/.test(x.packagedPdf ?? "")) {
    return <p>
      <a className="local-pdf-open" href={x.packagedPdf} target="_blank" rel="noopener noreferrer">
        {t("Ouvrir le PDF local", "Open local PDF")}
      </a>
    </p>;
  }
  return failed ? (
    <aside role="status">{t("PDF illisible. Remplacez le fichier.", "Cannot read PDF. Replace the file.")}</aside>
  ) : (
    <div onErrorCapture={() => setFailed(true)}>
      {bpm.pdfViewer({ src: x.media, title: x.title, height })}
      <p>{t("Document fourni et embarqué · aucun téléchargement, OCR ou indexation",
        "Supplied embedded document · no download, OCR or indexing")}</p>
    </div>
  );
}

function LocalImage({ x, width, t }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <aside role="status">{t("Image illisible. Remplacez le fichier.", "Cannot decode image. Replace the file.")}</aside>
  ) : (
    <div onErrorCapture={() => setFailed(true)}>
      {bpm.image({ src: x.image, alt: x.alt, width, fit: "contain" })}
    </div>
  );
}

function LocalTextFile({ extension, limit, t }) {
  const [result, setResult] = useState(null);
  const generation = React.useRef(0);
  function clear() {
    generation.current++;
    setResult(null);
  }
  async function read(files) {
    const current = ++generation.current;
    const file = files[0];
    if (!file) return setResult({ error: t("Fichier trop volumineux.", "File too large.") });
    if (!file.name.toLowerCase().endsWith("." + extension))
      return setResult({ error: t("Extension non acceptée.", "Wrong extension.") });
    setResult({ pending: true });
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      if (current !== generation.current) return;
      if (!text.trim() || /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(text))
        return setResult({ error: t("Texte vide ou binaire.", "Empty or binary text.") });
      setResult({ text, bytes: file.size });
    } catch {
      if (current === generation.current)
        setResult({ error: t("Lecture UTF-8 impossible.", "Cannot read as UTF-8.") });
    }
  }
  return <div className="local-text-file">
    <p>{t("Lecture locale sans envoi ni sauvegarde", "Read locally without uploading or saving")}
      {" · ."}{extension} · UTF-8 · {limit} {t("Kio maximum", "KiB maximum")}</p>
    {bpm.fileUploader({ accept: "." + extension, maxSizeBytes: limit * 1024, onFiles: read })}
    <div role="status">{result?.pending ? t("Lecture…", "Reading…") :
      result?.error ?? (result?.text && (result.bytes + t(" octets", " bytes")))}</div>
    {result?.text && <pre tabIndex={0}>{result.text}</pre>}
    {result && <button type="button" onClick={clear}>{t("Effacer", "Clear")}</button>}
  </div>;
}

function LocalThread({ alias, depth, t }) {
  const [comments, setComments] = useState([]);
  const sequence = React.useRef(0);
  const currentUser = { id: "local", name: alias };
  function onPost(content, parentId) {
    const entry = {
      id: String(++sequence.current), authorId: currentUser.id, authorName: alias,
      content, createdAt: Date.now(),
    };
    function append(items) {
      return items.map(item => {
        if (item.id === parentId) return { ...item, replies: [...(item.replies || []), entry] };
        return item.replies ? { ...item, replies: append(item.replies) } : item;
      });
    }
    setComments(items => parentId ? append(items) : [...items, entry]);
  }
  return <div className="local-thread">
    <p>{t("Fil temporaire sur cet écran. Aucun partage ni enregistrement.",
      "Temporary thread on this screen. Nothing is shared or saved.")}</p>
    {bpm.commentThread({ comments, currentUser, maxDepth: depth, onPost, localLabels: true })}
    {comments.length > 0 && <button type="button" onClick={() => setComments([])}>
      {t("Effacer les commentaires", "Clear comments")}
    </button>}
  </div>;
}

function LocalPrompt({ hint, limit, t }) {
  const [draft, setDraft] = useState("");
  const [preview, show] = useState("");
  return <div className="local-prompt">
    <p>{t("Aperçu temporaire du texte. Aucun envoi ni appel à une IA.",
      "Temporary text preview. Nothing is sent to an AI or shared.")}</p>
    {bpm.promptInput({
      value: draft, placeholder: hint, maxLength: limit, localLabels: true,
      onChange: text => { setDraft(text); show(""); }, onSubmit: show,
    })}
    <div role="status">{preview && <p>{preview}</p>}</div>
    {draft && <button type="button" onClick={() => { setDraft(""); show(""); }}>
      {t("Effacer la consigne", "Clear prompt")}
    </button>}
  </div>;
}

function LocalSections({ kind, rows, t }) {
  const [index, select] = useState(0);
  const [label, text] = rows[index];
  const inline = kind === "topNav";
  return <div className={inline ? "local-nav" : "local-menu"}>
    {inline ? bpm.topNav({
      items: rows.map(([name], i) => ({
        label: name, pressed: index === i, onClick: () => select(i),
      })),
    }) : bpm.contextMenu({
      trigger: <button type="button" aria-haspopup="menu">
        {t("Rubriques", "Sections")} <span aria-hidden="true">▾</span>
      </button>,
      triggerOn: "click",
      items: rows.map(([name], i) => ({
        id: String(i), label: name, onSelect: () => select(i),
      })),
    })}
    <div role="status" aria-atomic="true">
      <strong>{label}</strong>
      <p>{text}</p>
    </div>
  </div>;
}

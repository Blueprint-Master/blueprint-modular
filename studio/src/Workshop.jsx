import { configureSample } from "./scenes.js";
import { resumePage } from "./continuity.js";
import { useContinuity, ScreenPicker, StorageNotice } from "./Continuity.jsx";
import { isPalette } from "./palettes.js";
import { trial } from "./trial.js";
import { Gallery, specimen } from "./Gallery.jsx";
import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import {
  PanelsTopLeft,
  Braces,
  ChartNoAxesCombined,
  Monitor,
  Smartphone,
  Tablet,
  Plus,
  ChevronDown,
  Check,
  Copy,
  Trash2,
  Undo2,
  Redo2,
  Play,
  Settings2,
  Layers3,
  GripVertical,
  ChevronUp,
  Eye,
  Menu,
  Type,
  SunMoon,
  SlidersHorizontal,
  Grid2X2,
  BookOpen,
  Palette,
  Search,
  Scan,
  ShieldCheck,
  X,
  Download,
  FolderOpen,
  Save,
  Puzzle,
  Component,
  Code2,
  FileJson,
  Archive,
  AlertCircle,
  Settings,
  MoreHorizontal,
  Maximize2,
  CheckCheck,
} from "lucide-react";
import { Review } from "./Review.jsx";
import logo from "./logo.js";
import { Product } from "./Product.jsx";
import {
  applyStyle,
  mode as colorMode,
  swap,
  preset,
  identity,
  blank,
  kit,
  targets,
  groups,
  id,
  sample,
  block,
  core,
  labels,
  auditProduct,
  validate,
  palettes,
  sheet,
  faces,
  families,
  metricHint,
  metricDirections,
  comparisonBasisLabels,
  lineChartAxes,
  isLineComparisonField,
  isProgressComparisonField,
} from "./engine.js";
import { syncStates } from "./portableKit.js";
import { localMedia, mediaTypes, mediaLimit, probeMedia } from "./localMedia.js";
import { essentials, isLocalRaster } from "./essentials.js";
import utilities from "./core-utilities.css?raw";
import { brief } from "./assistant.js";
import { catalogue } from "./bridge.js";
import { Assistant } from "./Assistant.jsx";
import { Recipes } from "./Recipes.jsx";
import rootCss from "@blueprint-modular/core/style.css?raw";
import portableCss from "@blueprint-modular/core/portable.css?raw";
import css from "./product.css?raw";
import analysisCss from "./analysis.css?raw";
import "./analysis.css";
import { SheetStart, baseLabel } from "./SheetStart.jsx";
import { kinds } from "./sheet.js";
import { contrast } from "./model.js";
import { download } from "./export.js";
import { archive, produce, json, designFiles } from "./pack.js";
import { restoreProjects, persistProjects, mergeProjectBackup, recoverProjects } from "./projectStore.js";
const key = "modular-ateliers-v2";
import { blockIcons, screenIcon } from "./blockIcons.js";
import { DataView } from "./DataView.jsx";
import { draftOf, sources, supported, commitGrid } from "./dataGrid.js";
const devices = {
  auto: [Monitor, "Largeur disponible", 0],
  tablet: [Tablet, "Tablette", 768],
  phone: [Smartphone, "Téléphone", 390],
  popup: [Puzzle, "Fenêtre d’extension", 370],
};
const device = (p) =>
  ({ app: "phone", extension: "popup" })[p.target] || "auto";
const Ic = ({ type, ...rest }) => React.createElement(blockIcons[type], rest);
function Tool({ icon: Icon, label, active, className = "", ...rest }) {
  return (
    <button
      className={"tool " + (active ? "active " : "") + className}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon />
    </button>
  );
}
const compactLayout = "(max-width: 960px)";

function Panel({ side, label, active, close, children }) {
  return (
    <aside
      className={"side " + side + (active ? " opened" : "")}
      role={active ? "dialog" : undefined}
      aria-modal={active || undefined}
      aria-label={label}
    >
      {active && (
        <div className="panelHeading">
          {label}
          <button aria-label="Fermer le panneau" onClick={close}>
            <X aria-hidden="true" />
          </button>
        </div>
      )}
      {children}
    </aside>
  );
}

function Dialog({ title, close, children, wide = false, library = false }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = ref.current;
    const opener = d.ownerDocument.activeElement;
    d.showModal();
    // Search is the main desktop action; on touch layouts do not summon the keyboard.
    if (library && window.matchMedia("(min-width: 701px)").matches)
      d.querySelector("[data-dialog-search]")?.focus({ preventScroll: true });
    // Close before React removes the native dialog, so focus can return to its trigger.
    return () => {
      if (d.open) d.close();
      if (
        opener?.isConnected &&
        opener !== d.ownerDocument.body &&
        !d.contains(opener) &&
        opener.getClientRects().length &&
        !opener.matches(":disabled")
      ) {
        opener.focus({ preventScroll: true });
      } else if (d.ownerDocument.activeElement === d.ownerDocument.body) {
        d.ownerDocument
          .querySelector(".atelier .bar .logo")
          ?.focus({ preventScroll: true });
      }
    };
  }, [library]);
  return (
    <dialog
      className={[wide && "wide", library && "library-dialog"]
        .filter(Boolean)
        .join(" ")}
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogbody">
        <div className="between title">
          <h2>{title}</h2>
          <Tool icon={X} label="Fermer" onClick={close} />
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Frame({ p, pageId, select, selected, go, mode, full, trialPreview, scale = 1, exitPreview }) {
  const ref = useRef(),
    map = useRef(new Map()),
    [doc, setDoc] = useState(null),
    [localPage, navigate] = useState(null);
  const screen = go ? pageId : localPage || pageId || p.pages[0].id;
  const store = {
    get: (k) => map.current.get(k),
    put: (k, v) => map.current.set(k, v),
  };
  const styling = React.useMemo(
    () =>
      rootCss.replace(/^@import"[^"]*fonts[.]googleapis[.]com[^"]*";/, "") +
      sheet(p) +
      utilities +
      css +
      analysisCss +
      portableCss,
    [p],
  );
  useLayoutEffect(() => {
    if (!doc) return;
    doc.documentElement.setAttribute("lang", p.lang);
    doc.documentElement.setAttribute("data-bpm-product", identity(p).id);
    doc.documentElement.setAttribute("data-theme", colorMode(p));
    doc.head.replaceChildren();
    const style = doc.createElement("style");
    style.textContent = styling;
    doc.head.append(style);
  }, [doc, styling, p]);
  useEffect(() => {
    doc?.defaultView?.scrollTo(0, 0);
  }, [screen, doc]);
  useEffect(() => {
    if (selected)
      doc?.querySelector(".selected")?.scrollIntoView({ block: "nearest" });
  }, [selected, doc]);
  useEffect(() => {
    if (!doc || !trialPreview || window.parent === window) return;
    const ready = () => window.parent.postMessage("modular:trial-ready", location.origin);
    function check(event) {
      if (event.origin === location.origin && event.source === window.parent &&
          event.data === "modular:trial-check") ready();
    }
    window.addEventListener("message", check);
    ready();
    return () => window.removeEventListener("message", check);
  }, [doc, trialPreview]);
  useEffect(() => {
    if (!doc || !exitPreview) return;
    function leave(event) {
      if (event.key === "Escape" && !event.defaultPrevented &&
          !doc.querySelector("dialog[open]") && !event.target.closest?.("input,textarea,select,[contenteditable]"))
        exitPreview();
    }
    doc.addEventListener("keydown", leave);
    return () => doc.removeEventListener("keydown", leave);
  }, [doc, exitPreview]);
  const width = devices[mode][2];
  return (
    <div
      className={"frame " + mode + (full ? " full" : "")}
      style={{ width: width || "100%" }}
    >
      <iframe
        ref={ref}
        title="Produit interactif"
        style={scale < 1 ? {
          width, maxWidth: "none", height: 100 / scale + "%",
          transformOrigin: "0 0", transform: "scale(" + scale + ")",
        } : undefined}
        onLoad={() => setDoc(ref.current.contentDocument)}
        srcDoc="<!doctype html><html><head></head><body></body></html>"
      />
      {doc &&
        createPortal(
          <Product
            p={p}
            screen={screen}
            store={store}
            onGo={go || navigate}
            select={select}
            selected={selected}
          />,
          doc.body,
        )}
    </div>
  );
}
import { Intent } from "./Intent.jsx";
function Library({ add, target, all, clone, insert, activate }) {
  const [q, set] = useState(""),
    [group, filter] = useState(() =>
      new URLSearchParams(location.search).get("examples") === "1" ? 9 : -1,
    ),
    [api, load] = useState([]),
    [unavailable, setUnavailable] = useState(false),
    [retry, again] = useState(0),
    [focusName, inspect] = useState("");
  const focused = React.useMemo(() => focusName ? trial("trial:" + target + ":light:" + focusName) : null,
    [focusName, target]);
  const results = useRef();
  useLayoutEffect(() => {
    if (results.current) results.current.scrollTop = 0;
  }, [q, group]);
  useEffect(() => {
    if (group !== 5 || api.length) return;
    let active = true;
    setUnavailable(false);
    import("./reference.js").then(m => {
      if (active) load(m.default);
    }).catch(() => { if (active) setUnavailable(true); });
    return () => { active = false; };
  }, [group, retry, api.length]);
  const normalized = value => value.toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").trim();
  const terms = normalized(q).split(/\s+/);
  const matches = text => {
    const haystack = normalized(text);
    return terms.every(term => haystack.includes(term));
  };
  const hits = Object.entries(kit).filter(
    ([k, [name, g]]) =>
      (group === -1 || group === g) &&
      matches(name + " " + k + " " + (core[k] || "")),
  );
  const refs = api.filter((item) => matches(item.join(" ")));
  return (
    <>
      <div className="libraryControls">
        {group < 7 && (
          <div className="search">
            <Search />
            <input
              data-dialog-search="true"
              maxLength={500}
              placeholder="Chercher un bloc ou décrire un besoin"
              aria-label="Rechercher un composant"
              value={q}
              onChange={(e) => { inspect(""); set(e.target.value); }}
            />
          </div>
        )}
        <div className="filters libraryGroups">
          {[
            "Tous",
            ...groups,
            "Référence bpm.*",
            "Mes blocs",
            "Assemblages",
            "Avec une IA",
            "Exemples",
          ].map((l, i) => (
            <button
              key={l}
              className={group === i - 1 ? "active" : ""}
              aria-pressed={group === i - 1}
              onClick={() => { inspect(""); filter(i - 1); }}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="libraryResults" ref={results}>
        {group === -1 && <Intent {...{ q, target, add, insert }} set={set} />}
        {group === -1 && q.trim() && hits.length > 0 && (
          <h3>Dans les blocs Studio</h3>
        )}
        {group === 9 && <Gallery Frame={Frame} activate={activate} />}
        {group === 8 && <Assistant {...{ target, activate, Frame }} />}
        {group === 7 && <Recipes insert={insert} />}
        {group === 6 &&
          all.map((q) => (
            <div key={q.id}>
              <h3>{q.name}</h3>
              <div className="catalog">
                {q.pages.flatMap((page) =>
                  page.blocks
                    .filter((b) =>
                      matches(kit[b.type][0] + " " + page.name + " " + b.title),
                    )
                    .map((b) => (
                      <button key={b.id} onClick={() => clone(b)}>
                        <Ic type={b.type} />
                        <span>
                          {kit[b.type][0]}
                          <small>
                            {page.name} ·{" "}
                            {b.title || b.action || kit[b.type][0]}
                          </small>
                        </span>
                        <Plus />
                      </button>
                    )),
                )}
              </div>
            </div>
          ))}
        {group === 5 ? (
          <>
            {unavailable ? <p role="alert">La bibliothèque ne répond pas.
              <button onClick={() => again(n => n + 1)}>Réessayer</button></p>
              : <p role="status">{api.length ? refs.length + " fiches publiques · Essayez un bloc avant de l’ajouter." : "Chargement des fiches…"}</p>}
            {refs.map(([name, desc, guide, props, example, status]) => {
              const type = Object.keys(core).find((k) => core[k] === name);
              return (
                <details key={name} onToggle={e => {
                  if (!e.currentTarget.open && focusName === name) inspect("");
                }}>
                  <summary>bpm.{name}</summary>
                  {type && <div className="tryActions">
                    <button className="border" aria-expanded={focusName === name}
                      onClick={()=>inspect(focusName === name ? "" : name)}>
                      <Eye/>{focusName === name ? "Fermer l’essai" : "Essayer"}
                    </button>
                    <button className="primary" onClick={()=>add(type)}><Plus/>Ajouter au projet</button>
                  </div>}
                  {focused && focusName === name && <div className="tryStage">
                    <Frame key={name} p={focused} mode={device(focused)} full />
                  </div>}
                  <p>{desc}</p>
                  {status === "needs-curation" && (
                    <p>
                      <b>Choix à arbitrer selon le contexte</b>
                    </p>
                  )}
                  <p>{guide}</p>
                  <pre>{example}</pre>
                  <pre>{props}</pre>

                </details>
              );
            })}
          </>
        ) : (
          <div className="catalog">
            {hits.map(([k, [name, g]]) => (
              <button
                key={k}
                title={"Ajouter · " + name}
                onClick={() => add(k)}
              >
                <Ic type={k} />
                <span>
                  {name}
                  <small>{core[k] ? "bpm." + core[k] : groups[g]}</small>
                </span>
                <Plus />
              </button>
            ))}
          </div>
        )}
        {group < 7 &&
          group !== -1 &&
          group !== 6 &&
          (group !== 5 || api.length > 0) && !(group === 5 ? refs : hits).length &&
          <p role="status">Aucun résultat. <button onClick={() => {set(""); filter(-1);}}>Tout afficher</button></p>}
      </div>
    </>
  );
}
function restore() {
  return restoreProjects(() => localStorage.getItem(key), validate, sample);
}
const fileData = (f) =>
  new Promise((yes, no) => {
    const reader = new FileReader();
    reader.onload = () => yes(reader.result.split(",")[1]);
    reader.onerror = no;
    reader.readAsDataURL(f);
  });
const forms = {
  ...Object.fromEntries(
    Object.entries(essentials).map(([k, v]) => [k, v.hint]),
  ),
  hero: "Cadran en direct et accès à un autre écran.",
  clocks: "Une ville par ligne · Paris | Europe/Paris",
  metrics: "Un indicateur par ligne · Nom | Nombre décimal | Unité facultative",
  table: "En-têtes sur la première ligne. Séparer les colonnes par |.",
  lineChart: "Un point par ligne. Axe daté : AAAA-MM-JJ | nombre décimal. Pour comparer, renseigner le repère, son unité et les deux périodes.",
  barChart: "Deux colonnes par barre · Libellé | Nombre décimal",
  faq: "Question | Réponse",
  tabs: "Onglet | Texte",
  cards: "Titre | Description",
  metric: metricHint,
  dial: "Fuseau IANA, par exemple Europe/Paris.",
};
function modelFrom(name, en, finish, variant) {
  if (name?.startsWith("trial:")) return trial(name, en);
  const p = specimen(name, en);
  if (!p || !Object.hasOwn(targets, name)) return p;
  const sample = configureSample(p, variant);
  return isPalette(finish) ? { ...sample, ...preset(sample, palettes[finish]) } : sample;
}
export function Showcase({ name, en }) {
  const [project] = useState(() => modelFrom(name, en));
  const [finish, paint] = useState(null);
  const [variant, setVariant] = useState(null);
  const [screen, navigate] = useState(null);
  const sampleModel = Object.hasOwn(targets, name);
  useEffect(() => {
    if (!sampleModel || window === window.parent) return;
    function receive(event) {
      if (event.origin !== location.origin || event.source !== window.parent) return;
      const data = event.data;
      if (data?.type !== "modular:palette" || !isPalette(data.name)) return;
      paint(data.name);
      if (typeof data.variant === "string" && data.variant !== variant) {
        setVariant(data.variant);
        if (name === "extension") navigate(null);
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [sampleModel, variant, name]);
  // Derive both initial and alternate colours from the same pristine model.
  // Never remount the product while a visitor is using its controls.
  const rendered = React.useMemo(() => {
    const base = project && sampleModel ? configureSample(project, variant) : project;
    return base && finish ? { ...base, ...preset(base, palettes[finish]) } : base;
  }, [finish, project, sampleModel, variant]);
  return project ? (
    <div className="atelier showcase">
      <Frame p={rendered} go={navigate} pageId={screen || rendered.pages[0].id} mode="auto" full trialPreview={sampleModel || name?.startsWith("trial:")} />
    </div>
  ) : (
    <p role="status">{en ? "Unknown example" : "Modèle inconnu"}</p>
  );
}
export default function Workshop() {
  const [model] = useState(() => {
    const params = new URLSearchParams(location.search);
    const name = params.get("model");
    return modelFrom(name, params.get("lang") === "en", params.get("palette"), params.get("variant"));
  });
  const params = new URLSearchParams(location.search);
  const initialSheet = params.get("sheet");
  const [restored] = useState(restore);
  const [all, setAll] = useState(restored.projects),
    p = all[0];
  const sheetEnglish = (params.get("lang") || p.lang) === "en";
  const sheetDirty = useRef(false);
  const [sheetInput, startFrom] = useState("");
  const snapshot = useRef(restored.snapshot);
  const persisted = useRef(restored.projects);
  const [pageId, to] = useState(() => resumePage(p)),
    [selected, pick] = useState(""),
    [tab, show] = useState("Style"),
    [modal, open] = useState(() =>
      location.hash !== "#donnees" && kinds.includes(initialSheet) ? "sheet" :
      location.hash !== "#donnees" &&
      new URLSearchParams(location.search).get("assistant") === "1"
        ? "assistant"
        : model && location.hash !== "#donnees"
          ? "model"
          : location.hash !== "#donnees" &&
              new URLSearchParams(location.search).get("examples") === "1"
            ? "library"
            : "",
    ),
    [customWidth, resizePreview] = useState(null),
    [actual, magnify] = useState(false),
    [mode, setMode] = useState(device(p)),
    [full, zoom] = useState(false),
    [panel, setPanel] = useState(""),
    [past, history] = useState([]),
    [future, redo] = useState([]),
    [error, say] = useState(""),
    [blocked, blockStorage] = useState(restored.issue),
    [saveStatus, save] = useState(restored.issue || "saved"),
    [busy, wait] = useState(false),
    [width, measure] = useState(0);
  function deviceTo(next) {
    resizePreview(null);
    magnify(false);
    setMode(next);
  }
  // Keep the advertised CSS viewport even on a narrow phone. Only scale
  // the painted iframe, never the media queries inside the product.
  const previewWidth = devices[mode][2] || Math.min(width, customWidth ?? width);
  const cramped = width > 0 && previewWidth > width;
  const scale = cramped && !actual ? width / previewWidth : 1;
  const selectedPalette = Object.keys(palettes).find(
    name => String(palettes[name]) === String(p.colors)
  );
  const workspace = useRef(),
    returnTo = useRef(),
    canvas = useRef(),
    drag = useRef(),
    last = useRef({}),
    file = useRef(),
    timer = useRef();
  const page = p.pages.find((x) => x.id === pageId) || p.pages[0],
    x = page.blocks.find((b) => b.id === selected),
    idx = page.blocks.indexOf(x),
    errors = auditProduct(p);
  const previewOpener = useRef(null);
  function openPreview(event) {
    previewOpener.current = returnTo.current || event.currentTarget;
    drawer("");
    zoom(true);
  }
  const closePreview = React.useCallback(() => zoom(false), []);
  useLayoutEffect(() => {
    const opener = previewOpener.current;
    if (full) {
      workspace.current?.querySelector(".closePreview")?.focus({ preventScroll: true });
    } else if (opener) {
      previewOpener.current = null;
      // The toolbar and mobile buttons are recreated when preview closes.
      const target = [
        opener,
        opener.matches(".settingsTrigger") && workspace.current?.querySelector(".settingsTrigger"),
        workspace.current?.querySelector(".expandPreview"),
      ].find((button) => button && button.getClientRects().length);
      target?.focus({ preventScroll: true });
    }
  }, [full]);
  function initialGrid() {
    const available = sources(p);
    const item =
      available.find((o) => o.b === x) ||
      available.find((o) => o.page === page);
    return item ? draftOf(item.page, item.b) : draftOf(page);
  }
  const [grid, setGrid] = useState(() =>
    location.hash === "#donnees" ? initialGrid() : null,
  );
  function drawer(side, trigger) {
    if (side && !window.matchMedia(compactLayout).matches) return;
    if (side && !panel && trigger) returnTo.current = trigger;
    setPanel(side);
  }
  useEffect(() => {
    const media = window.matchMedia(compactLayout);
    const reset = () => setPanel("");
    media.addEventListener("change", reset);
    return () => media.removeEventListener("change", reset);
  }, []);
  useLayoutEffect(() => {
    const root = workspace.current;
    if (panel) {
      // Keep the original trigger when switching from Structure to Bloc.
      returnTo.current ??= document.activeElement?.closest(".mobile button") ??
        root.querySelector(".mobile .settingsTrigger");
      root.querySelector(".panelHeading button")?.focus({ preventScroll: true });
    } else if (returnTo.current) {
      const trigger = returnTo.current;
      returnTo.current = null;
      if (trigger.getClientRects().length)
        trigger.focus({ preventScroll: true });
    }
  }, [panel]);
  const [baseline, setBaseline] = useState(grid);
  const dirty = !!grid && JSON.stringify(grid) !== JSON.stringify(baseline);
  const saved = saveStatus === "saved";
  const unsaved = !saved && all !== restored.projects;
  const exportSession = () =>
    download("modular-sauvegarde.json", json(all), "application/json");
  function recoverSession() {
    if (blocked !== "invalid") return;
    if (!confirm("Réactiver la sauvegarde locale ? Une copie brute de l’ancienne sauvegarde sera conservée avant son remplacement. Exportez-la aussi dans un fichier par précaution."))
      return;
    const result = recoverProjects(
      () => localStorage.getItem(key),
      (value) => localStorage.setItem(key, value),
      (value) => {
        let backupKey = key + "-recovery-" + id();
        while (localStorage.getItem(backupKey) !== null)
          backupKey = key + "-recovery-" + id();
        localStorage.setItem(backupKey, value);
        if (localStorage.getItem(backupKey) !== value) throw Error("Backup failed");
      },
      snapshot.current,
      all,
      json,
    );
    if (result.status === "saved") {
      snapshot.current = result.snapshot;
      blockStorage(null);
      save("saved");
      info("Sauvegarde réactivée. L’original brut a été conservé.");
    } else {
      save(result.status);
      info("Récupération non terminée. Exportez la session ; l’original n’a pas été écrasé par cette tentative.");
    }
  }
  function data() {
    if (grid) return;
    drawer("");
    setGrid(initialGrid());
    setBaseline(initialGrid());
  }
  function leave(then) {
    if (dirty && !confirm("Abandonner les modifications de cette série ?"))
      return;
    setGrid(null);
    setBaseline(null);
    if (location.hash === "#donnees")
      window.history.replaceState(
        null,
        "",
        location.pathname + location.search,
      );
    then?.();
  }
  function saveGrid(draft) {
    try {
      const result = commitGrid(p, draft, id());
      if (!update(result.project)) return;
      setGrid(null);
      setBaseline(null);
      if (location.hash === "#donnees")
        window.history.replaceState(
          null,
          "",
          location.pathname + location.search,
        );
      go(result.page);
      pick(result.id);
      show("Bloc");
      info(draft.origin ? "Bloc mis à jour" : "Bloc ajouté");
    } catch (e) {
      info(e.message);
    }
  }
  useEffect(() => {
    const warn = (e) => {
      if (!dirty && !unsaved && !sheetDirty.current) return;
      e.preventDefault();
      e.returnValue = true;
    };
    if (dirty || unsaved || modal === "sheet") window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, unsaved, modal]);
  const info = (msg) => {
    say(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 4200);
  };
  useEffect(() => {
    // Never replace an unreadable or partly invalid collection with the
    // example project, including after an edit or a React remount.
    const result = persistProjects(
      () => localStorage.getItem(key),
      (value) => localStorage.setItem(key, value),
      snapshot.current,
      all,
      json,
      blocked,
    );
    snapshot.current = result.snapshot;
    if (result.status === "saved") persisted.current = all;
    save(result.status);
  }, [all, blocked]);
  useContinuity({
    project: p.id, page: page.id, panel, full, storageKey: key, snapshot, saved, save, blocked,
    grid: !!grid, canRemember: () => persisted.current === all,
    dismiss: () => grid ? leave() : full ? closePreview() : drawer(""),
  });
  useEffect(() => {
    const o = new ResizeObserver(([entry]) =>
      measure(Math.round(entry.contentRect.width)),
    );
    o.observe(canvas.current);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    const fn = (e) => {
      if (grid) {
        if (e.key === "Escape") {
          e.preventDefault();
          if (!e.target.matches("input,textarea,select")) leave();
        }
        return;
      }
      if (e.key === "Escape" && !modal) {
        if (full) closePreview();
        drawer("");
      }
      if (
        !(e.metaKey || e.ctrlKey) ||
        e.target.matches("input,textarea,select") ||
        modal
      )
        return;
      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("assistant");
      }
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        travel(e.shiftKey);
      }
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        output("json");
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  });
  function dismissSheet() {
    if (!sheetDirty.current || confirm(sheetEnglish
      ? "Discard your input without creating an app?"
      : "Abandonner la saisie sans créer d’application ?")) close();
  }
  function close() {
    sheetDirty.current = false;
    startFrom("");
    if (modal === "model" || modal === "assistant" || modal === "sheet") {
      const url = new URL(location.href);
      if (url.searchParams.has("model") || url.searchParams.has("assistant") || url.searchParams.has("sheet")) {
        url.searchParams.delete("sheet");
        url.searchParams.delete("model");
        url.searchParams.delete("palette");
        url.searchParams.delete("variant");
        url.searchParams.delete("assistant");
        if (location.protocol !== "file:")
          window.history.replaceState(null, "", url);
      }
    }
    open("");
  }
  function go(id) {
    to(id);
    pick("");
    show("Style");
    drawer("");
  }
  function choose(id) {
    pick(id);
    show("Bloc");
    if (id) drawer("right");
  }
  function update(q, field = "") {
    try {
      validate(q);
    } catch (e) {
      info(e.message);
      return false;
    }
    if (
      field === "" ||
      last.current.key !== field ||
      Date.now() - last.current.time > 900
    )
      history([...past.slice(-39), p]);
    last.current = { key: field, time: Date.now() };
    redo([]);
    setAll([q, ...all.slice(1)]);
    return true;
  }
  const patch = (obj, k) => update({ ...p, ...obj }, k);
  function change(o, k) {
    return patch(
      { pages: p.pages.map((a) => (a === page ? { ...page, ...o } : a)) },
      k,
    );
  }
  function blocks(bs, k) {
    return change({ blocks: bs }, k);
  }
  function modify(k, v) {
    blocks(
      page.blocks.map((a) => (a === x ? { ...x, [k]: v } : a)),
      x.id + k,
    );
  }
  function travel(forward) {
    const list = forward ? future : past;
    if (!list.length) return;
    const old = list.at(-1);
    history(forward ? [...past, p] : past.slice(0, -1));
    redo(forward ? future.slice(0, -1) : [...future, p]);
    last.current = {};
    setAll([old, ...all.slice(1)]);
    if (!old.pages.some((q) => q.id === pageId)) go(old.pages[0].id);
  }
  function move(i, j) {
    const bs = [...page.blocks];
    bs.splice(j, 0, ...bs.splice(i, 1));
    blocks(bs);
  }
  function add(type, source) {
    const obj = source ? { ...source, id: id() } : block(type);
    if ("to" in obj)
      obj.to = source
        ? ""
        : p.pages.find((q) => q.id !== page.id)?.id || page.id;
    let bs = [...page.blocks];
    bs.splice(
      type === "mast"
        ? 0
        : type === "nav"
          ? bs.length
          : bs.at(-1)?.type === "nav"
            ? bs.length - 1
            : bs.length,
      0,
      obj,
    );
    if (blocks(bs)) {
      close();
      choose(obj.id);
    }
  }
  function activate(q, projects = [q, ...all.filter((a) => a.id !== q.id)]) {
    setAll(projects);
    history([]);
    redo([]);
    last.current = {};
    go(q.pages[0].id);
    deviceTo(device(q));
    close();
  }
  function newPage(copy) {
    const q = {
      id: id(),
      name: copy
        ? page.name.slice(0, 49) + " · copie"
        : "Écran " + (p.pages.length + 1),
      blocks: copy
        ? page.blocks.map((b) => ({ ...b, id: id() }))
        : [
            block("mast"),
            block("heading"),
            ...(p.target === "app" ? [block("nav")] : []),
          ],
    };
    if (patch({ pages: [...p.pages, q] })) {
      go(q.id);
      open("page");
    }
  }
  // A delayed decode must never restore a stale project or another block.
  const assetVersion = useRef(0);
  useLayoutEffect(() => {
    assetVersion.current++;
  }, [all, page, x]);
  const projectImportVersion = useRef(0);
  useLayoutEffect(() => {
    // A project selection belongs to this dialog and collection.
    projectImportVersion.current++;
  }, [modal, all]);
  async function read(f, kind) {
    if (!f) return;
    const projectVersion = kind === "project" ? ++projectImportVersion.current : null;
    const version = kind === "project" ? null : ++assetVersion.current;
    try {
      if (kind === "project") {
        if (f.size > 8000000) throw Error("Fichier trop lourd.");
        const contents = await f.text();
        if (projectVersion !== projectImportVersion.current) return;
        const parsed = JSON.parse(contents);
        const collection = Array.isArray(parsed);
        const missing = new Set();
        const { copies, projects } = mergeProjectBackup(all, collection ? parsed : [parsed], (project) => {
          const candidate = { ...project };
          for (const field of ["font", "body", "numbers"]) {
            const family = candidate[field];
            if (["Mojinobi", "Cadran", "Selene", "Sillage"].includes(family) && !families.includes(family)) {
              missing.add(family);
              candidate[field] = "DM Sans";
            }
          }
          return validate(candidate);
        }, id);
        if (
          missing.size &&
          !window.confirm(
            "Polices absentes de cette édition · " +
              [...missing].join(", ") +
              ". Ouvrir " + (collection ? "les copies" : "une copie") +
              " avec DM Sans ? Le fichier original sera conservé.",
          )
        )
          return;
        activate(copies[0], projects);
        if (collection) info(copies.length + " projet(s) importé(s) sans remplacer les précédents.");
        return;
      }
      if (kind === "media") {
        const mime = mediaTypes[x.type];
        if (!mime || f.size > mediaLimit || (f.type && f.type !== mime && !(mime === "audio/wav" && f.type === "audio/x-wav")))
          throw Error(essentials[x.type].hint);
        const media = "data:" + mime + ";base64," + (await fileData(f));
        if (!localMedia(x.type, media)) throw Error(essentials[x.type].hint);
        await probeMedia(x.type, media);
        if (version === assetVersion.current && media !== x.media)
          blocks(page.blocks.map(a => a === x ? { ...a, media, alt: "" } : a));
        return;
      }
      if (kind === "font") {
        const ext = f.name.split(".").pop().toLowerCase();
        if (!["woff", "woff2", "otf", "ttf"].includes(ext) || f.size > 1050000)
          throw Error("Choisir une police de 1 Mo maximum.");
        const custom = "data:font/" + ext + ";base64," + (await fileData(f));
        await new FontFace("Verification", "url(" + custom + ")").load();
        if (version === assetVersion.current) patch({ font: "Import", custom });
      } else {
        if (
          !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
          f.size > 2100000
        )
          throw Error("PNG, JPEG ou WebP de 2 Mo maximum.");
        const image = "data:" + f.type + ";base64," + (await fileData(f));
        if (!isLocalRaster(image)) throw Error("Image invalide ou type incompatible.");
        const img = new window.Image();
        img.src = image;
        await img.decode();
        if (version !== assetVersion.current) return;
        if (x.type === "ui_image" && image !== x.image) {
          blocks(page.blocks.map(a => a === x ? { ...a, image, alt: "" } : a));
        } else {
          modify("image", image);
        }
      }
    } catch (e) {
      if (projectVersion !== null && projectVersion !== projectImportVersion.current) return;
      if (version !== null && version !== assetVersion.current) return;
      info("Import refusé · " + e.message);
    }
  }
  async function output(format) {
    if (busy) return;
    wait(true);
    try {
      const name = p.name.replace(/[^\p{L}0-9_-]+/gu, "-") || "modular";
      if (format === "json")
        download(name + ".json", json(p), "application/json");
      else if (format === "tokens")
        download("tokens.zip", archive(designFiles(p)), "application/zip");
      else if (format === "log") {
        const { default: files } = await import("virtual:studio-files");
        download("decisions.md", files["decisions.md"], "text/markdown");
      } else {
        const {
          default: { cli, ...assets },
        } = await import("virtual:assets");
        if (format === "tools") {
          const { default: files } = await import("virtual:studio-files");
          const [a, b] = await Promise.all([
            import("virtual:core-kit-a"),
            import("virtual:core-kit-b"),
          ]);
          const base64 = a.default + b.default;
          const coreFile = Uint8Array.from(atob(base64), (c) =>
            c.charCodeAt(0),
          );
          if (coreFile[0] !== 31 || coreFile[1] !== 139)
            throw Error("Paquet Core illisible");
          download(
            "Modular-Studio-2.5.zip",
            archive({
              ...files,
              "vendor/core.tgz": coreFile,
              "tools/modular.mjs": cli,
              "tools/assets.json": json(assets),
              "tools/NOTICE.txt": assets.license,
              "tools/project.json": json(p),
              "tools/catalogue-ia.json": json(catalogue()),
              ...Object.fromEntries(
                Object.keys(targets).map((t) => [
                  "tools/Modular-IA-" + t + ".json",
                  JSON.stringify(brief(t)),
                ]),
              ),
              "tools/exemple.json": json({
                target: "app",
                title: "Carnet du ciel",
                components: [
                  {
                    name: "bpm.reviewCard",
                    fields: {
                      title:
                        "Pourquoi voit-on toujours la même face de la Lune ?",
                      body: "Elle tourne sur elle-même en autant de temps qu’elle fait le tour de la Terre.",
                    },
                  },
                  {
                    name: "bpm.checklist",
                    fields: {
                      title: "Préparer la sortie",
                      lines: "Charger la batterie\nEmporter les jumelles",
                    },
                  },
                ],
              }),
            }),
            "application/zip",
          );
        } else {
          const data = produce(p, format, assets);
          format === "html"
            ? download(name + ".html", data, "text/html")
            : download(
                name + "-" + format + ".zip",
                archive(data),
                "application/zip",
              );
        }
      }
      close();
      info("Téléchargement préparé");
    } catch (e) {
      info(e.message);
    } finally {
      wait(false);
    }
  }
  const field = (title, value, set, max = 60, multi = false) => {
    const Input = multi ? "textarea" : "input";
    return (
      <label key={title}>
        {title}
        <Input
          value={value}
          maxLength={max}
          rows={
            multi
              ? Math.min(10, Math.max(3, value.split("\n").length))
              : undefined
          }
          onChange={(e) => set(e.target.value)}
        />
      </label>
    );
  };
  const select = (title, values, v, set) => (
    <label key={title}>
      {title}
      <span className="select">
        <select value={v} onChange={(e) => set(e.target.value)}>
          {Object.entries(values).map(([v, n]) => (
            <option key={v} value={v}>
              {n}
            </option>
          ))}
        </select>
        <ChevronDown />
      </span>
    </label>
  );
  const fontOptions = Object.fromEntries(
    [...families, ...(p.custom ? ["Import"] : [])].map((f) => [
      f,
      f === "Selene" ? "Sélène" : f,
    ]),
  );
  const style = (
    <>
      <div className="between">
        <h3>Palette <span className="paletteName">{selectedPalette || "Personnalisée"}</span></h3>
        <button className="charter" onClick={() => open("charter")}>
          Réutiliser
        </button>
      </div>
      <div className="themes" role="group" aria-label="Thème en cours">
        {["light", "dark"].map((k) => (
          <button
            key={k}
            aria-pressed={colorMode(p) === k}
            onClick={() => {
              if (colorMode(p) !== k) patch(swap(p));
            }}
          >
            {k === "light" ? "Clair" : "Sombre"}
          </button>
        ))}
      </div>
      <label className="opt">
        <input
          type="checkbox"
          checked={!!p.follow}
          onChange={(e) => patch({ follow: e.target.checked })}
        />
        Suivre le système à l’export
      </label>
      <div className="palettes" role="group" aria-label="Palettes">
        {Object.entries(palettes).map(([name, colors]) => (
          <button
            key={name}
            title={name}
            aria-label={name}
            aria-pressed={name === selectedPalette}
            className={name === selectedPalette ? "chosen" : ""}
            onClick={() => patch(preset(p, colors))}
          >
            <span
              style={{
                background:
                  "linear-gradient(130deg," +
                  colors[0] +
                  " 47%," +
                  colors[3] +
                  " 47% 54%," +
                  colors[1] +
                  " 54%)",
              }}
            />
          </button>
        ))}
      </div>
      <div className="colorlist">
        {p.colors.map((c, i) => (
          <label key={i}>
            <input
              type="color"
              value={c}
              onChange={(e) =>
                patch(
                  {
                    mode: colorMode(p),
                    colors: p.colors.map((v, j) =>
                      i === j ? e.target.value : v,
                    ),
                  },
                  "color" + i,
                )
              }
            />
            {["Accent", "Fond", "Texte", "Détail"][i]}
            <code>{c.toUpperCase()}</code>
          </label>
        ))}
      </div>
      <hr />
      <div className="between">
        <h3>Typographie</h3>
        <label className="upload">
          Importer
          <input
            type="file"
            accept=".woff2,.ttf,.otf,.woff"
            onChange={(e) => {
              const selectedFile = e.currentTarget.files[0];
              e.currentTarget.value = "";
              read(selectedFile, "font");
            }}
          />
        </label>
      </div>
      {select("Titres", fontOptions, p.font, (font) => patch({ font }))}
      {select("Texte courant", fontOptions, p.body, (body) => patch({ body }))}
      {select(
        "Chiffres",
        { "": "Comme le texte", ...fontOptions },
        p.numbers || "",
        (numbers) => patch({ numbers: numbers || undefined }),
      )}
      <button className="specimen" onClick={() => open("fonts")}>
        <Type />
        Essayer les polices
      </button>
      <hr />
      <h3>Dimensions</h3>
      {[
        ["size", "Corps", 16, 22],
        ["space", "Espacement", 12, 48],
        ["radius", "Rayon", 0, 36],
        ["hit", "Cible tactile", 44, 72],
      ].map(([k, l, min, max]) => (
        <label key={k} className="slider">
          {l}
          <span>{p[k] ?? 48} px</span>
          <input
            type="range"
            min={min}
            max={max}
            value={p[k] ?? 48}
            onChange={(e) => patch({ [k]: +e.target.value }, k)}
          />
        </label>
      ))}
      <label className="opt">
        <input
          type="checkbox"
          checked={!!p.reduce}
          onChange={(e) => patch({ reduce: e.target.checked })}
        />
        Réduire les animations
      </label>
    </>
  );
  const control = (
    <>
      <h3>
        {errors.length
          ? errors.length + " point(s) à corriger"
          : "Contrôles réussis"}
      </h3>
      {errors.map((e, i) => (
        <button
          key={i}
          className="issue"
          onClick={() => {
            if (e.page) to(e.page);
            e.block ? choose(e.block) : show("Style");
          }}
        >
          <AlertCircle />
          {p.pages.find((q) => q.id === e.page)?.name} {e.msg}
        </button>
      ))}
      <p>
        Vérification des {p.pages.length} écrans · liens, contenu, données,
        images et couleurs.
      </p>
      {[0, 2].map((j, i) => (
        <div key={i} className="between ratio">
          {i ? "Texte" : "Accent"} sur fond
          <strong>{contrast(p.colors[j], p.colors[1]).toFixed(2)} ∶ 1</strong>
        </div>
      ))}
      <hr />
      <Review p={p} go={go} />
      <hr />
      <h3>Relecture manuelle</h3>
      <p>
        Essayer le clavier, les libellés longs, les images, le zoom et la
        lecture sur téléphone. Le contrôle automatique ne certifie pas
        l’accessibilité.
      </p>
      <button
        className="border"
        onClick={openPreview}
      >
        <Play />
        Essayer le parcours
      </button>
    </>
  );
  const inspector = x ? (
    <>
      <div className="between">
        <h3>{kit[x.type][0]}</h3>
        <Tool
          label="Dupliquer"
          icon={Copy}
          onClick={() => {
            let q = { ...x, id: id() },
              bs = [...page.blocks];
            bs.splice(idx + 1, 0, q);
            if (blocks(bs)) choose(q.id);
          }}
        />
      </div>
      {core[x.type] && <code>bpm.{core[x.type]}</code>}
      {forms[x.type] && <p>{forms[x.type]}</p>}
      {x.type==="table" && x.analysis && x.analysis.kind!=="output" &&
        field(baseLabel(x.analysis.kind,false),x.analysis.base,
          base=>modify("analysis",{...x.analysis,base}),40)}
      {Object.keys(kit[x.type][2]).map((k) =>
        ["metric", "lineChart", "ui_progress"].includes(x.type) && k === "direction" ? (
          select("Sens de comparaison", metricDirections, x.direction ?? "none", v => modify(k, v))
        ) : ((x.type === "metric" && Object.hasOwn(comparisonBasisLabels, k)) ||
              (x.type === "lineChart" && isLineComparisonField(k)) ||
              (x.type === "ui_progress" && isProgressComparisonField(k))) ? (
          x.direction && x.direction !== "none" &&
          field(comparisonBasisLabels[k] || (k === "comparisonTarget" ? "Objectif de comparaison" : labels[k]), x[k] ?? "", v => modify(k, v), 2000)
        ) : x.type === "lineChart" && k === "axis" ? (
          select("Axe horizontal", lineChartAxes, x.axis ?? "legacy", v => modify(k, v))
        ) : x.type === "syncStatus" && k === "state" ? (
          select("État simulé", syncStates, x.state ?? "local", (v) => modify(k, v))
        ) : k === "to" ? (
          select(
            "Destination",
            Object.fromEntries([
              ["", "Choisir…"],
              ...p.pages.map((q) => [q.id, q.name]),
            ]),
            x[k],
            (v) => modify(k, v),
          )
        ) : k === "media" ? (
          <label className="upload" key={k}>
            {x.type === "ui_video" ? "Choisir une vidéo" : "Choisir un fichier audio"}
            <input type="file" accept={mediaTypes[x.type]} onChange={(e) => {
              read(e.target.files[0], "media");
              e.target.value = "";
            }} />
          </label>
        ) : k === "image" ? (
          <label className="upload" key={k}>
            Choisir une image
            <input
              type="file"
              accept="image/png,image/webp,image/jpeg"
              onChange={(e) => {
                read(e.target.files[0], "picture");
                e.target.value = "";
              }}
            />
          </label>
        ) : (
          field(
            x.type === "ui_progress" && k === "reference" ? "Maximum de la barre" : essentials[x.type]?.labels[k] || labels[k],
            x[k],
            (v) => modify(k, v),
            k === "lines" ? 30000 : 2000,
            ["body", "lines"].includes(k) ||
              (k === "value" && ["metric", "ui_progress"].includes(x.type)) ||
              (k === "title" && x.type === "hero"),
          )
        ),
      )}
      {supported.includes(x.type) && (
        <button className="border editData" onClick={data}>
          <ChartNoAxesCombined />
          Modifier dans Données
        </button>
      )}
      {["mast", "nav"].includes(x.type) && (
        <p>
          La navigation reprend les noms des écrans et leur ordre dans le
          projet.
        </p>
      )}
      <hr />
      <div className="between">
        <Tool
          label="Monter"
          icon={ChevronUp}
          disabled={idx === 0}
          onClick={() => move(idx, idx - 1)}
        />
        <Tool
          label="Descendre"
          icon={ChevronDown}
          disabled={idx === page.blocks.length - 1}
          onClick={() => move(idx, idx + 1)}
        />
        <button
          className="danger"
          onClick={() => {
            blocks(page.blocks.filter((b) => b !== x));
            pick("");
          }}
        >
          <Trash2 />
          Supprimer
        </button>
      </div>
    </>
  ) : (
    <p>
      Sélectionnez un bloc dans la structure ou dans l’aperçu pour modifier son
      contenu.
    </p>
  );
  return (
    <div className={"atelier " + (full ? "playing" : "")}>
      <header className="bar" inert={panel ? "" : undefined}>
        <button className="logo" aria-label=".modular · Projets" onClick={() => leave(() => open("projects"))}>
          <img src={logo} alt="" />
          <span>.modular</span>
        </button>
        {!grid && <ScreenPicker pages={p.pages} page={page} go={go} />}
        <nav>
          <button
            className={grid ? "" : "current"}
            aria-current={grid ? undefined : "page"}
            onClick={() => {
              if (grid) {
                leave();
                return;
              }
              drawer("");
              show("Style");
              pick("");
            }}
          >
            <PanelsTopLeft />
            Composer
          </button>
          <button onClick={() => leave(() => open("library"))}>
            <Grid2X2 />
            Bibliothèque
          </button>
          <button
            title="Composer avec une IA · Ctrl ou Cmd + K"
            onClick={() => leave(() => open("assistant"))}
          >
            <Braces />
            Avec une IA
          </button>
          <button
            className={grid ? "current" : ""}
            aria-current={grid ? "page" : undefined}
            onClick={data}
          >
            <ChartNoAxesCombined />
            Données
          </button>
        </nav>
        {grid ? (
          <div className="dataBrand">{p.name}</div>
        ) : (
          <div className="actions">
            <Tool
              label="Paramètres"
              icon={Settings}
              onClick={() => open("settings")}
            />
            <button className="try" onClick={openPreview}>
              <Play />
              Aperçu
            </button>
            <button className="primary" onClick={() => open("export")}>
              <Download />
              Exporter
            </button>
          </div>
        )}
      </header>
      {!full && !grid && <StorageNotice status={saveStatus} backup={exportSession} panel={panel} />}
      {grid && (
        <DataView
          startSheet={text=>{startFrom(text);open("sheet");}}
          p={p}
          page={page}
          d={grid}
          set={setGrid}
          resetGrid={(v) => {
            setGrid(v);
            setBaseline(v);
          }}
          dirty={dirty}
          exit={() => leave()}
          save={saveGrid}
          Frame={Frame}
        />
      )}
      <main className="workspace" ref={workspace} hidden={!!grid}>
        {panel && (
          <div className="veil" aria-hidden="true" onClick={() => drawer("")} />
        )}
        <Panel
          side="left"
          label="Écrans"
          active={panel === "left"}
          close={() => drawer("")}
        >
          <button className="project" onClick={() => open("projects")}>
            <span className="square" style={{ background: p.colors[1], color: p.colors[2], borderBottom: "3px solid "+p.colors[3] }}>
              <FolderOpen />
            </span>
            <span>
              {p.name || "Sans titre"}
              <small>{targets[p.target]}</small>
            </span>
            <ChevronDown />
          </button>
          <div className="sidebody">
            <div className="between">
              <h3>Écrans</h3>
              <Tool
                label="Nouvel écran"
                icon={Plus}
                onClick={() => newPage(false)}
              />
            </div>
            {p.pages.map((q) => (
              <div key={q.id} className={"row " + (q === page ? "active" : "")}>
                <button aria-current={q === page ? "page" : undefined} onClick={() => go(q.id)}>
                  {React.createElement(screenIcon(q, q === p.pages[0]))}
                  {q.name || "Sans titre"}
                </button>
                {q === page && (
                  <Tool
                    icon={MoreHorizontal}
                    label="Modifier l’écran"
                    onClick={() => open("page")}
                  />
                )}
              </div>
            ))}
            <hr />
            <div className="between">
              <h3>Structure</h3>
              <small>{page.blocks.length}</small>
            </div>
            {page.blocks.map((b, i) => (
              <div
                draggable
                onDragStart={(e) => {
                  drag.current = i;
                  e.dataTransfer.setData("text/plain", b.id);
                }}
                onDragEnd={() => (drag.current = null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (drag.current != null) move(drag.current, i);
                }}
                className={
                  "row layer " + (b === x && tab === "Bloc" ? "active" : "")
                }
                key={b.id}
              >
                <button aria-pressed={b === x && tab === "Bloc"} onClick={() => choose(b.id)}>
                  <Ic type={b.type} />
                  <span>{kit[b.type][0]}
                    <small>{b.title || b.over || (b.type === "mast" ? p.name : "") || (core[b.type] ? "bpm." + core[b.type] : "")}</small>
                  </span>
                  <GripVertical />
                </button>
              </div>
            ))}
            <button className="border add" onClick={() => open("library")}>
              <Plus />
              Ajouter un bloc
            </button>
          </div>
          <button
            className="save"
            onClick={() => saved ? output("json") : exportSession()}
            title={saved ? "Télécharger le projet" : "Exporter tous les projets de cette session"}
          >
            {saved ? <CheckCheck /> : <AlertCircle />}
            {saved
              ? "Enregistré sur cet appareil"
              : saveStatus === "conflict"
                ? "Sauvegarde modifiée ailleurs · exporter"
                : blocked
                  ? "Restauration bloquée · exporter"
                  : "Stockage indisponible · exporter"}
          </button>
          {restored.issue === "invalid" && (
            <button
              className="save"
              onClick={() => download(
                "modular-sauvegarde-originale.txt",
                restored.snapshot,
                "text/plain",
              )}
            >
              <Download />
              Sauvegarde d’origine (brute)
            </button>
          )}
        </Panel>
        <section className="stage" inert={panel ? "" : undefined}>
          <div className="toolbar">
            <div className="actions">
              {full ? (
                <button className="closePreview" onClick={closePreview} aria-label="Fermer">
                  <X />
                  <span>Fermer</span>
                </button>
              ) : (
                <>
                  <Tool
                    label="Annuler"
                    icon={Undo2}
                    disabled={!past.length}
                    onClick={() => travel(false)}
                  />
                  <Tool
                    label="Rétablir"
                    icon={Redo2}
                    disabled={!future.length}
                    onClick={() => travel(true)}
                  />
                </>
              )}
            </div>
            <div className="devices">
              {Object.entries(devices).map(([k, [Icon, label]]) => (
                <Tool
                  key={k}
                  label={label}
                  icon={Icon}
                  aria-pressed={k === mode}
                  active={k === mode}
                  onClick={() => deviceTo(k)}
                />
              ))}
            </div>
            <div className="actions">
              <span className="pixels">{previewWidth} px</span>
              {!full && (
                <Tool
                  className="expandPreview"
                  icon={Maximize2}
                  label="Plein écran"
                  onClick={openPreview}
                />
              )}
            </div>
          </div>
          <div
            className="desk"
            data-pan={cramped && actual || undefined}
            ref={canvas}
            style={{ "--preview-width": customWidth ? previewWidth + "px" : "100%" }}
          >
            <Frame
              key={p.id + full}
              scale={scale}
              exitPreview={full ? closePreview : undefined}
              p={p}
              mode={mode}
              pageId={page.id}
              selected={!full && tab === "Bloc" ? selected : ""}
              select={full ? null : choose}
              go={go}
              full={full}
            />
          </div>
          {mode !== "auto" && (
            <div className="proofBar deviceSize">
              <span>{mode === "popup" ? "Extension" : devices[mode][1]} · {previewWidth} px</span>
              <span>{Math.round(scale * 100)} %</span>
              {cramped && <button aria-pressed={actual} onClick={() => magnify(!actual)}>
                {actual ? "Ajuster" : "Taille réelle"}
              </button>}
            </div>
          )}
          {mode === "auto" && width > 320 && (
            <div className="proofBar">
              <label>
                <span>Largeur</span>
                <input
                  type="range"
                  min="320"
                  max={width}
                  value={previewWidth}
                  aria-valuetext={previewWidth + " pixels"}
                  onChange={(event) => resizePreview(event.target.valueAsNumber)}
                />
                <span>{previewWidth} px</span>
              </label>
              <button disabled={customWidth === null} onClick={() => resizePreview(null)}>
                Ajuster
              </button>
            </div>
          )}
          {!full && (
            <div className="mobile">
              <button onClick={(e) => drawer("left", e.currentTarget)}>
                <Layers3 />
                Écrans
              </button>
              <button
                onClick={(e) => {
                  e.currentTarget.focus({ preventScroll: true });
                  open("library");
                }}
              >
                <Plus />
                Ajouter
              </button>
              <button
                aria-label="Avec une IA"
                onClick={() => open("assistant")}
              >
                <Braces />
                IA
              </button>
              <button className="settingsTrigger" onClick={(e) => drawer("right", e.currentTarget)}>
                <SlidersHorizontal />
                Réglages
              </button>
              <button onClick={data}>
                <ChartNoAxesCombined />
                Données
              </button>
            </div>
          )}
        </section>
        <Panel
          side="right"
          label="Réglages"
          active={panel === "right"}
          close={() => drawer("")}
        >
          <div className="tabs">
            {["Style", "Bloc", "Contrôle"].map((l) => (
              <button
                key={l}
                aria-pressed={l === tab}
                className={l === tab ? "current" : ""}
                onClick={() => {
                  show(l);
                  if (l === "Bloc" && !x) pick(page.blocks[0]?.id || "");
                }}
              >
                {l}
                {l === "Contrôle" &&
                  (errors.length ? (
                    <AlertCircle color="#b34221" />
                  ) : (
                    <Check color="#27765d" />
                  ))}
              </button>
            ))}
          </div>
          <div key={tab + selected} className="sidebody">
            {tab === "Style" ? style : tab === "Bloc" ? inspector : control}
          </div>
        </Panel>
      </main>
      {modal === "sheet" && (
        <Dialog title={sheetEnglish?"Start from a spreadsheet":"Partir d’un tableau"} close={dismissSheet} wide>
          <SheetStart initial={kinds.includes(initialSheet)?initialSheet:"cash"} en={sheetEnglish}
            inputText={sheetInput} onDirty={dirty=>{sheetDirty.current=dirty;}}
            activate={project=>grid?leave(()=>activate(project)):activate(project)}/>
        </Dialog>
      )}
      {modal === "model" && model && (
        <Dialog
          title={model.name + " · " + targets[model.target]}
          close={close}
          wide
        >
          <div className="modelFrame">
            <Frame
              p={model}
              pageId={model.pages[0].id}
              mode={device(model)}
              full
            />
          </div>
          <div className="modelActions">
            <small>Les saisies d’essai ne sont pas copiées.</small>
            <button className="border" onClick={close}>
              Annuler
            </button>
            <button className="primary" onClick={() => activate(model)}>
              <Plus />
              Créer une copie
            </button>
          </div>
        </Dialog>
      )}
      {modal === "assistant" && (
        <Dialog title="Composer avec une IA" close={close} wide>
          <Assistant target={p.target} activate={activate} Frame={Frame} />
        </Dialog>
      )}
      {modal === "library" && (
        <Dialog title="Bibliothèque" close={close} wide library>
          <Library
            activate={activate}
            add={add}
            all={all}
            target={p.target}
            clone={(b) => add(b.type, b)}
            insert={(types) => {
              const bs = [...page.blocks],
                more = types.map((type) =>
                  typeof type === "string"
                    ? block(type)
                    : block(type.type, type.fields),
                );
              bs.splice(
                bs.at(-1)?.type === "nav" ? bs.length - 1 : bs.length,
                0,
                ...more,
              );
              if (blocks(bs)) {
                close();
                choose(more[0].id);
              }
            }}
          />
        </Dialog>
      )}
      {modal === "page" && (
        <Dialog title="Écran" close={close}>
          {field("Nom de l’écran", page.name, (name) =>
            change({ name }, "screen"),
          )}
          <div className="filters">
            <button className="border" onClick={() => newPage(true)}>
              Dupliquer
            </button>
            <button
              className="border"
              disabled={p.pages[0] === page}
              onClick={() =>
                patch({ pages: [page, ...p.pages.filter((q) => q !== page)] })
              }
            >
              Définir comme accueil
            </button>
            <button
              className="danger"
              disabled={p.pages.length < 2}
              onClick={() => {
                const pages = p.pages.filter((q) => q !== page);
                patch({ pages });
                go(pages[0].id);
                close();
              }}
            >
              Supprimer
            </button>
          </div>
          <button className="primary" onClick={close}>
            Terminer
          </button>
        </Dialog>
      )}
      {modal === "projects" && (
        <Dialog title="Mes projets" close={close}>
          {blocked && (
            <>
              <p role="alert">
                La sauvegarde locale n’a pas pu être restaurée intégralement.
                Son contenu n’est pas écrasé. Les projets affichés restent
                en mémoire : exportez la session avant de fermer.
              </p>
              {blocked === "invalid" && (
                <button className="border" onClick={recoverSession}>
                  Réactiver la sauvegarde locale
                </button>
              )}
            </>
          )}
          <button className="border" onClick={exportSession}>
            <Download />
            Exporter tous les projets
          </button>
          {all.map((q) => (
            <div className="between line" key={q.id}>
              <button onClick={() => activate(q)}>
                <FolderOpen />
                {q.name} · {targets[q.target]}
              </button>
              {q === p ? (
                <Check />
              ) : (
                <Tool
                  icon={Trash2}
                  label="Supprimer le projet"
                  onClick={() => {
                    if (confirm("Supprimer ce projet de cet appareil ?"))
                      setAll(all.filter((a) => a !== q));
                  }}
                />
              )}
            </div>
          ))}
          <h3>Nouveau projet</h3>
          <button className="primary" onClick={()=>open("sheet")}>Partir d’un tableau</button>
          <p>
            Choisissez un modèle ou partez d’une page vide avec la charte de{" "}
            {p.name}.
          </p>
          <div className="catalog">
            {Object.entries(targets).map(([k, v]) => (
              <button
                key={k}
                onClick={() => activate(sample(k, p.lang === "en"))}
              >
                <Plus />
                {v}
              </button>
            ))}
          </div>
          <div className="filters">
            <button
              className="border"
              onClick={() => activate(blank(p.target, p))}
            >
              Page vide
            </button>
            <button
              className="border"
              onClick={() =>
                activate({
                  ...p,
                  id: id(),
                  name: p.name.slice(0, 49) + " · copie",
                })
              }
            >
              <Copy />
              Dupliquer
            </button>
            <button className="border" onClick={() => file.current.click()}>
              Importer JSON
            </button>
            <button className="border" onClick={() => open("settings")}>
              Paramètres
            </button>
          </div>
          <input
            hidden
            type="file"
            accept=".json"
            ref={file}
            onChange={(e) => {
              const selectedFile = e.currentTarget.files[0];
              e.currentTarget.value = "";
              read(selectedFile, "project");
            }}
          />
        </Dialog>
      )}
      {modal === "charter" && (
        <Dialog title="Reprendre une charte" close={close}>
          <p>
            Appliquer les règles d’un autre projet à {p.name}. La copie reste
            indépendante et peut être annulée.
          </p>
          {all.slice(1).map((q) => (
            <div key={q.id}>
              <h3>
                {q.name} · {targets[q.target]}
              </h3>
              <div className="filters">
                {[
                  ["layout", "Dimensions"],
                  ["type", "Dimensions et polices"],
                  ["all", "Charte complète"],
                ].map(([m, l]) => (
                  <button
                    key={m}
                    className="border"
                    onClick={() => {
                      update(applyStyle(p, q, m));
                      close();
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {all.length === 1 && (
            <button className="border" onClick={() => open("projects")}>
              Créer ou importer un autre projet
            </button>
          )}
        </Dialog>
      )}
      {modal === "fonts" && (
        <Dialog title="Bibliothèque typographique" close={close} wide>
          <style>
            {Object.keys(fontOptions)
              .map((f) => faces({ ...p, font: f, body: f }))
              .join("")}
          </style>
          <p>
            Choisissez une famille pour les titres. Vous pouvez aussi importer
            une police depuis Mojinobi dans Style.
          </p>
          {Object.entries(fontOptions).map(([k, l]) => (
            <button
              key={k}
              className="fontrow"
              onClick={() => {
                patch({ font: k });
                close();
              }}
            >
              <span>{l}</span>
              <b style={{ fontFamily: k === "Système" ? "system-ui" : k }}>
                L’heure bleue · 18 h 42
              </b>
              {p.font === k && <Check />}
            </button>
          ))}
        </Dialog>
      )}
      {modal === "settings" && (
        <Dialog title="Paramètres" close={close}>
          {field("Nom du projet", p.name, (name) => patch({ name }, "project"))}
          {select("Format principal", targets, p.target, (target) => {
            patch({ target });
            deviceTo(device({ target }));
          })}
          {select(
            "Langue des commandes du produit",
            { fr: "Français", en: "English" },
            p.lang,
            (lang) => patch({ lang }),
          )}
          <p>
            Le texte éditorial reste tel que vous l’avez écrit. Les nouveaux
            modèles reprennent la langue sélectionnée.
          </p>
          <h3>L’histoire du nom</h3>
          <p>
            Dans <b>bpm.metric</b>, le point relie la bibliothèque à un
            instrument. Le nom .modular reprend ce geste pour évoquer
            l’assemblage de briques qui partagent les mêmes règles.
          </p>
          <p>Studio 2.5 · Core 0.4.6</p>
          <button className="border" onClick={() => output("log")}>
            Lire decisions.md
          </button>
        </Dialog>
      )}
      {modal === "export" && (
        <Dialog title="Exporter" close={close}>
          <p>
            {p.name} · {p.pages.length} écrans ·{" "}
            {p.pages.reduce((n, q) => n + q.blocks.length, 0)} blocs
          </p>
          {!!errors.length && (
            <button
              className="issue"
              onClick={() => {
                close();
                show("Contrôle");
                drawer("right");
              }}
            >
              <AlertCircle />
              {errors.length} point(s) à corriger avant compilation
            </button>
          )}
          {[
            [
              p.target,
              Archive,
              targets[p.target] + " · ZIP",
              {
                site: "Site statique prêt à héberger",
                extension: "Manifest V3 · fenêtre sans permission",
                app: "PWA installable · mode hors ligne",
                desktop: "PWA pour ordinateur · mode hors ligne",
              }[p.target],
            ],
            [
              "html",
              Code2,
              "HTML autonome",
              "Un fichier interactif à ouvrir hors ligne",
            ],
            [
              "json",
              FileJson,
              "Projet modifiable",
              "Rouvrir dans .modular sur un autre appareil",
            ],
            [
              "tokens",
              Palette,
              "Charte web et Android",
              "Clair et sombre · CSS, JSON et XML",
            ],
            [
              "tools",
              Braces,
              "Studio, moteur et MCP",
              "Sources, outils Node et projet courant",
            ],
          ].map(([k, I, l, d], i) => (
            <button
              key={k}
              className="output"
              disabled={busy || (i < 2 && !!errors.length)}
              onClick={() => output(k)}
            >
              <I />
              <span>
                {l}
                <small>{d}</small>
              </span>
              <Download />
            </button>
          ))}
          <p>
            Les saisies de l’aperçu sont temporaires. Vérifiez les droits des
            polices et des images avant diffusion.
          </p>
        </Dialog>
      )}
      {error &&
        createPortal(
          <div role="status" className="modtoast">
            {error}
          </div>,
          document.querySelector(".atelier dialog[open] .dialogbody") ||
            document.body,
        )}
    </div>
  );
}

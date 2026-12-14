import logo from "./logo.js";
import React, { useState, useEffect } from "react";

import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/style.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import seed from "../app.spec.json";
import { check } from "./check.js";
import {
  audit,
  grade,
  critique,
  dataset,
  currentScreen,
  visibleScreens,
  compose,
  reorder,
} from "./model.js";
import { renderNode } from "./declarative.jsx";
import { Screen, Blueprint, palette } from "./Screen.jsx";
import { box, copy, heading, button, keyed, modal } from "./ui.jsx";
import { download, projectArchive } from "./export.js";

const savedKey = "blueprint-studio-v1";
const base = JSON.stringify(seed);
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(savedKey));
    if (saved?.base === base) return check(saved.spec);
  } catch {
    /* Invalid or obsolete storage falls back to the packaged source. */
  }
  return check(structuredClone(seed));
}

export default function Studio() {
  const [spec, setSpec] = useState(restore);
  const [standalone, setStandalone] = useState(spec.start === "screen");
  const [view, setView] = useState(spec.shell.views[0].id);
  const [draft, setDraft] = useState(spec.intent);
  const [dialog, setDialog] = useState("");
  const [entry, setEntry] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(false);
  const [comparison, setComparison] = useState(null);
  const [compareSide, setCompareSide] = useState("after");
  const [expanded, setExpanded] = useState("");
  const [history, setHistory] = useState([]);
  const [exporting, setExporting] = useState(false);
  const screen = currentScreen(spec),
    data = dataset(spec),
    rules = audit(spec, screen);
  const currentView =
    spec.shell.views.find((v) => v.id === view) ?? spec.shell.views[0];
  useEffect(() => {
    const values = palette(spec);
    for (const [k, v] of Object.entries(values))
      if (k.startsWith("--")) document.documentElement.style.setProperty(k, v);
    document.documentElement.style.colorScheme = spec.theme.mode;
    document.documentElement.dataset.theme = spec.theme.mode;
    try {
      localStorage.setItem(savedKey, JSON.stringify({ base, spec }));
    } catch {
      setNotice(
        "Sauvegarde locale indisponible. Exportez votre spécification.",
      );
    }
  }, [spec]);
  function save(next, message = "") {
    check(next);
    setHistory((prev) => [...prev.slice(-29), spec]);
    next.revision = spec.revision + 1;
    setSpec(next);
    setNotice(message);
    setComparison(null);
    setError("");
  }
  function mutate(fn, message) {
    const next = structuredClone(spec);
    fn(next);
    save(next, message);
  }
  function change(fn) {
    mutate((next) => fn(currentScreen(next)));
  }
  function move(from, to) {
    change((s) => reorder(s, from, to));
  }
  function generate() {
    try {
      save(compose(spec, draft), "Compositions mises à jour.");
      setEditing(false);
    } catch (e) {
      setError(e.message);
    }
  }
  function undo() {
    if (!history.length) return;
    const old = { ...history.at(-1), revision: spec.revision + 1 };
    setSpec(old);
    setHistory(history.slice(0, -1));
    setDraft(old.intent);
    setComparison(null);
    setError("");
    setNotice("Modification annulée.");
  }
  function open(name) {
    setDialog(name);
    setError("");
    if (name === "data") setEntry(JSON.stringify(data.rows, null, 2));
    if (name === "spec") setEntry(JSON.stringify(spec, null, 2));
  }
  function close() {
    setDialog("");
    setError("");
  }
  function applyInput() {
    try {
      const value = JSON.parse(entry);
      if (dialog === "spec") {
        check(value);
        save(value, "Spécification appliquée.");
        setDraft(value.intent);
        setEditing(false);
      } else {
        mutate((next) => {
          const d = dataset(next);
          d.rows = value;
          d.kind = "entered";
          d.source = "Observations saisies dans Studio.";
          d.sourceUrl = "";
        }, "Observations enregistrées.");
      }
      close();
    } catch (e) {
      setError(e.message);
    }
  }
  async function exportCode() {
    setExporting(true);
    try {
      const { default: files } = await import("virtual:studio-files");
      download(
        "studio-ecran.zip",
        projectArchive(files, { ...spec, start: "screen" }),
        "application/zip",
      );
      close();
      setNotice("Projet Vite exporté.");
    } catch (e) {
      setError(e.message);
    } finally {
      setExporting(false);
    }
  }
  function themeButton() {
    return button(
      spec.theme.mode === "light" ? "◐" : "◑",
      () =>
        mutate((s) => {
          s.theme.mode = s.theme.mode === "light" ? "dark" : "light";
        }),
      "ghost",
      {
        "aria-label":
          "Activer le mode " +
          (spec.theme.mode === "light" ? "sombre" : "clair"),
      },
    );
  }
  function nav() {
    return box(
      "topbar",
      box(
        "top-inner",
        <>
          {box(
            "brand",
            <>
              <a
                href="#"
                aria-label="Retour à .modular"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "inherit",
                  textDecoration: "none",
                }}
              >
                <img src={logo} width="36" height="36" alt="" />
                <span className="brand-name">.modular</span>
              </a>
              {copy("Données", "brand-product")}
            </>,
          )}
          {box(
            "nav-links",
            keyed(spec.shell.views, (v) =>
              box(
                "nav-item" +
                  (view === v.id && !standalone ? " is-current" : ""),
                button(v.label, () => {
                  setView(v.id);
                  setStandalone(false);
                  setNotice("");
                }),
              ),
            ),
          )}
          {box(
            "top-actions",
            <>
              {themeButton()}
              {button("Exporter", () => open("export"), "secondary", {
                icon: "download",
              })}
            </>,
          )}
        </>,
      ),
    );
  }
  function intent() {
    return box(
      "intent-bar",
      <>
        {box(
          "intent-field",
          bpm.input({
            label: "Intention",
            value: draft,
            onChange: setDraft,
            maxLength: 500,
            placeholder: "Quel écran souhaitez-vous composer ?",
            onKeyDown: (e) => {
              if (e.key === "Enter") generate();
            },
          }),
        )}
        {button("Composer", generate, "primary", {
          disabled: !draft.trim(),
          icon: "view_column",
        })}
      </>,
    );
  }
  function choices() {
    return box(
      "choice-group",
      <>
        {box(
          "section-heading",
          <>
            {heading(2, "Compositions")}
            {copy(
              String(visibleScreens(spec).length) + " propositions",
              "meta",
            )}
          </>,
        )}
        {bpm.grid({
          cols: Math.min(3, visibleScreens(spec).length),
          gap: 12,
          className: "choices",
          children: keyed(visibleScreens(spec), (item) => {
            const active = item.id === screen.id;
            const result = grade(audit(spec, item));
            return box(
              "choice" + (active ? " selected" : ""),
              button(
                <>
                  {box(
                    "choice-copy",
                    <>
                      {box(
                        "choice-top",
                        <>
                          {copy(item.name, "choice-title")}
                          {copy(result + "/100", "choice-score")}
                        </>,
                      )}
                      {copy(item.logic, "choice-logic")}
                    </>,
                  )}
                  <Blueprint screen={item} />
                </>,
                () => {
                  if (!active)
                    mutate((next) => {
                      next.activeScreen = item.id;
                    });
                  setExpanded("");
                },
                "ghost",
                {
                  "aria-label":
                    item.name +
                    " · " +
                    result +
                    " sur 100" +
                    (active ? " · sélectionnée" : ""),
                },
              ),
            );
          }),
        })}
      </>,
    );
  }
  function ruleList() {
    return box(
      "rule-list",
      keyed(rules, (r) =>
        box(
          "rule",
          <>
            {box(
              "rule-toggle",
              button(
                <>
                  {copy(r.label)}
                  {copy(r.score + " / 100", "rule-number")}
                </>,
                () => setExpanded(expanded === r.id ? "" : r.id),
                "ghost",
                {
                  "aria-label":
                    r.label + " · " + r.score + " sur 100 · explication",
                },
              ),
            )}
            {bpm.progress({
              value: r.score,
              max: 100,
              showValue: false,
              className: "score-bar",
            })}
            {expanded === r.id && copy(r.detail, "rule-detail")}
          </>,
        ),
      ),
    );
  }
  function inspect() {
    return box(
      "analysis-panel",
      <>
        {copy("GRILLE DE LECTURE", "eyebrow")}
        {heading(2, "Évaluation", "panel-title")}
        {box(
          "total",
          <>
            {copy(grade(rules), "big-score")}
            {copy("/ 100", "denom")}
          </>,
        )}
        {copy("Moyenne des six règles", "muted score-caption")}
        {ruleList()}
        {button(
          "Lancer la critique",
          () => {
            setComparison(critique(spec, screen.id));
            open("critique");
          },
          "secondary",
          { icon: "filter_list", fullWidth: true },
        )}
      </>,
    );
  }
  function workspace() {
    return box(
      "work-area",
      <>
        {box(
          "canvas-col",
          <>
            {box(
              "section-heading",
              <>
                {heading(2, "Aperçu")}
                {box(
                  "segmented",
                  <>
                    {box(
                      !editing ? "active" : "",
                      button("Lecture", () => setEditing(false), "ghost", {
                        size: "sm",
                      }),
                    )}
                    {box(
                      editing ? "active" : "",
                      button("Édition", () => setEditing(true), "ghost", {
                        size: "sm",
                        icon: "edit",
                      }),
                    )}
                  </>,
                )}
              </>,
            )}
            {editing &&
              box(
                "editor-bar",
                <>
                  {bpm.selectbox({
                    label: "Densité",
                    options: [
                      { value: "compact", label: "Compacte" },
                      { value: "normal", label: "Normale" },
                      { value: "airy", label: "Aérée" },
                    ],
                    value: screen.density,
                    onChange: (value) =>
                      change((s) => {
                        s.density = value;
                      }),
                  })}
                  {button("Annuler le dernier geste", undo, "ghost", {
                    disabled: !history.length,
                    size: "sm",
                  })}
                  {copy(
                    "Glissez un bloc ou utilisez Monter / Descendre.",
                    "legend",
                  )}
                </>,
              )}
            {box(
              "canvas-mat",
              <Screen
                key={screen.id}
                spec={spec}
                screen={screen}
                editing={editing}
                change={change}
                onMove={move}
              />,
            )}
            {box(
              "canvas-foot",
              <>
                {copy(
                  "Révision " +
                    spec.revision +
                    " · " +
                    screen.blocks.length +
                    " blocs",
                  "meta",
                )}
                {box(
                  "wrap",
                  <>
                    {button("Données", () => open("data"), "ghost", {
                      size: "sm",
                    })}
                    {button("Spécification", () => open("spec"), "ghost", {
                      size: "sm",
                    })}
                  </>,
                )}
              </>,
            )}
          </>,
        )}
        {inspect()}
      </>,
    );
  }
  function doctrine() {
    return box(
      "doctrine",
      <>
        {copy(
          "La beauté d’un écran tient à l’effort qu’il épargne au lecteur. Studio mesure six propriétés observables. Leurs seuils expriment une hypothèse de design que vous pouvez examiner.",
          "lead",
        )}
        {keyed(spec.doctrine, ([name, argument], i) =>
          box(
            "doctrine-row",
            <>
              {heading(2, name)}
              {copy(argument)}
              {copy(rules[i].detail, "muted")}
            </>,
          ),
        )}
      </>,
    );
  }
  const sections = { intent, choices, workspace, doctrine };
  function dialogs() {
    if (dialog === "export")
      return modal(
        "Exporter la composition",
        box(
          "dialog-stack",
          <>
            {copy(screen.name + " · " + data.title, "muted")}
            {button(
              "Télécharger le projet Vite (.zip)",
              exportCode,
              "primary",
              { icon: "download", loading: exporting },
            )}
            {button(
              "Télécharger app.spec.json",
              () => {
                download(
                  "app.spec.json",
                  JSON.stringify(spec, null, 2),
                  "application/json",
                );
                close();
              },
              "secondary",
              { icon: "download" },
            )}
            {copy(
              "Le projet démarre sur l’écran sélectionné. L’atelier reste accessible depuis la navigation.",
              "muted",
            )}
            {error && copy(error, "error")}
          </>,
        ),
        close,
      );
    if (dialog === "spec" || dialog === "data")
      return modal(
        dialog === "data"
          ? "Données de la composition"
          : "Spécification de Studio",
        box(
          "dialog-stack",
          <>
            {copy(
              dialog === "data"
                ? data.source
                : "Les identifiants, les types et les références sont vérifiés à l’application.",
              "muted",
            )}
            {dialog === "data" &&
              data.sourceUrl &&
              bpm.markdown({
                text: "[Consulter la source](" + data.sourceUrl + ")",
              })}
            {bpm.textarea({
              label: dialog === "data" ? "Observations JSON" : "app.spec.json",
              rows: 14,
              value: entry,
              onChange: setEntry,
              className: "json-entry",
            })}
            {error && copy(error, "error")}
            {button("Appliquer", applyInput, "primary")}
          </>,
        ),
        close,
        "large",
      );
    if (dialog === "critique" && comparison) {
      const c = comparison;
      const before = currentScreen(c.before),
        after = currentScreen(c.after);
      return modal(
        "Critique de la composition",
        box(
          "dialog-stack",
          <>
            {copy(
              c.fixes.length
                ? c.fixes.length +
                    " correction(s) proposées, classées par perte de points."
                : "Cette composition ne présente aucun défaut corrigeable avec les règles actuelles.",
              "muted",
            )}
            {keyed(c.fixes, (f) =>
              box(
                "fix",
                <>
                  {heading(
                    3,
                    f.label + " · " + f.before.score + " → " + f.after.score,
                  )}
                  {copy(f.before.detail, "muted")}
                  {copy(f.after.detail)}
                </>,
              ),
            )}
            {box(
              "wrap",
              <>
                {button(
                  "Avant · " + grade(audit(c.before, before)) + "/100",
                  () => setCompareSide("before"),
                  compareSide === "before" ? "primary" : "secondary",
                )}
                {button(
                  "Après · " + grade(audit(c.after, after)) + "/100",
                  () => setCompareSide("after"),
                  compareSide === "after" ? "primary" : "secondary",
                )}
              </>,
            )}
            {box(
              "compare-preview",
              <Screen
                spec={c[compareSide]}
                screen={compareSide === "before" ? before : after}
              />,
            )}
            {box(
              "wrap",
              <>
                {button(
                  "Appliquer les corrections",
                  () => {
                    save(c.after, "Corrections appliquées.");
                    close();
                  },
                  "primary",
                  { disabled: !c.fixes.length },
                )}
                {button("Fermer", close, "secondary")}
              </>,
            )}
          </>,
        ),
        close,
        "large",
      );
    }
    return null;
  }
  return (
    <>
      {nav()}
      {box(
        "main",
        standalone ? (
          <Screen spec={spec} screen={screen} />
        ) : (
          <>
            {box(
              "intro",
              <>
                {heading(
                  1,
                  currentView.sections.includes("workspace")
                    ? spec.shell.title
                    : currentView.label,
                )}
                {currentView.sections.includes("workspace") &&
                  copy(spec.shell.intro, "subtitle")}
              </>,
            )}
            {keyed(currentView.sections, (part) =>
              typeof part === "string"
                ? sections[part]()
                : renderNode(part, spec, data),
            )}
          </>
        ),
      )}
      {dialogs()}
      {error &&
        !dialog &&
        box(
          "toast error",
          <>
            {copy(error)}
            {button("Fermer", () => setError(""), "ghost", { size: "sm" })}
          </>,
        )}
      {notice &&
        !dialog &&
        box(
          "toast",
          <>
            {copy(notice)}
            {button("Fermer", () => setNotice(""), "ghost", { size: "sm" })}
          </>,
        )}
    </>
  );
}

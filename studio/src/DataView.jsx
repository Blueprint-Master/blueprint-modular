import React, { useEffect, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Check,
  ClipboardPaste,
  Undo2,
  ArrowLeft,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { fromDataset, kit, rows } from "./engine.js";
import { blockIcons } from "./blockIcons.js";
import {
  charts,
  tables,
  sources,
  readCells,
  materialize,
  draftOf,
} from "./dataGrid.js";
import seed from "../app.spec.json";

function series() {
  try {
    const old = JSON.parse(localStorage.getItem("blueprint-studio-v1"))?.spec
      ?.data;
    if (Array.isArray(old))
      return old.filter((d) => d?.rows?.length && typeof d.title === "string");
  } catch {
    /* Local storage may be unavailable. */
  }
  return seed.data.filter((d) => d.rows.length);
}
function Select({ label, children, ...rest }) {
  return (
    <label>
      {label}
      <span className="select">
        <select {...rest}>{children}</select>
        <ChevronDown />
      </span>
    </label>
  );
}
export function DataView({
  startSheet,
  p,
  page,
  d,
  set,
  resetGrid,
  dirty,
  exit,
  save,
  Frame,
}) {
  const options = sources(p),
    table = tables.includes(d.type),
    [open, toggle] = useState(false),
    [raw, write] = useState(""),
    [error, warn] = useState(""),
    [history, remember] = useState([]),
    [data, setData] = useState(series);
  const rowRef = useRef(),
    last = useRef({});
  const screen = p.pages.find((a) => a.id === d.pageId);
  const Glyph = blockIcons[d.type];
  useEffect(() => {
    const refresh = () => setData(series());
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  function edit(changes, field = "") {
    if (!field || field !== last.current.field)
      remember([...history.slice(-29), d]);
    last.current = { field };
    set({ ...d, ...changes });
    warn("");
  }
  const reset = (next) => {
    if (dirty && !confirm("Abandonner les modifications de cette série ?"))
      return;
    remember([]);
    resetGrid(next);
    warn("");
    write("");
    toggle(false);
    last.current = {};
  };
  const update = (i, j, value) =>
    edit(
      {
        cells: d.cells.map((r, n) =>
          n === i ? r.map((x, k) => (k === j ? value : x)) : r,
        ),
      },
      i + "." + j,
    );
  const addRow = () => {
    edit({ cells: [...d.cells, Array(d.cells[0]?.length || 2).fill("")] });
    requestAnimationFrame(() =>
      rowRef.current?.querySelector("tr:last-child input")?.focus(),
    );
  };
  const importData = (cells, extra = {}) => {
    if (!table && cells.some((row) => row.length !== 2))
      throw Error("Choisissez un tableau pour importer plus de deux colonnes.");
    edit({ cells, ...extra });
    toggle(false);
    write("");
  };
  let block,
    problem = "";
  try {
    block = materialize(d);
  } catch (e) {
    problem = e.message;
  }
  const preview = block && { ...p, pages: [{ ...screen, blocks: [block] }] };
  const colNames = table
    ? d.cells[0]?.map((_, i) => "Col. " + (i + 1))
    : d.type === "ui_scatterChart"
      ? ["X", "Y"]
      : ["Libellé", "Valeur"];
  return (
    <main className="dataView">
      <div className="dataActions">
        <button className="back" onClick={exit}>
          <ArrowLeft />
          Composer
        </button>
        <span>
          {p.name} <span> / </span> {screen.name}
        </span>
        <button
          className="tool"
          aria-label="Annuler la dernière saisie"
          title="Annuler la dernière saisie"
          disabled={!history.length}
          onClick={() => {
            set(history.at(-1));
            remember(history.slice(0, -1));
            last.current = {};
            warn("");
          }}
        >
          <Undo2 />
        </button>
        <button
          className="primary"
          disabled={!!problem || open}
          onClick={() => save(d)}
        >
          {d.origin ? <Check /> : <Plus />}
          {d.origin ? "Appliquer" : "Ajouter à l’écran"}
        </button>
      </div>
      <div className="dataColumns">
        <section
          className="dataEdit"
          onBlur={() => {
            last.current = {};
          }}
        >
          <div className="dataPicker">
            <Select
              label="Bloc du projet"
              value={d.origin}
              onChange={(e) => {
                const item = options.find((o) => o.b.id === e.target.value);
                reset(item ? draftOf(item.page, item.b) : draftOf(page));
              }}
            >
              <option value="">Nouvelle série · {page.name}</option>
              {options.map(({ page: q, b }) => (
                <option key={b.id} value={b.id}>
                  {q.name} · {b.title} · {kit[b.type][0]}
                </option>
              ))}
            </Select>
            <button
              className="border"
              aria-expanded={open}
              onClick={() => {
                toggle(!open);
                warn("");
              }}
            >
              <ClipboardPaste />
              {open ? "Fermer" : "Importer"}
            </button>
          </div>
          {open && (
            <div className="dataImport">
              {startSheet && <button className="border" onClick={()=>startSheet(raw)}>
                Créer une application à partir du tableau
              </button>}
              <label>
                Coller depuis un tableur
                <textarea
                  rows={3}
                  value={raw}
                  onChange={(e) => write(e.target.value)}
                  placeholder={
                    table
                      ? "Ville ; Visites\nLyon ; 26\nParis ; 38"
                      : "Lyon ; 26\nParis ; 38"
                  }
                />
              </label>
              <small>
                {table
                  ? "Incluez les en-têtes sur la première ligne."
                  : "Deux colonnes sans en-tête, libellé et valeur."}
              </small>
              <button
                className="border"
                disabled={!raw.trim()}
                onClick={() => {
                  try {
                    importData(readCells(raw));
                  } catch (e) {
                    warn(e.message);
                  }
                }}
              >
                Remplacer les lignes
              </button>
              <h3>Séries locales</h3>
              {data.map((s, i) => (
                <button
                  className="dataSource"
                  key={i}
                  onClick={() => {
                    try {
                      const fields = fromDataset(s, table ? "table" : d.type);
                      importData(rows(fields.lines), {
                        unit: fields.unit || "",
                        title: fields.title,
                      });
                    } catch (e) {
                      warn(e.message);
                    }
                  }}
                >
                  {s.title} · {s.rows.length} lignes
                </button>
              ))}
              <a href="#analyse" target="_blank" rel="noopener">
                Ouvrir l’ancien atelier d’analyse <ExternalLink />
              </a>
              {error && <p role="alert">{error}</p>}
            </div>
          )}
          <div className="dataFields">
            <label>
              Titre
              <input
                value={d.title}
                maxLength={2000}
                onChange={(e) => edit({ title: e.target.value }, "title")}
              />
            </label>
            {"unit" in kit[d.type][2] && (
              <label>
                Unité
                <input
                  value={d.unit}
                  maxLength={2000}
                  onChange={(e) => edit({ unit: e.target.value }, "unit")}
                />
              </label>
            )}
          </div>
          <div
            className="dataTable"
            tabIndex={0}
            role="region"
            aria-label="Grille de saisie"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Nº</th>
                  {colNames?.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody ref={rowRef}>
                {d.cells.map((row, i) => (
                  <tr key={i} className={table && !i ? "headers" : ""}>
                    <th scope="row">{table ? i || "T" : i + 1}</th>
                    {row.map((v, j) => (
                      <td key={j}>
                        <input
                          aria-label={
                            "Ligne " +
                            (i + 1) +
                            " · " +
                            (colNames[j] || "Cellule")
                          }
                          value={v}
                          maxLength={30000}
                          onChange={(e) => update(i, j, e.target.value)}
                          onKeyDown={(e) => {
                            if (
                              e.key === "Enter" &&
                              !e.nativeEvent.isComposing
                            ) {
                              if (i === d.cells.length - 1) addRow();
                              else
                                rowRef.current.rows[i + 1]
                                  ?.querySelectorAll("input")
                                  [j]?.focus();
                            }
                          }}
                        />
                      </td>
                    ))}
                    <td>
                      <button
                        className="tool"
                        disabled={table && i === 0}
                        aria-label={"Retirer la ligne " + (i + 1)}
                        onClick={() =>
                          edit({ cells: d.cells.filter((_, k) => k !== i) })
                        }
                      >
                        <Trash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="dataTools">
            <button onClick={addRow}>
              <Plus />
              Ajouter une ligne
            </button>
            {table && d.cells.length > 0 && d.cells[0].length < 16 && (
              <button
                onClick={() => edit({ cells: d.cells.map((r) => [...r, ""]) })}
              >
                <Plus />
                Colonne
              </button>
            )}
          </div>
          {problem && <p role="alert">{problem}</p>}
        </section>
        <section className="dataResult">
          <div className="resultHead">
            <Glyph />
            <Select
              label="Visualisation"
              value={d.type}
              onChange={(e) => edit({ type: e.target.value })}
            >
              {(table ? tables : charts).map((t) => (
                <option key={t} value={t}>
                  {kit[t][0]}
                  {t === "ui_table" ? " · Core" : ""}
                </option>
              ))}
            </Select>
            {!d.origin && (
              <button
                className="border"
                onClick={() => {
                  if (!table)
                    edit({
                      type: "table",
                      cells: [["Libellé", d.unit || "Valeur"], ...d.cells],
                    });
                  else if (d.cells[0]?.length === 2)
                    edit({
                      type: "lineChart",
                      unit: d.cells[0][1],
                      cells: d.cells.slice(1),
                    });
                }}
                disabled={table && d.cells[0]?.length !== 2}
              >
                {table ? "En courbe" : "En tableau"}
              </button>
            )}
          </div>
          <div className="plot">
            {preview ? (
              <Frame
                p={preview}
                mode="auto"
                pageId={screen.id}
                go={() => {}}
                full
              />
            ) : (
              <p>Complétez la grille pour afficher l’aperçu.</p>
            )}
          </div>
          <small>
            {d.origin
              ? "Les modifications seront appliquées au bloc du projet."
              : "Cette série sera ajoutée à l’écran « " + screen.name + " »."}
          </small>
        </section>
      </div>
    </main>
  );
}

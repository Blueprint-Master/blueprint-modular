import { analyse, parseSheet } from "./sheet.js";
import { block, kit, number, rows } from "./engine.js";
import { problem } from "./essentials.js";

export const tables = ["table", "ui_table", "ui_comparison", "ui_heatmap"];
export const charts = [
  "lineChart",
  "barChart",
  "ui_areaChart",
  "ui_sparkline",
  "ui_scatterChart",
  "ui_waterfall",
  "ui_funnelChart",
  "ui_radarChart",
];
export const supported = [...charts, ...tables];
export const sources = (p) =>
  p.pages.flatMap((page) =>
    page.blocks
      .filter((b) => supported.includes(b.type))
      .map((b) => ({ page, b })),
  );
export function draftOf(page, b) {
  const base = b || block("lineChart");
  let lines = base.lines;
  if (base.analysis) {
    // The block editor also accepts raw CSV and TSV. Keep broken drafts editable.
    try { lines = parseSheet(lines).lines; } catch { /* show the original input */ }
  }
  return {
    ...(base.analysis ? { analysis: { ...base.analysis } } : {}),
    pageId: page.id,
    origin: b?.id || "",
    type: base.type,
    title: base.title,
    unit: base.unit || "",
    cells: rows(lines),
  };
}
export function readCells(text) {
  if (text.length > 30000)
    throw Error("Limitez la sélection à 30 000 caractères.");
  // Accept the same quoted, reordered source as the initial sheet import.
  // Non-analysis grids still use their original, unrestricted headers.
  try { return rows(parseSheet(text).lines); } catch { /* ordinary grid */ }
  const lines = text.trimEnd().split(/\r\n?|\n/);
  const delimiter = text.includes("\t") ? "\t" : text.includes("|") ? "|" : ";";
  const cells = lines.map((r) => r.split(delimiter).map((s) => s.trim()));
  if (
    cells.length > 251 ||
    cells[0].length < 2 ||
    cells[0].length > 16 ||
    cells.some(
      (r) => r.length !== cells[0].length || r.some((s) => s.includes("|")),
    )
  )
    throw Error(
      "Copiez un rectangle de 2 à 16 colonnes depuis votre tableur. Les séparateurs acceptés sont la tabulation, le point-virgule et la barre verticale.",
    );
  return cells;
}
export function materialize(d) {
  const { type, title, unit, cells } = d;
  if (!supported.includes(type)) throw Error("Type de bloc inconnu.");
  if (!title?.trim()) throw Error("Donnez un titre au bloc.");
  if (d.analysis && type !== "table")
    throw Error("Créez un nouveau bloc pour conserver le tableau et son analyse.");
  const table = tables.includes(type),
    width = cells[0]?.length;
  if (!width || cells.length < 2)
    throw Error(
      table
        ? "Ajoutez des en-têtes et une ligne."
        : "Ajoutez au moins deux points.",
    );
  if (width < 2 || width > 16 || (!table && width !== 2))
    throw Error(
      table
        ? "Le tableau doit contenir 2 à 16 colonnes."
        : "Une série doit contenir deux colonnes.",
    );
  if (cells.length > 250 + Number(table))
    throw Error("Limitez la série à 250 lignes.");
  for (const [i, row] of cells.entries()) {
    if (row.length !== width || row.some((v) => !v.trim() || /[|\n\r]/.test(v)))
      throw Error(
        "Ligne " + (i + 1) + " · Complétez les cellules sans barre verticale.",
      );
    if (!table && !Number.isFinite(number(row[1].trim())))
      throw Error("Ligne " + (i + 1) + " · La valeur doit être un nombre.");
  }
  const lines = cells.map((r) => r.map((s) => s.trim()).join(" | ")).join("\n");
  if (lines.length > 30000) throw Error("La série dépasse 30 000 caractères.");
  if (d.analysis) analyse(parseSheet(lines), d.analysis);
  const b = block(
    type,
    {
      title: title.trim(),
      lines,
      ...(d.analysis ? { analysis: { ...d.analysis } } : {}),
      ...("unit" in kit[type][2] ? { unit: unit.trim() } : {}),
    },
    d.origin || "draft",
  );
  const fault = problem(b, rows(lines), number);
  if (fault) throw Error(fault);
  return b;
}
export function commitGrid(project, d, newId) {
  const page = project.pages.find((a) => a.id === d.pageId);
  if (!page) throw Error("Écran introuvable.");
  const blocks = [...page.blocks];
  let next;
  if (d.origin) {
    const i = blocks.findIndex(
      (b) => b.id === d.origin && supported.includes(b.type),
    );
    if (i < 0) throw Error("Bloc introuvable.");
    // A grid changes values only. Use the project's current analysis settings.
    next = materialize({ ...d, analysis: blocks[i].analysis });
    blocks[i] = next;
  } else {
    next = materialize(d);
    next.id = newId;
    blocks.splice(
      blocks.at(-1)?.type === "nav" ? blocks.length - 1 : blocks.length,
      0,
      next,
    );
  }
  return {
    project: {
      ...project,
      pages: project.pages.map((a) => (a === page ? { ...page, blocks } : a)),
    },
    id: next.id,
    page: page.id,
  };
}

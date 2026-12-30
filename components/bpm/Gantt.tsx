"use client";

import React, { useId, useMemo } from "react";

import { useBpmLocale } from "./i18n";

// Hydration starts without a clock. Refresh the marker on long-lived dashboards.
function subscribeClock(update: () => void) {
  const timer = window.setInterval(update, 60_000);
  return () => window.clearInterval(timer);
}
const currentMinute = () => Math.floor(Date.now() / 60_000) * 60_000;
const serverClock = () => null;

const DAY_MS = 24 * 60 * 60 * 1000;

function parseIsoMs(iso: string): number {
  // Date.parse normalizes some nonexistent days. Check the calendar part
  // separately so an offset crossing midnight does not change validation.
  if (typeof iso !== "string" ||
      !/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2}))?$/i.test(iso)) return NaN;
  const day = iso.slice(0, 10);
  const ts = Date.parse(day);
  return Number.isFinite(ts) && new Date(ts).toISOString().startsWith(day) ? Date.parse(iso) : NaN;
}

function startOfUtcDay(ms: number): number {
  return Math.floor(ms / DAY_MS) * DAY_MS;
}

function endOfUtcDay(ms: number): number {
  return startOfUtcDay(ms) + DAY_MS;
}

export type GanttTask = {
  id: string;
  label: string;
  start: string;
  end: string;
  progress?: number;
  color?: string;
  dependencies?: string[];
  group?: string;
};

/**
 * @component bpm.gantt
 * @description Diagramme de Gantt (tâches, jalons, dépendances).
 */
export type GanttProps = {
  tasks: GanttTask[];
  viewMode: "day" | "week" | "month";
  onTaskClick: (task: GanttTask) => void;
  showDependencies?: boolean;
  todayLine?: boolean;
};

function pixelsPerDayForView(mode: GanttProps["viewMode"]): number {
  if (mode === "day") return 40;
  if (mode === "week") return 28;
  return 12;
}

function padDaysForView(mode: GanttProps["viewMode"]): number {
  if (mode === "day") return 2;
  if (mode === "week") return 7;
  return 31;
}

type DisplayRow = { kind: "group"; label: string } | { kind: "task"; task: GanttTask };

/**
 * @component bpm.gantt
 * @description Diagramme de Gantt avec tâches, dépendances, groupes et ligne du jour.
 * @example
 * bpm.gantt({ tasks: [{ id: "t1", label: "Cadrage", start: "2026-01-05", end: "2026-01-09", progress: 100 }, { id: "t2", label: "Réalisation", start: "2026-01-12", end: "2026-01-30", dependencies: ["t1"] }], viewMode: "week", onTaskClick: handleClick, showDependencies: true })
 *
 * @param {object} props
 * @param {GanttTask[]} props.tasks - Tâches {id, label, start, end, progress?, color?, dependencies?, group?}. Obligatoire.
 * @param {"day"|"week"|"month"} props.viewMode - Mode d'affichage temporel. Obligatoire.
 * @param {function} props.onTaskClick - Callback au clic sur une tâche. Obligatoire.
 * @param {boolean} [props.showDependencies=true] - Affiche les flèches de dépendance. Optionnel.
 * @param {boolean} [props.todayLine=true] - Affiche la ligne du jour. Optionnel.
 *
 * @associated bpm.timeline, bpm.table
 */
export function Gantt({
  tasks,
  viewMode,
  onTaskClick,
  showDependencies = true,
  todayLine = true,
}: GanttProps) {
  const now = React.useSyncExternalStore(subscribeClock, currentMinute, serverClock);
  const en = useBpmLocale() === "en";
  const describe = (task: GanttTask) => [
    task.label, task.start, task.end,
    task.progress === undefined ? (en ? "Progress not provided" : "Avancement non renseigné") : task.progress + "%",
  ].join(" · ");
  const arrowMarkerId = useId().replace(/:/g, "");
  const labelColWidth = "clamp(88px, 30cqi, 168px)";
  const rowHeight = 44;
  const groupRowHeight = 24;
  const barHeight = 20;

  const { invalid, ticks, displayRows, timelineWidth, barLayouts, todayX, contentHeight } = useMemo(() => {
    const ids = new Set<string>();
    const invalid = !Array.isArray(tasks) || tasks.some(t => {
      if (!t || typeof t.id !== "string" || !t.id.trim() || ids.has(t.id) ||
          typeof t.label !== "string" || !t.label.trim() ||
          !(parseIsoMs(t.end) >= parseIsoMs(t.start)) ||
          (t.progress !== undefined && (!Number.isFinite(t.progress) || t.progress < 0 || t.progress > 100)))
        return true;
      ids.add(t.id);
      return false;
    });
    const brokenLinks = !invalid && tasks.some(t => t.dependencies !== undefined &&
      (!Array.isArray(t.dependencies) || new Set(t.dependencies).size !== t.dependencies.length ||
        t.dependencies.some(id => id === t.id || !ids.has(id))));
    const valid = invalid || brokenLinks ? [] : tasks;
    const byGroup = [...valid].sort((a, b) => {
      const ga = a.group ?? "";
      const gb = b.group ?? "";
      if (ga !== gb) return ga.localeCompare(gb);
      return a.label.localeCompare(b.label);
    });

    const rows: DisplayRow[] = [];
    let lastG: string | undefined;
    for (const t of byGroup) {
      if (t.group !== undefined && t.group !== lastG) {
        rows.push({ kind: "group", label: t.group });
        lastG = t.group;
      }
      rows.push({ kind: "task", task: t });
    }

    let minMs = Infinity;
    let maxMs = -Infinity;
    for (const t of byGroup) {
      const s = parseIsoMs(t.start);
      const e = parseIsoMs(t.end);
      if (s < minMs) minMs = s;
      if (e > maxMs) maxMs = e;
    }
    if (!Number.isFinite(minMs) || byGroup.length === 0) {
      minMs = startOfUtcDay(now ?? 0);
      maxMs = endOfUtcDay(now ?? 0);
    }

    const pad = padDaysForView(viewMode) * DAY_MS;
    const rangeStartMs = startOfUtcDay(minMs - pad);
    const rangeEndMs = endOfUtcDay(maxMs + pad);
    const rangeMs = Math.max(DAY_MS, rangeEndMs - rangeStartMs);
    const ppd = pixelsPerDayForView(viewMode);
    const timelineWidthPx = Math.max(320, (rangeMs / DAY_MS) * ppd);

    const scaleX = (ms: number): number => ((ms - rangeStartMs) / rangeMs) * timelineWidthPx;

    const layouts = new Map<
      string,
      { left: number; width: number; centerY: number; endX: number; startX: number }
    >();

    let yAcc = 0;
    for (const r of rows) {
      if (r.kind === "group") {
        yAcc += groupRowHeight;
        continue;
      }
      const t = r.task;
      const s = parseIsoMs(t.start);
      const e = parseIsoMs(t.end);
      const left = scaleX(s);
      const right = scaleX(e);
      const width = Math.max(4, right - left);
      const centerY = yAcc + rowHeight / 2;
      layouts.set(t.id, { left, width, centerY, endX: left + width, startX: left });
      yAcc += rowHeight;
    }

    const contentH = rows.reduce((acc, r) => acc + (r.kind === "group" ? groupRowHeight : rowHeight), 0);

    let tX: number | null = null;
    if (now !== null && now >= rangeStartMs && now <= rangeEndMs) {
      tX = scaleX(now);
    }

    // Sparse UTC ticks, bounded even when the source spans many years.
    const ticks: { left: number; date: string }[] = [];
    const step = Math.ceil(rangeMs / DAY_MS / Math.min(120, Math.floor(timelineWidthPx / 96)));
    for (let ms = rangeStartMs; scaleX(ms) + 88 <= timelineWidthPx; ms += step * DAY_MS) {
      ticks.push({ left: scaleX(ms), date: new Date(ms).toISOString().split("T")[0] });
    }
    return {
      invalid: invalid || brokenLinks, ticks,
      displayRows: rows,
      timelineWidth: timelineWidthPx,
      barLayouts: layouts,
      todayX: tX,
      contentHeight: contentH,
    };
  }, [tasks, viewMode, rowHeight, groupRowHeight, now]);

  const headerHeight = rowHeight;
  const svgHeight = contentHeight;

  const depPaths = useMemo(() => {
    if (!showDependencies) return [] as { d: string; key: string }[];
    const out: { d: string; key: string }[] = [];
    for (const r of displayRows) {
      if (r.kind !== "task") continue;
      const t = r.task;
      if (!t.dependencies?.length) continue;
      const to = barLayouts.get(t.id);
      if (!to) continue;
      for (const depId of t.dependencies) {
        const from = barLayouts.get(depId);
        if (!from) continue;
        const x1 = from.endX;
        const y1 = from.centerY;
        const x2 = to.startX;
        const y2 = to.centerY;
        const mid = x1 + Math.max(16, (x2 - x1) * 0.35);
        const d = `M ${x1} ${y1} L ${mid} ${y1} L ${mid} ${y2} L ${x2 - 4} ${y2}`;
        out.push({ d, key: `${depId}->${t.id}` });
      }
    }
    return out;
  }, [showDependencies, displayRows, barLayouts]);

  if (invalid) return <p role="alert">{en ? "Invalid schedule." : "Planning invalide."}</p>;
  if (!displayRows.length) return <p role="status">{en ? "No tasks" : "Aucune tâche"}</p>;

  return (
    <div
      style={{
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius)",
        background: "var(--bpm-surface)",
        color: "var(--bpm-text-primary)",
        overflow: "hidden",
      }}
    >
      <div tabIndex={0} role="region" aria-label="Gantt" style={{ containerType: "inline-size", overflowX: "auto", overflowY: "hidden" }}>
        <div style={{ display: "flex", width: "max-content", minWidth: "100%" }}>
          <div
            style={{
              flex: `0 0 ${labelColWidth}`, minWidth: 0,
              position: "sticky", left: 0, zIndex: 3,
              borderRight: "1px solid var(--bpm-border)",
              background: "var(--bpm-bg-secondary, var(--bpm-surface))",
            }}
          >
            <div
              style={{
                height: headerHeight, boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                paddingLeft: 10,
                fontSize: 11,
                fontWeight: 600,
                color: "var(--bpm-text-secondary)",
                borderBottom: "1px solid var(--bpm-border)",
              }}
            >
              {en ? "Task" : "Tâche"}
            </div>
            {displayRows.map((r, i) =>
              r.kind === "group" ? (
                <div
                  key={`g-${r.label}-${i}`}
                  style={{
                    height: groupRowHeight,
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: 8,
                    fontSize: 10,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    color: "var(--bpm-text-secondary)",
                    background: "color-mix(in srgb, var(--bpm-accent) 8%, var(--bpm-surface))",
                    borderBottom: "1px solid var(--bpm-border)",
                    boxSizing: "border-box",
                  }}
                >
                  {r.label}
                </div>
              ) : (
                <button
                  type="button"
                  key={r.task.id}
                  aria-label={describe(r.task)}
                  title={describe(r.task)}
                  onClick={event => {
                    const region = event.currentTarget.closest<HTMLElement>('[role="region"]');
                    const label = event.currentTarget.parentElement;
                    const layout = barLayouts.get(r.task.id);
                    if (region && label && layout) {
                      const visible = region.clientWidth - label.offsetWidth;
                      region.scrollLeft = layout.left - Math.max(12, (visible - layout.width) / 2);
                    }
                    onTaskClick(r.task);
                  }}
                  style={{
                    boxSizing: "border-box", width: "100%", justifyContent: "flex-start", background: "transparent",
                    border: 0, color: "inherit", cursor: "pointer", borderRadius: 0, outlineOffset: -3,
                    height: rowHeight,
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: 10,
                    paddingRight: 8,
                    fontSize: 12,
                    borderBottom: "1px solid var(--bpm-border)",
                  }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {r.task.label}
                  </span>
                </button>
              ),
            )}
          </div>

          <div
            style={{
              position: "relative",
              flex: "1 0 auto",
              width: timelineWidth,
              minHeight: headerHeight + svgHeight,
            }}
          >
            <div
              style={{
                height: headerHeight, boxSizing: "border-box",
                borderBottom: "1px solid var(--bpm-border)",
                background: "var(--bpm-bg-secondary, var(--bpm-surface))",
                fontSize: 10,
                color: "var(--bpm-text-secondary)",
                display: "flex",
                alignItems: "center",
                paddingLeft: 8,
              }}
            >
              {ticks.map(({ left, date }) => (
                <time dateTime={date} key={date} style={{ position: "absolute", left: left + 6, fontSize: 12, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{date}</time>
              ))}
            </div>

            <div style={{ position: "relative", width: timelineWidth, minHeight: svgHeight }}>
              {ticks.map(({ left, date }) => (
                <div aria-hidden key={date} style={{ position: "absolute", left, insetBlock: 0, borderLeft: "1px solid var(--bpm-border)" }} />
              ))}
              {showDependencies && depPaths.length > 0 && (
                <svg
                  width={timelineWidth}
                  height={svgHeight}
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    pointerEvents: "none",
                    overflow: "visible",
                  }}
                  aria-hidden
                >
                  <defs>
                    <marker
                      id={arrowMarkerId}
                      markerWidth="8"
                      markerHeight="8"
                      refX="6"
                      refY="4"
                      orient="auto"
                      markerUnits="strokeWidth"
                    >
                      <path d="M0,0 L0,8 L8,4 z" fill="var(--bpm-border)" />
                    </marker>
                  </defs>
                  {depPaths.map((p) => (
                    <path
                      key={p.key}
                      d={p.d}
                      fill="none"
                      stroke="var(--bpm-border)"
                      strokeWidth={1.5}
                      markerEnd={`url(#${arrowMarkerId})`}
                    />
                  ))}
                </svg>
              )}

              {todayLine && todayX !== null && (
                <div
                  style={{
                    position: "absolute",
                    left: todayX,
                    top: 0,
                    width: 2,
                    height: svgHeight,
                    background: "var(--bpm-accent)",
                    opacity: 0.85,
                    pointerEvents: "none",
                    zIndex: 2,
                  }}
                />
              )}

              {displayRows.map((r, i) => {
                if (r.kind !== "task") return null;
                const t = r.task;
                const layout = barLayouts.get(t.id);
                if (!layout) return null;
                const pct = t.progress;
                const bg = t.color ?? "var(--bpm-accent)";
                let yOffset = 0;
                for (let j = 0; j < i; j++) {
                  const row = displayRows[j];
                  yOffset += row.kind === "group" ? groupRowHeight : rowHeight;
                }
                return (
                  <div
                    key={t.id}
                    style={{
                      position: "absolute",
                      left: layout.left,
                      top: yOffset + (rowHeight - barHeight) / 2,
                      width: layout.width,
                      height: barHeight,
                      borderRadius: "var(--bpm-radius-sm)",
                      background: "color-mix(in srgb, var(--bpm-border) 35%, var(--bpm-surface))",
                      border: "1px solid var(--bpm-border)",
                      cursor: "pointer",
                      boxSizing: "border-box",
                      overflow: "hidden",
                      zIndex: 1,
                    }}
                    aria-hidden
                    title={describe(t)}
                    onClick={() => onTaskClick(t)}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: pct === undefined ? "100%" : `${pct}%`,
                        background: pct === undefined
                          ? "repeating-linear-gradient(45deg, transparent 0 4px, var(--bpm-border) 4px 6px)" : bg,
                        transition: "width 0.2s ease",
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

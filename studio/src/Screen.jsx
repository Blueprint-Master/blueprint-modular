import React from "react";
import { bpm } from "@blueprint-modular/core";
import { renderNode } from "./declarative.jsx";
import EditableBlock from "../components/local/EditableBlock.jsx";
import { box, copy, heading, button, keyed } from "./ui.jsx";
import { dataset, format, summary } from "./model.js";

export function palette(spec) {
  const p = spec.theme[spec.theme.mode];
  return {
    "--paper": p.paper,
    "--surface": p.surface,
    "--ink": p.text,
    "--muted": p.muted,
    "--line": p.border,
    "--accent": p.accent,
    "--tint": p.tint,
    "--on-accent": p.onAccent,
    colorScheme: spec.theme.mode,
  };
}
function metricLabel(block, data) {
  return (
    block.label + " · " + data.fields.find((f) => f.key === data.valueKey).label
  );
}
function periodLabel(data, row) {
  const value = row?.[data.periodKey];
  if (/^\d{4}-\d{2}-\d{2}$/.test(value))
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(new Date(value + "T12:00:00Z"));
  return value || "—";
}
function chart(block, data) {
  if (
    data.rows.length < 2 ||
    data.rows.some((row) => !Number.isFinite(row[data.valueKey]))
  )
    return box(
      "empty-chart",
      copy(
        "La courbe apparaîtra lorsque chaque période aura une valeur.",
        "muted",
      ),
    );
  const points = data.rows.map((row, i) => ({ x: i, y: row[data.valueKey] }));
  const draw = bpm[block.component.slice(4)];
  return box(
    "figure",
    <>
      {box(
        "plot",
        draw({ data: points, width: 600, height: 132, color: "var(--accent)" }),
      )}
      {box(
        "axis",
        <>
          {copy(periodLabel(data, data.rows[0]))}
          {copy(
            periodLabel(
              data,
              data.rows[Math.floor((data.rows.length - 1) / 2)],
            ),
          )}
          {copy(periodLabel(data, data.rows.at(-1)))}
        </>,
      )}
      {copy(
        "Échelle · " +
          format(data, summary(data, "min")) +
          " à " +
          format(data, summary(data, "max")),
        "legend",
      )}
    </>,
  );
}
function content(block, screen, data, spec) {
  if (block.node) return renderNode(block.node, spec, data);
  const type = block.component;
  if (type === "bpm.metric" || type === "bpm.labelValue") {
    const props = {
      label: metricLabel(block, data),
      value: format(data, summary(data, block.operation)),
    };
    return type === "bpm.metric"
      ? bpm.metric({
          ...props,
          border: false,
          compact: screen.density === "compact",
          trackContext: false,
        })
      : bpm.labelValue({
          ...props,
          orientation: "vertical",
          valueStyle: "bold",
        });
  }
  if (type === "bpm.lineChart" || type === "bpm.areaChart")
    return chart(block, data);
  if (type === "bpm.table" || type === "bpm.grid") {
    const rows = data.rows.slice(-screen.rowLimit);
    if (!rows.length)
      return copy("Ajoutez une première observation dans Données.", "muted");
    const val = (field, row) =>
      row[field.key] == null
        ? "—"
        : field.key === data.valueKey
          ? format(data, row[field.key])
          : String(row[field.key]);
    const details =
      type === "bpm.table"
        ? bpm.table({
            columns: data.fields.map((f) => ({
              key: f.key,
              label: f.label,
              align: f.type === "number" ? "right" : "left",
              render: (_, row) => val(f, row),
            })),
            data: rows,
            density: screen.density === "compact" ? "compact" : "normal",
            minWidth: 200,
            trackContext: false,
          })
        : bpm.grid({
            cols: 1,
            gap: 8,
            children: keyed(rows, (row) =>
              box(
                "record",
                keyed(data.fields, (f) =>
                  bpm.labelValue({ label: f.label, value: val(f, row) }),
                ),
              ),
            ),
          });
    return (
      <>
        {details}
        {copy(
          rows.length + " observations affichées sur " + data.rows.length,
          "legend",
        )}
      </>
    );
  }
  const first = summary(data, "first"),
    last = summary(data, "last");
  const sentence =
    Number.isFinite(first) && Number.isFinite(last)
      ? "Entre " +
        periodLabel(data, data.rows[0]) +
        " et " +
        periodLabel(data, data.rows.at(-1)) +
        ", la valeur passe de " +
        format(data, first) +
        " à " +
        format(data, last) +
        "."
      : "La lecture de la période sera disponible après la saisie des observations.";
  return type === "bpm.markdown"
    ? bpm.markdown({ text: sentence })
    : copy(sentence, "narrative");
}
export function Screen({ spec, screen, editing = false, change, onMove }) {
  const d = dataset(spec);
  const [opened, setOpened] = React.useState(null);
  return box(
    "screen density-" +
      screen.density +
      (screen.columns === 1 ? " narrow-screen" : ""),
    <>
      {box(
        "sheet-head",
        <>
          {copy(
            d.kind === "observed"
              ? "SÉRIE HISTORIQUE"
              : d.kind === "entered"
                ? "DONNÉES SAISIES"
                : "MODÈLE À RENSEIGNER",
            "eyebrow",
          )}
          {heading(3, d.title, "sheet-title")}
          {copy(d.source, "source-caption")}
        </>,
      )}
      {bpm.grid({
        cols: screen.columns,
        gap: screen.gap,
        className: "sheet-grid",
        children: screen.blocks.map((block, i) => {
          const metric = ["bpm.metric", "bpm.labelValue"].includes(
            block.component,
          );
          return (
            <EditableBlock
              key={block.id}
              index={i}
              active={editing}
              onMove={onMove}
              style={{
                gridColumn: "span " + Math.min(screen.columns, block.span),
              }}
            >
              {box(
                "sheet-block" +
                  (block.focal ? " focal" : "") +
                  (metric ? " metric-block" : ""),
                <>
                  {editing &&
                    box(
                      "edit-line",
                      <>
                        {copy("Bloc " + (i + 1), "legend")}
                        {button(
                          opened === block.id ? "Fermer" : "Modifier",
                          () =>
                            setOpened(opened === block.id ? null : block.id),
                          "ghost",
                          {
                            size: "sm",
                            icon: "edit",
                            "aria-label": "Modifier " + block.label,
                          },
                        )}
                      </>,
                    )}
                  {!metric && heading(3, block.label, "block-title")}
                  {content(block, screen, d, spec)}
                  {editing &&
                    opened === block.id &&
                    box(
                      "edit-tools",
                      <>
                        {bpm.selectbox({
                          label: "Représentation",
                          value: block.component,
                          options: spec.roles[block.role],
                          onChange: (v) =>
                            change((s) => {
                              s.blocks[i].component = v;
                              delete s.blocks[i].node;
                            }),
                        })}
                        {box(
                          "wrap",
                          <>
                            {button(
                              "Monter",
                              () => onMove(i, i - 1),
                              "secondary",
                              { size: "sm", disabled: i === 0 },
                            )}
                            {button(
                              "Descendre",
                              () => onMove(i, i + 1),
                              "secondary",
                              {
                                size: "sm",
                                disabled: i === screen.blocks.length - 1,
                              },
                            )}
                            {button(
                              block.focal ? "Retirer l’accent" : "Accentuer",
                              () =>
                                change((s) => {
                                  s.blocks[i].focal = !s.blocks[i].focal;
                                }),
                              "secondary",
                              { size: "sm" },
                            )}
                          </>,
                        )}
                      </>,
                    )}
                </>,
                {
                  "--block-ink": spec.theme[spec.theme.mode][screen.ink],
                  "--block-pad": screen.padding + "px",
                },
              )}
            </EditableBlock>
          );
        }),
      })}
    </>,
    palette(spec),
  );
}

export function Blueprint({ screen }) {
  return box(
    "blueprint",
    box(
      "blueprint-page",
      bpm.grid({
        cols: screen.columns,
        gap: 3,
        children: keyed(screen.blocks, (b) =>
          box("wire wire-" + b.role + (b.focal ? " wire-focus" : ""), "", {
            gridColumn: "span " + Math.min(b.span, screen.columns),
          }),
        ),
      }),
    ),
  );
}

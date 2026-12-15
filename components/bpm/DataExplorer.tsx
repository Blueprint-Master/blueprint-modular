"use client";

import React from "react";
import { useBpmLocale } from "./i18n";
import {
  DataExplorerClassic,
  type DataExplorerClassicProps,
  type ColumnDef,
} from "./DataExplorerClassic";
import {
  DataExplorerAnalytics,
  type DataExplorerAnalyticsProps,
} from "./DataExplorerAnalytics";

export type { ColumnDef };
export type { DataExplorerClassicProps };
export type {
  ExplorerAnalyticsColumn,
  DataExplorerAnalyticsProps,
} from "./DataExplorerAnalytics";

/**
 * @component bpm.dataExplorer
 * @description Explorateur de données unifié (classique ou analytics).
 */
export type DataExplorerProps =
  | DataExplorerClassicProps
  | DataExplorerAnalyticsProps;

/**
 * @component bpm.dataExplorer
 * @description Explorateur de données unifié supportant le mode classique (table) ou analytics (filtres + graphiques).
 * @example
 * bpm.dataExplorer({ mode: "analytics", data: [{ mois: "Mai", ventes: 25 }], columns: [{ key: "mois", label: "Mois", type: "string" }, { key: "ventes", label: "Ventes", type: "number" }], chartConfig: { type: "bar", xKey: "mois", yKey: "ventes" } })
 *
 * @param {object} props
 * @param {"classic"|"analytics"} [props.mode] - Mode d'affichage. Optionnel (défaut: classic).
 * @param {Record<string, unknown>[]} props.data - Données à explorer. Obligatoire.
 * @param {ColumnDef[]|ExplorerAnalyticsColumn[]} props.columns - Colonnes requises en mode analytics, déduites des données en mode classique.
 *
 * @associated bpm.table, bpm.filterPanel, bpm.barChart
 * @parent bpm.page, bpm.pageLayout, bpm.card
 * @forbidden Petite liste statique — utiliser bpm.table
 */
export function DataExplorer(props: DataExplorerProps) {
  const en = useBpmLocale() === "en";
  if (
    !Array.isArray(props.data) ||
    props.data.some(
      (row) => !row || typeof row !== "object" || Array.isArray(row),
    )
  ) {
    return (
      <p role="alert">
        {en ? "Expected a list of rows." : "Une liste de lignes est attendue."}
      </p>
    );
  }
  if (
    props.mode !== undefined &&
    props.mode !== "classic" &&
    props.mode !== "analytics"
  ) {
    return (
      <p role="alert">
        {en ? "Unknown display mode." : "Mode d’affichage inconnu."}
      </p>
    );
  }
  const { columns } = props;
  if (
    (props.mode === "analytics" || columns !== undefined) &&
    (!Array.isArray(columns) ||
      (props.mode === "analytics" && !columns.length) ||
      columns.some(
        (c) =>
          !c ||
          typeof c.key !== "string" ||
          !c.key.trim() ||
          typeof c.label !== "string" ||
          (props.mode === "analytics" &&
            !["string", "number", "date", "enum"].includes(c.type ?? "")),
      ) ||
      new Set(columns.map((c) => c.key)).size !== columns.length)
  ) {
    return (
      <p role="alert">
        {en
          ? "Check column names, keys and types."
          : "Vérifiez les libellés, clés et types des colonnes."}
      </p>
    );
  }
  if (props.mode !== "analytics" && props.pageSize !== undefined &&
      (!Number.isSafeInteger(props.pageSize) || props.pageSize < 1)) {
    return <p role="alert">{en ? "Invalid page size." : "Taille de page incorrecte."}</p>;
  }
  if (props.mode === "analytics") {
    const { mode: _m, ...rest } = props;
    return <DataExplorerAnalytics {...rest} />;
  }
  return <DataExplorerClassic {...props} />;
}

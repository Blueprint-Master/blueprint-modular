"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Table } from "./Table";
import type { TableColumn } from "./Table";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { Input } from "./Input";
import { Selectbox } from "./Selectbox";
import { Textarea } from "./Textarea";
import { Badge } from "./Badge";
import { NumberInput } from "./NumberInput";
import { DateInput } from "./DateInput";
import { Toggle } from "./Toggle";
import { Spinner } from "./Spinner";
import { Pagination } from "./Pagination";
import { useBpmLocale } from "./i18n";

const PAGE_SIZE = 20;

const STRINGS = {
  fr: {
    yes: "Oui",
    no: "Non",
    searchPlaceholder: "Rechercher...",
    new: "Nouveau",
    choosePrefix: "Choisir",
    detail: "Détail",
    edit: "Modifier",
    cancel: "Annuler",
    saving: "Enregistrement…",
    save: "Enregistrer",
    delete: "Supprimer",
    confirmDeleteTitle: "Confirmer la suppression",
    confirmDeleteMessage: "Êtes-vous sûr de vouloir supprimer cet élément ?",
    deleting: "Suppression…",
    page: "Page",
  },
  en: {
    yes: "Yes",
    no: "No",
    searchPlaceholder: "Search...",
    new: "New",
    choosePrefix: "Choose",
    detail: "Detail",
    edit: "Edit",
    cancel: "Cancel",
    saving: "Saving…",
    save: "Save",
    delete: "Delete",
    confirmDeleteTitle: "Confirm deletion",
    confirmDeleteMessage: "Are you sure you want to delete this item?",
    deleting: "Deleting…",
    page: "Page",
  },
} as const;

export interface CrudColumn {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "badge" | "boolean";
  sortable?: boolean;
}

export interface CrudField {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "textarea" | "boolean";
  required?: boolean;
  options?: { value: string; label: string }[];
}

/**
 * Page CRUD générique : table + filtres + modal de création/édition/détail.
 * Le mode historique `remote` utilise un endpoint REST ; le mode `local`
 * modifie seulement les lignes en mémoire et ne déclenche aucune requête.
 */
export interface CrudPageProps {
  title: string;
  /** URL REST requise en mode `remote`; ignorée en mode `local`. */
  endpoint?: string;
  columns: CrudColumn[];
  fields: CrudField[];
  domain?: string;
  semantic?: string;
  /** Champ utilisé comme identifiant pour GET/PUT/DELETE (défaut: "id"). */
  idKey?: string;
  /** Mode historique distant ou brouillon local sans requête réseau. */
  mode?: "remote" | "local";
  /** Lignes initiales du brouillon local. Elles ne sont ni sauvegardées ni synchronisées. */
  initialData?: Record<string, unknown>[];
  /** Informe l'appelant après une mutation locale, sans promettre de persistance. */
  onDataChange?: (rows: Record<string, unknown>[]) => void;
}

function formatCellValue(
  value: unknown,
  type: string | undefined,
  labels: { yes: string; no: string }
): React.ReactNode {
  if (value == null) return "";
  if (type === "boolean") return value ? labels.yes : labels.no;
  if (type === "date" && (value instanceof Date || typeof value === "string")) {
    const d = typeof value === "string" ? new Date(value) : value;
    return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString("fr-FR");
  }
  return String(value);
}

/**
 * @component bpm.crudPage
 * @description Page CRUD complète avec table paginée, recherche et modales. `mode: "local"` fournit un brouillon éphémère sans appel API ; `remote` conserve les appels REST historiques.
 * @example
 * bpm.crud({ title: "Clients", endpoint: "/api/clients", columns: [{ key: "name", label: "Nom", sortable: true }, { key: "city", label: "Ville" }], fields: [{ key: "name", label: "Nom", type: "text", required: true }, { key: "city", label: "Ville", type: "text" }] })
 *
 * @param {object} props
 * @param {string} props.title - Titre de la page. Obligatoire.
 * @param {string} [props.endpoint] - URL de l'API CRUD. Requise seulement en mode remote.
 * @param {CrudColumn[]} props.columns - Colonnes du tableau {key, label, type?, sortable?}. Obligatoire.
 * @param {CrudField[]} props.fields - Champs du formulaire {key, label, type, required?, options?}. Obligatoire.
 * @param {string} [props.domain] - Domaine métier. Optionnel.
 * @param {string} [props.semantic] - Sémantique du contenu. Optionnel.
 * @param {string} [props.idKey="id"] - Clé d'identifiant pour les opérations. Optionnel.
 * @param {"remote"|"local"} [props.mode="remote"] - Mode distant historique ou brouillon local éphémère.
 * @param {object[]} [props.initialData=[]] - Lignes initiales du mode local, ni sauvegardées ni synchronisées.
 * @param {function} [props.onDataChange] - Callback des mutations locales ; ne promet aucune persistance.
 *
 * @associated bpm.table, bpm.modal, bpm.form
 * @parent bpm.page, bpm.pageLayout
 * @forbidden aucun
 */
export function CrudPage({
  title,
  endpoint,
  columns,
  fields,
  idKey = "id",
  mode = "remote",
  initialData = [],
  onDataChange,
}: CrudPageProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const [data, setData] = useState<Record<string, unknown>[]>(() =>
    mode === "local" ? initialData.map((row) => ({ ...row })) : []
  );
  const [loading, setLoading] = useState(mode !== "local");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "detail" | null>(null);
  const [selectedRow, setSelectedRow] = useState<Record<string, unknown> | null>(null);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Record<string, unknown> | null>(null);
  const nextLocalId = React.useRef(initialData.length + 1);

  const fetchData = useCallback(async () => {
    if (mode === "local") {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (!endpoint) throw new Error("Missing CRUD endpoint");
      const res = await fetch(endpoint, { credentials: "include" });
      const raw = await res.json().catch(() => []);
      const list = Array.isArray(raw) ? raw : (raw?.items ?? raw?.data ?? []);
      setData(Array.isArray(list) ? list : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint, mode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredData = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.trim().toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const v = row[col.key];
        return String(v ?? "").toLowerCase().includes(q);
      })
    );
  }, [data, search, columns]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageData = useMemo(
    () => filteredData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filteredData, currentPage]
  );

  const tableColumns: TableColumn[] = useMemo(
    () =>
      columns.map((col) => ({
        key: col.key,
        label: col.label,
        align: col.type === "number" ? "right" : "left",
        render: (value: unknown, row: Record<string, unknown>) => {
          if (col.type === "badge") {
            return <Badge variant="default">{formatCellValue(value, col.type, t)}</Badge>;
          }
          if (col.type === "boolean") {
            return <Badge variant={value ? "success" : "default"}>{value ? t.yes : t.no}</Badge>;
          }
          return formatCellValue(value, col.type, t);
        },
      })),
    [columns, t]
  );

  const openCreate = () => {
    setFormValues({});
    setSelectedRow(null);
    setModalMode("create");
  };

  const openEdit = (row: Record<string, unknown>) => {
    setSelectedRow(row);
    setFormValues({ ...row });
    setModalMode("edit");
  };

  const openDetail = (row: Record<string, unknown>) => {
    setSelectedRow(row);
    setFormValues({ ...row });
    setModalMode("detail");
  };

  const handleRowClick = (row: Record<string, unknown>) => {
    openEdit(row);
  };

  const canSave = fields.every((field) => {
    if (!field.required) return true;
    const value = formValues[field.key];
    return value !== null && value !== undefined &&
      (typeof value !== "string" || value.trim().length > 0);
  });

  const handleSubmit = async () => {
    if (!canSave) return;
    const id = selectedRow?.[idKey];
    if (mode === "local") {
      const next = id == null
        ? [...data, { ...formValues, [idKey]: `local-${nextLocalId.current++}` }]
        : data.map((row) => row[idKey] === id ? { ...row, ...formValues, [idKey]: id } : row);
      setData(next);
      onDataChange?.(next);
      setModalMode(null);
      setSelectedRow(null);
      return;
    }
    if (!endpoint) return;
    const url = id != null ? `${endpoint.replace(/\/$/, "")}/${encodeURIComponent(String(id))}` : endpoint.replace(/\/$/, "");
    const method = id != null ? "PUT" : "POST";
    setSaving(true);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formValues),
      });
      if (res.ok) {
        setModalMode(null);
        setSelectedRow(null);
        fetchData();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: Record<string, unknown>) => {
    const id = row[idKey];
    if (id == null) return;
    if (mode === "local") {
      const next = data.filter((item) => item[idKey] !== id);
      setData(next);
      onDataChange?.(next);
      setDeleteConfirm(null);
      setModalMode(null);
      setSelectedRow(null);
      return;
    }
    if (!endpoint) return;
    setSaving(true);
    try {
      const res = await fetch(`${endpoint.replace(/\/$/, "")}/${encodeURIComponent(String(id))}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setDeleteConfirm(null);
        setModalMode(null);
        fetchData();
      }
    } finally {
      setSaving(false);
    }
  };

  const renderField = (field: CrudField) => {
    const value = formValues[field.key];
    const common = {
      label: field.label,
      disabled: modalMode === "detail",
    };
    switch (field.type) {
      case "number":
        return (
          <NumberInput
            key={field.key}
            {...common}
            value={typeof value === "number" ? value : value != null ? Number(value) : null}
            onChange={(v) => setFormValues((prev) => ({ ...prev, [field.key]: v }))}
          />
        );
      case "date":
        return (
          <DateInput
            key={field.key}
            {...common}
            value={value instanceof Date ? value : value != null ? String(value) : null}
            onChange={(v) => setFormValues((prev) => ({ ...prev, [field.key]: v }))}
          />
        );
      case "select":
        return (
          <Selectbox
            key={field.key}
            {...common}
            options={field.options ?? []}
            value={value != null ? String(value) : null}
            onChange={(v) => setFormValues((prev) => ({ ...prev, [field.key]: v }))}
            placeholder={`${t.choosePrefix} ${field.label}...`}
          />
        );
      case "textarea":
        return (
          <Textarea
            key={field.key}
            {...common}
            value={value != null ? String(value) : ""}
            onChange={(v) => setFormValues((prev) => ({ ...prev, [field.key]: v }))}
          />
        );
      case "boolean":
        return (
          <Toggle
            key={field.key}
            {...common}
            value={value === true || value === "true"}
            onChange={(v) => setFormValues((prev) => ({ ...prev, [field.key]: v }))}
          />
        );
      default:
        return (
          <Input
            key={field.key}
            {...common}
            type={field.type === "text" ? "text" : "text"}
            value={value != null ? String(value) : ""}
            onChange={(v) => setFormValues((prev) => ({ ...prev, [field.key]: v }))}
          />
        );
    }
  };

  const isDetail = modalMode === "detail";
  const isForm = modalMode === "create" || modalMode === "edit";

  return (
    <div className="bpm-crud-page" data-crud-mode={mode} style={{ padding: 16 }}>
      {mode === "local" && (
        <p role="status" style={{ color: "var(--bpm-text-secondary)", margin: "0 0 12px" }}>
          {bpmLocale === "fr"
            ? "Brouillon local · modifications temporaires dans cette vue"
            : "Local draft · temporary changes in this view"}
        </p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
        <h1 className="text-xl font-bold" style={{ color: "var(--bpm-text-primary)", margin: 0 }}>
          {title}
        </h1>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <Input
            type="search"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={setSearch}
            style={{ minHeight: 40, height: 40, boxSizing: "border-box" }}
          />
          <Button variant="primary" size="small" onClick={openCreate} className="!min-h-[40px] !h-[40px]">
            {t.new}
          </Button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 48 }}>
          <Spinner size="medium" />
        </div>
      ) : (
        <>
          <Table
            columns={tableColumns}
            data={pageData}
            onRowClick={handleRowClick}
            keyColumn={idKey}
            hover
          />
          {filteredData.length > PAGE_SIZE && (
            <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
                pageSize={PAGE_SIZE}
                totalItems={filteredData.length}
                label={`${t.page} ${currentPage} / ${totalPages}`}
              />
            </div>
          )}
        </>
      )}

      {/* Modal création / édition / détail */}
      <Modal
        isOpen={isForm || isDetail}
        onClose={() => { setModalMode(null); setSelectedRow(null); setDeleteConfirm(null); }}
        title={isDetail ? t.detail : selectedRow ? t.edit : t.new}
        size="medium"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {fields.map(renderField)}
          {!isDetail && (
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
              <Button variant="secondary" size="small" onClick={() => setModalMode(null)}>
                {t.cancel}
              </Button>
              <Button variant="primary" size="small" onClick={handleSubmit} disabled={saving || !canSave}>
                {saving ? t.saving : t.save}
              </Button>
              {selectedRow && (
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => setDeleteConfirm(selectedRow)}
                  disabled={saving}
                  className="ml-auto"
                >
                  {t.delete}
                </Button>
              )}
            </div>
          )}
        </div>
      </Modal>

      {/* Modal confirmation suppression */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title={t.confirmDeleteTitle}
        size="small"
      >
        <p style={{ color: "var(--bpm-text-secondary)", margin: "0 0 16px 0" }}>
          {t.confirmDeleteMessage}
        </p>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button variant="secondary" size="small" onClick={() => setDeleteConfirm(null)}>
            {t.cancel}
          </Button>
          <Button
            variant="primary"
            size="small"
            onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
            disabled={saving}
          >
            {saving ? t.deleting : t.delete}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

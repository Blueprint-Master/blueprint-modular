"use client";

import { useState } from "react";
import { useModuleRead } from "@/hooks/useModuleRead";
import { z } from "zod";
import Link from "@/components/site/LocalLink";
import { useRouter } from "next/navigation";
import { Table, Spinner, EmptyState, Button, Selectbox } from "@/components/bpm";
import { ModulePageHeader } from "@/components/site/ModulePageHeader";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { STR } from "./strings";

// These are the fields displayed or sent back by the list. Ignore article bodies.
const articleRows = z.array(z.object({
  id: z.string().regex(/^[a-zA-Z0-9_-]+$/),
  title: z.string().refine(value => value.trim().length > 0),
  revision: z.number().int().min(0).max(2147483647),
  archived: z.boolean(),
  publishedAt: z.string().datetime({ offset: true }).nullable(),
})).refine(rows => new Set(rows.map(row => row.id)).size === rows.length);

export default function NewsletterPage() {
  const router = useRouter();
  const { locale } = useI18n();
  const str = STR[locale];
  const [archivedFilter, setArchivedFilter] = useState("");
  const [archivingId, setArchivingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { state, reload } = useModuleRead(
    "/api/newsletter/articles" + (archivedFilter ? `?archived=${archivedFilter}` : ""),
    articleRows,
  );
  const articles = state.status === "ready" ? state.data : [];

  const handleArchive = async (id: string, currentArchived: boolean, revision: number) => {
    if (archivingId || deletingId) return;
    setError("");
    setArchivingId(id);
    try {
      const res = await fetch(`/api/newsletter/articles/${id}/archive`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: !currentArchived, revision }),
        credentials: "include",
      });
      if (!res.ok) {
        const message = (await res.json().catch(() => null))?.error;
        setError(typeof message === "string" && message.trim() ? message : str.saveError);
      }
    } catch {
      setError(str.networkError);
    } finally {
      reload();
      setArchivingId(null);
    }
  };

  const handleDelete = async (id: string, title: string, revision: number) => {
    if (archivingId || deletingId) return;
    if (!confirm(str.deleteConfirm(title))) return;
    setError("");
    setDeletingId(id);
    try {
      const res = await fetch(`/api/newsletter/articles/${id}?revision=${revision}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) {
        const message = (await res.json().catch(() => null))?.error;
        setError(typeof message === "string" && message.trim() ? message : str.saveError);
      }
    } catch {
      setError(str.networkError);
    } finally {
      reload();
      setDeletingId(null);
    }
  };

  const columns = [
    { key: "title", label: str.colTitle },
    {
      key: "publishedAt",
      label: str.colPublishedAt,
      render: (d: unknown) => {
        if (!d) return str.noPublicationDate;
        try {
          return (
            <>
              <span className="md:hidden">{str.colPublishedAt} · </span>
              {new Date(String(d)).toLocaleDateString(str.dateLocale, { dateStyle: "short" })}
            </>
          );
        } catch {
          return String(d);
        }
      },
    },
    {
      key: "archived",
      label: str.colStatus,
      render: (val: unknown) => {
        const archived = val === true;
        return (
          <span
            className="rounded px-2 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: archived ? "var(--bpm-text-secondary)" : "var(--bpm-accent-mint)",
              color: archived ? "var(--bpm-bg-primary)" : "#10281f",
            }}
          >
            {archived ? str.statusArchived : str.statusActive}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: str.colActions,
      render: (_: unknown, row: Record<string, unknown>) => {
        const id = row.id as string;
        const title = row.title as string;
        const archived = row.archived === true;
        const isArchiving = archivingId === id;
        const isDeleting = deletingId === id;
        return (
          <span className="grid grid-cols-2 gap-2 md:flex md:items-center md:flex-wrap max-md:[&_button]:!min-h-11" onClick={(e) => e.stopPropagation()}>
            <Button size="small" variant="secondary" onClick={() => router.push(`/modules/newsletter/${id}`)}>
              {str.actionView}
            </Button>
            <Button size="small" variant="secondary" onClick={() => router.push(`/modules/newsletter/${id}/edit`)}>
              {str.actionEdit}
            </Button>
            <Button
              size="small"
              variant="secondary"
              disabled={!!archivingId || !!deletingId}
              onClick={() => handleArchive(id, archived, Number(row.revision))}
            >
              {isArchiving ? str.ellipsis : archived ? str.actionUnarchive : str.actionArchive}
            </Button>
            <Button
              size="small"
              variant="secondary"
              disabled={!!archivingId || !!deletingId}
              onClick={() => handleDelete(id, title, Number(row.revision))}
            >
              {isDeleting ? str.ellipsis : str.actionDelete}
            </Button>
          </span>
        );
      },
    },
  ];

  const data = articles.map((a) => ({
    id: a.id,
    title: a.title,
    revision: a.revision,
    publishedAt: a.publishedAt,
    archived: a.archived,
  }));

  return (
    <div className="doc-page newsletter-page">
      <ModulePageHeader
        className="mb-6"
        breadcrumbCurrent={str.moduleName}
        title={str.moduleName}
        description={str.listDescription}
      />

      <div className="flex flex-wrap items-center gap-4 mb-6">
        <Link href="/modules/newsletter/parametres">
          <Button variant="secondary">{str.headerPhotoButton}</Button>
        </Link>
        <Link href="/modules/newsletter/nouveau">
          <Button variant="primary">{str.newArticleButton}</Button>
        </Link>
        <Selectbox
          options={str.filterOptions}
          value={archivedFilter}
          onChange={(v) => { setError(""); setArchivedFilter(v ?? ""); }}
          placeholder={str.filterPlaceholder}
        />
      </div>

      {error && state.status === "ready" && <p role="alert">{error}</p>}
      {state.status === "unavailable" || state.status === "forbidden" ? (
        <div role="alert">
          <p className="mb-3">{state.status === "forbidden" ? str.forbidden : str.unavailable}</p>
          <Button onClick={reload}>{str.retry}</Button>
        </div>
      ) : state.status === "signIn" ? <Link className="underline" href="/login?callbackUrl=%2Fmodules%2Fnewsletter">
        {locale === "en" ? "Sign in to manage your newsletter" : "Se connecter pour gérer sa newsletter"}
      </Link> : state.status === "loading" ? (
        <div className="flex justify-center py-12">
          <Spinner size="medium" />
        </div>
      ) : articles.length === 0 && archivedFilter ? (
        <EmptyState title={str.emptyFilter} />
      ) : articles.length === 0 ? (
        <EmptyState
          title={str.emptyTitle}
          description={<>{str.emptyBefore}<strong>{str.emptyStrongNew}</strong>{str.emptyMiddle}<strong>{str.emptyStrongHeader}</strong>{str.emptyAfter}</>}
        />
      ) : (
        <div className="max-md:[&_table]:block max-md:[&_thead]:sr-only max-md:[&_tbody]:block
          max-md:[&_tbody_tr]:grid max-md:[&_tbody_tr]:grid-cols-[minmax(0,1fr)_auto]
          max-md:[&_td:first-child]:col-span-2 max-md:[&_td:first-child]:font-semibold
          max-md:[&_td:last-child]:col-span-2 [&_td:first-child]:[overflow-wrap:anywhere]">
          <Table
            columns={columns}
            data={data}
            onRowClick={(row) => {
              const id = (row as { id?: string }).id;
              if (id) router.push(`/modules/newsletter/${id}`);
            }}
          />
        </div>
      )}

      <nav className="doc-pagination mt-8 flex flex-wrap gap-4">
        <Link href="/modules" style={{ color: "var(--bpm-accent-cyan)" }}>
          {str.backToModules}
        </Link>
        <Link href="/modules/newsletter/documentation" style={{ color: "var(--bpm-accent-cyan)" }}>
          {str.documentationLink}
        </Link>
      </nav>
    </div>
  );
}

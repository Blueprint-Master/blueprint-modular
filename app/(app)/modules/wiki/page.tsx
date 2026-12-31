"use client";

import { useState, useEffect, useRef } from "react";
import Link from "@/components/site/LocalLink";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Badge, Button } from "@/components/bpm";
import { ModulePageHeader } from "@/components/site/ModulePageHeader";
import { articleMarkdown } from "@/lib/wiki/markdown-export";
import { getGuestWikiArticles, deleteGuestArticle, type GuestWikiArticle } from "@/lib/wiki-guest";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { STR, type WikiStrings } from "./strings";

type WikiArticle = GuestWikiArticle;

function buildTree(items: WikiArticle[], parentId: string | null = null): WikiArticle[] {
  return items
    .filter((a) => a.parentId === parentId)
    .map((a) => ({ ...a, children: buildTree(items, a.id) }));
}

function getAllNodeIds(nodes: WikiArticle[]): string[] {
  return nodes.flatMap((n) => [n.id, ...getAllNodeIds(n.children ?? [])]);
}

function TreeNode({
  node,
  depth = 0,
  selectedParent,
  expandedIds,
  onToggle,
  onSelect,
  onOpenArticle,
  onAddChild,
  t,
}: {
  node: WikiArticle;
  depth?: number;
  selectedParent: string | null;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelect: (id: string | null) => void;
  onOpenArticle: (slug: string) => void;
  onAddChild: (parentId: string) => void;
  t: WikiStrings;
}) {
  const hasChildren = node.children && node.children.length > 0;
  const open = expandedIds.has(node.id);

  const handleClick = () => {
    if (hasChildren) {
      onSelect(node.id);
      onToggle(node.id);
    } else {
      onOpenArticle(node.slug);
    }
  };

  return (
    <div style={{ paddingLeft: depth * 16 }} className="flex flex-col min-w-0">
      <div className="flex items-center gap-1 group">
        <div
          className={`wiki-tree-node flex-1 min-w-0 ${selectedParent === node.id ? "active" : ""}`}
          onClick={handleClick}
          role={hasChildren ? "button" : "link"}
          aria-label={hasChildren ? t.list.sectionLabel(node.title, node.children!.length) : t.list.openArticleLabel(node.title)}
        >
          {hasChildren ? (
            <span className="wiki-tree-arrow" aria-hidden>
              {open ? (
                <svg xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 -960 960 960" width="16" fill="currentColor">
                  <path d="M480-373.85 303.85-550h352.3L480-373.85Z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 -960 960 960" width="16" fill="currentColor">
                  <path d="M410-303.85v-352.3L586.15-480 410-303.85Z" />
                </svg>
              )}
            </span>
          ) : (
            <span className="wiki-tree-doc" aria-hidden>📄</span>
          )}
          <span className="truncate">{node.title}</span>
          {hasChildren && <span className="wiki-tree-count flex-shrink-0">({node.children!.length})</span>}
        </div>
        <Link
          href={`/modules/wiki/new?parentId=${encodeURIComponent(node.id)}`}
          onClick={(e) => e.stopPropagation()}
          className="opacity-0 group-hover:opacity-100 text-sm px-1.5 py-0.5 rounded hover:bg-[var(--bpm-border)] flex-shrink-0"
          style={{ color: "var(--bpm-accent-cyan)" }}
          title={t.list.createSubArticle}
          aria-label={t.list.createSubArticle}
        >
          +
        </Link>
      </div>
      {open && hasChildren && node.children!.map((child) => (
        <TreeNode
          key={child.id}
          node={child}
          depth={depth + 1}
          selectedParent={selectedParent}
          expandedIds={expandedIds}
          onToggle={onToggle}
          onSelect={onSelect}
          onOpenArticle={onOpenArticle}
          onAddChild={onAddChild}
          t={t}
        />
      ))}
    </div>
  );
}

export default function WikiPage() {
  const router = useRouter();
  const { locale } = useI18n();
  const t = STR[locale];
  const { data: session, status: sessionStatus } = useSession();
  const [articles, setArticles] = useState<WikiArticle[]>([]);
  const [search, setSearch] = useState("");
  const [readFailed, setReadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedParent, setSelectedParent] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const expandedInitialized = useRef(false);

  // Au premier chargement, ouvrir tous les nœuds racine (sinon le clic ne peut pas les fermer)
  useEffect(() => {
    if (articles.length === 0) return;
    if (expandedInitialized.current) return;
    expandedInitialized.current = true;
    const root = buildTree(articles);
    setExpandedIds(new Set(root.map((n) => n.id)));
  }, [articles.length]);

  const openArticle = (slug: string) => router.push(`/modules/wiki/${slug}`);
  const onToggle = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const onAddChild = (parentId: string) => router.push(`/modules/wiki/new?parentId=${encodeURIComponent(parentId)}`);

  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"" | "published" | "draft">("");
  const [sortBy, setSortBy] = useState<"updatedAt" | "createdAt" | "title" | "viewCount">("updatedAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [allTags, setAllTags] = useState<{ tag: string; count: number }[]>([]);
  const [selectedSlugs, setSelectedSlugs] = useState<Set<string>>(new Set());

  const hasActiveFilters = tagFilter !== null || statusFilter !== "" || search.trim() !== "";

  const clearFilters = () => {
    setTagFilter(null);
    setStatusFilter("");
    setSearch("");
    setPage(1);
  };

  useEffect(() => {
    if (sessionStatus === "loading") return;
    const controller = new AbortController();
    const guest = !session;
    const params = new URLSearchParams({ sortBy, sortOrder, page: String(page) });
    if (guest) params.set("status", "published");
    else if (statusFilter) params.set("status", statusFilter);
    if (search) params.set("search", search);
    if (tagFilter) params.set("tag", tagFilter);
    setLoading(true);
    setReadFailed(false);
    setArticles([]);

    async function load() {
      const local = guest ? getGuestWikiArticles() : [];
      try {
        const response = await fetch(`/api/wiki?${params}`, { credentials: "include", signal: controller.signal });
        if (!response.ok) throw new Error("Wiki list unavailable");
        const rows: unknown = await response.json();
        if (!Array.isArray(rows) || !rows.every(article => article && typeof article.slug === "string" && typeof article.title === "string")) {
          throw new Error("Invalid Wiki list");
        }
        if (controller.signal.aborted) return;
        const localSlugs = new Set(local.map(article => article.slug));
        setArticles([...local, ...rows.filter(article => !localSlugs.has(article.slug))]);
      } catch {
        if (controller.signal.aborted) return;
        setArticles(local);
        setReadFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [search, tagFilter, statusFilter, sortBy, sortOrder, page, session, sessionStatus, attempt]);

  useEffect(() => {
    fetch("/api/wiki/tags", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setAllTags(Array.isArray(data) ? data : []))
      .catch(() => setAllTags([]));
  }, []);

  const toggleSelect = (slug: string) => {
    setSelectedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const [deleteError, setDeleteError] = useState("");
  const handleDelete = async (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteError("");
    if (!confirm(t.common.confirmDeleteArticle)) return;
    if (!session) {
      try { if (await deleteGuestArticle(slug)) setArticles((prev) => prev.filter((a) => a.slug !== slug)); }
      catch { setDeleteError(locale === "en" ? "Could not save the deletion." : "La suppression n’a pas pu être enregistrée."); }
      return;
    }
    const res = await fetch(`/api/wiki/${encodeURIComponent(slug)}`, { method: "DELETE", credentials: "include" });
    if (res.ok) setArticles((prev) => prev.filter((a) => a.slug !== slug));
  };

  const filteredArticles = session
    ? articles
    : search.trim() || tagFilter
      ? articles.filter((a) => {
          const matchSearch = !search.trim() || a.title.toLowerCase().includes(search.toLowerCase()) || a.slug.toLowerCase().includes(search.toLowerCase()) || (a.content && a.content.toLowerCase().includes(search.toLowerCase()));
          const matchTag = !tagFilter || (Array.isArray(a.tags) && a.tags.includes(tagFilter));
          return matchSearch && matchTag;
        })
      : articles;
  const tree = buildTree(filteredArticles);
  const displayed = filteredArticles
    .filter((a) => a.parentId === selectedParent)
    .sort((a, b) => {
      const pinnedA = (a as { pinned?: boolean }).pinned ? 1 : 0;
      const pinnedB = (b as { pinned?: boolean }).pinned ? 1 : 0;
      if (pinnedB !== pinnedA) return pinnedB - pinnedA;
      return new Date((b as { updatedAt?: string }).updatedAt ?? b.updatedAt).getTime() - new Date((a as { updatedAt?: string }).updatedAt ?? a.updatedAt).getTime();
    });
  const noResultsForFilters = hasActiveFilters && (session ? articles.length === 0 : filteredArticles.length === 0);

  const toggleSelectAllDisplayed = () => {
    const displayedSlugs = new Set(displayed.map((a) => a.slug));
    const allSelected = displayed.every((a) => selectedSlugs.has(a.slug));
    setSelectedSlugs((prev) => {
      const next = new Set(prev);
      if (allSelected) displayedSlugs.forEach((s) => next.delete(s));
      else displayedSlugs.forEach((s) => next.add(s));
      return next;
    });
  };

  const [exportError, setExportError] = useState("");
  const [exporting, setExporting] = useState(false);
  const exportSelectionZip = async () => {
    if (!selectedSlugs.size || exporting) return;
    setExportError("");
    if (selectedSlugs.size > 100) {
      setExportError(locale === "en" ? "Select up to 100 articles." : "Sélectionne jusqu’à 100 articles.");
      return;
    }
    setExporting(true);
    try {
      const local = session ? [] : getGuestWikiArticles().filter(a => selectedSlugs.has(a.slug));
      const remote = [...selectedSlugs].filter(slug => !local.some(a => a.slug === slug));
      let blob: Blob | undefined;
      if (remote.length) {
        const query = new URLSearchParams({ slugs: remote.join(",") });
        const response = await fetch("/api/wiki/export/zip?" + query);
        if (!response.ok) throw new Error("export");
        blob = await response.blob();
      }
      if (local.length) {
        const { default: JSZip } = await import("jszip");
        const zip = blob ? await JSZip.loadAsync(blob) : new JSZip();
        for (const a of local) zip.file(a.slug + ".md", articleMarkdown({ ...a, authorName: a.author?.name }));
        blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      }
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wiki-export-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setExportError(locale === "en" ? "Could not export the selection. Refresh the list or retry." : "Export impossible. Actualise la liste ou réessaie.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="wiki-page doc-page">
      {deleteError && <p role="alert">{deleteError}</p>}
      <div className="wiki-sticky-header">
        <ModulePageHeader
          wrapperId="documentation"
          modulesLabel={t.common.modules}
          breadcrumbCurrent="Wiki"
          title="Wiki"
          description={t.list.description}
          category={t.list.moduleBadge}
        />
        <div className="wiki-header">
        <h2 className="text-base font-semibold mb-0" style={{ color: "var(--bpm-text-primary)" }}>{t.list.articles}</h2>
        <Link href="/modules/wiki/new" className="btn-primary">
          {t.list.newArticle}
        </Link>
      </div>
      <div className="wiki-search flex flex-wrap items-center gap-2">
        <input
          type="search"
          placeholder={t.list.searchPlaceholder}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="flex-1 min-w-[200px]"
        />
        {session && (
          <>
            <span className="text-xs" style={{ color: "var(--bpm-text-secondary)" }}>{t.list.statusLabel}</span>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as "" | "published" | "draft"); setPage(1); }}
              className="text-sm px-2 py-1 rounded border"
              style={{ borderColor: "var(--bpm-border)", background: "var(--bpm-surface)", color: "var(--bpm-text-primary)" }}
            >
              <option value="">{t.list.statusAll}</option>
              <option value="published">{t.list.statusPublished}</option>
              <option value="draft">{t.list.statusDraft}</option>
            </select>
            <span className="text-xs" style={{ color: "var(--bpm-text-secondary)" }}>{t.list.sortLabel}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-sm px-2 py-1 rounded border"
              style={{ borderColor: "var(--bpm-border)", background: "var(--bpm-surface)", color: "var(--bpm-text-primary)" }}
            >
              <option value="updatedAt">{t.list.sortUpdatedAt}</option>
              <option value="createdAt">{t.list.sortCreatedAt}</option>
              <option value="title">{t.list.sortTitle}</option>
              <option value="viewCount">{t.list.sortViewCount}</option>
            </select>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
              className="text-sm px-2 py-1 rounded border"
              style={{ borderColor: "var(--bpm-border)", background: "var(--bpm-surface)", color: "var(--bpm-text-primary)" }}
            >
              <option value="desc">{t.list.sortDesc}</option>
              <option value="asc">{t.list.sortAsc}</option>
            </select>
          </>
        )}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1 items-center">
            <span className="text-xs" style={{ color: "var(--bpm-text-secondary)" }}>{t.list.tagLabel}</span>
            <button
              type="button"
              onClick={() => setTagFilter(null)}
              className={`text-xs px-2 py-1 rounded ${tagFilter === null ? "opacity-100 font-medium" : "opacity-70"}`}
              style={{ background: "var(--bpm-bg-secondary)", color: "var(--bpm-text-primary)" }}
            >
              {t.list.tagAll}
            </button>
            {allTags.slice(0, 12).map(({ tag }) => (
              <button
                key={tag}
                type="button"
                onClick={() => { setTagFilter(tagFilter === tag ? null : tag); setPage(1); }}
                className={`text-xs px-2 py-1 rounded ${tagFilter === tag ? "opacity-100 font-medium" : "opacity-70"}`}
                style={{
                  background: tagFilter === tag ? "var(--bpm-accent)" : "var(--bpm-bg-secondary)",
                  color: tagFilter === tag ? "var(--bpm-accent-contrast)" : "var(--bpm-text-primary)",
                }}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
        </div>
      {readFailed && (
        <div role="alert" className="flex flex-wrap items-center gap-2 py-2">
          <p>{t.list.readUnavailable}</p>
          <Button type="button" variant="outline" size="small" onClick={() => setAttempt(count => count + 1)}>
            {t.list.retry}
          </Button>
        </div>
      )}
      </div>
      <div className="wiki-body">
      {loading || sessionStatus === "loading" ? (
        <div className="wiki-loading flex flex-col gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="wiki-card flex flex-col gap-2 p-4 rounded border animate-pulse" style={{ borderColor: "var(--bpm-border)", background: "var(--bpm-bg-secondary)" }}>
              <div className="h-5 w-3/4 rounded bg-[var(--bpm-border)]" />
              <div className="h-4 w-full rounded bg-[var(--bpm-border)]" />
              <div className="h-4 w-1/2 rounded bg-[var(--bpm-border)]" />
            </div>
          ))}
        </div>
      ) : readFailed && (articles.length === 0 || noResultsForFilters) ? null : articles.length === 0 && !hasActiveFilters ? (
        <div className="wiki-empty text-center py-12">
          <p className="text-lg" style={{ color: "var(--bpm-text-primary)" }}>{t.list.emptyWiki}</p>
          <Link href="/modules/wiki/new" className="inline-block mt-4">
            <Button size="small">{t.list.createFirstArticle}</Button>
          </Link>
        </div>
      ) : noResultsForFilters ? (
        <div className="wiki-empty text-center py-12">
          <p className="text-lg" style={{ color: "var(--bpm-text-primary)" }}>{t.list.noResultsForFilters}</p>
          <Button type="button" variant="outline" size="small" onClick={clearFilters} className="mt-4">
            {t.list.clearFilters}
          </Button>
        </div>
      ) : (
        <div className="wiki-layout">
          <aside className="wiki-sidebar">
            <div
              className={`wiki-tree-node ${selectedParent === null ? "active" : ""}`}
              onClick={() => setSelectedParent(null)}
            >
              {t.list.allArticles}
            </div>
            {tree.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                selectedParent={selectedParent}
                expandedIds={expandedIds}
                onToggle={onToggle}
                onSelect={setSelectedParent}
                onOpenArticle={openArticle}
                onAddChild={onAddChild}
                t={t}
              />
            ))}
          </aside>
          <main className="wiki-content">
            {displayed.length === 0 ? (
              <p>{t.list.noArticleInSection}</p>
            ) : (
              <>
                <div className="wiki-article-list">
                {selectedSlugs.size > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mb-3 p-2 rounded border" style={{ borderColor: "var(--bpm-border)", background: "var(--bpm-bg-secondary)" }}>
                    {exportError && <p role="alert">{exportError}</p>}
                    <span className="text-sm" style={{ color: "var(--bpm-text-primary)" }}>
                      {t.list.selectedCount(selectedSlugs.size)}
                    </span>
                    <Button type="button" size="small" disabled={exporting} onClick={exportSelectionZip}>
                      {t.list.exportZip}
                    </Button>
                    <button
                      type="button"
                      className="text-sm underline"
                      style={{ color: "var(--bpm-text-secondary)" }}
                      onClick={() => setSelectedSlugs(new Set())}
                    >
                      {t.list.deselectAll}
                    </button>
                  </div>
                )}
                {displayed.map((article) => {
                  const a = article as WikiArticle & { excerpt?: string; tags?: string[]; pinned?: boolean; wordCount?: number; readingTimeMinutes?: number; viewCount?: number; lastRevisedBy?: string };
                  return (
                  <div key={article.id} className="wiki-card flex flex-col gap-2">
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex items-start gap-2 min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={selectedSlugs.has(article.slug)}
                          onChange={() => toggleSelect(article.slug)}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={t.list.selectArticleLabel(article.title)}
                          className="mt-1 flex-shrink-0"
                        />
                      <Link href={`/modules/wiki/${article.slug}`} className="min-w-0 flex-1 no-underline block" style={{ color: "inherit" }}>
                        <h3 className="flex items-center gap-2 flex-wrap">
                          {article.title}
                          {a.pinned && (
                            <span className="text-xs px-2 py-0.5 rounded" style={{ background: "var(--bpm-accent)", color: "var(--bpm-accent-contrast)" }}>{t.common.pinned}</span>
                          )}
                          {!article.isPublished ? (
                            <Badge variant="warning" className="text-xs">{t.common.draft}</Badge>
                          ) : (
                            <Badge variant="success" className="text-xs">{t.common.published}</Badge>
                          )}
                        </h3>
                        {a.excerpt && (
                          <p className="text-sm mt-1 line-clamp-2" style={{ color: "var(--bpm-text-secondary)" }}>{a.excerpt}</p>
                        )}
                        <div className="wiki-card-meta flex flex-wrap items-center gap-2 mt-1">
                          <span>{t.list.updatedOn(new Date(article.updatedAt).toLocaleDateString(t.common.locale))}</span>
                          {article.author && <span> · {article.author.name ?? ""}</span>}
                          {a.readingTimeMinutes != null && <span> · {t.common.minutesShort(a.readingTimeMinutes)}</span>}
                          {a.viewCount != null && a.viewCount > 0 && <span> · {t.list.viewCount(a.viewCount)}</span>}
                          {Array.isArray(a.tags) && a.tags.length > 0 && (
                            <span className="flex gap-1 flex-wrap">
                              {a.tags.slice(0, 5).map((t) => (
                                <span key={t} className="text-xs px-1.5 py-0.5 rounded" style={{ background: "var(--bpm-border)", color: "var(--bpm-text-secondary)" }}>{t}</span>
                              ))}
                            </span>
                          )}
                        </div>
                          </Link>
                      </div>
                      {article.canEdit && (
                        <div className="flex gap-2 flex-shrink-0 text-sm">
                          <Link
                            href={`/modules/wiki/${article.slug}/edit`}
                            onClick={(e) => e.stopPropagation()}
                            className="underline"
                            style={{ color: "var(--bpm-accent-cyan)" }}
                          >
                            {t.common.edit}
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => handleDelete(e, article.slug)}
                            className="underline"
                            style={{ color: "var(--bpm-text-secondary)" }}
                          >
                            {t.common.delete}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );})}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  className="text-sm underline"
                  style={{ color: "var(--bpm-text-secondary)" }}
                  onClick={toggleSelectAllDisplayed}
                >
                  {displayed.every((a) => selectedSlugs.has(a.slug)) ? t.list.deselectAll : t.list.selectAll} {t.list.perPageSuffix}
                </button>
              </div>
              </>
            )}
          </main>
        </div>
      )}
      </div>
      <nav className="doc-pagination mt-8">
        <Link href="/modules/wiki/new" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.createArticle}</Link>
        <Link href="/modules/wiki/search" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.search}</Link>
        <Link href="/modules/wiki/tags" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.tags}</Link>
        <Link href="/modules/wiki/documentation" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.documentation}</Link>
      </nav>
    </div>
  );
}

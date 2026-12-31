"use client";

import { ticketSla } from "@/lib/asset-manager/ticket-sla";
import { useState, useEffect } from "react";
import { readResponse } from "../../../lib/read-response";
import Link from "@/components/site/LocalLink";
import { useAuditAccess } from "../../../lib/useAuditAccess";
import { useParams } from "next/navigation";
import { Panel, Button, Spinner, Selectbox, Badge, Card, Divider, Progress } from "@/components/bpm";
import { FicheHeader, FicheSectionCard, FicheFieldGrid, FicheNav, FicheSkeleton } from "@/components/fiche";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { STR, dateLocale } from "../../../strings";

type Ticket = {
  id: string;
  reference: string;
  updatedAt: string;
  typeId: string;
  title: string;
  description: string;
  status: string;
  priorityId: string;
  categoryId: string;
  subcategory: string | null;
  openedAt: string;
  slaDueAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  solution: string | null;
  requester: { id: string; name: string | null; email: string | null } | null;
  assignee: { id: string; name: string | null } | null;
  asset: { id: string; reference: string; label: string } | null;
};

type DomainConfig = {
  priorities: { id: string; label: string; sla_hours?: number }[];
  ticket_categories: { id: string; label: string; subcategories: string[] }[];
};

const STATUS_VALUES = ["new", "in_progress", "on_hold", "resolved", "closed"];

function statusBadgeVariant(s: string): "primary" | "success" | "warning" | "error" | "default" {
  if (s === "resolved" || s === "closed") return "success";
  if (s === "new" || s === "open") return "primary";
  if (s === "in_progress" || s === "on_hold" || s === "pending") return "warning";
  return "default";
}

export default function AssetManagerTicketDetailPage() {
  const params = useParams();
  const { locale } = useI18n();
  const canViewAudit = useAuditAccess();
  const t = STR[locale];
  const tt = t.tickets;
  const STATUS_OPTIONS = STATUS_VALUES.map((value) => ({ value, label: tt.statusLabels[value] ?? value }));
  const domainId = typeof params?.domainId === "string" ? params.domainId : "";
  const id = typeof params?.id === "string" ? params.id : "";
  const [config, setConfig] = useState<DomainConfig | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [conflict, setConflict] = useState<Ticket | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editSolution, setEditSolution] = useState("");

  useEffect(() => {
    if (!domainId || !id) return;
    Promise.all([
      fetch(`/api/asset-manager/config/${domainId}`, { credentials: "include" }).then(readResponse),
      fetch(`/api/asset-manager/tickets/${id}`, { credentials: "include" }).then(readResponse),
    ])
      .then(([cfg, tk]) => {
        setConfig(cfg);
        setTicket(tk);
        if (tk) {
          setEditStatus(tk.status);
          setEditSolution(tk.solution ?? "");
        }
      })
      .catch(err => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }, [domainId, id]);

  const handleSave = () => {
    if (!ticket || saving || conflict) return;
    setError("");
    setSaving(true);
    fetch(`/api/asset-manager/tickets/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ expectedUpdatedAt: ticket.updatedAt, status: editStatus, solution: editSolution || null }),
    })
      .then(async response => {
        if (response.status === 409) {
          const current = await fetch(`/api/asset-manager/tickets/${id}`, { credentials: "include", cache: "no-store" }).then(readResponse);
          setConflict(current);
        }
        return readResponse(response);
      })
      .then((updated) => {
        if (updated) setTicket(updated);
        setEditStatus(updated?.status ?? editStatus);
        setEditSolution(updated?.solution ?? editSolution);
      })
      .catch(err => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setSaving(false));
  };

  if (loading) {
    return <FicheSkeleton sections={2} withSla withForm />;
  }

  if (!ticket) {
    return (
      <div className="doc-page">
        <Panel variant="warning" title={tt.notFoundTitle}>{error || tt.notFoundDescription}</Panel>
        <FicheNav backLink={`/modules/asset-manager/${domainId}/tickets`} backLabel={tt.backToList} />
      </div>
    );
  }

  const getPriorityLabel = (pid: string) => config?.priorities?.find((p) => p.id === pid)?.label ?? pid;
  const getCategoryLabel = (cid: string) => config?.ticket_categories?.find((c) => c.id === cid)?.label ?? cid;

  const sla = ticketSla(ticket, config?.priorities ?? []);
  const statusLabel = STATUS_OPTIONS.find((o) => o.value === ticket.status)?.label ?? ticket.status;

  return (
    <div className="doc-page">
      {error && <p role="alert">{error}</p>}
      {conflict && <div role="status">
        <strong>{locale === "fr" ? "Version actuelle" : "Current version"} · {tt.statusLabels[conflict.status] || conflict.status}</strong>
        <p className="whitespace-pre-wrap">{conflict.solution}</p>
        <Button variant="outline" onClick={() => { setTicket(conflict); setConflict(null); setError(""); }}>
          {locale === "fr" ? "Reprendre ma saisie" : "Resume my edits"}
        </Button>
      </div>}
      <FicheHeader
        breadcrumb={
          <>
            <Link href="/modules" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.breadcrumbModules}</Link> → <Link href="/modules/asset-manager" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.moduleTitle}</Link> →{" "}
            <Link href={`/modules/asset-manager/${domainId}`} style={{ color: "var(--bpm-accent-cyan)" }}>{tt.breadcrumbDashboard}</Link> →{" "}
            <Link href={`/modules/asset-manager/${domainId}/tickets`} style={{ color: "var(--bpm-accent-cyan)" }}>{tt.breadcrumbTickets}</Link> → {ticket.reference}
          </>
        }
        title={ticket.title}
        subtitle={
          <>
            <Badge variant="default">{ticket.reference}</Badge>
            <span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{tt.openedOn(new Date(ticket.openedAt).toLocaleDateString(dateLocale(locale)))}</span>
            <Badge variant="default">{getPriorityLabel(ticket.priorityId)}</Badge>
            <Badge variant="default">{getCategoryLabel(ticket.categoryId)}</Badge>
            <Badge variant={statusBadgeVariant(ticket.status)}>{statusLabel}</Badge>
          </>
        }
      />

      {sla.open && (
        <>
          <FicheSectionCard title={tt.slaTitle} className="mt-4">
            <Progress
              value={Math.min(100, Math.floor(sla.percent))}
              max={100}
              label={tt.slaConsumed(Number(sla.hours.toFixed(2)))}
              showValue
            />
            <div className="mt-2">
              {sla.overdue ? (
                <Badge variant="error">{tt.slaExceeded}</Badge>
              ) : (
                <Badge variant="success">{tt.slaOk}</Badge>
              )}
            </div>
          </FicheSectionCard>
          <Divider thickness={1} color="var(--bpm-border)" className="my-4" />
        </>
      )}

      {canViewAudit && <Link href={`/modules/asset-manager/${domainId}/audit?resourceType=ticket&action=escalate&resourceId=${encodeURIComponent(ticket.id)}`}>
        {locale === "fr" ? "Historique des escalades" : "Escalation history"}
      </Link>}
      <FicheSectionCard title={tt.sectionInformation} className="mt-4">
        <FicheFieldGrid
          withDividers
          items={[
            { label: tt.fieldRequester, value: ticket.requester?.name ?? ticket.requester?.email ?? "" },
            { label: tt.fieldAssignee, value: ticket.assignee?.name ?? "" },
            { label: tt.fieldLinkedAsset, value: ticket.asset ? `${ticket.asset.reference} — ${ticket.asset.label}` : "" },
          ]}
        />
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase mb-1" style={{ color: "var(--bpm-text-secondary)" }}>{t.common.description}</p>
          <div className="whitespace-pre-wrap rounded-lg p-3 text-sm" style={{ background: "var(--bpm-bg-secondary)", color: "var(--bpm-text-primary)" }}>
            {ticket.description}
          </div>
        </div>
      </FicheSectionCard>

      <Divider thickness={1} color="var(--bpm-border)" className="my-4" />
      {(ticket.status === "resolved" || ticket.status === "closed") && (
        <FicheSectionCard title={tt.sectionKnowledge} className="mt-4">
          <p className="text-sm mb-3" style={{ color: "var(--bpm-text-secondary)" }}>
            {tt.knowledgeHint}
          </p>
          <Link href={`/modules/asset-manager/${domainId}/knowledge/new?fromTicket=${ticket.id}`}>
            <Button variant="outline" size="small">{tt.publishKnowledge}</Button>
          </Link>
        </FicheSectionCard>
      )}

      <Divider thickness={1} color="var(--bpm-border)" className="my-4" />
      <Card variant="outlined" className="mt-4">
        <div className="bpm-card-body p-4">
          <h3 className="text-base font-semibold mb-3" style={{ color: "var(--bpm-text-primary)" }}>{tt.editTicket}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Selectbox
              label={t.common.status}
              value={editStatus}
              onChange={(v) => setEditStatus(String(v))}
              options={STATUS_OPTIONS}
            />
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--bpm-text-secondary)" }}>{tt.fieldSolution}</label>
              <textarea
                value={editSolution}
                onChange={(e) => setEditSolution(e.target.value)}
                rows={4}
                className="bpm-textarea w-full rounded-lg border px-3 py-2 text-sm resize-y"
                style={{ borderColor: "var(--bpm-border)", background: "var(--bpm-surface)", color: "var(--bpm-text-primary)" }}
                placeholder={tt.placeholderSolution}
              />
            </div>
          </div>
          <div className="mt-6">
            <Button variant="primary" size="medium" onClick={handleSave} disabled={saving}>
              {saving ? t.common.saving : t.common.save}
            </Button>
          </div>
        </div>
      </Card>

      <FicheNav backLink={`/modules/asset-manager/${domainId}/tickets`} backLabel={tt.backToList} />
    </div>
  );
}

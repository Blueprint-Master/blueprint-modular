"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "@/components/site/LocalLink";
import { useParams } from "next/navigation";
import { Button, Card, EmptyState, Spinner, Table } from "@/components/bpm";
import type { TableColumn } from "@/components/bpm";
import { useAssistant } from "@/lib/ai/assistant-context";
import { getWorkspaceLabel } from "@/lib/contracts/labels";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { STR, fn, typeLabel, riskLabel, statusLabel } from "../strings";

type ExtractedData = {
  supplier_name?: string;
  buyer_name?: string;
  signatories?: Array<{ name: string; role: string; date?: string }>;
  contract_date?: string;
  start_date?: string;
  end_date?: string;
  renewal_date?: string;
  termination_notice_days?: number;
  waiver_deadline?: string;
  commitments?: Array<{
    type: string;
    description: string;
    amount?: number;
    currency?: string;
    deadline?: string;
    party_responsible: string;
  }>;
  payment_terms?: string;
  penalty_clauses?: string[];
  confidentiality?: boolean;
  exclusivity?: boolean;
  governing_law?: string;
  dispute_resolution?: string;
  executive_summary?: string;
  key_risks?: string[];
  key_opportunities?: string[];
  action_items?: Array<{ action: string; deadline?: string; owner: string }>;
  overall_risk_level?: "low" | "medium" | "high";
};

interface Contract {
  id: string;
  title: string;
  contractType: string;
  workspace: string;
  originalFilename: string;
  status: string;
  analysisProgress: number;
  extractedData: ExtractedData | null;
  createdAt: string;
  analyzedAt: string | null;
}

type DetailStrings = typeof STR["fr"]["detailPage"];

function buildContractContextForAssistant(data: ExtractedData | null, title: string, t: DetailStrings): string {
  if (!data) return `${t.contextTitle} : ${title}. ${t.contextAnalysisUnavailable}`;
  const parts: string[] = [`${t.contextTitle} : ${title}.`];
  if (data.executive_summary) parts.push(`${t.contextSummary} : ${data.executive_summary}`);
  if (data.supplier_name) parts.push(`${t.contextSupplier} : ${data.supplier_name}`);
  if (data.buyer_name) parts.push(`${t.contextBuyer} : ${data.buyer_name}`);
  if (data.contract_date) parts.push(`${t.contextContractDate} : ${data.contract_date}`);
  if (data.end_date) parts.push(`${t.contextEndDate} : ${data.end_date}`);
  if (data.overall_risk_level) parts.push(`${t.contextRiskLevel} : ${data.overall_risk_level}`);
  if (data.key_risks?.length) parts.push(`${t.contextRisks} : ${data.key_risks.join(" ; ")}`);
  if (data.key_opportunities?.length) parts.push(`${t.contextOpportunities} : ${data.key_opportunities.join(" ; ")}`);
  if (data.payment_terms) parts.push(`${t.contextPayment} : ${data.payment_terms}`);
  return parts.join("\n");
}

interface ContractListItem {
  id: string;
  originalFilename: string;
}

export default function ContractDetailPage() {
  const params = useParams();
  const { locale } = useI18n();
  const t = STR[locale].detailPage;
  const f = fn[locale];
  const tp = STR[locale];
  const id = params?.id as string;
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [prevContract, setPrevContract] = useState<ContractListItem | null>(null);
  const [nextContract, setNextContract] = useState<ContractListItem | null>(null);
  const assistant = useAssistant();

  const fetchContract = useCallback(() => {
    if (!id) return;
    fetch(`/api/contracts/${id}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setContract(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    fetchContract();
  }, [fetchContract]);

  // Polling auto-refresh si le contrat est en cours d'analyse
  useEffect(() => {
    if (!contract || contract.status !== "analyzing") return;
    const interval = setInterval(fetchContract, 3000);
    return () => clearInterval(interval);
  }, [contract, fetchContract]);

  // Récupérer la liste des contrats pour prev/next
  useEffect(() => {
    if (!id || loading) return;
    fetch("/api/contracts", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : []))
      .then((contracts: ContractListItem[]) => {
        const currentIndex = contracts.findIndex((c) => c.id === id);
        if (currentIndex > 0) {
          setPrevContract(contracts[currentIndex - 1]);
        }
        if (currentIndex >= 0 && currentIndex < contracts.length - 1) {
          setNextContract(contracts[currentIndex + 1]);
        }
      })
      .catch(() => {
        // Ignore errors
      });
  }, [id, loading]);

  const reanalyze = async () => {
    if (!id || reanalyzing) return;
    setReanalyzing(true);
    try {
      const res = await fetch(`/api/contracts/${id}/reanalyze`, { method: "POST", credentials: "include" });
      if (res.ok) {
        const updated = await res.json();
        setContract(updated);
      }
    } finally {
      setReanalyzing(false);
    }
  };

  const askAssistant = () => {
    const ctx = buildContractContextForAssistant(contract?.extractedData ?? null, contract?.originalFilename ?? t.fallbackTitle, t);
    assistant?.openAssistant(ctx);
  };

  const ex = contract?.extractedData;
  const riskColor = ex?.overall_risk_level === "low" ? "var(--bpm-accent-mint)" : ex?.overall_risk_level === "high" ? "var(--bpm-accent)" : "var(--bpm-accent-cyan)";
  const isAnalyzing = contract?.status === "analyzing" || reanalyzing;

  // Colonnes pour le tableau des signataires
  const signatoriesColumns: TableColumn[] = useMemo(
    () => [
      { key: "name", label: t.colName },
      { key: "role", label: t.colRole },
      { key: "date", label: t.colDate },
    ],
    [t]
  );

  const signatoriesData = useMemo(
    () =>
      ex?.signatories?.map((s, i) => ({
        name: s.name,
        role: s.role,
        date: s.date ?? "—",
        id: i,
      })) ?? [],
    [ex?.signatories]
  );

  // Colonnes pour le tableau des engagements
  const commitmentsColumns: TableColumn[] = useMemo(
    () => [
      { key: "type", label: t.colType },
      { key: "description", label: t.colDescription },
      { key: "amount", label: t.colAmount, align: "right" },
      { key: "deadline", label: t.colDeadline },
      { key: "party_responsible", label: t.colResponsible },
    ],
    [t]
  );

  const commitmentsData = useMemo(
    () =>
      ex?.commitments?.map((c, i) => ({
        type: c.type,
        description: c.description,
        amount: c.amount != null ? f.amountWithCurrency(c.amount, c.currency ?? "") : "—",
        deadline: c.deadline ?? "—",
        party_responsible: c.party_responsible ?? "—",
        id: i,
      })) ?? [],
    [ex?.commitments, f]
  );

  // Colonnes pour le tableau des actions recommandées
  const actionItemsColumns: TableColumn[] = useMemo(
    () => [
      { key: "action", label: t.colAction },
      { key: "deadline", label: t.colDeadline },
      { key: "owner", label: t.colOwner },
    ],
    [t]
  );

  const actionItemsData = useMemo(
    () =>
      ex?.action_items?.map((a, i) => ({
        action: a.action,
        deadline: a.deadline ?? "—",
        owner: a.owner ?? "—",
        id: i,
      })) ?? [],
    [ex?.action_items]
  );

  if (loading || !contract) {
    return (
      <div className="doc-page flex justify-center items-center min-h-[200px]">
        {loading ? <Spinner size="medium" /> : <EmptyState title={t.notFoundTitle} description={t.notFoundDesc} />}
      </div>
    );
  }

  return (
    <div className="doc-page">
      <div className="doc-page-header flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id="contract-title">{contract.originalFilename}</h1>
          <p className="doc-description">
            {getWorkspaceLabel(contract.workspace)} · {typeLabel(tp, contract.contractType)} · {t.statusLabel} {statusLabel(tp, contract.status)}
            {ex?.overall_risk_level && (
              <span className="ml-2 rounded px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: riskColor, color: "var(--bpm-bg)" }}>
                {f.riskBadge(riskLabel(tp, ex.overall_risk_level))}
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={reanalyze}
            disabled={isAnalyzing}
            aria-busy={isAnalyzing}
            aria-label={isAnalyzing ? t.rerunBusyAria : t.rerunAria}
          >
            {isAnalyzing ? t.rerunBusy : t.rerunAnalysis}
          </Button>
          <Button onClick={askAssistant} aria-label={t.askQuestionAria}>
            {t.askQuestion}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="space-y-6">
          <section aria-labelledby="section-parties">
            <h2 id="section-parties" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: 0 }}>{t.partiesAndSignatories}</h2>
            <Card variant="outlined" title={t.partiesAndSignatories}>
            <div className="space-y-3">
              {ex?.supplier_name && (
                <div>
                  <strong>{t.supplierLabel}</strong> <span>{ex.supplier_name}</span>
                </div>
              )}
              {ex?.buyer_name && (
                <div>
                  <strong>{t.buyerLabel}</strong> <span>{ex.buyer_name}</span>
                </div>
              )}
              {signatoriesData.length > 0 ? (
                <div className="mt-3">
                  <Table
                    columns={signatoriesColumns}
                    data={signatoriesData}
                    keyColumn="id"
                    emptyMessage={t.noSignatory}
                    minWidth={400}
                  />
                </div>
              ) : !ex?.supplier_name && !ex?.buyer_name ? (
                <p className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{t.notExtracted}</p>
              ) : null}
            </div>
            </Card>
          </section>

          <section aria-labelledby="section-dates">
            <h2 id="section-dates" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: 0 }}>{t.datesTitle}</h2>
            <Card variant="outlined" title={t.datesTitle}>
            <div className="space-y-2 text-sm">
              {ex?.contract_date && (
                <div>
                  <strong>{t.dateContract}</strong> <span>{f.formatDate(ex.contract_date)}</span>
                </div>
              )}
              {ex?.start_date && (
                <div>
                  <strong>{t.dateStart}</strong> <span>{f.formatDate(ex.start_date)}</span>
                </div>
              )}
              {ex?.end_date && (
                <div>
                  <strong>{t.dateEnd}</strong> <span>{f.formatDate(ex.end_date)}</span>
                </div>
              )}
              {ex?.renewal_date && (
                <div>
                  <strong>{t.dateRenewal}</strong> <span>{f.formatDate(ex.renewal_date)}</span>
                </div>
              )}
              {ex?.waiver_deadline && (
                <div>
                  <strong>{t.dateWaiver}</strong> <span>{f.formatDate(ex.waiver_deadline)}</span>
                </div>
              )}
              {ex?.termination_notice_days != null && (
                <div>
                  <strong>{t.terminationNotice}</strong> <span>{f.terminationNoticeDays(ex.termination_notice_days)}</span>
                </div>
              )}
              {!ex?.contract_date && !ex?.end_date && !ex?.start_date && (
                <p className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{t.noDateExtracted}</p>
              )}
            </div>
            </Card>
          </section>

          <section aria-labelledby="section-commitments">
            <h2 id="section-commitments" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: 0 }}>{t.commitments}</h2>
            <Card variant="outlined" title={t.commitments}>
            {commitmentsData.length > 0 ? (
              <Table
                columns={commitmentsColumns}
                data={commitmentsData}
                keyColumn="id"
                emptyMessage={t.noCommitmentExtracted}
                minWidth={600}
              />
            ) : (
              <p className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{t.noCommitmentExtracted}</p>
            )}
            </Card>
          </section>

          <section aria-labelledby="section-clauses">
            <h2 id="section-clauses" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: 0 }}>{t.clauses}</h2>
            <Card variant="outlined" title={t.clauses}>
            <div className="space-y-2 text-sm">
              {ex?.payment_terms && (
                <div>
                  <strong>{t.payment}</strong> <span>{ex.payment_terms}</span>
                </div>
              )}
              {ex?.confidentiality != null && (
                <div>
                  <strong>{t.confidentiality}</strong> <span>{ex.confidentiality ? t.yes : t.no}</span>
                </div>
              )}
              {ex?.exclusivity != null && (
                <div>
                  <strong>{t.exclusivity}</strong> <span>{ex.exclusivity ? t.yes : t.no}</span>
                </div>
              )}
              {ex?.governing_law && (
                <div>
                  <strong>{t.governingLaw}</strong> <span>{ex.governing_law}</span>
                </div>
              )}
              {ex?.dispute_resolution && (
                <div>
                  <strong>{t.disputeResolution}</strong> <span>{ex.dispute_resolution}</span>
                </div>
              )}
              {ex?.penalty_clauses?.length ? (
                <div>
                  <strong>{t.penalties}</strong>
                  <ul className="list-disc pl-5 mt-1 space-y-1">
                    {ex.penalty_clauses.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {!ex?.payment_terms && ex?.confidentiality == null && !ex?.governing_law && !ex?.dispute_resolution && (
                <p className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{t.noClauseExtracted}</p>
              )}
            </div>
            </Card>
          </section>

          <section aria-labelledby="section-actions">
            <h2 id="section-actions" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: 0 }}>{t.recommendedActions}</h2>
            <Card variant="outlined" title={t.recommendedActions}>
            {actionItemsData.length > 0 ? (
              <Table
                columns={actionItemsColumns}
                data={actionItemsData}
                keyColumn="id"
                emptyMessage={t.noActionExtracted}
                minWidth={500}
              />
            ) : (
              <p className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{t.noActionExtracted}</p>
            )}
            </Card>
          </section>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="section-summary">
            <h2 id="section-summary" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: 0 }}>{t.summary}</h2>
            <Card variant="outlined" title={t.summary}>
            {ex?.executive_summary ? (
              <p className="text-sm whitespace-pre-wrap">{ex.executive_summary}</p>
            ) : (
              <p className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{t.noSummary}</p>
            )}
            </Card>
          </section>

          <section aria-labelledby="section-risks">
            <h2 id="section-risks" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: 0 }}>{t.risks}</h2>
            <Card variant="outlined" title={t.risks}>
            {ex?.key_risks?.length ? (
              <ul className="list-disc pl-5 text-sm space-y-1">
                {ex.key_risks.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            ) : (
              <p className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{t.noRisk}</p>
            )}
            </Card>
          </section>

          <section aria-labelledby="section-opportunities">
            <h2 id="section-opportunities" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: 0 }}>{t.opportunities}</h2>
            <Card variant="outlined" title={t.opportunities}>
            {ex?.key_opportunities?.length ? (
              <ul className="list-disc pl-5 text-sm space-y-1">
                {ex.key_opportunities.map((o, i) => <li key={i}>{o}</li>)}
              </ul>
            ) : (
              <p className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{t.noOpportunity}</p>
            )}
            </Card>
          </section>
        </div>
      </div>

      {(prevContract || nextContract) && (
        <div className="flex justify-between mt-8 pt-4" style={{ borderTop: "1px solid var(--bpm-border)" }}>
          {prevContract ? (
            <Link
              href={`/modules/contracts/${prevContract.id}`}
              className="text-sm hover:underline"
              style={{ color: "var(--bpm-accent-cyan)" }}
              aria-label={f.prevContractAria(prevContract.originalFilename)}
            >
              ← {prevContract.originalFilename}
            </Link>
          ) : (
            <span></span>
          )}
          {nextContract && (
            <Link
              href={`/modules/contracts/${nextContract.id}`}
              className="text-sm ml-auto hover:underline"
              style={{ color: "var(--bpm-accent-cyan)" }}
              aria-label={f.nextContractAria(nextContract.originalFilename)}
            >
              {nextContract.originalFilename} →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

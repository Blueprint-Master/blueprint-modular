"use client";

import React, { useState } from "react";
import { approvalDecision } from "./approval-flow-contract";
import { useBpmLocale } from "./i18n";

export interface ApprovalStep {
  id: string;
  approver: string;
  role?: string;
  status: "pending" | "approved" | "rejected" | "skipped";
  comment?: string;
  date?: string;
  avatar?: string;
}

/**
 * @component bpm.approvalFlow
 * @description Flux de validation multi-étapes (approve/reject par étape).
 */
export interface ApprovalFlowProps {
  steps: ApprovalStep[];
  onApprove?: (stepId: string, comment?: string) => void;
  onReject?: (stepId: string, comment?: string) => void;
  direction?: "horizontal" | "vertical";
  showCommentInput?: boolean;
  className?: string;
}

function initial(s: string): string {
  return s.trim().slice(0, 1).toUpperCase() || "?";
}
function stageKey(steps: ApprovalStep[]): string {
  return JSON.stringify(steps.map(s => [s.id, s.approver, s.role, s.status]));
}

/**
 * @component bpm.approvalFlow
 * @description Circuit de validation successif avec approbateurs et commentaire. Une action locale cible uniquement la première étape en attente, après approbations ou dispenses explicites, hors rejet ou état incohérent. Le service métier contrôle les droits et la persistance.
 * @example
 * bpm.approvalFlow({ steps: [{ id: "1", approver: "Marie", status: "approved" }, { id: "2", approver: "Jean", status: "pending" }] })
 *
 * @param {object} props
 * @param {ApprovalStep[]} props.steps - Liste des étapes d'approbation. Obligatoire.
 * @param {function} [props.onApprove] - Callback appelé lors de l'approbation (stepId, comment). Optionnel.
 * @param {function} [props.onReject] - Callback appelé lors du rejet (stepId, comment). Optionnel.
 * @param {"horizontal"|"vertical"} [props.direction] - Direction d'affichage. Auto si non spécifié. Optionnel.
 * @param {boolean} [props.showCommentInput=true] - Affiche le champ commentaire. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.stepper, bpm.timeline, bpm.workflow
 */
export function ApprovalFlow({
  steps,
  onApprove,
  onReject,
  direction: dirProp,
  showCommentInput = true,
  className = "",
}: ApprovalFlowProps) {
  const en = useBpmLocale() === "en";
  const labels = en
    ? { pending: "Pending", approved: "Approved", rejected: "Rejected", skipped: "Skipped" }
    : { pending: "En attente", approved: "Approuvé", rejected: "Rejeté", skipped: "Ignoré" };
  const decision = approvalDecision(steps);
  const currentId = decision.stepId;
  // A draft belongs to the stage (not to the whole circuit). Reset it even if
  // the caller mutates and reuses the array instance during a later render.
  const key = decision.kind === "ready" ? stageKey(steps) : null;
  const [draft, setDraft] = useState<{ key: string | null; comment: string }>({ key, comment: "" });
  if (draft.key !== key) setDraft({ key, comment: "" });
  const comment = draft.key === key ? draft.comment : "";
  const setComment = (value: string) => setDraft({ key, comment: value });
  const request = (handler: ((id: string, text?: string) => void) | undefined) => {
    // Refuse a stale visibly selected stage when the host mutates the input
    // before React gets another render. The server still owns concurrency.
    const latest = approvalDecision(steps);
    if (!handler || latest.kind !== "ready" || latest.stepId !== currentId || stageKey(steps) !== key) return;
    handler(latest.stepId, comment || undefined);
    setComment("");
  };
  if (decision.kind === "invalid") return <p role="alert">{en ? "Invalid approval circuit." : "Circuit de validation invalide."}</p>;
  const direction = dirProp ?? (steps.length < 5 ? "horizontal" : "vertical");

  return (
    <div className={`bpm-approval-flow ${className}`.trim()} role="list" aria-label={en ? "Approval flow" : "Circuit de validation"}>
      {(onApprove || onReject) && (decision.kind === "rejected" || decision.kind === "inconsistent") && (
        <p role="status">{decision.kind === "rejected"
          ? en ? "The circuit is blocked by a rejection." : "Le circuit est bloqué par un rejet."
          : en ? "The order of decisions is inconsistent." : "L’ordre des décisions est incohérent."}</p>
      )}
      <div
        style={{
          display: "flex",
          flexDirection: direction === "horizontal" ? "row" : "column",
          alignItems: direction === "horizontal" ? "flex-start" : "stretch",
          flexWrap: direction === "horizontal" ? "wrap" : undefined,
        }}
      >
        {steps.map((s, i) => (
          <React.Fragment key={s.id}>
            <div role="listitem" style={{ display: "flex", flexDirection: "column", alignItems: "center", maxWidth: direction === "horizontal" ? 140 : undefined }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                  border:
                    s.status === "approved"
                      ? "2px solid var(--bpm-success)"
                      : s.status === "rejected"
                        ? "2px solid var(--bpm-error)"
                        : s.status === "skipped"
                          ? "2px dashed var(--bpm-border)"
                          : "2px solid var(--bpm-border)",
                  background:
                    s.status === "approved"
                      ? "color-mix(in srgb, var(--bpm-success) 18%, var(--bpm-surface))"
                      : s.status === "rejected"
                        ? "color-mix(in srgb, var(--bpm-error) 18%, var(--bpm-surface))"
                        : "var(--bpm-surface)",
                  color: "var(--bpm-text-primary)",
                }}
              >
                {initial(s.approver)}
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6, textAlign: "center" }}>{s.approver}</div>
              {s.role && <div style={{ fontSize: 10, color: "var(--bpm-text-secondary)" }}>{s.role}</div>}
              <div style={{ fontSize: 10, marginTop: 4, color: "var(--bpm-text-secondary)" }}>{labels[s.status]}</div>
              {decision.kind === "ready" && s.id === currentId && (onApprove || onReject) && (
                <div style={{ marginTop: 8, width: "100%" }}>
                  {showCommentInput && (
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={2}
                      aria-label={en ? "Comment" : "Commentaire"}
                      placeholder={en ? "Comment" : "Commentaire"}
                      style={{
                        width: "100%",
                        fontSize: 12,
                        padding: 6,
                        borderRadius: "var(--bpm-radius-sm)",
                        border: "1px solid var(--bpm-border)",
                        marginBottom: 6,
                        background: "var(--bpm-surface)",
                        color: "var(--bpm-text-primary)",
                      }}
                    />
                  )}
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                    {onApprove && (
                      <button
                        type="button"
                        onClick={() => request(onApprove)}
                        style={{
                          padding: "4px 10px",
                          fontSize: 11,
                          border: "none",
                          borderRadius: "var(--bpm-radius-sm)",
                          background: "var(--bpm-success)",
                          color: "var(--bpm-accent-contrast)",
                          cursor: "pointer",
                        }}
                      >
                        {en ? "Approve" : "Approuver"}
                      </button>
                    )}
                    {onReject && (
                      <button
                        type="button"
                        onClick={() => request(onReject)}
                        style={{
                          padding: "4px 10px",
                          fontSize: 11,
                          border: "1px solid var(--bpm-error)",
                          borderRadius: "var(--bpm-radius-sm)",
                          background: "transparent",
                          color: "var(--bpm-error)",
                          cursor: "pointer",
                        }}
                      >
                        {en ? "Reject" : "Rejeter"}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
            {i < steps.length - 1 && (
              <div
                aria-hidden
                style={{
                  flex: direction === "horizontal" ? 1 : undefined,
                  minWidth: direction === "horizontal" ? 16 : undefined,
                  minHeight: direction === "vertical" ? 16 : undefined,
                  borderTop: direction === "horizontal" ? "2px dashed var(--bpm-border)" : undefined,
                  borderLeft: direction === "vertical" ? "2px dashed var(--bpm-border)" : undefined,
                  margin: direction === "horizontal" ? "24px 4px 0" : "0 0 0 22px",
                  alignSelf: direction === "horizontal" ? "flex-start" : "stretch",
                }}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/** Local eligibility for a sequential approval circuit, not authorization.
 * No status is inferred, and every effect is still decided by the host service.
 */
export type ApprovalDecision =
  | { kind: "ready"; stepId: string }
  | { kind: "complete" | "invalid" | "rejected" | "inconsistent"; stepId: null };

type Step = { id: string; approver: string; status: "pending" | "approved" | "rejected" | "skipped" };
const STATUSES = new Set(["pending", "approved", "rejected", "skipped"]);

export function approvalDecision(input: unknown): ApprovalDecision {
  const invalid = { kind: "invalid", stepId: null } as const;
  if (!Array.isArray(input)) return invalid;
  const seen = new Set<string>();
  for (const step of input) {
    if (!step || typeof step !== "object" || Array.isArray(step) ||
      typeof step.id !== "string" || !step.id.trim() || seen.has(step.id) ||
      typeof step.approver !== "string" || !step.approver.trim() ||
      !STATUSES.has(step.status)) return invalid;
    seen.add(step.id);
  }
  const steps = input as Step[];
  if (steps.some((step) => step.status === "rejected")) return { kind: "rejected", stepId: null };
  const next = steps.findIndex((step) => step.status === "pending");
  if (next < 0) return { kind: "complete", stepId: null };
  // A later explicit skip can be legitimate; a later approval cannot establish
  // the current stage of a sequential circuit while an earlier stage is undecided.
  if (steps.slice(next + 1).some((step) => step.status === "approved")) return { kind: "inconsistent", stepId: null };
  return { kind: "ready", stepId: steps[next].id };
}

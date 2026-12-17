import { BpmI18nProvider } from "../../../components/bpm/i18n";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApprovalFlow, type ApprovalStep } from "../../../components/bpm/ApprovalFlow";
import { approvalDecision } from "../../../components/bpm/approval-flow-contract";

afterEach(cleanup);
const cases: { scenario: string; steps: unknown; wanted: string[] }[] = JSON.parse(
  readFileSync(resolve(__dirname, "../../../docs/semantics/approval-flow-cases.json"), "utf8"),
);

describe("sequential approval: declared conditions are not authorisation", () => {
  it.each(cases)("$scenario", ({ steps, wanted }) => {
    const decision = approvalDecision(steps);
    expect(decision.kind === "ready" ? [decision.stepId] : []).toEqual(wanted);
    const onApprove = vi.fn();
    const { queryAllByRole } = render(<ApprovalFlow steps={steps as ApprovalStep[]} showCommentInput={false} onApprove={onApprove} />);
    const buttons = queryAllByRole("button");
    expect(buttons.length).toBe(wanted.length);
    buttons.forEach(button => fireEvent.click(button));
    expect(onApprove.mock.calls.map(([id]) => id)).toEqual(wanted);
  });

  it("recalculates the active step, even when the caller reuses the array instance", () => {
    const steps: ApprovalStep[] = [{ id: "one", approver: "Marie", status: "pending" }, { id: "two", approver: "Jean", status: "pending" }];
    const approve = vi.fn(), reject = vi.fn();
    const component = () => <ApprovalFlow steps={steps} onApprove={approve} onReject={reject} />;
    const { rerender, getByRole, queryAllByRole } = render(component());
    fireEvent.change(getByRole("textbox"), { target: { value: "Brouillon pour Marie" } });
    steps[0].status = "approved";
    rerender(component());
    expect((getByRole("textbox") as HTMLTextAreaElement).value).toBe("");
    fireEvent.click(getByRole("button", { name: "Approuver" }));
    expect(approve).toHaveBeenLastCalledWith("two", undefined);
    steps[0].status = "rejected";
    rerender(component());
    expect(queryAllByRole("button")).toHaveLength(0);
    expect(reject).not.toHaveBeenCalled();
  });

  it("abstains from sending stale actions when the caller mutates a step before rerender", () => {
    const steps: ApprovalStep[] = [{ id: "one", approver: "Marie", status: "pending" }];
    const approve = vi.fn(), reject = vi.fn();
    const { getByRole } = render(<ApprovalFlow steps={steps} onApprove={approve} onReject={reject} />);
    steps[0].approver = "Jean";
    fireEvent.click(getByRole("button", { name: "Approuver" }));
    fireEvent.click(getByRole("button", { name: "Rejeter" }));
    expect(approve).not.toHaveBeenCalled();
    expect(reject).not.toHaveBeenCalled();
  });

  it("does not offer an action when no adapter is supplied", () => {
    const { queryAllByRole } = render(<ApprovalFlow steps={[{ id: "one", approver: "Marie", status: "pending" }]} />);
    expect(queryAllByRole("button")).toHaveLength(0);
  });
});

describe("approval role and locale", () => {
  const stage = (): ApprovalStep => ({ id: "1", approver: "A", role: "Editor", status: "pending" });

  it("does not submit after an in-place role change before render", () => {
    const steps = [stage()];
    const approve = vi.fn();
    const ui = render(<ApprovalFlow steps={steps} onApprove={approve} />);
    steps[0].role = "Publisher";
    fireEvent.click(ui.getByRole("button"));
    expect(approve).not.toHaveBeenCalled();
  });

  it("discards a draft when the same person acts in a different role", () => {
    const steps = [stage()];
    const view = () => <ApprovalFlow steps={steps} onReject={vi.fn()} />;
    const ui = render(view());
    fireEvent.change(ui.getByRole("textbox"), { target: { value: "draft" } });
    steps[0].role = "Publisher";
    ui.rerender(view());
    expect((ui.getByRole("textbox") as HTMLTextAreaElement).value).toBe("");
  });

  it("names the circuit and actions in the selected language", () => {
    const ui = render(<BpmI18nProvider locale="en">
      <ApprovalFlow steps={[stage()]} onApprove={vi.fn()} onReject={vi.fn()} />
    </BpmI18nProvider>);
    ui.getByRole("list", { name: "Approval flow" });
    ui.getByRole("textbox", { name: "Comment" });
    ui.getByRole("button", { name: "Approve" });
    ui.getByRole("button", { name: "Reject" });
    ui.getByText("Pending");
  });
});

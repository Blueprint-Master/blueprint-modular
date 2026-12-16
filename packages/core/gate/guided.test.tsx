import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { bpm } from "../src/bpm";
import { BpmI18nProvider } from "../src/essentials";

afterEach(cleanup);
it("does not offer an inert button on a read-only stepper", () => {
  render(bpm.stepper({ steps: [{ label: "A" }, { label: "B" }], currentStep: 1 }));
  for (const dot of screen.getAllByRole("button")) expect(dot.hasAttribute("disabled")).toBe(true);
});

it("allows only backward jumps and clears the previous validation error", () => {
  const onComplete = vi.fn();
  render(bpm.wizardForm({ steps: [
    { title: "A", content: "Premier" },
    { title: "B", content: "Second", validate: () => false },
  ], onComplete }));
  const dot = (name: string) => screen.getByRole("button", { name });
  expect(dot("B").hasAttribute("disabled")).toBe(true);
  fireEvent.click(dot("Suivant"));
  fireEvent.click(dot("Terminer"));
  expect(screen.getByRole("alert")).toBeTruthy();
  fireEvent.click(dot("A"));
  expect(screen.getByText("Premier")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(onComplete).not.toHaveBeenCalled();
});

it.each(["fr", "en"] as const)("reports missing or cyclic paths without recursion in %s", locale => {
  for (const targetId of ["a", "missing"]) {
    const markup = renderToStaticMarkup(
      <BpmI18nProvider locale={locale}>
        {bpm.decisionTree({ rootId: "a", onNodeClick: () => {}, nodes: [
          { id: "a", kind: "question", label: "A", branches: [{ label: "Go", targetId: "b" }] },
          { id: "b", kind: "question", label: "B", branches: [{ label: "Back", targetId }] },
        ] })}
      </BpmI18nProvider>,
    );
    expect(markup).toContain('role="alert"');
    expect(markup).toContain(locale === "fr" ? "Parcours invalide" : "Invalid path");
    expect(markup).not.toContain(">Back<");
  }
});

it("allows distinct paths to share a result and rejects duplicate node ids", () => {
  const end = { id: "c", kind: "result" as const, label: "Done" };
  const nodes = [
    { id: "a", kind: "question" as const, label: "Start", branches: [
      { label: "Skip", targetId: "c" }, { label: "Continue", targetId: "b" },
    ] },
    { id: "b", kind: "action" as const, label: "Confirm", branches: [{ label: "Go", targetId: "c" }] },
    end,
  ];
  const onNodeClick = vi.fn();
  const tree = (list: typeof nodes) => bpm.decisionTree({ rootId: "a", onNodeClick, nodes: list });
  const view = render(tree(nodes));
  expect(screen.getAllByText("Done")).toHaveLength(2);
  fireEvent.click(screen.getByText("Go"));
  expect(onNodeClick).toHaveBeenCalledWith("b", { label: "Go", targetId: "c" });
  view.rerender(tree([...nodes, end]));
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});

it("labels a choice with its parent and lets long questions wrap", () => {
  const title = "Quel type de présentation ?";
  render(bpm.decisionTree({ rootId: "a", onNodeClick: () => {}, nodes: [
    { id: "a", kind: "question", label: title, branches: [{ label: "Texte", targetId: "b" }] },
    { id: "b", kind: "result", label: "Lettre" },
  ] }));
  expect(screen.getByRole("group", { name: title + " → Texte" })).toBeTruthy();
  expect(screen.getByRole("button", { name: title }).style.overflowWrap).toBe("anywhere");
});

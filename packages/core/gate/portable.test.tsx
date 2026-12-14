import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { bpm as full } from "../src/bpm";
import { bpm, BpmI18nProvider } from "../src/portable";
import { FIXTURES } from "./fixtures";
const keys = Object.keys(bpm) as (keyof typeof bpm)[];
const button = (name: string) => screen.getByRole("button", { name });
describe("Same component regardless of entry point", () => {
  it.each(keys)(
    "%s has a shared renderer with French and English markup",
    (key) => {
      const props = FIXTURES[key] as never;
      expect(bpm[key](props).type).toBe(full[key](props).type);
      for (const locale of ["fr", "en"] as const) {
        const wrap = (child: React.ReactNode) => (
          <BpmI18nProvider locale={locale}>{child}</BpmI18nProvider>
        );
        const a = renderToString(wrap(bpm[key](props)));
        expect(a).toBe(renderToString(wrap(full[key](props))));
        expect(a).toContain("bpm-portable");
      }
    },
  );
  it("clears search and returns focus without submitting", () => {
    const send = vi.fn(),
      change = vi.fn();
    render(
      <form onSubmit={send}>
        {bpm.searchField({
          label: "Lieu",
          value: "Li",
          results: 1,
          onChange: change,
        })}
      </form>,
    );
    fireEvent.click(button("Effacer"));
    expect(change).toHaveBeenCalledWith("");
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("1 résultat");
    expect(send).not.toHaveBeenCalled();
  });
  it("does not consume Escape during composition", () => {
    const change = vi.fn();
    render(bpm.searchField({ label: "Ville", value: "京", onChange: change }));
    fireEvent.keyDown(screen.getByRole("searchbox"), {
      key: "Escape",
      isComposing: true,
    });
    expect(change).not.toHaveBeenCalled();
  });
  it("exposes one radio group per segmented choice", () => {
    const change = vi.fn();
    render(
      bpm.segmentedControl({
        label: "Période",
        options: ["An", "An", "Mois"],
        value: "Mois",
        onChange: change,
      }),
    );
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.getByRole("radio", { name: "Mois" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "An" }));
    expect(change).toHaveBeenCalledWith("An");
  });
  it("deduplicates equivalent Unicode tags and supports removal", () => {
    const change = vi.fn();
    render(bpm.tagEditor({ label: "Sujet", value: ["Été"], onChange: change }));
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "  E\u0301TÉ " } });
    fireEvent.click(button("Ajouter"));
    expect(screen.getByRole("alert")).toBeVisible();
    expect(change).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: " Hiver " } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(change).toHaveBeenCalledWith(["Été", "Hiver"]);
    fireEvent.click(button("Retirer Été"));
    expect(change).toHaveBeenLastCalledWith([]);
  });
  it("rejects unsafe integer input and prevents overshoot", () => {
    const change = vi.fn(),
      field = (value: number) =>
        bpm.quantityStepper({
          label: "Lots",
          min: 1,
          max: 4,
          value,
          step: 2,
          onChange: change,
        });
    const v = render(field(3));
    expect(button("Augmenter Lots")).toBeDisabled();
    fireEvent.click(button("Diminuer Lots"));
    expect(change).toHaveBeenCalledWith(1);
    v.rerender(field(Infinity));
    expect(screen.getByRole("alert")).toBeVisible();
  });
  it("never confirms a denied clipboard write", async () => {
    render(
      bpm.copyField({
        label: "Code",
        value: "A",
        copy: async () => {
          throw Error("denied");
        },
      }),
    );
    fireEvent.click(button("Copier"));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(/manuellement/),
    );
    expect(screen.getByRole("status")).not.toHaveTextContent("Copié");
  });
  it("reveals the secret only when requested, then hides on blur", () => {
    render(bpm.passwordField({ name: "pwd", label: "Secret" }));
    const field = screen.getByLabelText("Secret");
    expect(field).toHaveAttribute("type", "password");
    fireEvent.click(button("Afficher"));
    expect(field).toHaveAttribute("type", "text");
    fireEvent.blur(field);
    expect(field).toHaveAttribute("type", "password");
  });
  it("routes an issue to a stable field key", () => {
    const focus = vi.fn();
    const v = render(
      bpm.errorSummary({
        issues: [{ id: "mail", message: "Adresse requise" }],
        onFocusField: focus,
      }),
    );
    fireEvent.click(button("Adresse requise"));
    expect(focus).toHaveBeenCalledWith("mail");
    v.rerender(bpm.errorSummary({ issues: [], onFocusField: focus }));
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("keeps undo explicit and blocks a second pending action", () => {
    const undo = vi.fn(),
      dismiss = vi.fn(),
      view = (pending: boolean) =>
        bpm.undoNotice({
          message: "Archivé",
          onUndo: undo,
          onDismiss: dismiss,
          pending,
        });
    const el = render(view(false));
    fireEvent.click(button("Annuler"));
    el.rerender(view(true));
    fireEvent.click(button("Annuler"));
    expect(undo).toHaveBeenCalledOnce();
    expect(dismiss).not.toHaveBeenCalled();
  });
  it("reports failed sync in English, with explicit retry", () => {
    const retry = vi.fn();
    render(
      <BpmI18nProvider locale="en">
        {bpm.syncStatus({ state: "failed", onRetry: retry })}
      </BpmI18nProvider>,
    );
    fireEvent.click(button("Retry"));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Sync failed");
  });
  it("invalidates selection when either revision changes", () => {
    const resolve = vi.fn();
    const view = (revision: string) =>
      bpm.conflictResolver({
        revision,
        local: "x",
        remote: "y",
        onResolve: resolve,
      });
    const el = render(view("a"));
    expect(button("Confirmer")).toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: "Les deux" }));
    el.rerender(view("b"));
    expect(button("Confirmer")).toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: "Les deux" }));
    fireEvent.click(button("Confirmer"));
    expect(resolve).toHaveBeenCalledWith("both", "b");
  });
  it("does not open a creation menu with no possible choice", () => {
    render(
      bpm.creationMenu({
        label: "Créer",
        actions: [{ id: "x", label: "Main", disabled: true }],
        onChoose: vi.fn(),
      }),
    );
    expect(button("Créer")).toBeDisabled();
  });
  it("keeps title and number roles separate and escapes sample text", () => {
    const { container } = render(
      bpm.fontSpecimen({ sample: "<b>Été</b>", numbers: "01:03", size: 500 }),
    );
    expect(container.querySelector("b")).toBeNull();
    expect(screen.getByText("01:03").style.fontFamily).toContain(
      "--bpm-font-family-numbers",
    );
    expect(screen.getAllByText("<b>Été</b>")[0].style.fontSize).toEqual("6rem");
  });
});

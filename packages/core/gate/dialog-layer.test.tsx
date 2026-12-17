import React, { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Drawer } from "../../../components/bpm/Drawer";
import { ConfirmModal } from "../../../components/bpm/ConfirmModal";
import { Modal } from "../../../components/bpm/Modal";
import { ModelSelector } from "../../../components/bpm/ModelSelector";
import { Selectbox } from "../../../components/bpm/Selectbox";
import { DateInput } from "../../../components/bpm/DateInput";
import { TimeInput } from "../../../components/bpm/TimeInput";
import { BpmI18nProvider } from "../../../components/bpm/i18n";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  document.body.style.removeProperty("overflow");
});

const base = { isOpen: true, title: "Supprimer ?", message: "Suppression définitive", onConfirm: () => {}, onCancel: () => {} };
const escape = (node: Document | Element = document) => fireEvent.keyDown(node, { key: "Escape" });
const trigger = () => {
  const b = document.createElement("button");
  document.body.appendChild(b);
  b.focus();
  return b;
};

describe("dialog ownership and access", () => {
  it("traps both directions, excludes disabled and hidden controls, returns focus", () => {
    const opener = trigger();
    const { unmount } = render(<StrictMode><Modal isOpen title="Choix" onClose={() => {}}>
      <button disabled>A</button>
      <input aria-label="B" />
      <button hidden>C</button>
      <div style={{ display: "none" }}><button>D</button></div>
    </Modal></StrictMode>);
    const close = screen.getByRole("button", { name: "Fermer" });
    const input = screen.getByLabelText("B");
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: "Tab" });
    expect(close).toHaveFocus();
    opener.focus();
    expect(close).toHaveFocus();
    unmount();
    expect(opener).toHaveFocus();
  });

  it("gives a static untitled dialog a localized name and a focus target", () => {
    render(<BpmI18nProvider locale="en"><Modal isOpen onClose={() => {}} showCloseButton={false}>Text</Modal></BpmI18nProvider>);
    const panel = screen.getByRole("dialog", { name: "Dialog" });
    expect(panel).toHaveFocus();
    expect(fireEvent.keyDown(panel, { key: "Tab" })).toBe(false);
  });

  it("isolates separate React roots and restores each opener and the exact host scroll rule", () => {
    document.body.style.setProperty("overflow", "scroll", "important");
    const parentClose = vi.fn(), childClose = vi.fn();
    const opener = trigger();
    const parent = render(<Drawer title="Détail" open onClose={parentClose}><button>Changer</button></Drawer>);
    const drawer = screen.getByRole("dialog", { name: "Détail" });
    const launch = screen.getByText("Changer");
    launch.focus();
    const child = render(<ConfirmModal {...base} onCancel={childClose}/>);
    const current = screen.getByRole("dialog", { name: "Supprimer ?" });
    expect(current).toHaveAccessibleDescription(base.message);
    expect(screen.getByText("Annuler")).toHaveFocus();
    expect(drawer.parentElement).toHaveAttribute("inert");
    fireEvent.click(drawer.parentElement!);
    escape();
    expect(childClose).toHaveBeenCalledTimes(1);
    expect(parentClose).not.toHaveBeenCalled();
    child.unmount();
    expect(launch).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
    escape();
    expect(parentClose).toHaveBeenCalledTimes(1);
    parent.unmount();
    expect(opener).toHaveFocus();
    expect(document.body.style.overflow).toBe("scroll");
    expect(document.body.style.getPropertyPriority("overflow")).toBe("important");
  });

  it("preserves the outer opener when a lower layer unmounts first", () => {
    const opener = trigger();
    const first = render(<ConfirmModal {...base} />);
    const second = render(<ConfirmModal {...base} title="Autre" />);
    const [a, b] = Array.from(document.querySelectorAll('[role="dialog"]'));
    expect(a.getAttribute("aria-labelledby")).not.toEqual(b.getAttribute("aria-labelledby"));
    first.unmount();
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByText("Annuler")).toHaveFocus();
    second.unmount();
    expect(opener).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("does not unlock on a closed sibling or reorder a layer on callback changes", () => {
    const before = vi.fn(), after = vi.fn(), top = vi.fn();
    const lower = render(<ConfirmModal {...base} onCancel={before}/>);
    const upper = render(<Drawer open onClose={top}>Tiroir</Drawer>);
    const hidden = render(<Modal isOpen={false} onClose={before}>Invisible</Modal>);
    hidden.unmount();
    lower.rerender(<ConfirmModal {...base} onCancel={after}/>);
    escape();
    expect(top).toHaveBeenCalledTimes(1);
    expect(document.body.style.overflow).toBe("hidden");
    expect(before).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
    upper.unmount();
    escape();
    expect(after).toHaveBeenCalledTimes(1);
  });

  it("cannot dismiss or confirm while loading, including Escape and backdrop", () => {
    const cancel = vi.fn(), confirm = vi.fn();
    const view = render(<ConfirmModal {...base} isLoading onConfirm={confirm} onCancel={cancel}/>);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Confirmer" }));
    fireEvent.click(dialog.parentElement!);
    escape();
    expect(cancel).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
    view.rerender(<ConfirmModal {...base} onConfirm={confirm} onCancel={cancel}/>);
    expect(screen.getByText("Annuler")).toHaveFocus();
    fireEvent.click(dialog.parentElement!);
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it("respects nested handlers, composition and key repeats", () => {
    const close = vi.fn();
    render(<Modal isOpen onClose={close}><input onKeyDown={e => e.preventDefault()}/></Modal>);
    escape(screen.getByRole("textbox"));
    fireEvent.keyDown(document, { key: "Escape", isComposing: true });
    fireEvent.keyDown(document, { key: "Escape", repeat: true });
    expect(close).not.toHaveBeenCalled();
    escape();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("isolates portals, events and scroll locks by owner document", () => {
    const iframe = document.createElement("iframe");
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument!;
    const host = doc.body.appendChild(doc.createElement("div"));
    const close = vi.fn();
    render(<Modal isOpen onClose={close}>Ici</Modal>, {container: host});
    expect(doc.body.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("");
    expect(doc.querySelector('[role="dialog"]')).toBeTruthy();
    escape();
    expect(close).not.toHaveBeenCalled();
    escape(doc);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("renders a stable server placeholder and hydrates without a duplicate panel", () => {
    const ui = <Drawer open onClose={() => {}}>A</Drawer>;
    const host = document.createElement("div");
    document.body.appendChild(host);
    host.innerHTML = renderToString(ui);
    const marker = host.firstChild;
    expect(document.body.style.overflow).toBe("");
    render(ui, {container: host, hydrate: true});
    expect(host.firstChild).toBe(marker);
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
  });
});

describe("portaled fields above their owning layer", () => {
  const cases = [
    ["list", <Selectbox key="list" options={["One","Two"]} />],
    ["model", <ModelSelector key="model" models={[{ id: "a", label: "A", provider: "B" }]} selected="a" onChange={() => {}} />],
    ["date", <DateInput key="date" />],
    ["time", <TimeInput key="time" />],
  ] as const;
  it.each(cases)("%s consumes only the first Escape", (_, child) => {
    const close = vi.fn();
    render(<Modal isOpen onClose={close} showCloseButton={false}>{child}</Modal>);
    const panel = screen.getByRole("dialog");
    const field = within(panel).getByRole("button");
    fireEvent.click(field);
    expect(panel.querySelector("[data-bpm-popup]")).toBeTruthy();
    escape();
    expect(close).not.toHaveBeenCalled();
    expect(panel.querySelector("[data-bpm-popup]")).toBeNull();
    expect(field).toHaveFocus();
    escape();
    expect(close).toHaveBeenCalledTimes(1);
  });
});

it("retains the product theme scope through a dialog and its keyboard-operated list", () => {
  const change = vi.fn();
  const panel = (theme: string) => <div data-bpm-product="a" data-theme={theme}>
    <Modal isOpen title="Choix" onClose={() => {}}>
      <Selectbox options={["Paris","Tokyo","Oslo"]} label="Ville" onChange={change}/>
    </Modal>
  </div>;
  const view = render(panel("dark"));
  const field = screen.getByRole("button", {description: /Ville/});
  field.focus();
  fireEvent.keyDown(field, { key: "ArrowDown" });
  const list = screen.getByRole("listbox");
  expect(list.closest("[data-bpm-product]")).toHaveAttribute("data-theme","dark");
  view.rerender(panel("light"));
  expect(list.closest("[data-bpm-product]")).toHaveAttribute("data-theme","light");
  fireEvent.keyDown(field, { key: "End" });
  fireEvent.keyDown(field, { key: "ArrowUp" });
  expect(document.getElementById(field.getAttribute("aria-activedescendant")!)?.textContent).toBe("Tokyo");
  fireEvent.keyDown(field, { key: "Enter" });
  expect(change).toHaveBeenCalledWith("Tokyo");
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(field).toHaveFocus();
});


it("discards the open list when a field becomes disabled", () => {
  const box = (disabled: boolean) => <Selectbox options={["A","B"]} disabled={disabled}/>;
  const view = render(box(false));
  fireEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("listbox")).toBeTruthy();
  view.rerender(box(true));
  expect(screen.queryByRole("listbox")).toBeNull();
  view.rerender(box(false));
  expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("listbox")).toBeNull();
});

it("keeps the visible trigger name exact in the installed reports workflow", () => {
  const view = (value:string) => <Selectbox label="Modèle" placeholder="Choisir un modèle" value={value} options={["Ventes"]} />;
  const {rerender}=render(view(""));
  const trigger=screen.getByRole("button",{name:"Choisir un modèle"});
  expect(trigger).toHaveAccessibleDescription("Modèle");
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole("option",{name:"Ventes"}));
  rerender(view("Ventes"));
  expect(trigger).toHaveAccessibleName("Ventes");
  expect(trigger).toHaveAccessibleDescription("Modèle");
});

it("keeps a model choice on screen and distinguishes identical labels by provider", () => {
  const change = vi.fn();
  const models = ["constructor", "__proto__"].map((provider, i) => ({
    id: String(i), provider, label: "Orme",
  }));
  vi.stubGlobal("innerWidth", 320);
  vi.stubGlobal("innerHeight", 640);
  try {
    render(<ModelSelector models={models} selected="0" onChange={change} />);
    const field = screen.getByRole("button");
    const anchor = field.parentElement!;
    vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue({
      left: 60, right: 240, top: 560, bottom: 600, width: 180, height: 40,
      x: 60, y: 560, toJSON: () => ({}),
    });
    fireEvent.click(field);
    const menu = document.querySelector<HTMLElement>("[data-bpm-popup]")!;
    expect(parseFloat(menu.style.left) + parseFloat(menu.style.width)).toBeLessThanOrEqual(320);
    expect(menu.style.bottom).toBe("84px");
    fireEvent.click(screen.getByRole("button", { name: "Orme · __proto__" }));
    expect(change).toHaveBeenCalledWith("1");
    expect(field).toHaveFocus();
  } finally {
    vi.unstubAllGlobals();
  }
});

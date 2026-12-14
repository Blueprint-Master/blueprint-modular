import React, { useState } from "react";
import { renderToString } from "react-dom/server";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ProductSettings,
  ProductShell,
  type ProductShellProps,
} from "../src/shell";

afterEach(cleanup);

const routes = [
  { key: "today", label: "Aujourd’hui" },
  { key: "tomorrow", label: "Demain", disabled: true },
  { key: "settings", label: "Paramètres" },
] as const;
const props: ProductShellProps = {
  title: "Test",
  items: routes,
  currentItem: "today",
  onNavigate: () => {},
  children: <p>Contenu</p>,
};

describe("Structure commune", () => {
  it("réutilise le HTML du serveur sans choisir la taille d’écran en JavaScript", () => {
    const html = (
      <ProductShell {...props} locale="en">
        <ProductSettings nameHistory="Origin" />
      </ProductShell>
    );
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(html);
    const before = container.querySelector("main");
    const id = before?.id;
    const spy = vi.spyOn(console, "error");
    try {
      render(html, { container, hydrate: true });
      expect(screen.getByRole("main")).toBe(before);
      expect(
        screen.getByRole("link", { name: "Skip to content" }),
      ).toHaveAttribute("href", "#" + id);
      expect(
        screen.getByRole("heading", { name: "Behind the name" }),
      ).toBeVisible();
      expect(screen.getByRole("main")).not.toHaveFocus();
      expect(spy.mock.calls.flat().join(" ")).not.toMatch(
        /hydration|did not match/i,
      );
    } finally {
      spy.mockRestore();
    }
  });
  it("navigation au clavier locale, sans activer de page avant la validation", () => {
    const change = vi.fn();
    render(<ProductShell {...props} onNavigate={change} />);
    const first = screen.getByRole("button", { name: "Aujourd’hui" });
    const last = screen.getByRole("button", { name: "Paramètres" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: "ArrowDown" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: "End" });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: "Home" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: "ArrowLeft", altKey: true });
    expect(first).toHaveFocus();
    fireEvent.click(first);
    fireEvent.click(screen.getByRole("button", { name: "Demain" }));
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(last);
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith("settings");
    expect(first).toHaveAttribute("aria-current", "page");
  });
  it("déplace le focus après la navigation sans le voler aux autres vues", () => {
    const { rerender } = render(
      <>
        <button>Externe</button>
        <ProductShell {...props} />
      </>,
    );
    const next = screen.getByRole("button", { name: "Paramètres" });
    next.focus();
    const main = screen.getByRole("main");
    main.scrollTop = 213;
    rerender(
      <>
        <button>Externe</button>
        <ProductShell {...props} currentItem="settings" />
      </>,
    );
    expect(main).toHaveFocus();
    expect(main.scrollTop).toBe(0);
    expect(next).toHaveAttribute("aria-current", "page");
    const outside = screen.getByRole("button", { name: "Externe" });
    outside.focus();
    rerender(
      <>
        <button>Externe</button>
        <ProductShell {...props} />
      </>,
    );
    expect(outside).toHaveFocus();
    fireEvent.click(screen.getByRole("link", { name: "Aller au contenu" }));
    expect(main).toHaveFocus();
  });
  it("deux instances ont des destinations de saut et des langues indépendantes", () => {
    render(
      <>
        <ProductShell {...props} state={{ kind: "empty" }} />
        <ProductShell {...props} locale="en" state={{ kind: "empty" }} />
      </>,
    );
    const [fr, en] = screen.getAllByRole("main");
    expect(fr.id).not.toBe(en.id);
    expect(within(fr).getByText("Aucune donnée")).toBeVisible();
    expect(within(en).getByText("No data")).toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: "Skip to content" }));
    expect(en).toHaveFocus();
  });
  it("affiche les contenus disponibles hors ligne, l’attente et l’action de reprise", () => {
    const retry = vi.fn();
    const { rerender } = render(<ProductShell {...props} offline />);
    expect(screen.getByText("Contenu")).toBeVisible();
    expect(screen.getByText("Hors connexion")).toHaveAttribute(
      "role",
      "status",
    );
    rerender(<ProductShell {...props} state={{ kind: "loading" }} />);
    expect(screen.getByText("Chargement…")).toHaveAttribute("role", "status");
    expect(screen.queryByText("Contenu")).toBeNull();
    rerender(
      <ProductShell
        {...props}
        locale="en"
        state={{ kind: "error", onRetry: retry }}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not load this content.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
  it("n'invente aucun réglage et conserve une histoire fournie par le produit", () => {
    render(<ProductSettings nameHistory="Nom propre" version="1.2" />);
    expect(
      screen.getByRole("heading", { name: "L’histoire du nom" }),
    ).toBeVisible();
    expect(screen.getByText("Nom propre")).toBeVisible();
    expect(screen.getByText("Version 1.2")).toBeVisible();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
  it("confie le choix de langue, le thème et le mouvement à l’hôte", () => {
    const theme = vi.fn(),
      motion = vi.fn();
    function App() {
      const [locale, set] = useState<"fr" | "en">("fr");
      return (
        <ProductShell {...props} locale={locale}>
          <ProductSettings
            nameHistory={locale === "fr" ? "Le nom" : "The name"}
            onLocaleChange={set}
            theme={{ value: "system", onChange: theme }}
            reducedMotion={{ value: false, onChange: motion }}
          />
        </ProductShell>
      );
    }
    render(<App />);
    fireEvent.change(screen.getByLabelText("Langue"), {
      target: { value: "en" },
    });
    expect(screen.getByText("The name")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Appearance"), {
      target: { value: "dark" },
    });
    expect(theme).toHaveBeenCalledWith("dark");
    fireEvent.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
    expect(motion).toHaveBeenCalledWith(true);
  });
  it("rejette les destinations absentes, désactivées et en double avant le rendu", () => {
    for (const override of [
      { currentItem: "tomorrow" },
      { currentItem: "absent" },
      { items: [...routes, routes[0]] },
      { items: [{ key: "today", label: "" }] },
    ]) {
      expect(() =>
        renderToString(<ProductShell {...props} {...override} />),
      ).toThrow("ProductShell");
    }
  });
});

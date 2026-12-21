import { render, fireEvent } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm as full } from "../src/bpm";
import { bpm, BpmI18nProvider } from "../src/essentials";
import { FIXTURES } from "./fixtures";
describe("Studio and Core share renderers", () => {
  const keys = Object.keys(bpm) as (keyof typeof bpm)[];
  it("has exactly 167 verified mappings in the essentials entry point", () => {
    expect(keys).toHaveLength(167);
    expect(keys).toContain("chat");
    expect(FIXTURES).toHaveProperty("chat");
    expect(keys).toContain("crud");
    expect(FIXTURES).toHaveProperty("crud");
    expect(keys).toContain("gps");
    expect(FIXTURES).toHaveProperty("gps");
    expect(keys).toContain("plcConnector");
    expect(FIXTURES).toHaveProperty("plcConnector");
    for (const key of ["signaturePad", "offlineIndicator", "audio", "video", "aircraftMarker", "flightInstruments", "printLayout", "reportPage", "topNav", "contextMenu", "commentThread", "promptInput", "alarmPanel", "modelSelector", "flightProfile", "image", "fileUploader", "relationGraph", "moonPhase", "celestialBody", "celestialScene", "galaxyView", "orbitalSystem", "solarSystem", "plotlyChart", "altairChart", "scheduler", "skyMap", "liveChart", "flightMap", "mapLayerControl", "chatInterface", "aiQueryBar", "assistantPanel", "map", "pdfViewer", "mapView", "cartographicMap", "geofence", "exportButton", "airportBoard", "seatMap", "gantt", "approvalFlow", "decisionTree", "wizardForm", "dataExplorer", "pivotTable", "empty", "splitView", "flowDiagram", "stateMachine", "orgChart", "drillDown", "jsonEditor", "codeEditor", "markdown", "transition", "masterDetail", "filterPanel", "machineStatus", "sensorGrid", "mapLegend", "treemap", "nfcBadge", "free", "streamingText", "theme", "fab", "toast", "addressInput", "notificationCenter", "filePreview"] as const) {
      expect(keys).toContain(key);
      expect(FIXTURES).toHaveProperty(key);
    }
  });
  it.each(["fr", "en"] as const)("exposes a selectable altitude profile in %s", (locale) => {
    const view = render(<BpmI18nProvider locale={locale}>
      {bpm.flightProfile({
        altitudeUnit: "m",
        points: [
          { id: "a", label: "A", x: 0, altitude: -1 },
          { id: "b", label: "B", x: 5, altitude: 250 },
        ],
      })}
    </BpmI18nProvider>);
    const menu = view.getByRole("combobox", {
      name: locale === "fr" ? "Explorer le profil" : "Explore the profile",
    });
    fireEvent.change(menu, { target: { value: "b" } });
    expect(view.getByRole("status").textContent).toBe("B · 5 min · 250 m");
    expect(view.getByRole("button", { pressed: true }).getAttribute("aria-label")).toBe("B, 250 m");
  });
  it.each(keys)("%s uses the root component in both locales", (key) => {
    const props = FIXTURES[key] as never;
    expect(bpm[key](props).type).toBe(full[key](props).type);
    for (const locale of ["fr", "en"] as const) {
      const render = (child: React.ReactNode) =>
        renderToStaticMarkup(
          <BpmI18nProvider locale={locale}>{child}</BpmI18nProvider>,
        );
      expect(render(bpm[key](props))).toBe(render(full[key](props)));
    }
  });
});
import { fireEvent, render, screen } from "@testing-library/react";
it("moves between tabs by keyboard and handles a removed tab", () => {
  const view = render(
    bpm.tabs({
      tabs: [
        { label: "Un", content: "A" },
        { label: "Deux", content: "B" },
      ],
    }),
  );
  fireEvent.keyDown(screen.getByRole("tab", { name: "Un" }), {
    key: "ArrowLeft",
  });
  expect(document.activeElement).toBe(
    screen.getByRole("tab", { name: "Deux" }),
  );
  expect(screen.getByRole("tabpanel").textContent).toBe("B");
  expect(screen.queryByText("A")).toBeNull();
  view.rerender(bpm.tabs({ tabs: ["Un"] }));
  expect(screen.getByRole("tab").getAttribute("aria-selected")).toBe("true");
  view.rerender(bpm.tabs({ tabs: [] }));
  expect(screen.queryByRole("tablist")).toBeNull();
});
it("names all rating values and indicates only the selected grade", () => {
  render(bpm.rating({ value: 3 }));
  expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
  expect(
    screen
      .getByRole("button", { name: "3 sur 5" })
      .getAttribute("aria-pressed"),
  ).toBe("true");
});
it("does not claim clipboard success without a clipboard", async () => {
  render(bpm.codeBlock({ code: "a" }));
  fireEvent.click(screen.getByRole("button"));
  expect(await screen.findByText("Copie impossible")).toBeTruthy();
});
it("keeps closed answers mounted, hidden and uniquely associated", () => {
  const sections = [{ title: "Voir", content: "Texte" }];
  render(
    <>
      {bpm.accordion({ sections })}
      {bpm.accordion({ sections })}
    </>,
  );
  const [a, b] = screen.getAllByRole("button", { name: "Voir" });
  expect(a.getAttribute("aria-controls")).not.toBe(
    b.getAttribute("aria-controls"),
  );
  expect(screen.queryAllByRole("region")).toHaveLength(0);
  fireEvent.click(b);
  expect(screen.getByRole("region").id).toBe(b.getAttribute("aria-controls"));
  expect(screen.getAllByText("Texte")).toHaveLength(2);
});
it.each(["fr", "en"] as const)("keeps declared states separate from judgments in %s", (locale) => {
  const view = render(<BpmI18nProvider locale={locale}>
    {bpm.machineStatus({title:"Presse", state:"unknown"})}
    {bpm.sensorGrid({sensors:[{id:"north",label:"Nord",value:"—",status:"offline"}]})}
  </BpmI18nProvider>);
  expect(view.getByText(locale === "fr" ? "Inconnu" : "Unknown")).toBeTruthy();
  expect(view.getByText(locale === "fr" ? "Hors ligne" : "Offline").getAttribute("data-sensor-status")).toBe("offline");
  expect(view.container.querySelector("[data-judgment]")).toBeNull();
});

it("does not claim a PLC connection without an explicit adapter", () => {
  const view = render(bpm.plcConnector({ configurationOnly: false }));
  expect(view.getByText("Configuration non vérifiée")).toBeTruthy();
  fireEvent.click(view.getByRole("button", { name: "Connecter" }));
  expect(view.getByText("Aucun adaptateur de connexion configuré")).toBeTruthy();
  expect(view.queryByText("Connecté")).toBeNull();
});

it("renders a supplied GPS position without requesting permission", () => {
  const view = render(bpm.gps({
    label: "Position fournie",
    showMap: false,
    allowGeolocation: false,
    providedLocation: { lat: 48.8566, lng: 2.3522, accuracy: 18 },
  }));
  expect(view.getByText("Position fournie · non vérifiée")).toBeTruthy();
  expect(view.getByText(/48\.856600, 2\.352200/)).toBeTruthy();
  expect(view.queryByRole("button")).toBeNull();
});

it("keeps local CRUD mutations in memory without a network request", () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  const changes = vi.fn();
  const view = render(bpm.crud({
    title: "Carnet local",
    mode: "local",
    initialData: [{ id: "a", name: "Alpha", status: "draft", note: "À relire" }],
    columns: [
      { key: "name", label: "Nom" },
      { key: "status", label: "Statut", type: "badge" },
      { key: "note", label: "Note" },
    ],
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "status", label: "Statut", type: "select", options: [{ value: "draft", label: "Brouillon" }] },
      { key: "note", label: "Note", type: "textarea" },
    ],
    onDataChange: changes,
  }));
  expect(view.getByRole("status").textContent).toContain("Brouillon local");
  expect(view.getByText("Alpha")).toBeTruthy();
  fireEvent.click(view.getByRole("button", { name: "Nouveau" }));
  fireEvent.change(view.getByRole("textbox", { name: "Nom" }), { target: { value: "Beta" } });
  fireEvent.click(view.getByRole("button", { name: "Enregistrer" }));
  expect(view.getByText("Beta")).toBeTruthy();
  expect(changes).toHaveBeenCalledTimes(1);
  expect(fetchSpy).not.toHaveBeenCalled();
  fetchSpy.mockRestore();
});

it("collapses and expands the root with its accessible control", () => {
  const view = render(bpm.orgChart({
    nodes: [{ id: "a", name: "Base" }, { id: "b", name: "Bois", parentId: "a" }],
    expandable: true,
  }));
  expect(view.getByText("Bois")).toBeTruthy();
  fireEvent.click(view.getByRole("button", { name: "Replier Base" }));
  expect(view.queryByText("Bois")).toBeNull();
  fireEvent.click(view.getByRole("button", { name: "Déplier Base" }));
  expect(view.getByText("Bois")).toBeTruthy();
});

it.each([
  ["fr", "Organigramme", "Replier Équipe", "Retour"],
  ["en", "Organization chart", "Collapse Équipe", "Back"],
] as const)("labels both hierarchies in %s", (locale, title, action, back) => {
  const view = render(
    <BpmI18nProvider locale={locale}>
      {bpm.orgChart({ nodes: [{ id: "a", name: "Équipe" }, { id: "b", name: "Centre", parentId: "a" }], expandable: true })}
      {bpm.drillDown({
        onBack: () => {}, onDrill: () => {}, currentLevel: 1,
        levels: ["a", "b"].map(key => ({
          key, label: key, columns: [{ key: "place", label: "Lieu" }],
          items: [{ place: "Centre" }],
        })),
      })}
    </BpmI18nProvider>,
  );
  expect(view.getByRole("group", { name: title })).toBeTruthy();
  expect(view.getByRole("button", { name: action })).toBeTruthy();
  expect(view.getByRole("button", { name: back })).toBeTruthy();
});


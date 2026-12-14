import React from "react";
import { render, cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { bpm } from "../src/bpm";
import { FIXTURES } from "./fixtures";

afterEach(cleanup);

describe("Catalogue · régressions du banc multi-hôtes", () => {
  for (const key of [
    "addressInput",
    "autocomplete",
    "colorPicker",
    "slider",
    "emailComposer",
    "plcConnector",
  ] as const) {
    it(
      key + " links visible labels to distinct controls on two instances",
      () => {
        const field = () => bpm[key](FIXTURES[key] as never);
        const { container } = render(
          <>
            {field()}
            {field()}
          </>,
        );
        const controls = Array.from(
          container.querySelectorAll("input,textarea,select"),
        );
        expect(controls.length).toBeGreaterThan(1);
        expect(new Set(controls.map((c) => c.id)).size).toBe(controls.length);
        for (const field of controls) {
          expect((field as HTMLInputElement).labels?.length).toBeGreaterThan(0);
        }
      },
    );
  }
  it("names each heatmap cell even if a click action is absent", () => {
    render(
      bpm.heatmap({
        data: [[0]],
        xLabels: ["Mars"],
        yLabels: ["Stock"],
        colorScale: { min: "#ffffff", max: "#144d73" },
      }),
    );
    expect(
      screen.getByRole("button", { name: "Stock · Mars · 0" }),
    ).toBeTruthy();
  });
  it("forwards the progress label as the name of the meter", () => {
    render(bpm.progress({ value: 35, label: "Livraisons" }));
    expect(
      screen.getByRole("progressbar", { name: "Livraisons" }),
    ).toBeTruthy();
  });
  for (const key of [
    "waterfall",
    "treemap",
    "stateMachine",
    "predictiveChart",
  ] as const) {
    it(key + " retains its coordinate space in a narrow host", () => {
      const { container } = render(bpm[key](FIXTURES[key] as never));
      const svg = container.querySelector("svg")!;
      expect(svg.getAttribute("viewBox")).toEqual(
        "0 0 " + svg.getAttribute("width") + " " + svg.getAttribute("height"),
      );
      expect(svg.style.maxWidth).toBe("100%");
    });
  }
});

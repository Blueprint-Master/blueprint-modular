import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "../../../components/bpm/Button";
import { bpm } from "../src/bpm";
import {
  compileIdentity,
  contrastRatio,
  identityExample as sample,
  inspectIdentity,
  mixColor,
} from "../src/foundations";

describe("portable product contract", () => {
  it.each(["site", "desktop", "app", "extension"])(
    "generates scoped %s assets with Android parity",
    (platform) => {
      const product = compileIdentity({
        ...sample,
        platform,
        fonts: { ...sample.fonts, heading: "Été 02" },
      });
      expect(product.css).toContain('"Été 02"');
      expect(product.css).toContain(product.selector + '[data-theme="dark"]');
      expect(product.css).not.toMatch(/:root|@import|url\(/);
      expect(product.css).toContain("prefers-reduced-motion");
      expect(product.css).toContain("prefers-color-scheme");
      for (const mode of ["light", "dark"] as const) {
        const vars = product.variables[mode];
        const xml = new DOMParser().parseFromString(
          product.android[
            mode === "dark" ? "values-night/bpm.xml" : "values/bpm.xml"
          ],
          "application/xml",
        );
        expect(xml.querySelector("parsererror")).toBeNull();
        const nodes = Array.from(xml.querySelectorAll("[name]"));
        expect(new Set(nodes.map((n) => n.getAttribute("name"))).size).toBe(
          nodes.length,
        );
        for (const node of nodes.filter((n) => n.nodeName === "color")) {
          expect(node.textContent).toEqual(
            vars["--" + node.getAttribute("name")!.replaceAll("_", "-")],
          );
        }
        expect(xml.querySelector("[name=bpm_target_size]")?.textContent).toBe(
          "48dp",
        );
        expect(
          xml.querySelector("[name=bpm_font_size_base]")?.textContent,
        ).toBe("16sp");
        const check = (a: string, b: string, min = 4.5) =>
          expect(
            contrastRatio(vars["--bpm-" + a], vars["--bpm-" + b]),
          ).toBeGreaterThanOrEqual(min);
        for (const bg of ["bg", "surface"]) {
          for (const text of [
            "text",
            "text-muted",
            "accent",
            "error",
            "success",
            "info",
            "warning",
          ])
            check(text, bg);
          check("control-border", bg, 3);
        }
        for (const color of ["accent", "error"]) {
          for (const suffix of ["", "-hover", "-active"])
            check(color + suffix, color + "-contrast");
        }
        for (const color of ["error", "warning", "success", "info"])
          check(color + "-soft", color + "-text");
      }
    },
  );
  it.each([
    null,
    {},
    { id: "x]{}" },
    { version: 2 },
    { scale: { ...sample.scale, target: 43 } },
    { fonts: { ...sample.fonts, body: '"foo"' } },
    { light: { ...sample.light, accent: "#fff" } },
    { dark: { ...sample.dark, ink: sample.dark.surface } },
    { unknown: true },
    { motion: "slow" },
    { platform: "watch" },
  ])("rejects malformed, unsafe or unreadable specifications %#", (change) => {
    const value =
      change && Object.keys(change).length ? { ...sample, ...change } : change;
    expect(inspectIdentity(value).length).toBeGreaterThan(0);
    expect(() => compileIdentity(value)).toThrow();
  });
  it("reports the exact colour pair and rejects just below the floor", () => {
    const weak = { ...sample, light: { ...sample.light, ink: "#777777" } };
    expect(
      inspectIdentity(weak).find((x) => x.path === "light.ink/surface")?.ratio,
    ).toBeLessThan(4.5);
    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
    expect(() => mixColor("#000000", "#ffffff", 1.01)).toThrow();
  });
  it("isolates outputs and respects forced motion reduction", () => {
    const a = compileIdentity({ ...sample, motion: "reduced" });
    a.identity.fonts.body = "modified";
    expect(sample.fonts.body).toBe("system-ui");
    expect(a.css).not.toContain("prefers-reduced-motion");
    expect(a.css).toContain("animation-iteration-count:1");
  });
});
describe("public controls", () => {
  it("uses the same button on both surfaces and names icon actions", () => {
    const props = { icon: "search", size: "large" as const };
    expect(renderToStaticMarkup(bpm.button(props))).toBe(
      renderToStaticMarkup(<Button {...props} />),
    );
    render(bpm.button(props));
    expect(screen.getByRole("button", { name: "search" })).toBeEnabled();
  });
  it("preserves caller focus events and hint linkage", () => {
    const f = vi.fn();
    render(
      <>
        <span id="format">JJ/MM</span>
        {bpm.input({
          label: "Jour",
          onFocus: f,
          onBlur: f,
          "aria-describedby": "format",
          error: "À vérifier",
        })}
        {bpm.textarea({ label: "Notes" })}
      </>,
    );
    const el = screen.getByLabelText("Jour");
    expect(el).toHaveAccessibleDescription("JJ/MM À vérifier");
    fireEvent.focus(el);
    fireEvent.blur(el);
    expect(f).toHaveBeenCalledTimes(2);
    expect(screen.getByLabelText("Notes")).toHaveProperty(
      "tagName",
      "TEXTAREA",
    );
  });
  it("keeps a controlled decimal while typing and never emits infinity", () => {
    const save = vi.fn();
    function Form() {
      const [value, set] = React.useState<number | null>(null);
      return bpm.numberInput({
        label: "Poids",
        value,
        onChange: (n) => {
          set(n);
          save(n);
        },
        help: "En kg",
        min: -2,
        max: 6,
      });
    }
    render(<Form />);
    const el = screen.getByRole("textbox", { name: "Poids" });
    expect(el).toHaveAccessibleDescription("En kg");
    fireEvent.focus(el);
    const type = (value: string) => fireEvent.change(el, { target: { value } });
    type("−1,");
    expect(el).toHaveValue("-1.");
    type("−1,5");
    expect(save).toHaveBeenLastCalledWith(-1.5);
    type("1e999");
    expect(save).toHaveBeenLastCalledWith(null);
    type("12");
    fireEvent.blur(el);
    expect(save).toHaveBeenLastCalledWith(6);
  });
});

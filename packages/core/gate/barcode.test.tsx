import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Barcode, type BarcodeProps } from "../../../components/bpm/Barcode";
import { BpmI18nProvider } from "../../../components/bpm/i18n";

function markup(props: BarcodeProps, locale: "fr" | "en" = "fr") {
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(
    <BpmI18nProvider locale={locale}><Barcode {...props} /></BpmI18nProvider>
  );
  return host;
}

// Read back the actual SSR geometry, including the leading/trailing quiet zones.
// The test has no access to the encoder tables or its checksum routines.
function modules(props: BarcodeProps) {
  const svg = markup(props).querySelector("svg")!;
  const width = props.width ?? 2;
  const bits = Array(Number(svg.getAttribute("width")) / width).fill("0");
  for (const rect of svg.querySelectorAll("rect[x]")) {
    const start = Number(rect.getAttribute("x")) / width;
    const run = Number(rect.getAttribute("width")) / width;
    bits.fill("1", start, start + run);
  }
  return bits.join("");
}

it("EAN-13 · known symbol, checksum, guard bars and quiet zones", () => {
  const expected = "00000000000" +
    "10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101" +
    "0000000";
  for (const value of ["400638133393", "4006381333931"]) {
    const props = { value, format: "EAN13" as const };
    expect(modules(props)).toBe(expected);
    expect(markup(props).textContent).toBe("4006381333931");
  }
  expect(markup({ value: "000000000000", format: "EAN13" }).textContent).toBe("0000000000000");
});

it("Code 128 B · mixed case, space and final printable ASCII character", () => {
  const bits = modules({ value: "Ab 9~", width: 3 });
  expect(bits.slice(0, 10)).toBe("0000000000");
  expect(bits.slice(-10)).toBe("0000000000");
  // Start B, 33, 66, 0, 25, 94, checksum 15, stop.
  const widths = bits.slice(10, -10).match(/1+|0+/g)!.map(r => r.length).join("");
  expect(widths).toBe("2112141113231214212122223211221311411132222331112");
});

it("different codes stay distinct beyond sixteen characters", () => {
  const prefix = "1234567890123456";
  const a = modules({ value: prefix + "A" });
  expect(a).toHaveLength(10 + 19 * 11 + 13 + 10);
  expect(a).not.toBe(modules({ value: prefix + "E" }));
  expect(modules({ value: "A" })).not.toBe(modules({ value: "E" }));
});

it("rejects malformed or ambiguous values without painting a scannable symbol", () => {
  const invalid: BarcodeProps[] = [
    { value: "4006381333932", format: "EAN13" },
    { value: "40063813339", format: "EAN13" },
    { value: "40063813339x", format: "EAN13" },
    { value: "123", format: "UPC" as BarcodeProps["format"] },
    { value: "é" }, { value: "AB\n" }, { value: "A\x7f" }, { value: "" },
    { value: "123", width: NaN }, { value: "123", height: 0 },
  ];
  for (const data of invalid) {
    const host = markup(data);
    expect(host.querySelector("svg")).toBeNull();
    expect(host.querySelector("[role=status]")?.textContent).toBeTruthy();
  }
  expect(markup(invalid[0], "en").textContent).toContain("valid check digit");
});

it("keeps readable defaults in dark mode and exposes the symbol once", () => {
  const host = markup({ value: " A  B ", height: 71 });
  expect(host.querySelector("svg")).toHaveAttribute("height", "71");
  expect(host.querySelector("[role=img]")).toHaveAttribute("aria-label", "Code 128 B ·  A  B ");
  expect(host.querySelector("rect")).toHaveAttribute("fill", "#ffffff");
  expect(host.querySelector("rect[x]")).toHaveAttribute("fill", "#000000");
  const custom = markup({ value: "A", lineColor: "#142536", background: "#fefefe" });
  expect(custom.querySelector("rect")).toHaveAttribute("fill", "#fefefe");
  expect(custom.querySelector("rect[x]")).toHaveAttribute("fill", "#142536");
});

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Map } from "../../../components/bpm/Map";
import { PdfViewer } from "../../../components/bpm/PdfViewer";

describe("Local embedded media contracts", () => {
  it("renders a supplied coordinate without a map frame or network URL", () => {
    const html = renderToStaticMarkup(
      <Map lat={48.8566} lng={2.3522} height={360} baseLayer={false} />,
    );
    expect(html).not.toMatch(/<iframe|https?:\/\//i);
    expect(html).toContain('data-base-layer="none"');
    expect(html).toContain("48.85660, 2.35220");
  });

  it("isolates an embedded PDF and does not send its referrer", () => {
    const source = "data:application/pdf;base64,JVBERi0xLjQKJSVFT0YK";
    const html = renderToStaticMarkup(
      <PdfViewer src={source} title="PDF local" height={480} />,
    );
    expect(html).toContain('sandbox=""');
    expect(html).toContain('referrerPolicy="no-referrer"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain(source);
  });
});

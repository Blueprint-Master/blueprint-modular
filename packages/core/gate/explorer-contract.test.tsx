import React from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm } from "../src/bpm";
import { BpmI18nProvider } from "../src";
const data = [{ lieu: "Nantes" }];
const col = { key: "lieu", label: "Ville", type: "string" as const };
describe("Data explorer input contracts", () => {
  it("infers classic columns and accepts a typed analytics column", () => {
    for (const element of [
      bpm.dataExplorer({ data }),
      bpm.dataExplorer({ data, mode: "classic" }),
      bpm.dataExplorer({ data, mode: "analytics", columns: [col] }),
    ]) {
      expect(renderToStaticMarkup(element)).toContain("Nantes");
    }
  });
  for (const input of [
    { mode: "analytics", data },
    { mode: "analytics", data, columns: [] },
    { mode: "analytics", data, columns: [{ ...col, type: "text" }] },
    { mode: "analytics", data, columns: [col, col] },
    { mode: "grid", data },
    { data: [null] },
    { data, columns: [null] },
    { data: null },
  ])
    it("reports invalid external input " + JSON.stringify(input), () => {
      for (const locale of ["fr", "en"] as const) {
        const html = renderToStaticMarkup(
          <BpmI18nProvider locale={locale}>
            {bpm.dataExplorer(input as never)}
          </BpmI18nProvider>,
        );
        expect(html).toContain('role="alert"');
      }
    });
});

import { fireEvent, render } from "@testing-library/react";
it("filters exact amounts and bounded intervals, rejecting invalid values", () => {
  const view = render(bpm.dataExplorer({
    mode: "analytics",
    columns: [{key:"n",label:"Quantité",type:"number"}],
    data: [0, 12, 12.5, 15, null, "12x"].map(n=>({n})),
  }));
  for (const [value, expected] of [["12",1],["12,5",1],["12:15",3],["0",1],["12x",0],["12:13:14",0],["",6]] as const) {
    fireEvent.change(view.getByLabelText("Quantité"),{target:{value}});
    expect(view.container.querySelectorAll("tbody tr")).toHaveLength(expected);
  }
});

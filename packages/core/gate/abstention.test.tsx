import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm, interpret, judgmentLabel, type InterpretContext } from "../src/index";
import { BpmI18nProvider } from "../../../components/bpm/i18n";

const base = { reference: 10, direction: "higher_is_better" } as const;
const basis = { unit: "km/h", source: "example", quality: "verified", period: "day" } as const;
describe("Line chart comparison status", () => {
  const data = [{ x: 0, y: 8 }, { x: 1, y: 12 }];
  const incompatible = { ...base, measures: { observed: basis, target: { ...basis, unit: "mph" } } };

  it.each([
    ["fr", "Comparaison indisponible"],
    ["en", "Comparison unavailable"],
  ] as const)("shows a caption for a traceable series without a comparison in %s", (locale, label) => {
    const view = render(<BpmI18nProvider locale={locale}>
      {bpm.lineChart({ data, context: incompatible })}
    </BpmI18nProvider>);
    const chart = screen.getByRole("img", { name: label });
    expect(chart.getAttribute("data-judgment")).toBe("abstain");
    const caption = screen.getByText(label);
    expect(caption.getAttribute("aria-hidden")).toBe("true");
    expect(caption.closest("svg")).toBeNull();
    expect(chart.querySelector("path")?.getAttribute("d")).toMatch(/^M.*L/);
    expect(chart.querySelector("line")).toBeNull();

    view.rerender(<BpmI18nProvider locale={locale}>
      {bpm.lineChart({ data, context: base })}
    </BpmI18nProvider>);
    expect(screen.queryByText(label)).toBeNull();
    expect(screen.getByRole("img").querySelector("line")).not.toBeNull();
  });

  it("only announces series unavailability when the series itself is invalid", () => {
    render(bpm.lineChart({ data: [], context: base }));
    expect(screen.getByRole("status").textContent).toBe("Série indisponible");
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.queryByText("Comparaison indisponible")).toBeNull();
  });
});

describe("Abstention is distinct from equality", () => {
  for (const [label, value, reason] of [
    ["empty", [], "trajectory"], ["wrong type", "3", "value"], ["null", null, "value"],
    ["sparse", new Array(2), "value"], ["invalid last", [{t:1,v:7},{t:2,v:Infinity}], "value"],
    ["bad date", [{t:new Date(NaN),v:3}], "timestamp"],
    ["invalid time", [{t:1e18,v:3}], "timestamp"],
    ["collision", [{t:new Date(1),v:1},{t:1,v:3}], "timestamp"],
  ] as const) {
    it(label, () => {
      const j = interpret(value as never,base);
      expect(j).toEqual({ reason, level:{gap:null,difference:null,status:"abstain"},current:null,severity:null });
      expect(judgmentLabel(j)).toBe("Comparaison indisponible");
      expect(judgmentLabel(j,{locale:"en-US"})).toBe("Comparison unavailable");
    });
  }
  for(const [key,change] of Object.entries({unit:{unit:"mph"},period:{period:"month"},quality:{quality:"unverified"},source:{source:" "}})){
    it("requires compatible evidence for "+key,()=>{
      const context={...base,measures:{observed:basis,target:{...basis,...change}}} as InterpretContext;
      expect(interpret(10,context).reason).toBe(key);
      for(const el of [
        bpm.metric({label:"V",value:10,context}),
        bpm.progress({value:10,max:20,context}),
        bpm.lineChart({data:[{x:0,y:10}],context}),
      ]) {
        const html=renderToStaticMarkup(el);
        expect(html).toContain('data-judgment="abstain"');
        expect(html).not.toMatch(/vs repère|<line |NaN|Infinity/);
      }
    });
  }
  it("keeps labels on the graph separate from an actual time series",()=>{
    const plot=(x:string)=>renderToStaticMarkup(bpm.lineChart({data:[{x,y:9}],context:base}));
    expect(plot("not-a-date")).toContain('data-judgment="abstain"');
    expect(plot("2026-02-28")).toContain('data-judgment="unfavorable"');
    const bar=renderToStaticMarkup(bpm.progress({value:35,label:"Livraisons"}));
    expect(bar).toContain("Livraisons");
    expect(bar).not.toContain("aria-valuenow");
    expect(bar).not.toContain("100 %");
    expect(renderToStaticMarkup(bpm.metric({label:"Essai",value:0.31,context:base}))).toContain("0,31");
  });
  it("uses explicit policy only",()=>{
    const sample={...base,comparisonFrame:[1,2,3]};
    expect(interpret(100,sample).anomaly).toBeUndefined();
    expect(interpret(1,sample).severity).toBeNull();
    expect(interpret(1,{...base,severeGap:18}).severity).toBe(0.5);
    expect(interpret(1,{...base,normalRange:[1,3]}).anomaly?.status).toBe("normal");
    expect(interpret(1,{...base,normalRange:[3,1]}).reason).toBe("policy");
    expect(interpret(1,{...base,severeGap:0}).reason).toBe("policy");
    expect(interpret(10,{...base,measures:{observed:basis,target:basis}}).level.status).toBe("neutral");
  });
  it("does not render a bogus reading, percent or SVG",()=>{
    for(const element of [
      bpm.metric({label:"Test",value:Infinity,context:base}),
      bpm.metric({label:"Test",value:[null] as never,context:base}),
      bpm.progress({value:[],context:base}),
      bpm.progress({value:2,max:0,context:base}),
      bpm.progress({context:base}),
      bpm.lineChart({data:[],context:base}),
      bpm.lineChart({data:[{x:"2026-02-30",y:1}],context:base}),
      bpm.lineChart({data:[{x:1,y:NaN}],context:base}),
    ]){
      const html=renderToStaticMarkup(element);
      expect(html).toContain('data-judgment="abstain"');
      expect(html).not.toMatch(/NaN|Infinity|0 %|vs repère|<svg/);
    }
  });
  it("uses the abstain level for ratings and table cells, with no numerical verdict",()=>{
    const invalid={...base,reference:NaN};
    const rating=(context:InterpretContext)=>renderToStaticMarkup(bpm.rating({value:3,context}));
    const table=(context:InterpretContext)=>renderToStaticMarkup(bpm.table({columns:[{key:"n",label:"Note",context}],data:[{n:3}]}));
    for(const html of [rating(invalid),table(invalid)]) {
      expect(html).toContain('data-judgment="abstain"');
      expect(html).not.toMatch(/NaN|Infinity|vs cible|vs repère/);
    }
    expect(rating(invalid)).toContain("Comparaison indisponible");
    for(const html of [rating(base),table(base)]) expect(html).toContain('data-judgment="unfavorable"');
  });
  it("does not reveal a previous review on return",()=>{
    const card=(question:string)=>bpm.reviewCard({question,answer:"answer"});
    const view=render(card("A"));
    fireEvent.click(screen.getByText("Voir la réponse"));
    view.rerender(card("B"));view.rerender(card("A"));
    expect(screen.queryByText("answer")).toBeNull();
  });
  it("does not attribute old confirmations to a later request",async()=>{
    const copy=vi.fn(async()=>{});
    const field=(value:string)=>bpm.copyField({value,label:"Code",copy});
    const view=render(field("X"));
    fireEvent.click(screen.getByText("Copier"));
    await screen.findByText("Copié");
    view.rerender(field("Y"));view.rerender(field("X"));
    expect(screen.queryByText("Copié")).toBeNull();
    expect(copy).toHaveBeenCalledTimes(1);
    view.rerender(bpm.copyField({label:"Code",value:"Y",copy:(()=>undefined) as never}));
    fireEvent.click(screen.getByText("Copier"));
    await waitFor(()=>expect(screen.getByRole("status").textContent).toContain("manuellement"));
  });
});

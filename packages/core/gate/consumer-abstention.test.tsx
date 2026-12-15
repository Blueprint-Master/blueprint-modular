import { render as mount } from "@testing-library/react";
import { vi } from "vitest";
import React from "react";
import { expect, it } from "vitest";
import { renderToStaticMarkup as render } from "react-dom/server";
import { LiveGauge, ProgressRing, SensorGrid, Sparkline, RadarChart, PredictiveChart, LiveChart } from "../../../components/bpm";

const context = {reference:2, direction:"higher_is_better" as const};
const data = [{x:1,y:3}, {x:2,y:3}];

it("suppresses only the unusable target, not the forecast", () => {
  const basis = {unit:"m", period:"day", source:"fixture", quality:"verified" as const};
  for (const ctx of [{...context, reference:NaN},
    {...context, measures:{observed:basis, target:{...basis,unit:"s"}}}]) {
    const charts = [
      <Sparkline values={[3,3]} context={ctx}/>,
      <RadarChart axes={["A","B","C"]} values={[3,3,3]} max={5} context={ctx}/>,
      <LiveChart data={[{timestamp:Date.now()-1,value:3}]} context={ctx}/>,
      <PredictiveChart historical={data} predicted={[{x:3,y:3}]} context={ctx}/>
    ];
    charts.forEach((element,i) => {
      const html = render(element);
      expect(html).toContain("Comparaison indisponible");
      expect(html).not.toMatch(/NaN|Infinity/);
      expect(html.match(/stroke-dasharray=/g) ?? []).toHaveLength(i===3 ? 1 : 0);
    });
  }
});

it("never substitutes zero, a minimum or a partial series", () => {
  for (const value of [[], [null as never], [{t:NaN,v:3}], [{t:1,v:3},{t:1,v:4}]]) {
    for (const el of [<ProgressRing value={value} context={context}/>,
      <LiveGauge value={value} min={2} context={context}/>,
      <Sparkline values={[3]} points={value} context={context}/>]) {
      const html = render(el);
      expect(html).toContain('data-judgment="abstain"');
      expect(html).not.toMatch(/<svg|aria-valuenow|NaN|Infinity/);
    }
  }
});

it("does not interpret a numeric prefix or substitute a different sample", () => {
  const sensor = {id:"1",label:"A",status:"ok" as const,context};
  for (const reading of [{value:"3 kg"}, {value:" "}, {value:3,history:[]},
    {value:3,history:[{t:0,v:1}]}]) {
    expect(render(<SensorGrid sensors={[{...sensor,...reading}]}/>)).toContain('data-judgment="abstain"');
  }
  expect(render(<SensorGrid sensors={[{...sensor,value:"3.0"}]}/>)).toContain('data-judgment="favorable"');
});

it("advances the live window on new readings even without an interval", () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(100000);
  const chart = (timestamp:number) => <LiveChart context={context} data={[{timestamp,value:3}]}/>;
  const view = mount(chart(101000));
  try {
    expect(view.container.querySelector("svg")?.dataset.judgment).toBe("abstain");
    clock.mockReturnValue(102000);
    view.rerender(chart(102000));
    expect(view.container.querySelector("svg")?.dataset.judgment).toBe("favorable");
  } finally {
    view.unmount();
    clock.mockRestore();
  }
});

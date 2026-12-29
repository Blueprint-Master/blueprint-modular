import React from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { bpm } from "../src/bpm";

afterEach(cleanup);

test("conversion counts a visitor once and names the starting population", () => {
  for (const horizontal of [false,true]) {
    const view = (n:number) => html(bpm.funnelChart({horizontal, showPercentage:true, stages:[
      {label:"Visites",value:n}, {label:"Essais",value:180}, {label:"Abonnés",value:71}
    ]}));
    expect(view(520)).toMatch(/13[,.]7\s*%/);
    expect(view(520)).toContain("Visites · 520");
    expect(view(0)).not.toMatch(/Infinity|NaN|\d\s*%<\/span>/);
    expect(view(-1)).toContain('role="status"');
  }
});

test("heatmap holes are not zero and cannot poison the neighbours", () => {
  const view = html(bpm.heatmap({data:[[0,NaN],[2]],showValues:true,
    colorScale:{min:"#eee",max:"#111"}, xLabels:["A","B"], yLabels:["1","2"]}));
  expect(view).not.toContain("NaN");
  expect(view).toContain(">0<");
  expect(view.match(/>—</g)).toHaveLength(2);
  expect(view).toContain("#111 100%");
});

test("sensor window excludes future samples and plots single observations", () => {
  const now=Date.now();
  const view=html(bpm.liveChart({data:[{timestamp:now-500,value:10},{timestamp:now+60000,value:999}]}));
  expect(view).toContain("<circle");
  expect(view).not.toContain("<path");
});

test("forecast keeps isolated observations and rejects a crossed confidence band", () => {
  const historical=[{x:1,y:0}], predicted=[{x:2,y:3}];
  expect(html(bpm.predictiveChart({historical,predicted})).match(/<circle/g)).toHaveLength(2);
  for (const upper of [{x:2,y:1},{x:3,y:7}]) {
    const view=html(bpm.predictiveChart({historical,predicted,confidenceLower:[{x:2,y:2}],confidenceUpper:[upper]}));
    expect(view).toContain('data-judgment="abstain"');
    expect(view).not.toContain("<svg");
  }
});

test("large sensor and prediction windows never spread samples as function arguments", () => {
  const now=Date.now();
  const historical=Array.from({length:250000},(_,x)=>({x,y:x%2?1e308:-1e308}));
  const live=historical.map(({x,y})=>({timestamp:now-250000+x,value:y}));
  for (const view of [html(bpm.liveChart({data:live,bufferDuration:600})),
    html(bpm.predictiveChart({historical,predicted:[{x:250000,y:10}]}))]) {
    expect(view).toContain("<path");
    expect(view).toContain("250000");
    expect(view.length).toBeLessThan(500000);
    expect(view).not.toMatch(/Infinity|NaN/);
  }
}, 15000);

test("keyboard commands on an inner action never open the notification", () => {
  const open=vi.fn(), mark=vi.fn();
  const view=render(bpm.notificationCenter({notifications:[
    {id:"42",title:"Test",message:"Message",type:"info",timestamp:"2026-01-02T00:00:00Z",read:false}
  ],onMarkRead:mark,onItemClick:open}));
  const button=view.container.querySelector("li button")!;
  for(const key of ["Enter"," "]) expect(fireEvent.keyDown(button,{key})).toBe(true);
  fireEvent.click(button);
  expect(mark).toHaveBeenCalledWith("42");
  expect(open).not.toHaveBeenCalled();
  fireEvent.keyDown(button.closest("li")!,{key:"Enter"});
  expect(open).toHaveBeenCalledTimes(1);
});

test("queries preserve input on rejection and allow a deliberate retry", async () => {
  const query=vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce("OK");
  const view=render(bpm.aiQueryBar({onQuery:query,loading:false}));
  const input=view.getByRole("textbox");
  fireEvent.change(input,{target:{value:"Reste ?"}});
  fireEvent.keyDown(input,{key:"Enter",isComposing:true});
  expect(query).not.toHaveBeenCalled();
  fireEvent.keyDown(input,{key:"Enter"});
  fireEvent.keyDown(input,{key:"Enter",repeat:true});
  await view.findByRole("alert");
  expect(query).toHaveBeenCalledTimes(1);
  expect((input as HTMLInputElement).value).toBe("Reste ?");
  fireEvent.keyDown(input,{key:"Enter"});
  await waitFor(()=>expect(view.getByRole("status").textContent).toBe("OK"));
  expect(query).toHaveBeenCalledTimes(2);
  expect(view.container.textContent).not.toContain("auto_awesome");
});

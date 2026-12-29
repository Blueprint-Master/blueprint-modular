import { interpret, judgmentLabel } from "../../../components/bpm/interpret";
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
  const readings = html(bpm.liveChart({data:live,bufferDuration:600}));
  const forecast = html(bpm.predictiveChart({historical,predicted:[{x:250000,y:10}]}));
  expect(readings).toContain("250000");
  expect(forecast).toContain("250001");
  for (const view of [readings,forecast]) {
    expect(view).toContain("<path");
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

test("read-only heatmap values expose their coordinates on focus, hover and Escape", () => {
  const view = render(bpm.heatmap({
    data: [[72]], xLabels: ["Mer"], yLabels: ["Jour"], colorScale: {min: "#eee", max: "#111"},
  }));
  const cell = view.getByRole("button", {name: "Jour · Mer · 72"});
  fireEvent.focus(cell);
  expect(view.getByRole("tooltip").textContent).toBe("Jour · Mer · 72");
  fireEvent.keyDown(cell, {key: "Escape"});
  expect(view.queryByRole("tooltip")).toBeNull();
  fireEvent.click(cell);
  expect(view.getByRole("tooltip").textContent).toBe("Jour · Mer · 72");
  fireEvent.keyDown(cell, {key:"Escape"});
  fireEvent.mouseEnter(cell);
  expect(view.getByRole("tooltip").textContent).toBe("Jour · Mer · 72");
  fireEvent.mouseLeave(cell);
  expect(view.queryByRole("tooltip")).toBeNull();
});

test("only measured heatmap values can invoke a cell action", () => {
  const onCellClick = vi.fn();
  const view = render(bpm.heatmap({
    data: [[0, NaN]], xLabels: ["A", "B"], yLabels: ["X"], colorScale: {min: "#eee", max: "#111"}, onCellClick,
  }));
  fireEvent.click(view.getByRole("button", {name: "X · A · 0"}));
  fireEvent.click(view.getByRole("img", {name: /X · B/}));
  expect(onCellClick).toHaveBeenCalledTimes(1);
  expect(onCellClick).toHaveBeenCalledWith(0, 0, 0);
});

test("a one-date forecast shows both bounds even without a filled area", () => {
  const view = html(bpm.predictiveChart({
    historical: [{x: 1, y: 1}], predicted: [{x: 2, y: 3}],
    confidenceLower: [{x: 2, y: 2}], confidenceUpper: [{x: 2, y: 4}],
  }));
  const whisker = view.match(/<path d="M [^ ]+ ([^ ]+) V ([^ ]+) /);
  expect(whisker).not.toBeNull();
  expect(Number(whisker![2])).toBeGreaterThan(Number(whisker![1]));
  expect(view.match(/<circle/g)).toHaveLength(2);
});

test("the empty inbox renders without an icon font", () => {
  const view = html(bpm.notificationCenter({notifications: [], onMarkRead: vi.fn()}));
  expect(view).toContain('role="status"');
  expect(view).not.toContain("notifications_off");
});

test("an English reading carries its meaning beyond the number", () => {
  const reading=interpret(12,{reference:10,direction:"higher_is_better",normalRange:[0,11]});
  expect(judgmentLabel(reading,{locale:"en",language:"en"})).toContain("vs reference");
  expect(judgmentLabel(reading,{locale:"en",language:"en"})).toContain("anomaly");
  expect(judgmentLabel(reading,{locale:"en-US"})).toContain("vs repère");
  expect(judgmentLabel(reading,{locale:"fr"})).toContain("vs repère");
});

test("long divider labels may shrink between adjacent blocks", () => {
  const name = "Réception internationale · Atelier n° 14 — 東京 2026";
  const view = render(bpm.divider({label:name,thickness:NaN}));
  const rule = view.getByRole("separator", {name});
  const label = view.getByText(name);
  expect(label.classList.contains("shrink-0")).toBe(false);
  expect(label.style.overflowWrap).toBe("anywhere");
  expect(rule.innerHTML).not.toContain("NaN");
});

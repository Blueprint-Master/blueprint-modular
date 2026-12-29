import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm } from "../src/index";
import { plotInput, representatives, unitPosition } from "../../../components/bpm/plot-scale";

test("An invalid measurement cannot produce broken SVG", () => {
  for (const chart of [bpm.areaChart,bpm.lineChart,bpm.scatterChart,bpm.barChart]) {
    for (const data of [[{x:0,y:NaN}], [{x:Infinity,y:1}], Array(2)]) {
      const html = renderToStaticMarkup(chart({data}));
      expect(html).toContain('role="status"');
      expect(html).not.toContain("<svg");
    }
  }
});

test("Civil days, zero and ranges larger than Number.MAX_VALUE", () => {
  expect(plotInput([{x:"2025-02-29",y:1}])).toBeNull();
  expect(plotInput([{x:"1",y:1},{x:"0",y:2}])?.xs).toEqual([1,0]);
  expect(unitPosition(0,-1e308,1e308)).toEqual(.5);
  for (const chart of [bpm.areaChart,bpm.lineChart,bpm.scatterChart,bpm.barChart]) {
    const html = renderToStaticMarkup(chart({data:[{x:-1e308,y:-1e308},{x:1e308,y:1e308}]}));
    expect(html).not.toMatch(/NaN|Infinity/);
    expect(html).toContain('role="img"');
  }
});

test("Dense series keep extrema and report the visible sample", () => {
  const data = Array.from({length:250000}, (_,x)=>({x,y:1}));
  data[5001].y=-3;
  data[5002].y=5;
  const ids = representatives(data,360);
  expect(ids).toContain(5001);
  expect(ids).toContain(5002);
  expect(ids.length).toBeLessThanOrEqual(1440);
  for (const chart of [bpm.areaChart,bpm.lineChart,bpm.scatterChart,bpm.barChart]) {
    const html = renderToStaticMarkup(chart({data,width:360}));
    expect(html).toContain("250000");
    expect(html).not.toMatch(/NaN|Infinity/);
    expect(html.length).toBeLessThan(500000);
  }
}, 15000);

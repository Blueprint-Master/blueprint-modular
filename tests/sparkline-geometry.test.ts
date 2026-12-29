import { test } from "vitest";
import assert from "node:assert/strict";
import { sparklineGeometry } from "../components/bpm/sparkline-geometry";

test("250k readings keep both peaks and endpoints within the pixel budget", () => {
  const data = new Array(250000).fill(0);
  data[12340] = 9;
  data[12341] = -9;
  const points = sparklineGeometry(data,120,36)!.line.split(" ");
  assert.ok(points.length <= 236);
  assert.equal(points[0],"2,18");
  assert.equal(points[points.length-1],"118,18");
  assert.deepEqual(points.map(p=>p.split(",")[1]).filter(y=>y!=="18"),["2","34"]);
});

test("elapsed time, extreme spans, gaps and flat readings", () => {
  assert.equal(sparklineGeometry([0,1,2],104,24,1,[0,1,10])?.line,"2,22 12,12 102,2");
  assert.equal(sparklineGeometry([-1e308,1e308],104,24,0)?.refY,12);
  assert.equal(sparklineGeometry([1,1],104,24)?.line,"2,12 102,12");
  assert.equal(sparklineGeometry([1,NaN],104,24),null);
  assert.equal(sparklineGeometry(Array(3),104,24),null);
});

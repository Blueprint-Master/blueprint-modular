// Run with Node 22+ after installing Studio. No network and no API key.
// This measures serialized bytes and local work, not an LLM's ability
// to produce code or the time a user needs to finish a real project.
import { performance } from "node:perf_hooks";
import assert from "node:assert/strict";
import { recipes } from "../src/recipes.js";
import { prepare, check } from "../src/bridge.js";
import { compactBrief, readPlan } from "../src/assistant.js";
import { sheetProject, readSheetPlan } from "../src/sheetProject.js";
import { kinds,example } from "../src/sheet.js";
import { auditProduct } from "../src/engine.js";
const bytes=o=>Buffer.byteLength(JSON.stringify(o));
const tasks=[
  ...recipes.map(r=>[r.id,r.components.map(c=>c.name)]),
  ["cash-dashboard",["bpm.metric","bpm.lineChart","bpm.table"]],
  ["bilingual",["Heure mondiale","bpm.timeInput"]],
  ["ambiguous",["carte"]],
  ["unknown",["bpm.something"]],
];
const runs=tasks.map(([id,names])=>{
  const before=prepare("desktop",names);
  const snapshot=structuredClone(before);
  const after=compactBrief(before);
  assert.deepEqual(before,snapshot);
  const ready=!!before.example;
  if (ready) {
    const {steps, rules, ...context} = before;
    const {rules: compactRules, ...compactContext} = after;
    assert.deepEqual(compactContext,context);
    assert.deepEqual(compactRules.slice(0,rules.length),rules);
    assert.ok(bytes(after)<bytes(before));
    assert.deepEqual(steps.map(s=>s.options[0].name),after.example.components.map(c=>c.name));
    const plan=readPlan(JSON.stringify(after.example));
    assert.deepEqual(plan.entries.map(d=>d.name),before.example.components.map(c=>c.name));
    assert.equal(check(after.example).valid,true);
    assert.deepEqual(auditProduct(plan.project),[]);
  } else assert.strictEqual(after,before);
  return {id,ready,before:bytes(before),after:bytes(after)};
});
const sum=(key,rows=runs)=>rows.reduce((total,row)=>total+row[key],0);
const ready=runs.filter(row=>row.ready);
const sendable={count:ready.length,before:sum("before",ready),after:sum("after",ready)};
sendable.savedPercent=+(100*(1-sendable.after/sendable.before)).toFixed(2);
const projects=kinds.map(kind=>{
  const source=JSON.stringify(example(kind));
  const times=[];
  for(let i=0;i<35;i++) {
    const start=performance.now();
    const p=sheetProject(readSheetPlan(source),false,true);
    if(i>=5) times.push(performance.now()-start);
    assert.deepEqual(auditProduct(p),[]);
  }
  times.sort((a,b)=>a-b);
  return {kind,iterations:times.length,medianMs:+((times[14]+times[15])/2).toFixed(2),p95Ms:+times[28].toFixed(2)};
});
console.log(JSON.stringify({node:process.version,scope:"Desktop, UTF-8 JSON, prepared brief vs compact brief. Totals include blocked diagnostics. Only sendable cases can be copied. Local example checks, no model calls or token estimates.",
  runs,ready:ready.length,sendable,
  before:sum("before"),after:sum("after"),projects},null,2));

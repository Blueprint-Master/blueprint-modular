import test from "node:test";
import assert from "node:assert/strict";
import { analyse, civil, kinds, example, parseSheet } from "../src/sheet.js";
import { sheetProject, sheetPrompt, readSheetPlan } from "../src/sheetProject.js";
import { auditProduct, validate, metricComparisonBasis } from "../src/engine.js";
import { draftOf, commitGrid } from "../src/dataGrid.js";
import { compactBrief, readPlan } from "../src/assistant.js";
import { prepare } from "../src/bridge.js";
import { recipes } from "../src/recipes.js";
const run=({kind,base,lines},alt=false)=>analyse(parseSheet(lines),{kind,base},false,alt);
for(const kind of kinds) for (const en of [false,true]) test(kind+" · "+(en?"en":"fr"),()=>{
  const plan=example(kind,en);
  const fromAI=readSheetPlan(JSON.stringify(plan),en);
  assert.deepEqual(fromAI,plan);
  const p=sheetProject(fromAI,en,true);
  assert.deepEqual(auditProduct(JSON.parse(JSON.stringify(p))),[]);
  assert.equal(p.pages[0].blocks.at(-1).analysis.kind,kind);
  assert.equal(JSON.stringify(p).includes("Kizanami"),false);
});
test("working capital, exact amounts, unordered civil dates and deferred receipts",()=>{
  const cash=example("cash");
  assert.equal(run(cash).lowest,960000);
  const delayed=run(cash,true);
  assert.equal(delayed.lowest,-2930000);
  assert.equal(delayed.balance,run(cash).balance);
  assert.equal(civil(delayed.first),"2027-01-05");
  const x={...cash,base:"0,1",lines:'Décaissements;Date;Encaissements\n"0,30";01/03/2024;0\n0;29/02/2024;0,2'};
  assert.equal(run(x).balance,0);
  assert.equal(run(x).first,null);
  assert.equal(run({...x,base:"-10"}).first,"opening");
});
test("unpaid due today is current, oldest ignores paid invoices and boundaries are inclusive",()=>{
  const x={...example("invoices"),base:"2025-03-02",lines:
    "Facture|Échéance|Reste dû\nA|2025-03-02|2\nB|2025-01-31|3\nC|2025-01-01|4\nD|2024-12-31|5\nE|2024-10-12|0"};
  assert.deepEqual(run(x).buckets,[200,300,400,500]);
  assert.equal(run(x).oldest.id,"D");
  assert.equal(run(x,true).late,1400);
});
test("production retains zeros, compares totals, does not mutate source",()=>{
  const x=example("output");
  assert.equal(run(x).gap,-400);
  assert.equal(run(x,true).gap,-8000);
  assert.equal(run(x,true).points[4].value,0);
  assert.deepEqual(x,example("output"));
  assert.equal(run({...x,lines:"Date,Target,Actual\n2026-01-01,0,0"}).gap,0);
});
test("UTF-8 BOM, decimal comma CSV, grouping and quoted TSV",()=>{
  for(const lines of ['\uFEFFDate,Actual,Target\r\n2026-01-01,"1 200,50",0\r\n','Date\tActual\tTarget\n2026-01-01\t"1 200,50"\t0']){
    assert.equal(parseSheet(lines).records[0].actual,120050);
  }
});
test("no fabricated amount, ambiguous reference, invalid calendar or partial ingestion",()=>{
  const header="Date|Actual|Target\n";
  for(const row of ["2024-02-30|4|2","2025-02-29|0|1","2024-01-01||2","2024-01-01|-3|2",
    "2024-01-01|1e4|2","2024-01-01|=2+2|2","2024-01-01|3.001|1","2024-01-01|100000000001|0",
    "2024-01-01|1|0\n01/01/2024|1|0",'2024-01-01|4|"2','2024-01-01|4|0|3'])
    assert.throws(()=>parseSheet(header+row),/Ligne/);
  assert.throws(()=>parseSheet("Invoice;Due;Outstanding\nF;2025-01-01;2\nf;2025-01-03;4"),/double/);
  assert.throws(()=>parseSheet("Date|Target|Target\n2024-01-01|3|2"));
  assert.throws(()=>parseSheet(header+"2024-01-01|0|0\n".repeat(250)));
  assert.throws(()=>parseSheet("x".repeat(30001)));
});
test("a change in Data updates the same table, invalid imports cannot detach calculations",()=>{
  const project=sheetProject(example("output"),false);
  const page=project.pages[0], table=page.blocks.at(-1);
  const draft=draftOf(page,table);
  draft.cells[3][1]="0";
  const updated=commitGrid(project,draft).project;
  assert.deepEqual(auditProduct(updated),[]);
  const next=updated.pages[0].blocks.at(-1);
  assert.equal(run({...next.analysis,lines:next.lines}).gap,-5600);
  assert.equal(run({...table.analysis,lines:table.lines}).gap,-400);
  draft.cells[2][1]="x";assert.throws(()=>commitGrid(project,draft));
  table.lines=example("cash").lines;
  assert.ok(auditProduct(project).length);
  table.analysis.extra="extra";assert.throws(()=>validate(project));
});
test("bounded AI plan, no extra fields, no changed units and no mismatched headers",()=>{
  const plan=example("cash");
  for(const bad of [{...plan,code:"link"},{...plan,kind:"output"},{...plan,base:""},{...plan,base:0},null,[]])
    assert.throws(()=>readSheetPlan(JSON.stringify(bad)));
  assert.equal(JSON.parse(sheetPrompt()).examples.length,3);
  assert.throws(()=>parseSheet("Date|Encaissements USD|Décaissements\n2024-02-01|2|3"));
});
test("resolved brief retains fields, order, repeated requests and validation. No fallback on ambiguity",()=>{
  const job=prepare("desktop",["bpm.metric","bpm.metric","bpm.table"]);
  assert.ok(job.example);
  const packet=compactBrief(job);
  assert.equal(packet.steps,undefined);
  assert.deepEqual(packet.controls,job.controls);
  assert.deepEqual(packet.example,job.example);
  assert.equal(readPlan(JSON.stringify(packet.example)).entries.length,3);
  for (const need of ["carte","bpm.something"]) {
    const blocked=prepare("desktop",[need]);
    assert.equal(compactBrief(blocked),blocked);
  }
});
test("alternate assumptions can be changed without replacing the source",()=>{
  const simulate=(k,n)=>{
    const {lines,base}=example(k);
    return analyse(parseSheet(lines),{kind:k,base},false,true,n);
  };
  assert.equal(simulate("cash",1).lowest,-820000);
  assert.equal(simulate("invoices",1).late,540000);
  assert.equal(simulate("output",Date.parse("2027-01-06")/86400000).gap,-5600);
  for(const n of [-1,0,31,NaN,1.5,"1"]) assert.throws(()=>simulate("cash",n));
  assert.throws(()=>simulate("output",5));
});

test("budget example compares the same period and reconciles sales and expenses",()=>{
  const {title,components}=recipes.find(r=>r.id==="bridge");
  const {project}=readPlan(JSON.stringify({title,components,target:"desktop"}));
  const [metric,waterfall,table]=project.pages[0].blocks.slice(-components.length);
  assert.equal(metricComparisonBasis(metric).status,"comparable");
  assert.equal(metric.unit,"k€");
  assert.equal(metric.observedPeriod,"T1 2026");
  assert.equal(metricComparisonBasis({...metric,referencePeriod:"T2 2026"}).status,"abstain");
  const rows=s=>s.split("\n").map(row=>row.split("|").map(cell=>cell.trim()));
  const [,budget,actual]=rows(table.lines);
  for(const row of [budget,actual])assert.equal(row[1]-row[2],Number(row[3]));
  const steps=rows(waterfall.lines).map(([,value])=>Number(value));
  assert.deepEqual(steps,[Number(budget[3]),actual[1]-budget[1],budget[2]-actual[2]]);
  assert.equal(steps[0],Number(metric.reference));
  assert.equal(steps.reduce((a,b)=>a+b),Number(metric.value));
  assert.equal(Number(metric.value),Number(actual[3]));
});

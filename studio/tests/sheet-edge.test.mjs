import test from "node:test";
import assert from "node:assert/strict";
import { analyse, civil, example, parseSheet } from "../src/sheet.js";
import { sheetProject } from "../src/sheetProject.js";
import { commitGrid, draftOf, materialize, readCells } from "../src/dataGrid.js";

test("quoted CSV and TSV retain order, grouped decimals and leading zeros in the grid", () => {
  const page = sheetProject(example("invoices"), false).pages[0];
  const table = page.blocks.at(-1);
  for (const sep of [",", ";", "\t", "|"]) {
    const lines = '\uFEFF"Outstanding", "Due", "Invoice"\r\n"1 020§07", "29/02/2024", "0007"\r\n'
      .replaceAll(",", sep).replace("§", ",");
    const cells = [["Outstanding", "Due", "Invoice"], ["1 020,07", "29/02/2024", "0007"]];
    assert.deepEqual(readCells(lines), cells);
    const draft = draftOf(page, { ...table, lines });
    assert.deepEqual(draft.cells, cells);
    const preview = materialize(draft);
    assert.deepEqual(preview.analysis, table.analysis);
    assert.equal(analyse(parseSheet(preview.lines), preview.analysis).late, 102007);
  }
});

test("preview rejects invalid analysis edits before save and grid cannot replace settings", () => {
  const project = sheetProject(example("cash", true), true);
  const page = project.pages[0], table = page.blocks.at(-1), draft = draftOf(page, table);
  assert.deepEqual(materialize(draft), table);
  assert.throws(() => materialize({ ...draft, type: "ui_table" }), /analyse/);
  draft.analysis.base = "-300";
  assert.equal(commitGrid(project, draft).project.pages[0].blocks.at(-1).analysis.base, "12000");
  draft.cells[1][1] = "3.141";
  assert.throws(() => materialize(draft), /Ligne 2 · Receipts/);
  assert.throws(() => commitGrid(project, { ...draft, analysis: undefined }), /Receipts/);
});

test("errors name the missing field after reordering or the missing assumption", () => {
  assert.throws(() => parseSheet("Target;Actual;Date\n0;;2024-01-01", true), /Row 2 · Actual/);
  for (const [kind, message] of [["cash", /Opening balance/], ["invoices", /As of/]]) {
    assert.throws(() => analyse(parseSheet(example(kind).lines), { kind, base: "" }, true), message);
  }
});

test("249 maximum amounts stay exact including the final cent", () => {
  const rows = Array.from({length:249}, (_, i) => "I"+i+";2024-01-01;99999999999,99");
  const source = parseSheet(["Invoice;Due;Outstanding", ...rows].join("\n"));
  const r = analyse(source, {kind:"invoices", base:"2024-01-01"}, false, true);
  assert.equal(r.late, 249 * 9999999999999);
  assert.equal(r.total, r.late);
  assert.equal(civil(r.asOf), "2024-01-31");
});

test("deferred receipts net against payments on leap day and extend the horizon", () => {
  const source=parseSheet("Date|Receipts|Payments\n29/02/2024|5|100\n22/02/2024|100|0");
  const r=analyse(source,{kind:"cash",base:"0"},false,true);
  assert.deepEqual(r.points.map(p=>[civil(p.when),p.value]), [
    ["2024-02-22",0], ["2024-02-29",0], ["2024-03-07",500],
  ]);
  assert.equal(r.first,null);
});

test("shutdown ties affect only the earliest day regardless of input order", () => {
  const source=parseSheet("Date|Actual|Target\n2026-04-04|1,01|0\n2026-03-01|1,01|1");
  const r=analyse(source,{kind:"output",base:""},false,true);
  assert.equal(civil(r.peak),"2026-03-01");
  assert.equal(r.gap,1);
  assert.deepEqual(r.points.map(p=>p.value),[0,101]);
});

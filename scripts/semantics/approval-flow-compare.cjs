// Run at project root after installing the locked root and Core dependencies.
// A checkout with d218733 accessible is required (or pass the exact old file).
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const rootDir = path.resolve(__dirname, '../..');
const rootRequire = createRequire(path.join(rootDir, 'package.json'));
const coreRequire = createRequire(path.join(rootDir, 'packages/core/package.json'));
const { buildSync } = rootRequire('esbuild');
const { JSDOM } = (() => { try { return rootRequire('jsdom'); } catch { return coreRequire('jsdom'); } })();
const dom = new JSDOM('<!doctype html><html><body></body></html>');
global.window = dom.window;
global.document = dom.window.document;
global.HTMLElement = dom.window.HTMLElement;
global.IS_REACT_ACT_ENVIRONMENT = true;
const React = rootRequire('react');
const { createRoot } = rootRequire('react-dom/client');
const { act } = React;
const base = 'd2187334ee6d6f467ebd172282e593a4a37a800c';
const previous = process.argv[2] ? fs.readFileSync(process.argv[2]) : execFileSync('git', ['show', `${base}:components/bpm/ApprovalFlow.tsx`], { cwd: rootDir });
assert.equal(createHash('sha1').update(`blob ${previous.length}\0`).update(previous).digest('hex'), 'bcc68f64693952beab96ca6f0cf2c584ee9aa7f4');
function component(input) {
  const js = buildSync({ ...input, bundle: true, platform: 'node', format: 'cjs', write: false, external: ['react'] }).outputFiles[0].text;
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', js)(mod, mod.exports, rootRequire);
  return mod.exports.ApprovalFlow;
}
const before = component({ stdin: { contents: previous.toString('utf8'), loader: 'tsx', resolveDir: rootDir } });
const after = component({ entryPoints: [path.join(rootDir, 'components/bpm/ApprovalFlow.tsx')] });
const cases = JSON.parse(fs.readFileSync(path.join(rootDir, 'docs/semantics/approval-flow-cases.json'), 'utf8'));
// Baseline: same first-pending addressing rule as old UI, except reject blocks all.
function simple(steps) {
  if (!Array.isArray(steps) || steps.some(s => s?.status === 'rejected')) return [];
  try { const id = steps.find(s => s.status === 'pending')?.id; return steps.filter(s => s.id === id).map(s => s.id); }
  catch { return 'exception'; }
}
function signal(Component, steps) {
  const host = document.createElement('div'); document.body.append(host);
  const collected = [], root = createRoot(host);
  try {
    act(() => root.render(React.createElement(Component, { steps, showCommentInput: false, onApprove: id => collected.push(id) })));
    for (const button of host.querySelectorAll('button')) act(() => button.click());
    return collected;
  } catch { return 'exception'; }
  finally { act(() => root.unmount()); host.remove(); }
}
try {
  const records = cases.map(c => ({ scenario: c.scenario, wanted: c.wanted, ancien: signal(before,c.steps), baseline: simple(c.steps), candidat: signal(after,c.steps) }));
  const result = method => ({
    exact: records.filter(r=>JSON.stringify(r[method]) === JSON.stringify(r.wanted)).length,
    valides: records.filter(r=>r.wanted.length && JSON.stringify(r[method]) === JSON.stringify(r.wanted)).length,
    indus: records.filter(r=>!r.wanted.length && Array.isArray(r[method]) && r[method].length).length,
    exceptions: records.filter(r=>r[method]==='exception').length,
  });
  const report = { cases: records.length, positifs: records.filter(r=>r.wanted.length).length, negatifs: records.filter(r=>!r.wanted.length).length, ancien:result('ancien'), baseline:result('baseline'), candidat:result('candidat'), records };
  assert.equal(report.candidat.exact,cases.length); assert.equal(report.candidat.indus,0); assert.equal(report.candidat.valides,report.positifs); assert.equal(report.candidat.exceptions,0);
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host), calls = [];
  const steps = [{id:'one',approver:'Marie',status:'pending'}, {id:'two',approver:'Jean',status:'pending'}];
  const render = () => act(() => root.render(React.createElement(after,{steps,onApprove:id=>calls.push(id),onReject:id=>calls.push('reject:'+id),showCommentInput:false})));
  render(); act(() => host.querySelector('button').click()); steps[0].status='approved'; render(); act(() => host.querySelector('button').click()); steps[0].status='rejected'; render();
  assert.equal(host.querySelectorAll('button').length,0); assert.deepEqual(calls,['one','two']);
  act(() => root.unmount()); host.remove(); report.client_transition = { calls, afterRejectionButtons:0 };
  console.log(JSON.stringify(report,null,2));
} finally { dom.window.close(); }

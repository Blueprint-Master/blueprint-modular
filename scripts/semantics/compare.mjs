import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
import assert from 'node:assert/strict';
import { interpret } from '../../components/bpm/interpret.ts';
const base='bf4ab705babb155bd3e54920b6b5cd2f815db6e5';
const before=execFileSync('git',['show',base+':components/bpm/interpret.ts'],{encoding:'utf8'});
const original=(await import('data:text/javascript;base64,'+Buffer.from(transformSync(before,{loader:'ts',format:'esm'}).code).toString('base64'))).interpret;
const target={reference:3,direction:'higher_is_better'};
const series=values=>values.map((v,t)=>({v,t}));
const obs={unit:'km/h',period:'day',source:'fixture',quality:'verified'};
const metadata=change=>({measures:{observed:obs,target:{...obs,...change}}});
const tests={
  NaN:[NaN],Infinity:[Infinity],empty:[[]],referenceNaN:[3,{reference:NaN}],
  referenceInfinity:[3,{reference:Infinity}],missingDirection:[4,{direction:undefined}],
  unknownDirection:[4,{direction:'contextuel'}],interval:[4,{reference:[2,5]}],
  invalidDate:[[{t:new Date('bad'),v:1}]],duplicateDate:[[{t:0,v:1},{t:0,v:2}]],
  missingValue:[[{t:1}]],invalidLast:[series([3,NaN])],unit:[4,metadata({unit:'m/s'})],
  period:[4,metadata({period:'month'})],unverified:[4,metadata({quality:'unverified'})],
  negativeBand:[3,{neutralBand:-1}],overflow:[Number.MAX_VALUE,{reference:-Number.MAX_VALUE}],
  badFrame:[3,{comparisonFrame:[3,2,NaN]}],badTimestamp:[[{t:Infinity,v:3}]],
  missingUnit:[3,metadata({unit:undefined})],
};
assert.deepEqual(Object.keys(tests),JSON.parse(readFileSync('docs/semantics/cas-invalides.json')));
const valid={
  temperatures:[series([3,5,8,9,6]),{reference:5},'favorable'],
  speed:[series([0,27,18,0]),{reference:1,direction:'lower_is_better',...metadata({})},'favorable'],
  result:[90,{reference:90},'neutral'],progress:[1,{},'unfavorable'],
  band:[90,{reference:91},'neutral'],zero:[0,{reference:0},'neutral'],
};
const simple=(input,c)=>{
  const x=Array.isArray(input)?input.at(-1)?.v:input;
  if(!Number.isFinite(x)||!Number.isFinite(c.reference)) return 'abstain';
  return x===c.reference?'neutral':(x>c.reference)===(c.direction==='higher_is_better')?'favorable':'unfavorable';
};
const rows=Object.entries({...valid,...tests}).map(([id,[v,opts,expected='abstain']])=>{
  const c={...target,...opts};
  const j=interpret(v,c);
  assert.equal(j.level.status,expected,id);
  if(expected==='abstain') {
    assert.ok(j.reason);assert.deepEqual([j.current,j.level.difference,j.level.gap,j.severity],[null,null,null,null]);
    assert.ok(!j.trend&&!j.anomaly);
  }
  return {id,expected,simple:simple(v,c),previous:original(v,c).level.status,candidate:j.level.status,reason:j.reason};
});
console.log(JSON.stringify({base,results:['simple','previous','candidate'].map(method=>({
  method,valid:rows.filter(r=>r.expected!=='abstain'&&r[method]===r.expected).length,
  falseVerdicts:rows.filter(r=>r.expected==='abstain'&&r[method]!=='abstain').length
})),rows},null,2));

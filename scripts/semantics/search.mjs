/** Run at project root, optional argument: archived anonymised holdout. */
import { buildSync } from 'esbuild';
import { readFileSync as read } from 'node:fs';
import { createHash } from 'node:crypto';
import { strict as assert } from 'node:assert';
const docs='docs/semantics/';
const source=read('lib/mcp/registry.ts','utf8');
const registry=JSON.parse(read('lib/generated/mcp-registry.json','utf8'));
const rows=registry.components;
assert.equal(rows.length,188);
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
function engine(code) {
  const blob=buildSync({stdin:{contents:code,resolveDir:process.cwd(),loader:'ts'},bundle:true,alias:{'@':process.cwd()},platform:'node',format:'cjs',write:false}).outputFiles[0].text;
  const mod={exports:{}};
  new Function('module','exports',blob)(mod,mod.exports);
  return mod.exports.searchComponents;
}
const fields=({name,slug,description,category,fullDescription,props,associated})=>
  [name,slug,description,category,fullDescription,props,...(associated??[])].filter(Boolean).join(" ");
for(const r of rows) assert.ok(r._haystack.startsWith(fields(r)),r.name);
const plain=source.replace('semanticText(c)])','""])').replace('registry.components as unknown','registry.components.map(c=>({...c,_haystack:('+fields.toString()+')(c)})) as unknown');
assert.ok(!plain.includes('semanticText(c)])') && plain.includes('_haystack:('));
const simple=plain.replace('fieldMatches(catL, t)','false').replace('if (!hit &&','if (false &&');
const engines=[simple,plain,source].map(engine);
const check=engine("export { searchComponents } from './lib/mcp/registry'");
const inputBytes=[rows.map(r=>[r.name,r.description]),rows.map(r=>[r.name,r.description,r.category,fields(r)]),rows.map(r=>[r.name,r.description,r.category,r._haystack,r.semantics])].map(bytes);
const sets={public:JSON.parse(read(docs+'cases.json','utf8'))};
if(process.argv[2]){
  const data=read(process.argv[2]);
  assert.equal(createHash('sha256').update(data).digest('hex'),read(docs+'holdout.sha256','utf8').slice(0,64));
  sets.transfer=JSON.parse(data);
}
const report={inputBytes,sets:{}};
for(const [key,cases] of Object.entries(sets)){
  const queries=cases.map(([q])=>q);
  const responses=engines.map(fn=>queries.map(q=>fn(q)));
  assert.deepEqual(responses[2],queries.map(q=>check(q)));
  const ms=[[],[],[]];
  for(let i=0;i<3;i++) for(let j=0;j<3;j++){
    const n=(i+j)%3, start=performance.now();
    queries.map(q=>engines[n](q));
    ms[n].push(Number((performance.now()-start).toFixed(2)));
  }
  const results=cases.map(([,expected],i)=>({
    id:i+1,negative:!expected.length,
    order:responses.map(list=>list[i].results.map(r=>r.name)),
  }));
  const ranks=results.map(({id,negative,order},i)=>({id,negative,
    first:order.map(a=>a[0]??null),
    rank:order.map(a=>a.findIndex(name=>cases[i][1].includes(name))+1||null)}));
  const counts=engines.map((_,n)=>{
    const count=f=>ranks.filter(f).length;
    return {hits:count(r=>r.rank[n]===1),top3:count(r=>r.rank[n]&&r.rank[n]<=3),
      wrong:count(r=>!r.negative&&r.first[n]&&r.rank[n]!==1),
      abstainedPositive:count(r=>!r.negative&&!r.first[n]),
      falsePositive:count(r=>r.negative&&r.first[n]),
      abstainedNegative:count(r=>r.negative&&!r.first[n]),
      responseBytes:responses[n].reduce((s,r)=>s+bytes(r),0),ms:ms[n]};
  });
  const loss=ranks.filter(r=>(r.rank[2]??16)>(r.rank[1]??16)).map(r=>r.id);
  const gain=ranks.filter(r=>(r.rank[2]??16)<(r.rank[1]??16)).map(r=>r.id);
  report.sets[key]={counts,loss,gain,ranks};
}
console.log(JSON.stringify(report,null,2));

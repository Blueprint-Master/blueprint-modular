/** A numeric extent must not depend on the JS engine's argument limit. */
export function unitPosition(v: number, min: number, max: number) {
  if (min === max) return 0;
  const span = max - min;
  return Number.isFinite(span) ? (v - min) / span :
    (v / 2 - min / 2) / (max / 2 - min / 2);
}

type Datum = { x: number | string; y: number };
/** `gaps` admet y null : la mesure manque, son abscisse reste. */
export function plotInput(data: readonly { x: number | string; y: number | null }[], numeric = false, gaps = false) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const xs: number[] = [];
  if (!Array.isArray(data)) return null;
  let kind = "";
  for (let i=0; i<data.length; i++) {
    const d = data[i];
    const y = d?.y;
    const missing = gaps && y === null;
    if (!d || (!missing && !Number.isFinite(y))) return null;
    const label = typeof d.x === "string" ? d.x.trim() : "";
    const type = typeof d.x === "number" || /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(label)
      ? "number" : /^\d{4}-\d{2}-\d{2}$/.test(label) ? "date" : "category";
    if (numeric && typeof d.x !== "number") return null;
    if (typeof d.x !== "number" && !label) return null;
    const x = type === "number" ? Number(d.x) : type === "date" ? Date.parse(label) : i;
    if (!Number.isFinite(x) || (type === "date" && new Date(x).toISOString().slice(0,10)!==label)) return null;
    kind = !kind || kind === type ? type : "category";
    xs.push(x);
    minX = Math.min(minX,x); maxX = Math.max(maxX,x);
    if (!missing) { minY = Math.min(minY,y as number); maxY = Math.max(maxY,y as number); }
  }
  if (kind === "category") {
    minX = 0; maxX = xs.length-1;
    for (let i=0; i<xs.length; i++) xs[i]=i;
  }
  return {xs,minX,maxX,minY,maxY,ordered:kind !== "category"};
}

// Retain each bucket's endpoints and extrema in traversal order. The judgment
// always consumes the complete series. Index buckets also support looping paths.
export function representatives(data: readonly Datum[], width: number, order?: number[]) {
  const count = order ? order.length : data.length;
  const buckets = Math.max(1, Math.min(2048, Math.ceil(width)));
  const at = (i: number) => order ? order[i] : i;
  if (count <= 4*buckets) return order ?? Array.from({length:count}, (_,i)=>i);
  const out: number[] = [];
  for (let j=0; j<buckets; j++) {
    const first = Math.floor(j*count/buckets), end = Math.floor((j+1)*count/buckets);
    let lo=first, hi=first;
    for (let i=first+1; i<end; i++) {
      if (data[at(i)].y < data[at(lo)].y) lo=i;
      if (data[at(i)].y > data[at(hi)].y) hi=i;
    }
    for (const i of new Set([first,Math.min(lo,hi),Math.max(lo,hi),end-1])) out.push(at(i));
  }
  return out;
}

export function scatterIndices(data: readonly {x:number;y:number}[], x:(v:number)=>number, y:(v:number)=>number,
  width:number, height:number) {
  if (data.length <= 8192) return data.map((_,i)=>i);
  const cells = new Set<number>(), result: number[] = [];
  let left=0,right=0,top=0,bottom=0;
  for (let i=0; i<data.length; i++) {
    const d=data[i];
    if (d.x<data[left].x) left=i;
    if (d.x>data[right].x) right=i;
    if (d.y<data[bottom].y) bottom=i;
    if (d.y>data[top].y) top=i;
    const key=Math.floor(x(d.x)/width*120)*100 + Math.floor(y(d.y)/height*64);
    if (!cells.has(key)) { cells.add(key); result.push(i); }
  }
  return [...new Set([...result,left,right,top,bottom])].sort((a,b)=>a-b);
}

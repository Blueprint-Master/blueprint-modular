// Fixed units, civil days, exact hundredths. No floating-point aggregation,
// guessed currencies, expressions, remote lookups or implicit missing zeros.
export const kinds = ["cash", "invoices", "output"];
const fields = {
  cash: [["Date"], ["Encaissements", "Receipts"], ["Décaissements", "Payments"]],
  invoices: [["Facture", "Invoice"], ["Échéance", "Due"], ["Reste dû", "Outstanding"]],
  output: [["Date"], ["Réalisé", "Actual"], ["Objectif", "Target"]],
};
const sampleRows = {
  cash: [
    ["2027-01-04", "12400", "8600"], ["2027-01-05", "3200", "6100"],
    ["2027-01-06", "17800", "21100"], ["2027-01-07", "6200", "2400"],
    ["2027-01-08", "7300", "3100"], ["2027-01-11", "9800", "12400"],
  ],
  invoices: [
    ["F-018", "2026-11-18", "1400"], ["F-019", "2026-12-11", "2800"],
    ["F-024", "2026-12-30", "1200"], ["F-031", "2027-01-08", "3900"],
    ["F-032", "2027-01-18", "700"],
  ],
  output: [
    ["2027-01-04", "43", "60"], ["2027-01-05", "56", "60"],
    ["2027-01-06", "52", "60"], ["2027-01-07", "69", "60"],
    ["2027-01-08", "76", "60"],
  ],
};
export function example(kind, en = false) {
  const header = fields[kind].map(pair => pair[Number(en)] || pair[0]);
  return {
    kind, base: { cash: "12000", invoices: "2026-12-30", output: "" }[kind],
    lines: [header, ...sampleRows[kind]].map(row => row.join(" | ")).join("\n"),
  };
}
export const titleOf = (kind, en) => ({
  cash: en ? "Cash flow" : "Trésorerie",
  invoices: en ? "Receivables" : "Créances",
  output: en ? "Output" : "Production",
})[kind];
export const unitOf = kind => kind === "output" ? "kg" : "€";
const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const day = 86400000;
function date(s, fail) {
  const iso = s.replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$2-$1");
  if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(iso) || iso > "9999-12-01" || !Number.isFinite(Date.parse(iso)) ||
      new Date(iso).toISOString().slice(0,10) !== iso)
    fail("Date invalide. Utilisez AAAA-MM-JJ ou JJ/MM/AAAA.", "Invalid date. Use YYYY-MM-DD or DD/MM/YYYY.");
  return Date.parse(iso) / day;
}
export const civil = n => new Date(n * day).toISOString().slice(0,10);
function amount(s, fail, signed = false) {
  if (!/^[+-]?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,]\d{1,2})?$/.test(s))
    fail("Nombre attendu, deux décimales au plus.", "Enter a number with at most two decimals.");
  const [whole, fraction = ""] = s.replace(/[-+\s]/g, "").split(/[.,]/);
  const n = Number(whole + fraction.padEnd(2,"0")) * (s.startsWith("-") ? -1 : 1);
  // 249 rows × two flows plus the opening balance stay below 2^53.
  if (!Number.isSafeInteger(n) || Math.abs(n) > 1e13 || (!signed && n < 0))
    fail("Montant négatif ou hors limites.", "Negative or out-of-range value.");
  return n || 0;
}
function csvLine(line, sep, fail) {
  const out = [];
  let value = "", state = "start";
  for (let i=0; i<line.length; i++) {
    const c=line[i];
    if (state==="quoted") {
      if (c!=='"') value+=c;
      else if (line[i+1]==='"') { value+='"'; i++; }
      else state="closed";
    } else if (c===sep) {
      out.push(value.trim()); value=""; state="start";
    } else if ((state==="start" || state==="closed") && c===" ") continue;
    else if (state==="start" && c==='"') state="quoted";
    else if (c==='"' || state==="closed") fail("Guillemets incorrects.", "Invalid quotes.");
    else { value+=c; state="open"; }
  }
  if (state==="quoted") fail("Guillemet non fermé.", "Unclosed quote.");
  out.push(value.trim());
  return out;
}
export function parseSheet(text, en = false) {
  let row=0, column="";
  const fail=(fr,uk)=>{
    throw Error((row ? (en?"Row ":"Ligne ")+row+" · ":"") + (column?column+" · ":"") + (en?uk:fr));
  };
  if (typeof text!=="string" || text.length>30000 || /[\0\uFFFD]/.test(text))
    fail("Texte UTF-8 limité à 30 000 caractères.", "Use UTF-8 text up to 30,000 characters.");
  const raw=text.replace(/^\uFEFF/,"").replace(/(?:\r\n?|\n)+$/,"").split(/\r\n?|\n/);
  if (raw.length<2 || raw.length>250)
    fail("En-têtes et 1 à 249 lignes attendus.", "Supply headers and 1 to 249 rows.");
  const sep=["\t",";","|",","].find(c=>raw[0].includes(c));
  row=1;
  const header=csvLine(raw[0],sep,fail);
  const names=header.map(fold);
  const kind=kinds.find(k=>names.length===3 && fields[k].every(pair=>pair.some(s=>names.includes(fold(s)))));
  if (!kind) fail("Trois colonnes requises. Reprenez les en-têtes du modèle, dans l’ordre de votre choix.",
    "Use all three sample headers in any order.");
  const order=fields[kind].map(pair=>names.findIndex(n=>pair.some(s=>n===fold(s))));
  const seen=new Set(), source=[header.join(" | ")];
  const records=raw.slice(1).map((line,i)=>{
    row=i+2; column="";
    const r=csvLine(line,sep,fail);
    const invalid=r.findIndex(s=>!s || /[|"\t\r\n]/.test(s));
    if (invalid>=0) column=header[invalid];
    if (r.length!==3 || invalid>=0)
      fail("Trois cellules requises. Indiquez 0 si la valeur est nulle.", "Fill all three cells. Enter 0 for zero.");
    source.push(r.join(" | "));
    const [a,b,c]=order.map(j=>r[j]);
    const cell=j=>{ column=header[order[j]]; };
    cell(0);
    if (kind==="invoices") {
      if (!/^[\p{L}\p{N}][\p{L}\p{N} ._\/-]{0,59}$/u.test(a))
        fail("Référence de facture invalide.", "Invalid invoice reference.");
      const key=a.normalize("NFC").toUpperCase();
      if (seen.has(key)) fail("Facture en double.", "Duplicate invoice.");
      seen.add(key);
      cell(1); const when=date(b,fail);
      cell(2); return {id:a, when, due:amount(c,fail)};
    }
    const when=date(a,fail);
    if (seen.has(when)) fail("Date en double. Regroupez les mouvements du jour.", "Duplicate date. Group daily values first.");
    seen.add(when);
    cell(1); const actual=amount(b,fail);
    cell(2); return {when,actual,plan:amount(c,fail)};
  });
  const lines=source.join("\n");
  if (lines.length>30000) fail("Tableau trop long.", "Table too long.");
  return {kind, lines, order, records:records.sort((a,b)=>a.when-b.when)};
}
export const validAnalysis = a => !!a && typeof a==="object" && !Array.isArray(a) &&
  Object.keys(a).length===2 && kinds.includes(a.kind) && typeof a.base==="string" && a.base.length<=40;

export function analyse(source, settings, en=false, alternate=false, parameter=null) {
  const fail=(fr,uk)=>{throw Error(en?uk:fr);};
  if (!validAnalysis(settings) || source.kind!==settings.kind)
    fail("Les en-têtes ne correspondent plus à cette analyse.", "Headers no longer match this analysis.");
  const {kind,records}=source;
  const base=settings.base.trim();
  if (alternate && parameter!==null && (kind==="output" ? !records.some(r=>r.when===parameter) :
    !Number.isInteger(parameter) || parameter<1 || parameter>30))
    fail("Hypothèse hors limites.", "Invalid assumption.");
  if (kind==="cash") {
    const opening=amount(base,(fr,uk)=>fail("Solde d’ouverture · "+fr,"Opening balance · "+uk),true);
    const flows=new Map();
    function add(when,n) { flows.set(when,(flows.get(when)||0)+n); }
    for (const r of records) {
      add(r.when,-r.plan);
      if (r.actual) add(r.when+(alternate?(parameter??7):0),r.actual);
    }
    let balance=opening, lowest=opening, first=opening<0?"opening":null;
    const points=[...flows].sort(([a],[b])=>a-b).map(([when,n])=>{
      balance+=n;
      if (balance<0 && first===null) first=when;
      lowest=Math.min(lowest,balance);
      return {when,value:balance};
    });
    return {kind,opening,points,lowest,first,balance};
  }
  if (kind==="invoices") {
    const asOf=date(base,(fr,uk)=>fail("Date d’arrêté · "+fr,"As of · "+uk))+(alternate?(parameter??30):0);
    const buckets=[0,0,0,0];
    for (const r of records) {
      const age=asOf-r.when;
      buckets[age<=0 ? 0 : age<=30 ? 1 : age<=60 ? 2 : 3]+=r.due;
    }
    const late=buckets[1]+buckets[2]+buckets[3];
    return {kind,asOf,buckets,late,total:late+buckets[0],oldest:records.find(r=>r.due && r.when<asOf)};
  }
  if (base) fail("La production utilise les objectifs de chaque ligne.", "Output uses the targets in each row.");
  // A single-day loss is calculated against the busiest day. Ties use the first date.
  const peak=records.reduce((a,b)=>a.actual>=b.actual?a:b);
  let total=0,target=0;
  const points=records.map(r=>{
    const value=alternate && r.when===(parameter??peak.when) ? 0 : r.actual;
    total+=value; target+=r.plan;
    return {when:r.when,value,plan:r.plan};
  });
  return {kind,total,target,gap:total-target,peak:peak.when,points};
}

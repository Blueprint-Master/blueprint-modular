import { analyse, parseSheet, titleOf, unitOf, example, kinds } from "./sheet.js";
import { block, sample, palettes, preset, auditProduct } from "./engine.js";

export function sheetProject({kind,base,lines}, en, fictional=false, fromPlan=false) {
  const source=parseSheet(lines,en);
  const analysis={kind,base};
  analyse(source,analysis,en);
  const project=sample("desktop",en);
  const title=titleOf(kind,en);
  const over=fictional ? (en?"Sample data":"Données fictives")
    : fromPlan ? (en?"Imported JSON plan":"Plan JSON importé") : (en?"Local data":"Données locales");
  const theme={cash:"Minuit",invoices:"Argile",output:"Azur"}[kind];
  const p={...project,...preset(project,palettes[theme]), name:title, font:kind==="invoices"?"Georgia":"DM Sans",
    radius:kind==="invoices"?3:kind==="output"?6:16,
    pages:[{...project.pages[0],name:title,blocks:[
      block("mast"),block("heading",{title,over}),
      block("table",{title:en?"Source data":"Données sources",lines:source.lines,analysis}),
    ]}]};
  const errors=auditProduct(p);
  if(errors.length) throw Error(errors[0].msg);
  return p;
}

// The public template has no access to the open project or to pasted data.
export function sheetPrompt(en=false) {
  return JSON.stringify({
    task:en?"Return one JSON object. Use fictional data only. Do not infer missing amounts or dates.":
      "Renvoie un seul objet JSON. Utilise des données fictives. Ne déduis aucun montant ni aucune date manquante.",
    rules:en?"Return only the plan object. Use three strings named kind, base and lines, once each. EUR for cash and invoices, kg for output. Daily totals, unique dates or invoice IDs. Nonnegative amounts, max 2 decimal places. Base is the opening balance, cut-off date or empty for output. 1–249 rows.":
      "Renvoie seulement l’objet plan avec trois chaînes de caractères, kind, base et lines, une fois chacune. Euros pour cash et invoices, kg pour output. Totaux par jour, dates ou numéros de facture uniques. Montants positifs ou nuls, 2 décimales au plus. Base indique le solde d’ouverture, la date d’arrêté ou une chaîne vide pour la production. De 1 à 249 lignes.",
    examples:kinds.map(k=>({...example(k,en),unit:unitOf(k)})).map(({unit,...plan})=>({unit,plan})),
  });
}
export function readSheetPlan(text,en=false) {
  if (typeof text!=="string" || text.length>30000)
    throw Error(en?"Use JSON up to 30,000 characters.":"Plan JSON limité à 30 000 caractères.");
  text=text.replace(/^\uFEFF/,"");
  let data;
  try {data=JSON.parse(text);}
  catch {throw Error(en?"Invalid JSON. Paste the object only.":"JSON illisible. Collez uniquement l’objet.");}
  // JSON.parse silently keeps the last duplicate. A flat, three-string
  // object has exactly three colons outside strings, including escaped keys.
  const members=text.replace(/"(?:[^"\\]|\\.)*"/g,"").split(":").length-1;
  if (members!==3 || !data || !kinds.includes(data.kind) || typeof data.base!=="string" || typeof data.lines!=="string" ||
      Object.keys(data).sort().join()!=="base,kind,lines")
    throw Error(en?"Use kind, base and lines exactly once each.":"Indiquez uniquement kind, base et lines, une seule fois chacun.");
  const source=parseSheet(data.lines,en);
  analyse(source,{kind:data.kind,base:data.base},en);
  return data;
}

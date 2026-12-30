import React, { useRef, useState } from "react";
import { Analysis } from "./Analysis.jsx";
import { analyse, example, kinds, parseSheet, titleOf, unitOf } from "./sheet.js";
import { readSheetPlan, sheetProject, sheetPrompt } from "./sheetProject.js";

export const baseLabel=(kind,en)=>kind==="invoices" ? (en?"As of (YYYY-MM-DD)":"Date d’arrêté (AAAA-MM-JJ)") :
  (en?"Opening balance (€)":"Solde d’ouverture (€)");

export function SheetStart({ initial, en, activate, onDirty, inputText="" }) {
  const t=(fr,uk)=>en?uk:fr;
  const [draft,set]=useState(()=>{
    if(!inputText.trim()) return example(initial,en);
    let kind=initial;
    try {kind=parseSheet(inputText,en).kind;} catch { /* Show the original error in the editor. */ }
    return {kind,base:"",lines:inputText};
  });
  const [fictional,sample]=useState(!inputText.trim());
  const [alternate,change]=useState(false);
  const [error,warn]=useState("");
  const [pending,wait]=useState(false);
  const upload=useRef(0);
  const [notice,tell]=useState("");
  let result, problem="", source, kind=draft.kind;
  const json=draft.lines.trimStart().startsWith("{");
  try {
    const input=json?readSheetPlan(draft.lines,en):draft;
    source=parseSheet(input.lines,en);
    kind=source.kind;
    const base=json?input.base:kind===draft.kind ? draft.base:"";
    if (kind!=="output" && !base.trim())
      throw Error(kind==="cash"
        ? t("Indiquez le solde d’ouverture en euros, même s’il est nul.","Enter the opening balance in euros, even if it is zero.")
        : t("Indiquez la date d’arrêté des créances.","Enter the receivables cut-off date."));
    result={kind,base,lines:source.lines};
    analyse(source,{kind,base},en);
  } catch(e) {problem=e.message;}
  function replace(next, demo=false) {
    ++upload.current;
    onDirty?.(!demo && !!(next.lines || next.base));
    set(next); sample(demo); change(false); warn(""); wait(false); tell("");
  }
  function input(lines, replaced=false) {
    // A real sheet never inherits a sample's opening balance or cut-off.
    let next=draft.kind;
    try {next=parseSheet(lines,en).kind;} catch { /* Let the preview explain. */ }
    replace({kind:next,base:fictional || replaced || !lines.trim() || next!==draft.kind ? "" : draft.base,lines});
  }
  function preset(k) {
    if (!fictional && (draft.lines || draft.base) && !confirm(t("Remplacer la saisie par un exemple ?","Replace your input with sample data?"))) return;
    replace(example(k,en),true);
  }
  async function load(file) {
    if(!file) return;
    const token=++upload.current;
    wait(true);warn("");
    try {
      if(file.size>120000 || !/\.(csv|txt|tsv|json)$/i.test(file.name))
        throw Error(t("Choisissez un CSV, TSV, TXT ou JSON de 120 ko maximum.","Choose a CSV, TSV, TXT or JSON up to 120 KB."));
      const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
      if(token!==upload.current) return;
      if(text.length>30000) throw Error(t("Limite de 30 000 caractères.","30,000 character limit."));
      if (!fictional && (draft.lines || draft.base) &&
          !confirm(t("Remplacer la saisie par ce fichier ?","Replace your input with this file?"))) {
        wait(false);
        return;
      }
      input(text,true);
    } catch(e) {
      if(token===upload.current) {wait(false);warn(e instanceof TypeError?t("Fichier UTF-8 requis.","Use a UTF-8 file."):e.message);}
    }
  }
  const header=example(kind,en).lines.split("\n")[0];
  return <div className="dsStart">
    <div className="dsModes" role="group" aria-label={t("Exemples","Examples")}>
      {kinds.map(k=><button type="button" key={k} aria-pressed={fictional && kind===k}
        onClick={()=>preset(k)}>{titleOf(k,en)}</button>)}
    </div>
    <p>{t("Collez trois colonnes depuis Excel, en-têtes compris. Le calcul reste dans ce navigateur.",
      "Paste three columns from Excel, including headers. Calculations stay in this browser.")}</p>
    <label>{header} · {unitOf(kind)}
      <textarea rows={5} value={draft.lines} spellCheck={false} aria-label={t("Tableau ou plan JSON","Table or JSON plan")}
        onPaste={e=>{
          const el=e.currentTarget;
          if (el.selectionStart!==0 || el.selectionEnd!==el.value.length) return;
          const text=e.clipboardData.getData("text/plain");
          if (!text) return;
          e.preventDefault();
          input(text,true);
        }}
        onChange={e=>input(e.target.value)}/>
    </label>
    <label className="dsFile" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();load(e.dataTransfer.files[0]);}}>
      {t("Déposer ou choisir un fichier","Drop or choose a file")} · CSV, TSV, TXT, JSON
      <input type="file" accept=".csv,.tsv,.txt,.json" onChange={e=>{load(e.target.files[0]); e.target.value="";}}/>
    </label>
    {kind!=="output" && !json && <label>{baseLabel(kind,en)}
      <input value={kind===draft.kind?draft.base:""} maxLength={40}
        onChange={e=>replace({...draft,kind,base:e.target.value},fictional)}/>
    </label>}
    <details>
      <summary>{t("Générer le tableau avec une IA","Generate the table with AI")}</summary>
      <p>{t("Ajoutez ce modèle à votre demande, puis collez le JSON obtenu à la place du tableau.",
        "Add this template to your request and paste the resulting JSON in place of the table.")}</p>
      <textarea readOnly aria-label={t("Consigne pour l’IA","AI instructions")} value={sheetPrompt(en)} rows={4}/>
      <button className="border" onClick={async()=>{
        try {await navigator.clipboard.writeText(sheetPrompt(en));tell(t("Modèle fictif copié.","Sample template copied."));}
        catch {tell(t("Copie indisponible. Sélectionnez le modèle.","Select the template to copy it."));}
      }}>{t("Copier le modèle sans mes données","Copy template without my data")}</button>
      <span role="status">{notice}</span>
    </details>
    {pending?<p role="status">{t("Lecture…","Reading…")}</p>:
      error || problem?<p role="alert">{error||problem}</p>:<>
        <p>{titleOf(kind,en)} · {source.records.length} {t("ligne(s)","row(s)")} · {unitOf(kind)} · {fictional?t("Exemple fictif","Sample data"):json?t("Plan JSON à vérifier","Check imported JSON data"):t("Données saisies","Entered data")}</p>
        <Analysis source={source} settings={{kind,base:result.base}} en={en} alternate={alternate} change={change}/>
        <p>{t("La copie locale et les exports contiennent les lignes sources. La simulation reste temporaire.",
          "The local copy and exports contain the original rows. Simulations are temporary.")}</p>
        <button type="button" className="primary" onClick={()=>{
          try {activate(sheetProject(result,en,fictional,json));} catch(e){warn(e.message);}
        }}>{t("Créer l’application locale","Create local app")}</button>
      </>}
  </div>;
}

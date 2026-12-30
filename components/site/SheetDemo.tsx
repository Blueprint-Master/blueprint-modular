"use client";
import {useState} from "react";
import {STUDIO} from "./SiteNav";
import {Analysis} from "@/studio/src/Analysis.jsx";
import {example, kinds, parseSheet, titleOf} from "@/studio/src/sheet.js";
import "@/studio/src/analysis.css";

export function SheetDemo({en}:{en:boolean}) {
  const [kind,pick]=useState("cash");
  const [alternate,change]=useState(false);
  const t=(fr:string,uk:string)=>en?uk:fr;
  const {base,lines}=example(kind,en);
  const question={
    cash:t("Et si vos clients payaient une semaine plus tard ?","What if customers paid a week later?"),
    invoices:t("Quelle part de l’encours est déjà en retard ?","How much is already overdue?"),
    output:t("Et si le meilleur jour de la semaine était à l’arrêt ?","What if your busiest day were lost?"),
  }[kind];
  return <section className="msSheet msContainer" id="tableur" aria-labelledby="dsTitle">
    <div className="dsIntro">
      <p>{t("À partir d’un tableau","From a spreadsheet")}</p>
      <h2 id="dsTitle">{question}</h2>
      <div role="group" aria-label={t("Cas métier","Use case")} className="dsModes">
        {kinds.map(k=><button type="button" key={k} aria-pressed={kind===k} onClick={()=>{pick(k);change(false);}}>{titleOf(k,en)}</button>)}
      </div>
      <p>{t("Données fictives. Testez une hypothèse, puis créez votre propre simulation dans Studio.",
        "Sample data. Test an assumption, then build your own simulation in Studio.")}</p>
      <a className="msAction" href={STUDIO+"?sheet="+kind+"&lang="+(en?"en":"fr")}>
        {t("Utiliser mon tableau","Use my spreadsheet")} <span aria-hidden>→</span>
      </a>
    </div>
    <div>
      <Analysis key={kind} source={parseSheet(lines,en)} settings={{kind,base}} en={en} alternate={alternate} change={change}/>
      <details>
        <summary>{t("Vérifier les données de départ","Check the source data")}</summary>
        <pre>{lines}</pre>
      </details>
    </div>
  </section>;
}

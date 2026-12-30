import React, { useState } from "react";
import { analyse, civil, titleOf, unitOf } from "./sheet.js";

function Flow({ points, opening, format, date, label, t }) {
  // The range and the plot share a discrete event index, including opening.
  const values = [opening, ...points.map(p=>p.value)];
  const low = Math.min(...values);
  const [offset, set] = useState(null);
  const i = offset === null ? values.indexOf(low) : Math.min(offset,points.length);
  const min = Math.min(0,low), max = Math.max(0,...values);
  const x = j => 10+580*j/points.length;
  const y = v => 12+132*(max-v)/(max-min||1);
  const path = values.map((v,j)=>(j?"L":"M")+x(j)+" "+y(v)).join(" ");
  const selected=i===0?t("Ouverture","Opening"):date(points[i-1].when);
  return <div className="dsFlow">
    <svg viewBox="0 0 600 164" role="img" aria-label={label}>
      {[0,1,2,3].map(j=><path key={j} d={"M10 "+(12+j*44)+"H590"} stroke="currentColor" opacity=".14"/>)}
      <path d={path+" V"+y(0)+" H10 Z"} fill="currentColor" opacity=".12"/>
      <path d={"M10 "+y(0)+"H590"} stroke="currentColor" strokeDasharray="5 5"/>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
      <path d={"M"+x(i)+" 10V152"} stroke="currentColor" opacity=".65"/>
      {values.length<30 && values.map((v,j)=><circle key={j} cx={x(j)} cy={y(v)} r="3" fill="currentColor"/>)}
      <circle cx={x(i)} cy={y(values[i])} r="7" stroke="#0c333a" strokeWidth="2" fill={values[i]<0?"#ffbb77":"currentColor"}/>
    </svg>
    <div className="dsRead"><span>{selected}</span><strong>{format(values[i])}</strong></div>
    <input type="range" min="0" max={points.length} value={i}
      aria-label={t("Explorer les soldes","Inspect balances")}
      aria-valuetext={selected+" · "+format(values[i])}
      onChange={e=>set(Number(e.target.value))}/>
    <small>{t("Un point par date de mouvement, après l’ouverture. Les pointillés indiquent zéro.",
      "One point per transaction date after opening. The dashed line marks zero.")}</small>
  </div>;
}
export function Analysis({ source, settings, en=false, alternate, change }) {
  const t=(fr,uk)=>en?uk:fr;
  const {kind}=source;
  const currency=unitOf(kind);
  const numbers=new Intl.NumberFormat(en?"en-GB":"fr-FR",{maximumFractionDigits:2});
  const format=n=>numbers.format(n/100)+"\u00a0"+currency;
  const date=n=>en ? civil(n) : civil(n).split("-").reverse().join("/");
  const [picked,select]=useState(null);
  const parameter=picked?.source===source.lines ? picked.value:null;
  const r=analyse(source,settings,en,alternate,parameter);
  let caption,value,note,visual,action,detail;
  if (kind==="cash") {
    caption=t("Solde le plus bas","Lowest balance");
    value=r.lowest;
    note=r.first===null?t("Aucun solde négatif","No negative balance"):
      r.first==="opening"?t("Découvert à l’ouverture","Negative opening balance"):
      t("Premier découvert le ","First negative balance on ")+date(r.first);
    action=t("Retard des encaissements","Delayed receipts");
    detail=t("Ouverture ","Opening ")+format(r.opening)+t(" · Clôture "," · Closing ")+format(r.balance);
    visual=<Flow key={String(alternate)+"|"+parameter+"|"+settings.base+source.lines} points={r.points} opening={r.opening} format={format} date={date} label={note} t={t}/>;
  } else if (kind==="invoices") {
    caption=t("Créances échues","Past due");
    value=r.late;
    note=t("Au ","As of ")+date(r.asOf)+t(" · Encours "," · Outstanding ")+format(r.total);
    action=t("Sans règlement","No payments");
    detail=r.oldest?t("Plus ancienne facture échue","Oldest overdue invoice")+" · "+r.oldest.id+" · "+date(r.oldest.when):
      t("Aucune facture en retard","No overdue invoices");
    const names=[t("Non échu","Not due"),"1–30 "+t("j","d"),"31–60 "+t("j","d"),"61 "+t("j et plus","days or more")];
    visual=<div className="dsAges">{r.buckets.map((n,i)=><div key={i}>
      <span>{names[i]}</span><b>{format(n)}</b>
      <div><i style={{width:100*n/(r.total||1)+"%"}}/></div>
    </div>)}</div>;
  } else {
    caption=r.gap<0?t("Manque à produire","Shortfall"):r.gap>0?t("Au-delà de l’objectif","Above target"):t("Objectif atteint","Target met");
    value=Math.abs(r.gap);
    note=t("Réalisé ","Actual ")+format(r.total)+t(" sur "," of ")+format(r.target);
    action=t("Simuler un arrêt","Simulate shutdown");
    detail=t("Chaque trait marque l’objectif. Par défaut, l’arrêt touche le jour le plus productif.",
      "Each tick marks the target. The busiest day is selected by default.");
    const max=Math.max(1,...r.points.flatMap(p=>[p.plan,p.value]));
    visual=<div className="dsOutput" tabIndex={r.points.length>6?0:undefined} role="group" aria-label={titleOf(kind,en)}>
      {r.points.map(p=><div key={p.when}>
        <span>{date(p.when)}</span>
        <div><i style={{width:100*p.value/max+"%"}}/><em style={{left:100*p.plan/max+"%"}}/></div>
        <b>{format(p.value)}</b><small>{t("Objectif","Target")} {format(p.plan)}</small>
      </div>)}
    </div>;
  }
  return <div className="dsReport" data-kind={kind}><div className="dsLayout">
    <div className="dsLead">
      <div aria-live="polite" aria-atomic="true">
        <span className="dsCaption">{caption}</span>
        <strong className="dsNumber">{format(value)}</strong>
        <div className="dsNote">{note}</div>
      </div>
      <div className="dsScenario" role="group" aria-label={t("Simulation","Simulation")}>
        <button type="button" aria-pressed={!alternate} onClick={()=>change(false)}>{t("Base","Baseline")}</button>
        <button type="button" aria-pressed={alternate} onClick={()=>change(true)}>{action}</button>
      </div>
      {alternate && <label className="dsParameter">
        {kind==="output"?t("Jour d’arrêt","Shutdown date"):kind==="cash"?t("Retard","Delay"):t("Horizon","Horizon")}
        <select value={parameter??(kind==="output"?r.peak:kind==="cash"?7:30)}
          onChange={event=>select({source:source.lines,value:Number(event.target.value)})}>
          {kind==="output"?source.records.map(row=><option key={row.when} value={row.when}>{date(row.when)}</option>):
            Array.from({length:30},(_,i)=><option key={i} value={i+1}>{i+1} {i?t("jours","days"):t("jour","day")}</option>)}
        </select>
      </label>}
      <small>{detail}</small>
    </div>
    {visual}</div>
  </div>;
}

import React, {useState} from "react";
import {createRoot} from "react-dom/client";
import {bpm,interpret} from "@blueprint-modular/core";
import "@blueprint-modular/core/portable.css";
import "./style.css";
const values=[3,5,8,9,6];
const data=values.map((y,i)=>({x:6+3*i,y}));
const basis={unit:"°C",period:"18 h",quality:"verified",source:"Exercice local"};
const faults=[{}, {unit:"°F"}, {period:"12 h"}, {quality:"unverified"}];
const messages={
 unit:"L’observation est en °C et la cible en °F. Aucune conversion automatique.",
 period:"Les relevés portent sur deux heures différentes.",
 quality:"La source du repère reste à vérifier."
};
function Demo(){
 const [choice,choose]=useState(0),[review,grade]=useState("");
 const context={reference:5,neutralBand:0,direction:"higher_is_better",measures:{observed:basis,target:{...basis,...faults[choice]}}};
 const result=interpret(6,context);
 return <main>
  <header><b>.modular</b><span>EXERCICE 05</span></header>
  <h1>Lire un écart</h1>
  <p>Cette station fictive vise au moins 5 °C à 18 h. Changez le repère pour vérifier quand la comparaison reste possible.</p>
  <nav aria-label="Repère">{["Même base","Unité différente","Autre heure","Source incertaine"].map((label,i)=>
   <button key={i} aria-pressed={i===choice} onClick={()=>choose(i)}>{label}</button>)}</nav>
  <div className="grid">
   <article id="station"><small>RELEVÉ À 18 H</small>
    {bpm.metric({label:"Température (°C)",value:6,context})}
    <p role="status">{messages[result.reason]??"Le relevé dépasse le seuil fixé de 1 °C."}</p>
   </article>
   <article id="chart"><small>TEMPÉRATURE · °C</small>
    {bpm.lineChart({data,context,width:440,height:148})}
    <div className="scale">{data.map(({x,y})=><span key={x}>{x} h<b>{y}°</b></span>)}</div>
    <p>La ligne pointillée indique le repère de fin de journée quand il est comparable.</p>
   </article>
   <article id="tasks"><small>EXERCICES</small>
    {bpm.progress({value:1,max:3,showValue:true,label:"1 sur 3",context:{reference:3,direction:"higher_is_better"}})}
    <p>Résultat d’un calcul indépendant</p>
    {bpm.copyField({value:"90",label:"12 × 7,5",copy:text=>navigator.clipboard.writeText(text)})}
   </article>
   <article id="review"><small>RAPPEL ACTIF</small>
    {bpm.reviewCard({question:"Pourquoi éviter de soustraire directement °C et °F ?",answer:"Les deux échelles ont des origines et des graduations différentes.",onReview:b=>grade(b?"Acquis":"À reprendre")})}
    <output>{review}</output>
   </article>
  </div>
  <footer>Valeurs d’exercice · Réponses conservées pendant la session · Aucun service distant</footer>
 </main>
}
createRoot(document.querySelector("#app")).render(<Demo/>);

"use client";
import {useState} from "react";
import Link from "next/link";
import {Search,Download} from "lucide-react";
import {useI18n} from "@/lib/i18n/LocaleProvider";
import {showcases} from "@/studio/src/showcases.js";
import registry from "@/lib/generated/bpm-components.json";
import {STUDIO} from "./SiteNav";

const clean=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export function ApplicationExamples(){
 const {locale}=useI18n(),en=locale==="en";
 const [query,search]=useState(""),[id,pick]=useState("memomaki");
 const matches=showcases.filter(s=>clean([s.name,s.fr,s.en,...s.plan.components.map(c=>c.name)].join(" ")).includes(clean(query.trim())));
 const active=matches.find(s=>s.id===id)||matches[0];
 return <div className="msCases msContainer">
 <h1>{en?"Application examples":"Exemples d’applications"}</h1>
 <p>{en?"Adapted screens with sample data. Try a component, inspect its documentation or use the plan in Studio. Examples are in French.":"Ces écrans sont des adaptations avec des données fictives. Essayez-les, ouvrez la fiche d’un composant ou reprenez le plan dans Studio."}</p>
 <div className="msBrowser">
 <div className="msIndex">
 <label><Search aria-hidden/><input type="search" value={query} onChange={e=>search(e.target.value)} aria-label={en?"Search examples":"Chercher un exemple"} placeholder={en?"App or component":"Application ou composant"}/><span aria-live="polite">{matches.length}</span></label>
 <div className="msScroll">{matches.map(item=><button key={item.id} aria-pressed={item===active} onClick={()=>pick(item.id)}>{item.name}<small>{en?item.en:item.fr}</small></button>)}</div>
 {active&&<select aria-label={en?"Choose an example":"Choisir un exemple"} value={active.id} onChange={e=>pick(e.target.value)}>{matches.map(s=><option key={s.id} value={s.id}>{s.name} · {en?s.en:s.fr}</option>)}</select>}
 </div>
 {active?<><div className="msStage"><iframe title={active.name} key={active.id} src={"/atelier/index.html?showcase="+active.id}/></div>
 <div className="msSpecs">
 <p className="msKicker">{active.name}</p><h2>{en?active.en:active.fr}</h2>
 <ul>{active.plan.components.map((c,i)=>{
 const slug=registry.components.find(b=>b.name===c.name)?.slug;
 return <li key={i}>{slug?<Link href={"/composants/"+slug}><code>{c.name}</code></Link>:<code>{c.name}</code>}</li>})}</ul>
 <p lang="fr">{active.limit}</p>
 <a className="msAction" href={STUDIO+"?model="+active.id}>{en?"Open in Studio":"Ouvrir dans Studio"}</a>
 <a className="msOutline" href={"data:application/json;charset=utf-8,"+encodeURIComponent(JSON.stringify(active.plan,null,2))} download={active.id+"-plan.json"}><Download aria-hidden/>{en?"AI plan":"Plan pour une IA"}</a>
 </div></>:<p role="status">{en?"No matches. Try another word.":"Aucun résultat. Essayez un autre mot."}</p>}
 </div></div>
}

"use client";
import { useState } from "react";
import { Monitor, Smartphone, Moon, Sun, RotateCcw, Plus, X, ArrowUpRight } from "lucide-react";
import { STUDIO } from "./SiteNav";
import registry from "@/lib/generated/bpm-components.json";

export function ComponentTrial({name, en, suggested}: {name:string; en:boolean; suggested:string[]}) {
  const [phone, narrow] = useState(false);
  const [dark, shade] = useState(false);
  const [cycle, restart] = useState(0);
  const [others, select] = useState<string[]>([]);
  const [query, search] = useState("");
  const [loaded, ready] = useState("");
  const [failed, fail] = useState("");
  const names = [name, ...others];
  const key = ["trial",phone?"app":"site",dark?"dark":"light",...names.map(n=>n.slice(4))].join(":");
  const lang = en ? "en" : "fr";
  const args = encodeURIComponent(key) + "&lang=" + lang;
  const frame = args + "-" + cycle;
  const toggle = (n:string) => {
    select(prev=>prev.includes(n) ? prev.filter(v=>v!==n) : prev.length<2 ? [...prev,n] : prev);
    search("");
  };
  const normalize = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const options = registry.components.filter(c => !names.includes(c.name) &&
    normalize(c.name + " " + c.description).includes(normalize(query.trim())))
    .sort((a,b)=> Number(suggested.includes(b.name))-Number(suggested.includes(a.name)));
  const mode = phone ? (en?"Phone":"Mobile") : (en?"Website":"Site");
  const title = en?"Interactive trial":"Essai interactif";
  return <section className="bmTrial" aria-label={title}>
    <div className="btTools">
      <strong>{title}</strong>
      <div>
        <button type="button" aria-pressed={!phone} onClick={()=>narrow(false)}><Monitor/>{en?"Website":"Site"}</button>
        <button type="button" aria-pressed={phone} onClick={()=>narrow(true)}><Smartphone/>{en?"Phone":"Mobile"}</button>
        <button type="button" aria-pressed={dark} aria-label={en?"Dark mode":"Mode sombre"} onClick={()=>shade(!dark)}>{dark?<Sun/>:<Moon/>}</button>
        <button type="button" aria-label={en?"Restart example":"Réinitialiser l’exemple"} onClick={()=>restart(c=>c+1)}><RotateCcw/></button>
      </div>
    </div>
    <div className="btSurface" data-phone={phone}>
      {loaded!==frame && <span role="status">{en?"Loading example…":"Chargement de l’exemple…"}</span>}
      <iframe key={frame} title={mode+" · "+names.join(", ")} src={"/atelier/index.html?showcase="+args}
        onLoad={()=>ready(frame)} onError={()=>{ready(frame);fail(frame)}}/>
      {failed===frame && <span role="alert">{en?"Example unavailable":"Exemple indisponible"}</span>}
    </div>
    <div className="btCompose">
      <div className="btSet"><b>{name}</b>{others.map(n=><button type="button" key={n}
        aria-label={(en?"Remove ":"Retirer ")+n} onClick={()=>toggle(n)}>{n}<X/></button>)}</div>
      {others.length<2 && <details>
        <summary><Plus/>{en?"Combine with another component":"Associer un composant"}</summary>
        <input type="search" value={query} onChange={e=>search(e.target.value)}
          aria-label={en?"Find a component":"Chercher un composant"} placeholder={en?"Search by name":"Nom ou usage"}/>
        <div className="btOptions">{options.map(c=><button key={c.slug} type="button" onClick={()=>toggle(c.name)}>
          <b>{c.name}</b><span>{c.description}</span></button>)}
          {!options.length && <span role="status">{en?"No match":"Aucun résultat"}</span>}</div>
      </details>}
      <div className="btFoot"><small>{en?"Studio sample data. Your changes here are temporary.":"Données d’exemple. Les modifications de l’essai sont temporaires."}</small>
        <a href={STUDIO+"?model="+args}>{en?"Open in Studio":"Ouvrir dans Studio"}<ArrowUpRight/></a></div>
    </div>
  </section>;
}

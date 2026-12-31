"use client";
import { useEffect, useRef, useState } from "react";
import { Monitor, Smartphone, Moon, Sun, RotateCcw, Plus, X, ArrowUpRight } from "lucide-react";
import { STUDIO } from "./SiteNav";
import registry from "@/lib/generated/bpm-components.json";
import english from "@/lib/mcp/descriptions-en.json";

import { weekCount, weekNames, weekSample } from "@/studio/src/week.js";

// "load" is also emitted by an iframe showing an error page. Only the
// current preview, after mounting its inner document, can confirm readiness.
function Preview({args, title, en, retry}: {args:string; title:string; en:boolean; retry:()=>void}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [state, set] = useState<"loading"|"ready"|"failed">("loading");
  useEffect(() => {
    const timeout = window.setTimeout(() => set("failed"), 18000);
    function receive(event: MessageEvent) {
      if (event.origin !== location.origin || event.source !== ref.current?.contentWindow ||
          event.data !== "modular:trial-ready") return;
      clearTimeout(timeout);
      set("ready");
    }
    window.addEventListener("message", receive);
    // A cached editor can mount before hydration has registered the listener.
    ref.current?.contentWindow?.postMessage("modular:trial-check", location.origin);
    return () => { clearTimeout(timeout); window.removeEventListener("message", receive); };
  }, []);
  return <>
    <iframe ref={ref} title={title} src={"/atelier/index.html?showcase="+args}
      onError={()=>set("failed")}/>
    {state==="loading" && <span role="status">{en?"Loading example…":"Chargement de l’exemple…"}</span>}
    {state==="failed" && <span role="alert">{en?"Preview unavailable":"Aperçu indisponible"}
      <button type="button" onClick={retry}>{en?"Retry":"Réessayer"}</button></span>}
  </>;
}

export function ComponentTrial({name, en, suggested, initialOthers = []}: {
  name:string; en:boolean; suggested:string[]; initialOthers?:string[];
}) {
  const [phone, narrow] = useState(false);
  const [dark, shade] = useState(false);
  const [cycle, restart] = useState(0);
  const [others, select] = useState<string[]>(initialOthers);
  const [query, search] = useState("");
  const [stopped, stop] = useState(false);
  const scenario = useRef<HTMLDivElement>(null);
  const addControl = useRef<HTMLElement>(null);
  const selection = useRef<HTMLDivElement>(null);
  const names = [name, ...others];
  const short = names.map(n=>n.slice(4));
  const count = weekCount(short);
  const shared = count >= 2;
  const { total, target } = weekSample(en, stopped);
  const key = ["trial",phone?"app":"site",dark?"dark":"light",
    ...(shared && stopped ? ["~stop"] : []), ...short].join(":");
  const [browsing, browse] = useState(false);
  const lang = en ? "en" : "fr";
  const args = encodeURIComponent(key) + "&lang=" + lang;
  const frame = args + "-" + cycle;
  function change(next: string[]) {
    select(next);
    if (weekCount([name,...next].map(n=>n.slice(4))) < 2) stop(false);
    search("");
    requestAnimationFrame(() => {
      const where = scenario.current ?? addControl.current ?? selection.current;
      where?.focus({preventScroll:true});
      where?.scrollIntoView({block:"nearest"});
    });
  }
  const toggle = (n:string) => change(others.includes(n) ? others.filter(v=>v!==n) : [...others,n].slice(0,2));
  function reset() { stop(false); restart(c=>c+1); }
  const score = (n:string) => (count && weekNames.includes(n.slice(4)) ? 2 : 0) + Number(suggested.includes(n));
  const about = (c:{slug:string;description:string}) => en ? (english as Record<string,string>)[c.slug] ?? c.description : c.description;
  const normalize = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const options = registry.components.filter(c => !names.includes(c.name) &&
    normalize(c.name + " " + about(c)).includes(normalize(query.trim())))
    .sort((a,b)=> score(b.name)-score(a.name));
  const mode = phone ? (en?"Phone":"Mobile") : (en?"Website":"Site");
  const title = en?"Interactive trial":"Essai interactif";
  return <section className="bmTrial" aria-label={title}>
    <div className="btTools">
      <strong>{title}</strong>
      <div>
        <button type="button" aria-pressed={!phone} onClick={()=>narrow(false)}><Monitor/>{en?"Website":"Site"}</button>
        <button type="button" aria-pressed={phone} onClick={()=>narrow(true)}><Smartphone/>{en?"Phone":"Mobile"}</button>
        <button type="button" aria-pressed={dark} aria-label={en?"Dark mode":"Mode sombre"} onClick={()=>shade(!dark)}>{dark?<Sun/>:<Moon/>}</button>
        <button type="button" aria-label={en?"Restart example":"Réinitialiser l’exemple"} onClick={reset}><RotateCcw/></button>
      </div>
    </div>
    {shared && <div className="btWeek" ref={scenario} tabIndex={-1}>
      <div>
        <strong>{en?"Weekly output":"Production de la semaine"}</strong>
        <span role="status" aria-atomic="true">{total} kg {en?"of":"sur"} {target} kg · {target-total} kg {en?"short":"manquants"}</span>
      </div>
      <div role="group" aria-label={en?"Sample week":"Semaine simulée"}>
        <button type="button" aria-pressed={!stopped} onClick={()=>stop(false)}>{en?"Normal week":"Semaine type"}</button>
        <button type="button" aria-pressed={stopped} onClick={()=>stop(true)}>{en?"Wednesday shutdown":"Arrêt mercredi"}</button>
      </div>
    </div>}
    <div className="btSurface" data-phone={phone}>
      <Preview key={frame} title={mode+" · "+names.join(", ")} args={args} en={en} retry={()=>restart(c=>c+1)}/>
    </div>
    <div className="btCompose">
      <div className="btSet" ref={selection} tabIndex={-1} role="group"
        aria-label={en?"Selected components":"Composants sélectionnés"}>
        <b>{name}</b>{others.map(n=><button type="button" key={n}
        aria-label={(en?"Remove ":"Retirer ")+n} onClick={()=>toggle(n)}>{n}<X/></button>)}</div>
      {count===1 && !others.length && <button className="btQuick" type="button"
        onClick={()=>change(["bpm.metric","bpm.lineChart","bpm.table"].filter(n=>n!==name).slice(0,2))}>
        <Plus/>{en?"Try a production dashboard":"Essayer un suivi de production"}</button>}
      {others.length<2 && <details onToggle={e=>browse(e.currentTarget.open)}>
        <summary ref={addControl}><Plus/>{en?"Combine with another component":"Associer un composant"}</summary>
        <input type="search" value={query} onChange={e=>search(e.target.value)}
          aria-label={en?"Find a component":"Chercher un composant"} placeholder={en?"Search by name":"Nom ou usage"}/>
        {/* Built on demand: in the page source, 187 descriptions drowned the component's own text. */}
        <div className="btOptions">{browsing && options.map(c=><button key={c.slug} type="button" onClick={()=>toggle(c.name)}>
          <b>{c.name}</b><span>{about(c)}</span></button>)}
          {browsing && !options.length && <span role="status">{en?"No match":"Aucun résultat"}</span>}</div>
      </details>}
      <div className="btFoot"><small>{shared
        ? (en ? count+" blocks share this example. In Studio, each copy is editable separately." :
          count+" blocs partagent ces données fictives. Dans Studio, chaque bloc se modifie séparément.")
        : (en?"Studio sample data. Your changes here are temporary.":"Données d’exemple. Les modifications de l’essai sont temporaires.")}</small>
        <a href={STUDIO+"?model="+args}>{en?"Open in Studio":"Ouvrir dans Studio"}<ArrowUpRight/></a></div>
    </div>
  </section>;
}

// Use the same editable trial as the detail page. Only public, canonical names
// from the local registry can enter the URL, never a search or a written brief.
const known = new Set(registry.components.map(item => item.name));
export function SelectionTrial({ names, en }: { names: string[]; en: boolean }) {
  const valid = Array.from(new Set(names.filter(name => known.has(name))));
  const initial = valid.slice(0, 3);
  const [shown, show] = useState(false);
  if (!initial.length) return null;
  const label = valid.length > 3
    ? (en ? "Try the first 3 components" : "Essayer les 3 premiers composants")
    : valid.length === 1
      ? (en ? "Try this component" : "Essayer ce composant")
      : (en ? "Try these components together" : "Essayer ces composants ensemble");
  return <details className="msSelection" onToggle={event => show(event.currentTarget.open)}>
    <summary>{label}</summary>
    {shown && <ComponentTrial key={initial.join(":")} name={initial[0]} en={en}
      suggested={valid} initialOthers={initial.slice(1)} />}
  </details>;
}

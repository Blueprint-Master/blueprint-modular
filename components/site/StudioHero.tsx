"use client";
import {useState} from "react";
import Link from "next/link";
import {Globe2,Smartphone,Monitor,Puzzle} from "lucide-react";
import {useI18n} from "@/lib/i18n/LocaleProvider";
import {STUDIO} from "./SiteNav";
import registry from "@/lib/generated/bpm-components.json";
import {showcases} from "@/studio/src/showcases.js";
const modes=[
 {key:"site",icon:Globe2,fr:"Site web",en:"Website"},
 {key:"app",icon:Smartphone,fr:"Application",en:"App"},
 {key:"desktop",icon:Monitor,fr:"Logiciel",en:"Desktop"},
 {key:"extension",icon:Puzzle,fr:"Extension",en:"Extension"},
];
export function StudioHero(){
 const {locale}=useI18n(),en=locale==="en";
 const [mode,pick]=useState(modes[0]);
 return <section className="msHero msContainer">
 <div className="msIntro">
 <p className="msKicker">Blueprint Modular</p>
 <h1>{en?"One library for every screen":"Une bibliothèque pour tous vos écrans"}<span>.</span></h1>
 <p>{en?"Choose components, try them together and export your interface. Start in Studio or bring your AI assistant.":"Choisissez vos composants, essayez-les ensemble et exportez votre interface. Composez dans Studio ou avec votre assistant IA."}</p>
 <div className="msChoices">
 <Link className="msAction" href="/composants">{en?"Explore":"Explorer les"} {registry.components.length} {en?"components":"composants"}</Link>
 <Link className="msOutline" href="/galerie">{en?"View":"Voir les"} {showcases.length} {en?"examples":"exemples"}</Link>
 </div></div>
 <div className="msDemo">
 <div role="group" aria-label={en?"Preview format":"Format de l’aperçu"} className="msFormats">{modes.map(m=><button key={m.key} aria-pressed={mode===m} onClick={()=>pick(m)}><m.icon aria-hidden/>{en?m.en:m.fr}</button>)}</div>
 <div className="msStage" data-target={mode.key}>
 <iframe title={en?"Interactive example":"Exemple interactif"} key={mode.key+locale} src={"/atelier/index.html?showcase="+mode.key+"&lang="+locale}/></div>
 <div className="msFoot"><span>{en?"Interactive preview":"Aperçu interactif"}</span><a href={STUDIO+"?model="+mode.key+"&lang="+locale}>{en?"Open this template in Studio":"Ouvrir ce modèle dans Studio"}</a></div>
 </div>
 </section>
}

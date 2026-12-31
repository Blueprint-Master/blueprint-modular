"use client";
import {useEffect,useRef,useState} from "react";
import Link from "@/components/site/LocalLink";
import {usePathname} from "next/navigation";
import {BookOpen,Braces,Grid2X2,PanelsTopLeft,LayoutTemplate,X,Menu} from "lucide-react";
import {englishPath,routePath} from "@/lib/i18n/paths";
import {useI18n} from "@/lib/i18n/LocaleProvider";
import logo from "@/studio/src/logo.js";
export const STUDIO="https://app.blueprint-modular.com/studio";
const links=[
 {href:"/",fr:"Accueil",en:"Home",icon:PanelsTopLeft},
 {href:"/composants",fr:"Composants",en:"Components",icon:Grid2X2},
 {href:"/galerie",fr:"Applications",en:"Apps",icon:LayoutTemplate},
 {href:"/mcp",fr:"Avec une IA",en:"With AI",icon:Braces},
 {href:"/docs",fr:"Documentation",en:"Docs",icon:BookOpen},
];
export function SiteNav(){
 const {locale,dict,setLocale}=useI18n();
 const en=locale==="en",path=routePath(usePathname()||"/");
 const other=englishPath(path)&&(en?path:englishPath(path));
 const [opened,open]=useState<string|null>(null),expanded=opened===path;
 const trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
 if(!expanded)return;
 const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){open(null);trigger.current?.focus()}};
 document.addEventListener("keydown",escape);
 return()=>document.removeEventListener("keydown",escape);
 },[expanded]);
 return <header className="msNav" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))open(null)}}>
 <div className="msBar">
 <Link href="/" className="msBrand" aria-label={dict.nav.ariaHome} onClick={()=>open(null)}>
 <span aria-hidden style={{backgroundImage:'url('+logo+')'}}/>.modular</Link>
 <button className="msMenu" aria-label={expanded?dict.nav.closeMenu:dict.nav.openMenu} ref={trigger} aria-expanded={expanded} aria-controls="msLinks" onClick={()=>open(expanded?null:path)}>{expanded?<X/>:<Menu/>}</button>
 <nav id="msLinks" data-expanded={expanded} aria-label={dict.nav.ariaMain}>
 {links.map(({href,fr,en:english,icon:Icon})=><Link key={href} href={href} aria-current={path===href||path.startsWith(href+"/")||(href==="/mcp"&&path==="/built-for-ai")?"page":undefined} onClick={()=>open(null)}><Icon aria-hidden/>{en?english:fr}</Link>)}
 </nav>
 <div className="msActions">{other?<a className="msLang" href={other} hrefLang={en?"fr":"en"} lang={en?"fr":"en"} aria-label={en?"Passer en français":"Switch to English"} onClick={e=>{e.preventDefault();setLocale(en?"fr":"en")}}>{en?"FR":"EN"}</a>
 :<button aria-label={en?"Passer en français":"Switch to English"} lang={en?"fr":"en"} onClick={()=>setLocale(en?"fr":"en")}>{en?"FR":"EN"}</button>}
 <a href={STUDIO} className="msAction">{en?"Open Studio":"Ouvrir Studio"}</a></div>
 </div></header>
}

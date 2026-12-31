"use client";
import { useEffect, useState } from "react";
import Link from "@/components/site/LocalLink";
import { Search, Download } from "lucide-react";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { showcases, exerciseId } from "@/studio/src/showcases.js";
import { applications, rights, previewLabel } from "@/studio/src/applications.js";
import registry from "@/lib/generated/bpm-components.json";
import { STUDIO } from "./SiteNav";

const clean = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function ApplicationExamples() {
  const { locale } = useI18n(), en = locale === "en";
  const [query, search] = useState("");
  const [id, pick] = useState("kizanami");
  const [failedPreviews, setFailedPreviews] = useState(() => new Set<string>());
  const [practice, setPractice] = useState("");
  useEffect(() => {
    function restore() {
      const hash = window.location.hash.slice(1);
      if (showcases.some(s => s.id === hash)) {
        pick(hash);
        search("");
        setPractice("");
      }
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  const matches = showcases.filter(s => {
    const a = applications[s.id];
    return clean([s.name, a.fr, a.en, a.summary, a.description, s.fr, s.en,
      ...s.plan.components.map(c => c.name)].join(" ")).includes(clean(query.trim()));
  });
  const active = matches.find(s => s.id === id) || matches[0];
  const product = active && applications[active.id];
  function select(key: string) {
    pick(key);
    setPractice("");
    window.history.replaceState(window.history.state, "", "#" + key);
  }
  return <div className="msCases msContainer">
    <h1>Applications</h1>
    <p>{en ? "Browse the products. Each has a separate practice exercise for Studio." :
      "Découvrez les applications et leurs usages. Chaque fiche propose aussi un exercice indépendant pour Studio."}</p>
    <div className="msBrowser">
      <div className="msIndex">
        <label><Search aria-hidden />
          <input type="search" value={query} onChange={e => {search(e.target.value); setPractice("");}}
            aria-label={en ? "Find an app" : "Chercher une application"}
            placeholder={en ? "App, use or component" : "Nom, usage ou composant"} />
          <span aria-live="polite">{matches.length}</span>
        </label>
        <div className="msScroll">{matches.map(item =>
          <button className="msProductRow" key={item.id} aria-pressed={item === active} onClick={() => select(item.id)}>
            <span className="msThumb" aria-hidden="true">
              {applications[item.id].icon ?
                // eslint-disable-next-line @next/next/no-img-element
                <img src={applications[item.id].icon} width="36" height="36" alt="" loading="lazy"
                  onError={e => {e.currentTarget.hidden = true;}} /> : item.name.slice(0, 1)}
            </span>
            <span>{item.name}<small>{en ? applications[item.id].en : applications[item.id].fr}</small></span>
          </button>)}</div>
        {active && <select aria-label={en ? "Choose an app" : "Choisir une application"}
          value={active.id} onChange={e => select(e.target.value)}>
          {matches.map(s => <option key={s.id} value={s.id}>{s.name} · {en ? applications[s.id].en : applications[s.id].fr}</option>)}
        </select>}
      </div>
      {active ? <div className="msProduct" key={active.id}>
        <section className="msProductIntro">
          <div className="msSpecs">
            {product.icon && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.icon} width="64" height="64" className="msAppIcon" alt=""
                onError={e => {e.currentTarget.hidden = true;}} />
            )}
            <p className="msKicker">{en ? product.en : product.fr}</p>
            <h2>{active.name}</h2>
            <p>{en ? product.description : product.summary}</p>
            {product.url ? <a className="msAction" href={product.url} target="_blank" rel="noopener noreferrer">
              {active.id === "modular" ? (en ? "Open Studio" : "Ouvrir Studio") : (en ? "Visit the product site" : "Voir le site de l’application")}
            </a> : <p>{en ? "No public download listed." : "Aucun téléchargement public référencé."}</p>}
          </div>
          {product.image && !failedPreviews.has(active.id) ? <figure className="msProductView">
            {/* Public presentation images only. No private original in the repository. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.image} referrerPolicy="no-referrer" alt={(en ? "Preview of " : "Aperçu de ") + active.name}
              onError={() => setFailedPreviews(previous => new Set(previous).add(active.id))} />
            <figcaption>{active.name} · {previewLabel(product, en)} · {en ? "All rights reserved" : "Tous droits réservés"}</figcaption>
          </figure> : <p className="msKicker">
            {product.image
              ? (en ? "Could not load the preview." : "Impossible de charger l’aperçu.")
              : (en ? "Verified screenshot not yet available." : "Aperçu de version vérifié non disponible.")}
          </p>}
        </section>
        <p className="msRights">{en ? rights.en : rights.fr}</p>
        <details onToggle={e => setPractice(e.currentTarget.open ? active.id : "")}>
          <summary>{en ? "Studio exercise" : "Exercice Studio"} · {en ? active.en : active.fr}</summary>
          {practice === active.id && <div className="msPractice">
            <div className="msStage"><iframe title={en ? active.en : active.fr}
              src={"/atelier/index.html?showcase=" + exerciseId(active)} /></div>
            <div className="msSpecs">
              <p>{en ? "Fictional data, in French. Only the exercise is exported." : "Données fictives. Seul l’exercice est exporté."}</p>
              <p lang="fr">{active.limit}</p>
              <ul>{active.plan.components.map((c, i) => {
                const slug = registry.components.find(b => b.name === c.name)?.slug;
                return <li key={i}>{slug ? <Link href={"/composants/" + slug}><code>{c.name}</code></Link> : <code>{c.name}</code>}</li>;
              })}</ul>
              <a className="msAction" href={STUDIO + "?model=" + exerciseId(active)}>
                {en ? "Open exercise in Studio" : "Ouvrir l’exercice dans Studio"}
              </a>
              <a className="msOutline" href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(active.plan, null, 2))}
                download={exerciseId(active) + ".json"}><Download aria-hidden />{en ? "Exercise plan for AI" : "Plan de l’exercice pour IA"}</a>
            </div>
          </div>}
        </details>
      </div> : <p role="status">{en ? "No matches. Try another word." : "Aucun résultat. Essayez un autre mot."}</p>}
    </div>
  </div>;
}

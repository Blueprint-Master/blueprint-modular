"use client";
import { useEffect, useRef, useState } from "react";
import { SheetDemo } from "./SheetDemo";
import Link from "@/components/site/LocalLink";
import { ArrowRight, ArrowUpRight, Globe2, Smartphone, Monitor, Puzzle, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { STUDIO } from "./SiteNav";
import registry from "@/lib/generated/bpm-components.json";
import { showcases } from "@/studio/src/showcases.js";
import { modelPalettes, palettes } from "@/studio/src/palettes.js";

import { choices } from "@/studio/src/scenes.js";
import { weekSample } from "@/studio/src/week.js";

const modes = [
  { key: "site", icon: Globe2, fr: "Site web", en: "Website" },
  { key: "app", icon: Smartphone, fr: "Application", en: "App" },
  { key: "desktop", icon: Monitor, fr: "Logiciel", en: "Desktop" },
  { key: "extension", icon: Puzzle, fr: "Extension", en: "Extension" },
] as const;
const english: Record<string, string> = {
  Encre: "Ink",
  Épicéa: "Spruce",
  Argile: "Clay",
  Azur: "Azure",
  Minuit: "Midnight",
  Obsidienne: "Obsidian",
};

function Example({
  src,
  finish,
  variant,
  en,
  retry,
}: {
  src: string;
  finish: string;
  variant: string;
  en: boolean;
  retry: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [state, set] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    const timeout = window.setTimeout(() => set("failed"), 18000);
    function receive(event: MessageEvent) {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow ||
        event.data !== "modular:trial-ready"
      )
        return;
      clearTimeout(timeout);
      set("ready");
    }
    window.addEventListener("message", receive);
    frame.current?.contentWindow?.postMessage("modular:trial-check", location.origin);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
    };
  }, []);
  useEffect(() => {
    if (state === "ready")
      frame.current?.contentWindow?.postMessage(
        { type: "modular:palette", name: finish, variant },
        location.origin,
      );
  }, [finish, variant, state]);
  return (
    <>
      <iframe
        ref={frame}
        title={en ? "Interactive example" : "Exemple interactif"}
        src={src}
        onError={() => set("failed")}
        style={{ visibility: state === "ready" ? "visible" : "hidden" }}
      />
      {state === "loading" && (
        <div role="status">{en ? "Opening example…" : "Ouverture du modèle…"}</div>
      )}
      {state === "failed" && (
        <div role="alert">
          {en ? "Preview unavailable" : "Aperçu indisponible"}
          <button onClick={retry}>{en ? "Retry" : "Réessayer"}</button>
        </div>
      )}
    </>
  );
}

export function StudioHero() {
  const { locale } = useI18n(),
    en = locale === "en";
  const [cycle, restart] = useState(0);
  const [mode, pick] = useState<(typeof modes)[number]>(modes[0]);
  const [choice, paint] = useState<string | null>(null);
  const finish = choice ?? modelPalettes[mode.key];
  const [variants, setVariants] = useState<Record<string, string>>({});
  const options = choices(mode.key, en);
  const variant = variants[mode.key] ?? options[0].key;
  const week = weekSample(en, variant === "stop");
  const description = {
    site: en ? "Choose a city and a palette. Studio keeps both settings." : "Choisissez une ville et une palette. Studio conserve vos deux réglages.",
    app: en ? "Choose a city, then open Timer to try the stopwatch." : "Choisissez une ville, puis ouvrez Chrono pour lancer le chronomètre.",
    desktop: en ? "How would a one-day shutdown affect weekly output?" : "Quel effet aurait un jour d’arrêt sur la production de la semaine ?",
    extension: en ? "Choose the first screen. Test entries stay in the preview." : "Choisissez l’écran d’ouverture. Les saisies d’essai restent dans l’aperçu.",
  }[mode.key];
  const title = (name: string) => (en ? english[name] : name);
  const src = "/atelier/index.html?showcase=" + mode.key + "&lang=" + locale;
  const url =
    STUDIO + "?model=" + mode.key + "&lang=" + locale + "&palette=" + encodeURIComponent(finish) +
    (variant === options[0].key ? "" : "&variant=" + variant);

  return (
    <>
    <section className="msHero" aria-labelledby="msTitle">
      <svg className="msEtching" aria-hidden viewBox="0 0 1600 440" preserveAspectRatio="none">
        {Array.from({ length: 38 }, (_, i) => (
          <path
            key={i}
            d={`M-20 ${128 + i * 10} C300 ${760 - i * 5} 530 ${105 - i * 6} 920 ${372 + i * 4} S1450 ${280 - i * 10} 1660 ${32 + i * 7}`}
          />
        ))}
      </svg>
      <div className="msBench msContainer">
        <div className="msIntro">
          <p className="msKicker">Blueprint Modular</p>
          <h1 id="msTitle">
            {en ? "Build your" : "Composez"} <br />
            <em>{en ? "interface" : "votre interface"}</em>
            <span>.</span>
          </h1>
        </div>
        <div
          role="group"
          aria-label={en ? "Preview format" : "Format de l’aperçu"}
          className="msFormats"
        >
          {modes.map((m) => (
            <button type="button" key={m.key} aria-pressed={mode === m} onClick={() => pick(m)}>
              <m.icon aria-hidden />
              {en ? m.en : m.fr}
            </button>
          ))}
        </div>
        <div className="msControls">
          <p>{description}</p>
          <div className="msScenarios" role="group"
            aria-label={mode.key === "desktop" ? "Production"
              : mode.key === "extension" ? (en ? "First screen" : "Écran d’ouverture")
              : (en ? "Time zone" : "Fuseau horaire")}>
            {options.map(({key, label}) => (
              <button type="button" key={key} aria-pressed={variant === key}
                onClick={() => setVariants(prev => ({...prev,[mode.key]:key}))}>
                {label}
              </button>
            ))}
          </div>
          {mode.key === "desktop" && (
            <output className="msResult">
              <strong>{week.total} / {week.target} kg</strong>
              <span>{en ? "Short by " : "Il manque "}{week.target - week.total} kg</span>
            </output>
          )}
        </div>
        <div className="msDemo">
          <div className="msStage" data-target={mode.key}>
            <Example
              key={src + cycle}
              src={src}
              finish={finish}
              variant={variant}
              en={en}
              retry={() => restart((v) => v + 1)}
            />
          </div>
          <div className="msFoot">
            <div className="msSwatches" role="group" aria-label="Palette">
              {Object.entries(palettes).map(([name, colors]) => (
                <button
                  key={name}
                  title={title(name)}
                  aria-label={title(name)}
                  aria-pressed={finish === name}
                  onClick={() => paint(name)}
                >
                  <span
                    style={{
                      background:
                        "linear-gradient(130deg," +
                        colors[0] +
                        " 47%," +
                        colors[3] +
                        " 47% 54%," +
                        colors[1] +
                        " 54%)",
                    }}
                  />
                </button>
              ))}
            </div>
            <output>{title(finish)}</output>
            <button
              type="button"
              className="btRestart"
              aria-label={en ? "Restart example" : "Réinitialiser l’exemple"}
              onClick={() => {
                paint(null);
                setVariants(prev => ({...prev,[mode.key]:options[0].key}));
                restart((v) => v + 1);
              }}
            >
              <RotateCcw size={17} aria-hidden />
            </button>
          </div>
        </div>
        <div className="msLaunch">
          <a className="msAction" href={url}>
            {en ? "Edit in Studio" : "Modifier dans Studio"} <ArrowRight size={19} aria-hidden />
          </a>
          <div className="msChoices">
            <a href="#tableur">{en ? "Spreadsheet" : "Tableur"}</a>
            <Link href="/composants">
              {registry.components.length} {en ? "components" : "composants"}{" "}
              <ArrowUpRight aria-hidden size={16} />
            </Link>
            <Link href="/galerie">
              {showcases.length} {en ? "apps" : "applications"} <ArrowUpRight aria-hidden size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
    <SheetDemo en={en}/>
    </>
  );
}

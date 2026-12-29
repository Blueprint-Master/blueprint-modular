"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe2, Smartphone, Monitor, Puzzle, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { STUDIO } from "./SiteNav";
import registry from "@/lib/generated/bpm-components.json";
import { showcases } from "@/studio/src/showcases.js";
import { modelPalettes, palettes } from "@/studio/src/palettes.js";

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
  en,
  retry,
}: {
  src: string;
  finish: string;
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
        { type: "modular:palette", name: finish },
        location.origin,
      );
  }, [finish, state]);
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
  const title = (name: string) => (en ? english[name] : name);
  const src = "/atelier/index.html?showcase=" + mode.key + "&lang=" + locale;
  const url =
    STUDIO + "?model=" + mode.key + "&lang=" + locale + "&palette=" + encodeURIComponent(finish);

  return (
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
          <p>
            {en
              ? "Try a palette here. Edit the blocks in Studio and export your interface as HTML."
              : "Essayez une palette ici. Dans Studio, ajustez les blocs et exportez le résultat en HTML."}
          </p>
        </div>
        <div className="msDemo">
          <div
            role="group"
            aria-label={en ? "Preview format" : "Format de l’aperçu"}
            className="msFormats"
          >
            {modes.map((m) => (
              <button key={m.key} aria-pressed={mode === m} onClick={() => pick(m)}>
                <m.icon aria-hidden />
                {en ? m.en : m.fr}
              </button>
            ))}
          </div>
          <div className="msStage" data-target={mode.key}>
            <Example
              key={src + cycle}
              src={src}
              finish={finish}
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
  );
}

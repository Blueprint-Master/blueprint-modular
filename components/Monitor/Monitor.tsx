"use client";
/**
 * Monitor — Téléprompte IA (Blueprint Modular)
 * Script, Q&R suggérées, traduction, résumé post-séance. API: /api/prompteur
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { loadMonitorSession, saveMonitorSession } from "@/lib/monitor-session";
import { usePrompterAPI } from "@/hooks/usePrompterAPI";
import { useI18n } from "@/lib/i18n/LocaleProvider";

// ─── CHAÎNES FR/EN DU CHROME (le contenu de présentation reste du contenu utilisateur) ──
const MSTR_FR = {
  generating: "Génération en cours…",
  teamsBg: "← Fenêtre Teams visible ici →",
  tabs: { script: "Script", ai: "Questions IA", translate: "Trad.", summary: "Résumé" },
  importing: "Import…",
  importError: "Erreur import :",
  demo: "Démo",
  dragTitle: "Glisser pour déplacer le panneau",
  dragAria: "Déplacer le panneau",
  opacityTooltip: "Transparence du fond",
  opacityPanelTitle: "Transparence du fond",
  opacitySliderTitle: "Opacité du panneau (50–95 %)",
  opacityHint: "Réglage en direct · 50–95 % (CDC)",
  apiKeyTooltip: "Clé API Claude",
  apiKeyPanelTitle: "Clé API Claude (Anthropic)",
  apiKeyInputTitle: "Saisie stockée localement (localStorage). Utilisée pour Q&R IA, traduction et résumé.",
  apiKeyHint: "Stockée localement · utilisée pour l’IA",
  shortcutsTooltip: "Raccourcis clavier",
  minimizeTooltip: "Réduire le panneau",
  serviceDown: "Service prompteur indisponible.",
  serviceDownDetail: "L'import PPTX et les réponses IA peuvent ne pas fonctionner. Vérifiez que le service tourne sur le serveur (PM2 : prompteur-api).",
  shortcuts: [
    ["→ / Espace", "Slide suivante"],
    ["←", "Slide précédente"],
    ["Q", "Focus Questions IA"],
    ["T", "Focus Traduction"],
    ["S", "Générer résumé"],
    ["H / Échap", "Masquer l'overlay"],
  ],
  editHint: "Double-cliquez pour éditer",
  editBtn: "✎ Éditer",
  editDone: "✓ Valider",
  presenterNote: "Note présentateur",
  prevBtn: "← Précédente",
  nextBtn: "Suivante →",
  contextLabel: "Contexte :",
  qPlaceholder: "Question reçue en visio… (Entrée pour envoyer)",
  suggestBtn: "Suggérer une réponse ↵",
  suggestedAnswer: "Réponse suggérée",
  loggedQuestions: "Questions loggées",
  trPlaceholderFrEn: "Texte en français…",
  trPlaceholderEnFr: "Text in English…",
  translateBtn: "Traduire ↵",
  summaryBtn: "Générer le résumé post-séance [S]",
  copied: "✓ Copié !",
  copyBtn: "Copier le résumé",
  emptyTitle: "Résumé post-séance",
  emptyBefore: "Appuyez sur",
  emptyAfter: "pour générer le compte-rendu avec actions de suivi.",
  loggedBadge: (n: number) => `${n} question${n > 1 ? "s" : ""} loggée${n > 1 ? "s" : ""} ✓`,
};

const MSTR_EN: typeof MSTR_FR = {
  generating: "Generating…",
  teamsBg: "← Teams window visible here →",
  tabs: { script: "Script", ai: "AI Q&A", translate: "Translation", summary: "Summary" },
  importing: "Importing…",
  importError: "Import error:",
  demo: "Demo",
  dragTitle: "Drag to move the panel",
  dragAria: "Move the panel",
  opacityTooltip: "Background opacity",
  opacityPanelTitle: "Background opacity",
  opacitySliderTitle: "Panel opacity (50–95%)",
  opacityHint: "Live adjustment · 50–95% (spec)",
  apiKeyTooltip: "Claude API key",
  apiKeyPanelTitle: "Claude API key (Anthropic)",
  apiKeyInputTitle: "Stored locally (localStorage). Used for AI Q&A, translation and summary.",
  apiKeyHint: "Stored locally · used for AI",
  shortcutsTooltip: "Keyboard shortcuts",
  minimizeTooltip: "Minimize the panel",
  serviceDown: "Prompter service unavailable.",
  serviceDownDetail: "PPTX import and AI answers may not work. Check that the service is running on the server (PM2: prompteur-api).",
  shortcuts: [
    ["→ / Space", "Next slide"],
    ["←", "Previous slide"],
    ["Q", "Focus AI Q&A"],
    ["T", "Focus Translation"],
    ["S", "Generate summary"],
    ["H / Esc", "Hide the overlay"],
  ],
  editHint: "Double-click to edit",
  editBtn: "✎ Edit",
  editDone: "✓ Done",
  presenterNote: "Presenter note",
  prevBtn: "← Previous",
  nextBtn: "Next →",
  contextLabel: "Context:",
  qPlaceholder: "Question received during the call… (Enter to send)",
  suggestBtn: "Suggest an answer ↵",
  suggestedAnswer: "Suggested answer",
  loggedQuestions: "Logged questions",
  trPlaceholderFrEn: "Text in French…",
  trPlaceholderEnFr: "Text in English…",
  translateBtn: "Translate ↵",
  summaryBtn: "Generate the post-session summary [S]",
  copied: "✓ Copied!",
  copyBtn: "Copy the summary",
  emptyTitle: "Post-session summary",
  emptyBefore: "Press",
  emptyAfter: "to generate the recap with follow-up actions.",
  loggedBadge: (n: number) => `${n} question${n > 1 ? "s" : ""} logged ✓`,
};

const MSTR = { fr: MSTR_FR, en: MSTR_EN } as const;

// ─── TOKENS CSS Blueprint Modular (miroir exact de la charte) ─────────────────
const T = {
  bg:          "#ffffff",
  bgCard:      "#f6f6f6",
  bgCode:      "#f0f0f0",
  fg:          "#1d1d1f",
  muted:       "#666666",
  border:      "rgb(237,237,237)",
  borderHover: "rgb(200,200,200)",
  bleu:        "#1A4B8F",   // --bleu-profond
  cyan:        "#00A3E0",   // --bleu-cyan
  vert:        "#45D09E",   // --vert-menthe
  danger:      "#dc2626",
  sidebarBg:   "rgb(246,246,246)",
  sidebarHover:"rgb(226,226,228)",
  font:        "'Inter','Segoe UI',sans-serif",
  mono:        "ui-monospace,'Cascadia Code',monospace",
  radius:      "6px",
  radiusLg:    "10px",
  shadow:      "0 4px 16px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.05)",
  shadowLg:    "0 8px 32px rgba(26,75,143,0.10), 0 2px 8px rgba(0,0,0,0.06)",
};

// ─── MARKDOWN MINIMAL ─────────────────────────────────────────────────────────
function md(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/^## (.+)$/gm, `<p style="font-weight:600;color:${T.bleu};margin:12px 0 4px;font-size:13px">$1</p>`)
    .replace(/^- \[ \] (.+)$/gm, `<div style="display:flex;gap:6px;padding:3px 0;color:${T.fg};font-size:13px">☐ <span>$1</span></div>`)
    .replace(/^- (.+)$/gm, `<div style="padding:2px 0;color:${T.fg};font-size:13px">· $1</div>`)
    .replace(/\n\n/g, "</p><p style='margin:6px 0'>")
    .replace(/^(?!<)/, "<p style='margin:0'>")
    .replace(/(?<!>)$/, "</p>");
}

// ─── DESIGN SYSTEM COMPONENTS (React, miroir bpm.*) ──────────────────────────

/** bpm.badge */
function Badge({ label, variant = "info" }: { label: React.ReactNode; variant?: "info" | "success" | "warning" | "error" | "neutral" }) {
  const colors = {
    info:    { bg: "rgba(0,163,224,0.1)",  color: T.cyan,   border: "rgba(0,163,224,0.25)" },
    success: { bg: "rgba(69,208,158,0.1)", color: "#059669", border: "rgba(69,208,158,0.3)" },
    warning: { bg: "#fff8e1",              color: "#b45309", border: "#fde68a" },
    error:   { bg: "#fef2f2",              color: T.danger,  border: "#fecaca" },
    neutral: { bg: T.bgCode,               color: T.muted,   border: T.border },
  };
  const c = colors[variant] || colors.neutral;
  return (
    <span style={{ display:"inline-block", padding:"2px 9px", background:c.bg, border:`1px solid ${c.border}`, borderRadius:"4px", color:c.color, fontSize:"11px", fontFamily:T.mono, fontWeight:500, letterSpacing:"0.02em" }}>
      {label}
    </span>
  );
}

/** bpm.chip */
function Chip({ label }: { label: React.ReactNode }) {
  return (
    <span style={{ display:"inline-block", padding:"2px 10px", background:"rgba(0,163,224,0.08)", border:`1px solid rgba(0,163,224,0.2)`, borderRadius:"12px", color:T.cyan, fontSize:"11.5px", fontFamily:T.mono, fontWeight:500, marginRight:"5px", marginBottom:"4px" }}>
      {label}
    </span>
  );
}

/** bpm.button */
function Btn({ onClick, disabled, loading, children, variant = "primary", size = "md", fullWidth = false }: { onClick?: () => void; disabled?: boolean; loading?: boolean; children?: React.ReactNode; variant?: "primary" | "secondary" | "outline" | "ghost"; size?: "sm" | "md" | "lg"; fullWidth?: boolean }) {
  const styles: Record<string, { bg: string; color: string; border: string }> = {
    primary:   { bg: T.bleu,   color: "#fff", border: T.bleu },
    secondary: { bg: T.bgCode, color: T.fg,   border: T.border },
    outline:   { bg: T.bg,     color: T.bleu, border: T.cyan },
    ghost:     { bg: "none",   color: T.muted, border: T.border },
  };
  const sz: Record<string, string> = { sm: "6px 12px", md: "8px 16px", lg: "10px 20px" };
  const s = styles[variant] ?? styles.primary;
  return (
    <button onClick={onClick} disabled={disabled || loading}
      style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", gap:"6px", width: fullWidth ? "100%" : "auto", padding: sz[size] ?? sz.md, background: disabled || loading ? T.bgCode : s.bg, border:`1px solid ${disabled || loading ? T.border : s.border}`, borderRadius:T.radius, color: disabled || loading ? T.muted : s.color, fontSize: size === "sm" ? "12px" : "13px", fontFamily:T.font, fontWeight:500, cursor: disabled || loading ? "not-allowed" : "pointer", transition:"all .15s", marginBottom:"0" }}>
      {loading ? <Spinner size={14}/> : null}{children}
    </button>
  );
}

/** bpm.spinner */
function Spinner({ size = 18, color = T.cyan }: { size?: number; color?: string }) {
  return (
    <span style={{ display:"inline-block", width:size, height:size, border:`2px solid ${color}22`, borderTop:`2px solid ${color}`, borderRadius:"50%", animation:"bpm-spin .7s linear infinite", flexShrink:0 }}/>
  );
}

/** bpm.panel */
function Panel({ variant = "info", title, children }: { variant?: "info" | "success" | "warning" | "error"; title?: React.ReactNode; children?: React.ReactNode }) {
  const v: Record<string, { bg: string; border: string; bar: string; icon: string }> = {
    info:    { bg:"#eff6ff", border:`1px solid rgba(0,163,224,0.25)`, bar:T.cyan,   icon:"ℹ" },
    success: { bg:"#f0fdf4", border:`1px solid rgba(69,208,158,0.3)`, bar:T.vert,   icon:"✓" },
    warning: { bg:"#fff8e1", border:`1px solid #fde68a`,              bar:"#f59e0b", icon:"⚠" },
    error:   { bg:"#fef2f2", border:`1px solid #fecaca`,              bar:T.danger,  icon:"✕" },
  };
  const s = v[variant] ?? v.info;
  return (
    <div style={{ background:s.bg, border:s.border, borderLeft:`3px solid ${s.bar}`, borderRadius:`0 ${T.radius} ${T.radius} 0`, padding:"10px 14px", marginBottom:"12px" }}>
      {title && <div style={{ fontSize:"11px", fontWeight:600, color:s.bar, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"4px" }}>{s.icon} {title}</div>}
      <div style={{ color:T.fg, fontSize:"13px", lineHeight:"1.6" }}>{children}</div>
    </div>
  );
}

/** bpm.message */
function Message({ variant = "info", text }: { variant?: "info" | "success" | "warning" | "error"; text: React.ReactNode }) {
  const colors: Record<string, string> = { info:T.cyan, success:T.vert, warning:"#f59e0b", error:T.danger };
  const bgs: Record<string, string> = { info:"#eff6ff", success:"#f0fdf4", warning:"#fff8e1", error:"#fef2f2" };
  return (
    <div style={{ display:"flex", gap:"8px", alignItems:"flex-start", padding:"10px 12px", background:bgs[variant], border:`1px solid ${colors[variant]}33`, borderRadius:T.radius, marginBottom:"10px", fontSize:"13px", color:T.fg }}>
      <span style={{ color:colors[variant], flexShrink:0, fontWeight:600 }}>{variant === "error" ? "⚠" : "ℹ"}</span>
      <span>{text}</span>
    </div>
  );
}

/** bpm.tabs */
function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string; icon: string; badge?: number }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div style={{ display:"flex", borderBottom:`1px solid ${T.border}`, background:T.bg }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          style={{ flex:1, padding:"9px 6px", background:"none", border:"none", borderBottom: active === t.id ? `2px solid ${T.cyan}` : "2px solid transparent", color: active === t.id ? T.cyan : T.muted, fontSize:"12px", fontFamily:T.font, fontWeight: active === t.id ? 600 : 400, cursor:"pointer", transition:"all .15s", position:"relative", display:"flex", alignItems:"center", justifyContent:"center", gap:"4px" }}>
          <span>{t.icon}</span>
          <span>{t.label}</span>
          {(t.badge ?? 0) > 0 && (
            <span style={{ background:T.vert, color:"#fff", borderRadius:"8px", fontSize:"10px", padding:"0 5px", fontWeight:700, minWidth:"16px", textAlign:"center" }}>{t.badge}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/** bpm.textarea */
function Textarea({ value, onChange, onKeyDown, placeholder, rows = 3, ref: fRef }: { value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void; placeholder?: string; rows?: number; ref?: React.Ref<HTMLTextAreaElement> }) {
  return (
    <textarea ref={fRef} value={value} onChange={onChange} onKeyDown={onKeyDown} placeholder={placeholder} rows={rows}
      style={{ width:"100%", padding:"9px 12px", background:T.bg, border:`1px solid ${T.border}`, borderRadius:T.radius, color:T.fg, fontSize:"13.5px", lineHeight:"1.6", fontFamily:T.font, resize:"none", marginBottom:"10px", transition:"border-color .15s" }}
      onFocus={e => e.target.style.borderColor = T.cyan}
      onBlur={e => e.target.style.borderColor = T.border}
    />
  );
}

/** Streaming text output */
function StreamOutput({ text, loading, error, loadingLabel = MSTR_FR.generating }: { text: string; loading?: boolean; error?: string; loadingLabel?: string }) {
  if (error) return <Message variant="error" text={error}/>;
  if (loading && !text) return (
    <div style={{ display:"flex", gap:"5px", alignItems:"center", padding:"10px 0" }}>
      <Spinner/> <span style={{ color:T.muted, fontSize:"13px" }}>{loadingLabel}</span>
    </div>
  );
  if (!text) return null;
  return <div style={{ color:T.fg, fontSize:"13.5px", lineHeight:"1.75", fontFamily:T.font }} dangerouslySetInnerHTML={{ __html: md(text) }}/>;
}

/** Logo BPM — image réelle */
const BPM_LOGO_SRC = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCAfQBeMDASIAAhEBAxEB/8QAHQABAQEAAgMBAQAAAAAAAAAAAAECAwcEBQYICf/EAE0QAQEAAQMCAwUDCAcGBAUCBwABAgMEEQUSBiExB0FRYXETMnIIIjM0NXOBsSMkNkJikcEUJVJjdKEmZILRFRYnN0OyRFNUhMLh8fD/xAAbAQEBAQADAQEAAAAAAAAAAAAAAQIDBQYEB//EADURAQACAgEDAgUDBAEDBAMAAAABEQIDBAUhMQYSIjIzNHEjJFFBQmHBgRM1kRRDodEVJbH/2gAMAwEAAhEDEQA/AP2WAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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";
function BpmLogo({ size = 22 }) {
  return (
    <img
      src={BPM_LOGO_SRC}
      alt="Blueprint Modular"
      width={size}
      height={size}
      style={{ display:"block", objectFit:"contain" }}
    />
  );
}

// ─── DATA ─────────────────────────────────────────────────────────────────────
type PresSlide = { id: number; title: string; script: string; notes: string; kpis: string[] };
type PresState = { title: string; slides: PresSlide[] };

/**
 * Présentation de démonstration : le prompteur est utilisable dès l'ouverture,
 * sans importer de PPTX. Le bouton « Démo » de la barre permet d'y revenir.
 * Fournie en FR et en EN ; la version chargée suit la locale active au premier
 * chargement (et au clic sur « Démo »). Une présentation déjà persistée en
 * localStorage est du contenu utilisateur : elle n'est jamais retraduite.
 */
const DEFAULT_PRES_FR: PresState = {
  title: "Revue trimestrielle T2 2026 — Direction commerciale",
  slides: [
    {
      id: 1, title: "Ouverture & ordre du jour",
      script: "## Bienvenue\n\nMerci à tous d'être là. Cette revue couvre le deuxième trimestre 2026 : résultats, pipeline, et les deux décisions à prendre aujourd'hui.\n\n- Résultats T2 et écarts vs objectif\n- Pipeline T3 et risques\n- Décision : ouverture du marché belge\n- Décision : renfort de l'équipe grands comptes",
      notes: "Tenir l'ouverture en 2 minutes maximum. Annoncer que les questions sont prises au fil de l'eau.",
      kpis: ["Durée cible : 45 min", "2 décisions attendues"],
    },
    {
      id: 2, title: "Résultats T2 — chiffre d'affaires",
      script: "## CA T2 : 2,41 M€, +9 % vs T1\n\nNous terminons le trimestre à **2,41 M€**, soit 104 % de l'objectif.\n\n- Moteur principal : les renouvellements grands comptes (+18 %)\n- Le mid-market est en retrait de 6 % — concurrence agressive sur les prix\n- Panier moyen en hausse : 11 400 € (+700 €)\n\nInsister : la croissance vient de la base installée, pas de l'acquisition.",
      notes: "Si question sur le mid-market : le plan de riposte pricing est au slide 4.",
      kpis: ["CA : 2,41 M€", "Objectif : 104 %", "Panier moyen : 11 400 €"],
    },
    {
      id: 3, title: "Pipeline T3",
      script: "## Pipeline pondéré : 3,2 M€\n\nLe pipeline entrant en T3 est solide mais concentré.\n\n- 3,2 M€ pondérés, dont **40 % sur 3 comptes** (Nordis, ACME, Globex)\n- Cycle de vente moyen : 74 jours (stable)\n- Risque : la signature Nordis (620 k€) peut glisser en T4\n\n- [ ] Valider le plan de couverture des 3 comptes clés avec chaque responsable",
      notes: "Ne pas donner le détail des remises en séance — renvoyer au comité pricing.",
      kpis: ["Pipeline : 3,2 M€", "Top 3 : 40 %", "Cycle : 74 j"],
    },
    {
      id: 4, title: "Décision 1 — Marché belge",
      script: "## Ouverture Belgique : go / no-go\n\nProposition : ouvrir la Belgique au T4 avec un binôme ventes + avant-vente.\n\n- Investissement année 1 : **180 k€**\n- Point mort estimé : 14 mois\n- 9 prospects entrants belges non adressés ce trimestre\n\nDemander un vote à main levée après les deux questions prévues.",
      notes: "Le DAF a validé le budget sous réserve d'un point mort < 18 mois. L'avoir en tête si objection.",
      kpis: ["Budget : 180 k€", "Point mort : 14 mois", "9 prospects en attente"],
    },
    {
      id: 5, title: "Décision 2 — Renfort grands comptes",
      script: "## Recruter un 4ᵉ responsable grands comptes\n\nLa charge actuelle dépasse le seuil cible.\n\n- 31 comptes actifs pour 3 responsables (cible : 8 par personne)\n- 2 renouvellements majeurs ont glissé faute de disponibilité\n- Coût chargé : 95 k€/an, financé par l'enveloppe vacante\n\n- [ ] Lancer le recrutement la semaine prochaine si accord",
      notes: "Si la question du télétravail revient, la politique ne change pas ce trimestre.",
      kpis: ["31 comptes / 3 RGC", "Coût : 95 k€/an"],
    },
    {
      id: 6, title: "Conclusion & prochaines étapes",
      script: "## En synthèse\n\nUn T2 au-dessus de l'objectif, un T3 qui dépend de 3 signatures, deux décisions actées aujourd'hui.\n\n- Envoi du compte rendu et des décisions sous 48 h\n- Revue pipeline hebdomadaire à partir de lundi\n- Prochaine revue trimestrielle : 18 septembre\n\nRemercier l'équipe — le trimestre a été dense.",
      notes: "Conclure en moins de 3 minutes. Vérifier que les deux décisions sont bien actées au compte rendu.",
      kpis: ["CR sous 48 h", "Prochaine revue : 18/09"],
    },
  ],
};

const DEFAULT_PRES_EN: PresState = {
  title: "Q2 2026 Quarterly Review — Sales Leadership",
  slides: [
    {
      id: 1, title: "Opening & agenda",
      script: "## Welcome\n\nThank you all for being here. This review covers the second quarter of 2026: results, pipeline, and the two decisions to be made today.\n\n- Q2 results and variance vs target\n- Q3 pipeline and risks\n- Decision: opening the Belgian market\n- Decision: strengthening the key accounts team",
      notes: "Keep the opening under 2 minutes. Announce that questions are taken as they come.",
      kpis: ["Target duration: 45 min", "2 decisions expected"],
    },
    {
      id: 2, title: "Q2 results — revenue",
      script: "## Q2 revenue: €2.41M, +9% vs Q1\n\nWe close the quarter at **€2.41M**, i.e. 104% of target.\n\n- Main driver: key account renewals (+18%)\n- Mid-market down 6% — aggressive price competition\n- Average deal size up: €11,400 (+€700)\n\nEmphasize: growth comes from the installed base, not from new acquisition.",
      notes: "If asked about the mid-market: the pricing response plan is on slide 4.",
      kpis: ["Revenue: €2.41M", "Target: 104%", "Avg deal: €11,400"],
    },
    {
      id: 3, title: "Q3 pipeline",
      script: "## Weighted pipeline: €3.2M\n\nThe pipeline entering Q3 is solid but concentrated.\n\n- €3.2M weighted, including **40% on 3 accounts** (Nordis, ACME, Globex)\n- Average sales cycle: 74 days (stable)\n- Risk: the Nordis signature (€620k) may slip to Q4\n\n- [ ] Validate the coverage plan for the 3 key accounts with each owner",
      notes: "Do not share discount details in the meeting — refer to the pricing committee.",
      kpis: ["Pipeline: €3.2M", "Top 3: 40%", "Cycle: 74 days"],
    },
    {
      id: 4, title: "Decision 1 — Belgian market",
      script: "## Belgium launch: go / no-go\n\nProposal: open Belgium in Q4 with a sales + pre-sales duo.\n\n- Year-1 investment: **€180k**\n- Estimated break-even: 14 months\n- 9 inbound Belgian prospects left unaddressed this quarter\n\nAsk for a show of hands after the two planned questions.",
      notes: "The CFO approved the budget provided break-even stays under 18 months. Keep that in mind if challenged.",
      kpis: ["Budget: €180k", "Break-even: 14 months", "9 prospects waiting"],
    },
    {
      id: 5, title: "Decision 2 — Key accounts reinforcement",
      script: "## Hire a 4th key account manager\n\nThe current workload exceeds the target threshold.\n\n- 31 active accounts for 3 managers (target: 8 per person)\n- 2 major renewals slipped for lack of availability\n- Fully loaded cost: €95k/year, funded by the vacant headcount budget\n\n- [ ] Launch the recruitment next week if approved",
      notes: "If the remote-work question comes up again, the policy does not change this quarter.",
      kpis: ["31 accounts / 3 KAMs", "Cost: €95k/yr"],
    },
    {
      id: 6, title: "Conclusion & next steps",
      script: "## In summary\n\nA Q2 above target, a Q3 that hinges on 3 signatures, two decisions made today.\n\n- Minutes and decisions sent within 48 hours\n- Weekly pipeline review starting Monday\n- Next quarterly review: September 18\n\nThank the team — it has been an intense quarter.",
      notes: "Wrap up in under 3 minutes. Make sure both decisions are recorded in the minutes.",
      kpis: ["Minutes within 48h", "Next review: Sep 18"],
    },
  ],
};

const defaultPresFor = (locale: "fr" | "en"): PresState => (locale === "en" ? DEFAULT_PRES_EN : DEFAULT_PRES_FR);

function preference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function Monitor() {
  // Locale active (chrome de l'outil + présentation de démo au premier chargement).
  // Composant rendu en ssr:false : la locale est connue dès le premier rendu, donc
  // l'initialisation lazy du state peut directement choisir la bonne version de la
  // démo quand rien n'est persisté en localStorage. Une présentation persistée est
  // du contenu utilisateur : elle n'est jamais retraduite au changement de langue.
  const { locale } = useI18n();
  const S = MSTR[locale] ?? MSTR.fr;
  const [initial] = useState(() => loadMonitorSession(defaultPresFor(locale)));
  const baseline = useRef(initial.stored);
  const [pres, setPres] = useState<PresState>(initial.data.pres);
  const [cur, setCur] = useState(initial.data.cur);
  const [tab, setTab] = useState("script");

  // Questions IA (Q&R)
  const [qInput, setQInput] = useState("");
  const [qLang, setQLang] = useState<"fr" | "en">("fr");
  const [aiResp, setAiResp] = useState("");
  const [aiErr, setAiErr] = useState("");
  const [loadAI, setLoadAI] = useState(false);
  const [logged, setLogged] = useState<{ question: string; answer: string; slide_title: string }[]>(initial.data.logged);
  const streams = useRef(new Map<string, AbortController>());
  const cancelStreams = useCallback(() => {
    for (const controller of streams.current.values()) controller.abort();
    streams.current.clear();
  }, []);
  useEffect(() => cancelStreams, [cancelStreams]);

  // Traduction
  const [tInput, setTInput] = useState("");
  const [tDir, setTDir] = useState<"fr_to_en" | "en_to_fr">("fr_to_en");
  const [tResp, setTResp] = useState("");
  const [tErr, setTErr] = useState("");
  const [loadT, setLoadT] = useState(false);

  // Résumé
  const [sumResp, setSumResp] = useState("");
  const [sumErr, setSumErr] = useState("");
  const [loadSum, setLoadSum] = useState(false);

  // UI
  const [importing, setImporting] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [storageConflict, setStorageConflict] = useState(false);
  const [mini, setMini] = useState(false);
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [showApiKeyPanel, setShowApiKeyPanel] = useState(false);
  // Clé API Claude : uniquement saisie utilisateur ou localStorage, jamais en dur dans le code.
  const [apiKey, setApiKey] = useState(() => (typeof window !== "undefined" ? (preference("bpm-monitor-anthropic-key") ?? "") : ""));
  // Transparence du fond du panneau (50–95 %, réglable en live depuis la fenêtre principale)
  const [panelOpacity, setPanelOpacity] = useState(() => {
    if (typeof window === "undefined") return 0.78;
    const v = preference("bpm-monitor-panel-opacity");
    const n = v != null ? parseFloat(v) : 0.78;
    return Number.isFinite(n) ? Math.max(0.5, Math.min(0.95, n)) : 0.78;
  });
  const [showOpacityPanel, setShowOpacityPanel] = useState(false);
  // Position du panneau (déplaçable)
  const PANEL_W = 520;
  const [panelPos, setPanelPos] = useState<{ left: number; top: number } | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; startLeft: number; startTop: number } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (apiKey) localStorage.setItem("bpm-monitor-anthropic-key", apiKey);
      else localStorage.removeItem("bpm-monitor-anthropic-key");
    } catch { setStorageError(true); }
  }, [apiKey]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try { localStorage.setItem("bpm-monitor-panel-opacity", String(panelOpacity)); } catch { setStorageError(true); }
  }, [panelOpacity]);

  useEffect(() => {
    let active = true;
    saveMonitorSession({ pres, cur, logged }, baseline).then(() => {
      if (active) { setStorageError(false); setStorageConflict(false); }
    }).catch(error => {
      if (active) {
        setStorageConflict(error instanceof Error && error.message === "conflict");
        setStorageError(true);
      }
    });
    return () => { active = false; };
  }, [pres, cur, logged]);

  const slides = pres.slides;
  const slide = slides[cur] || slides[0];
  const qRef = useRef<HTMLTextAreaElement | null>(null);
  const tRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { suggestAnswer, translate: translateAPI, summarize: summarizeAPI, importPptx, checkHealth } = usePrompterAPI(apiKey || null);
  const [prompteurStatus, setPrompteurStatus] = useState<"unknown" | "ok" | "error">("unknown");

  useEffect(() => {
    checkHealth().then(() => setPrompteurStatus("ok")).catch(() => setPrompteurStatus("error"));
  }, [checkHealth]);

  // Position initiale du panneau (coin supérieur droit)
  useEffect(() => {
    const fit = () => {
      setPanelPos((pos) => ({
        left: Math.max(0, Math.min(pos?.left ?? window.innerWidth - PANEL_W - 14, window.innerWidth - PANEL_W)),
        top: Math.max(0, Math.min(pos?.top ?? 14, window.innerHeight - 200)),
      }));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // Glisser le panneau (mousemove/mouseup + touchmove/touchend) — listeners globaux pour suivre en dehors du panneau
  useEffect(() => {
    const clamp = (left: number, top: number) => ({
      left: Math.max(0, Math.min(left, window.innerWidth - PANEL_W)),
      top: Math.max(0, Math.min(top, window.innerHeight - 200)),
    });
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      const { startX, startY, startLeft, startTop } = dragRef.current;
      const { left, top } = clamp(startLeft + (e.clientX - startX), startTop + (e.clientY - startY));
      setPanelPos({ left, top });
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!dragRef.current) return;
      const t = e.touches[0];
      if (!t) return;
      e.preventDefault();
      const { startX, startY, startLeft, startTop } = dragRef.current;
      const { left, top } = clamp(startLeft + (t.clientX - startX), startTop + (t.clientY - startY));
      setPanelPos({ left, top });
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onUp);
    window.addEventListener("touchcancel", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("touchcancel", onUp);
    };
  }, []);

  const onHeaderDragStart = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button") || (e.target as HTMLElement).closest("input")) return;
    e.preventDefault();
    e.stopPropagation();
    const pos = panelPos ?? { left: window.innerWidth - PANEL_W - 14, top: 14 };
    dragRef.current = { startX: e.clientX, startY: e.clientY, startLeft: pos.left, startTop: pos.top };
  }, [panelPos]);

  const onHeaderTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).closest("button") || (e.target as HTMLElement).closest("input")) return;
      const touch = e.touches[0];
      if (!touch) return;
      e.preventDefault();
      const pos = panelPos ?? { left: window.innerWidth - PANEL_W - 14, top: 14 };
      dragRef.current = { startX: touch.clientX, startY: touch.clientY, startLeft: pos.left, startTop: pos.top };
    },
    [panelPos]
  );

  const next = useCallback(() => setCur(s => Math.min(s + 1, slides.length - 1)), [slides.length]);
  const prev = useCallback(() => setCur(s => Math.max(s - 1, 0)), []);

  function replacePresentation(nextPresentation: PresState) {
    cancelStreams();
    setLoadAI(false); setLoadT(false); setLoadSum(false);
    setAiErr(""); setTErr(""); setSumErr("");
    setAiResp(""); setTResp(""); setSumResp("");
    setQInput(""); setTInput(""); setLogged([]);
    setCur(0); setTab("script"); setEditing(false);
    setPres(nextPresentation);
  }

  // Import PPTX
  const handleImport = async (file: File) => {
    setImporting(true);
    try {
      const data = await importPptx(file);
      replacePresentation({
        title: data.title,
        slides: data.slides.map((s) => ({ ...s, notes: s.notes ?? "", kpis: s.kpis ?? [] })),
      });
    } catch (e) { alert(`${S.importError} ${e instanceof Error ? e.message : String(e)}`); }
    finally { setImporting(false); }
  };

  // Suggest answer
  const suggest = async () => {
    if (!qInput.trim()) return;
    if (streams.current.has("ai")) return;
    const controller = new AbortController();
    streams.current.set("ai", controller);
    setLoadAI(true); setAiResp(""); setAiErr(""); setTab("ai");
    let full = "";
    try {
      await suggestAnswer(
        qInput,
        { id: slide.id, title: slide.title, script: slide.script, notes: slide.notes, kpis: slide.kpis ?? [] },
        qLang,
        (c) => { if (controller.signal.aborted) return; full += c; setAiResp(full); }, controller.signal
      );
      if (full && !controller.signal.aborted) setLogged(p => [...p, { question: qInput, answer: full, slide_title: slide.title }]);
    } catch (e) {
      if (!controller.signal.aborted) setAiErr(e instanceof Error ? e.message : String(e));
    } finally {
      if (streams.current.get("ai") === controller) {
        streams.current.delete("ai");
        setLoadAI(false);
      }
    }
  };

  // Translate
  const doTranslate = async () => {
    if (!tInput.trim()) return;
    if (streams.current.has("translation")) return;
    const controller = new AbortController();
    streams.current.set("translation", controller);
    setLoadT(true); setTResp(""); setTErr("");
    let full = "";
    try {
      await translateAPI(tInput, tDir, (c) => { if (controller.signal.aborted) return; full += c; setTResp(full); }, controller.signal);
    } catch (e) {
      if (!controller.signal.aborted) setTErr(e instanceof Error ? e.message : String(e));
    } finally {
      if (streams.current.get("translation") === controller) {
        streams.current.delete("translation");
        setLoadT(false);
      }
    }
  };

  // Summarize
  const summarize = async () => {
    if (streams.current.has("summary")) return;
    const controller = new AbortController();
    streams.current.set("summary", controller);
    setLoadSum(true); setSumResp(""); setSumErr(""); setTab("summary");
    let full = "";
    try {
      await summarizeAPI(
        pres.title,
        slides.map(s => ({ id: s.id, title: s.title, script: s.script, notes: s.notes, kpis: s.kpis ?? [] })),
        logged,
        (c) => { if (controller.signal.aborted) return; full += c; setSumResp(full); }, controller.signal
      );
    } catch (e) {
      if (!controller.signal.aborted) setSumErr(e instanceof Error ? e.message : String(e));
    } finally {
      if (streams.current.get("summary") === controller) {
        streams.current.delete("summary");
        setLoadSum(false);
      }
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT" || (e.target as HTMLElement).tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); next(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      if (e.key === "q" || e.key === "Q") { setTab("ai"); setTimeout(() => qRef.current?.focus(), 50); }
      if (e.key === "t" || e.key === "T") { setTab("translate"); setTimeout(() => tRef.current?.focus(), 50); }
      if (e.key === "s" || e.key === "S") summarize();
      if (e.key === "h" || e.key === "H" || e.key === "Escape") setMini(m => !m);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [next, prev, qInput, logged, slides]);

  const TABS = [
    { id:"script",    label:S.tabs.script,    icon:"📋" },
    { id:"ai",        label:S.tabs.ai,        icon:"🧠", badge: logged.length },
    { id:"translate", label:S.tabs.translate, icon:"🌐" },
    { id:"summary",   label:S.tabs.summary,   icon:"📊" },
  ];

  // ── MINIMIZED PILL ──
  if (mini) return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'); @keyframes bpm-spin{to{transform:rotate(360deg)}} @keyframes bpm-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div onClick={() => setMini(false)} style={{ position:"fixed", top:"14px", right:"14px", background:T.bleu, borderRadius:"20px", padding:"8px 16px", display:"flex", alignItems:"center", gap:"8px", cursor:"pointer", zIndex:9997, boxShadow:"0 4px 14px rgba(26,75,143,0.3)", animation:"bpm-in .2s ease", fontFamily:T.font }}>
        <BpmLogo size={18}/>
        <span style={{ color:"#fff", fontSize:"13px", fontWeight:600 }}>Monitor</span>
        <span style={{ color:"rgba(255,255,255,0.6)", fontSize:"12px" }}>· {cur+1}/{slides.length}</span>
        <span style={{ background:"rgba(255,255,255,0.15)", color:"#fff", fontSize:"11px", padding:"1px 7px", borderRadius:"8px", fontWeight:500 }}>{pres.title.slice(0,22)}{pres.title.length>22?"…":""}</span>
      </div>
    </>
  );

  // ── FULL OVERLAY ──
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        body { background:#e8eef5; min-height:100vh; font-family:'Inter','Segoe UI',sans-serif; }
        @keyframes bpm-spin { to { transform:rotate(360deg) } }
        @keyframes bpm-in { from{opacity:0;transform:translateY(-4px)} to{opacity:1;transform:translateY(0)} }
        textarea:focus { outline:none; border-color:${T.cyan} !important; box-shadow:0 0 0 2px ${T.cyan}22 !important; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:${T.border}; border-radius:2px; }
        .bpm-hover-gray:hover { background:${T.sidebarHover} !important; }
        .bpm-hover-row:hover { background:${T.bgCard} !important; }
        .bpm-btn-primary:not(:disabled):hover { filter:brightness(0.92); }
        .bpm-slide-pill:hover { background:${T.sidebarHover} !important; color:${T.bleu} !important; }
      `}</style>

      {/* Simulated Teams bg */}
      <div style={{ position:"fixed", inset:0, background:"linear-gradient(135deg,#e8eef5,#d6e4f0)", display:"flex", alignItems:"center", justifyContent:"center", color:"#b0bec5", fontSize:"13px", fontFamily:T.font, letterSpacing:".05em", userSelect:"none" }}>
        {S.teamsBg}
      </div>

      {/* ── OVERLAY PANEL (déplaçable par la barre de titre) ── */}
      <div data-monitor-panel=""
        style={{
          position: "fixed",
          ...(panelPos
            ? { left: panelPos.left, top: panelPos.top }
            : { left: "max(0px, 100vw - 534px)", top: 14 }),
          width: `${PANEL_W}px`,
          boxSizing: "border-box",
          maxWidth: "100vw",
          maxHeight: "calc(100vh - 28px)",
          background: `rgba(255,255,255,${panelOpacity})`,
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          isolation: "isolate",
          border: `1px solid ${T.border}`,
          borderRadius: T.radiusLg,
          boxShadow: T.shadowLg,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          zIndex: 9997,
          animation: "bpm-in .25s ease",
          fontFamily: T.font,
        }}
      >
        {/* ── HEADER (zone titre = poignée de déplacement) ── */}
        <div style={{ padding:"10px 14px", borderBottom:`1px solid ${T.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0, flexWrap:"wrap", gap:"12px", background:`rgba(255,255,255,${Math.min(panelOpacity + 0.05, 1)})`, backdropFilter:"blur(12px)", WebkitBackdropFilter:"blur(12px)" }}>
          <div
            role="button"
            tabIndex={0}
            onMouseDown={onHeaderDragStart}
            onTouchStart={onHeaderTouchStart}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") e.preventDefault(); }}
            style={{ display:"flex", alignItems:"center", gap:"8px", cursor:"move", userSelect:"none", touchAction:"none", flexShrink:0, whiteSpace:"nowrap" }}
            title={S.dragTitle}
            aria-label={S.dragAria}
          >
            <BpmLogo size={20}/>
            <span style={{ fontWeight:700, fontSize:"14px", letterSpacing:"-0.01em", whiteSpace:"nowrap" }}>
              <span style={{ color:T.bleu }}>Blueprint</span>
              <span style={{ color:T.cyan }}> Monitor</span>
            </span>
          </div>
          <div style={{ display:"flex", gap:"6px", alignItems:"center", minWidth:0, flexWrap:"wrap" }}>
            {/* Import PPTX */}
            <input ref={fileRef} type="file" accept=".pptx" style={{ display:"none" }} onChange={async e => { const f=e.target.files?.[0]; if(f){await handleImport(f); e.target.value="";} }}/>
            <Btn onClick={() => fileRef.current?.click()} disabled={importing} variant="outline" size="sm">
              {importing ? <><Spinner size={12}/> {S.importing}</> : "↑ PPTX"}
            </Btn>
            {/* Présentation de démonstration embarquée (version de la locale active) */}
            <Btn onClick={() => replacePresentation(defaultPresFor(locale))} disabled={importing} variant="ghost" size="sm">
              {S.demo}
            </Btn>
            {/* Slide counter */}
            <Badge label={`${cur+1} / ${slides.length}`} variant="neutral"/>
            {/* Transparence du fond (réglable en live) */}
            <button onClick={() => setShowOpacityPanel(s => !s)} className="bpm-hover-gray" title={S.opacityTooltip}
              style={{ background: showOpacityPanel ? "rgba(0,163,224,0.1)" : "none", border:`1px solid ${showOpacityPanel ? T.cyan : T.border}`, color: showOpacityPanel ? T.cyan : T.muted, borderRadius:T.radius, width:"26px", height:"26px", cursor:"pointer", fontSize:"12px", fontFamily:T.font, display:"flex", alignItems:"center", justifyContent:"center" }}>◐</button>
            {/* Clé API Claude */}
            <button onClick={() => setShowApiKeyPanel(s => !s)} className="bpm-hover-gray" title={S.apiKeyTooltip}
              style={{ background: showApiKeyPanel ? "rgba(0,163,224,0.1)" : "none", border:`1px solid ${showApiKeyPanel ? T.cyan : T.border}`, color: showApiKeyPanel ? T.cyan : T.muted, borderRadius:T.radius, width:"26px", height:"26px", cursor:"pointer", fontSize:"12px", fontFamily:T.font, display:"flex", alignItems:"center", justifyContent:"center" }}>🔑</button>
            {/* Shortcuts */}
            <button onClick={() => setShowKeys(s => !s)} className="bpm-hover-gray" title={S.shortcutsTooltip}
              style={{ background:"none", border:`1px solid ${T.border}`, color:T.muted, borderRadius:T.radius, width:"26px", height:"26px", cursor:"pointer", fontSize:"12px", fontFamily:T.font, display:"flex", alignItems:"center", justifyContent:"center" }}>?</button>
            {/* Minimize */}
            <button onClick={() => setMini(true)} className="bpm-hover-gray" title={S.minimizeTooltip}
              style={{ background:"none", border:`1px solid ${T.border}`, color:T.muted, borderRadius:T.radius, width:"26px", height:"26px", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"15px" }}>_</button>
          </div>
        </div>

        {storageError && <div role="alert"><Message variant="error" text={storageConflict
          ? (locale === "fr" ? "Une autre séance est enregistrée. Votre brouillon reste dans cet onglet. Rechargez pour ouvrir la séance enregistrée." : "Another session has been saved. Your draft remains in this tab. Reload to open the saved session.")
          : (locale === "fr" ? "Espace navigateur indisponible. La séance reste ouverte dans cet onglet." : "Browser storage unavailable. This session remains open in this tab.")}/></div>}
        {/* Transparence du fond (réglable en live depuis la fenêtre principale) */}
        {showOpacityPanel && (
          <div style={{ background:T.bgCard, borderBottom:`1px solid ${T.border}`, padding:"10px 14px", animation:"bpm-in .15s ease" }}>
            <div style={{ fontSize:"11px", fontWeight:600, color:T.muted, textTransform:"uppercase", letterSpacing:".06em", marginBottom:"6px" }}>{S.opacityPanelTitle}</div>
            <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
              <input type="range" min="50" max="95" step="5" value={Math.round(panelOpacity * 100)}
                onChange={e => setPanelOpacity(Math.round(Number(e.target.value)) / 100)}
                style={{ flex:1, accentColor:T.cyan, cursor:"pointer" }}
                title={S.opacitySliderTitle}
              />
              <span style={{ fontSize:"12px", fontFamily:T.mono, color:T.fg, minWidth:"36px" }}>{Math.round(panelOpacity * 100)} %</span>
            </div>
            <div style={{ fontSize:"10px", color:T.muted, marginTop:"4px" }}>{S.opacityHint}</div>
          </div>
        )}

        {/* Clé API Claude (paramétrable) */}
        {showApiKeyPanel && (
          <div style={{ background:T.bgCard, borderBottom:`1px solid ${T.border}`, padding:"10px 14px", animation:"bpm-in .15s ease" }}>
            <div style={{ fontSize:"11px", fontWeight:600, color:T.muted, textTransform:"uppercase", letterSpacing:".06em", marginBottom:"6px" }}>{S.apiKeyPanelTitle}</div>
            <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-ant-..."
              style={{ width:"100%", padding:"8px 10px", border:`1px solid ${T.border}`, borderRadius:T.radius, fontSize:"12px", fontFamily:T.mono, color:T.fg, background:T.bg }}
              title={S.apiKeyInputTitle} />
            <div style={{ fontSize:"10px", color:T.muted, marginTop:"4px" }}>{S.apiKeyHint}</div>
          </div>
        )}

        {/* Alerte service prompteur indisponible */}
        {prompteurStatus === "error" && (
          <div style={{ background: "rgba(220,38,38,0.08)", borderBottom: "1px solid rgba(220,38,38,0.25)", padding: "8px 14px", fontSize: "12px", color: "var(--bpm-text-primary)" }}>
            <strong style={{ color: "var(--bpm-danger, #dc2626)" }}>{S.serviceDown}</strong> {S.serviceDownDetail}
          </div>
        )}

        {/* Shortcuts panel */}
        {showKeys && (
          <div style={{ background:T.bgCard, borderBottom:`1px solid ${T.border}`, padding:"10px 14px", animation:"bpm-in .15s ease" }}>
            <div style={{ display:"grid", gridTemplateColumns:"auto 1fr", gap:"4px 16px", fontSize:"12px" }}>
              {S.shortcuts.map(([k,v]) => (
                <>
                  <kbd key={k+"k"} style={{ fontFamily:T.mono, background:T.bleu, color:"#fff", padding:"1px 7px", borderRadius:"4px", fontSize:"11px", fontWeight:500, display:"inline-block", textAlign:"center" }}>{k}</kbd>
                  <span key={k+"v"} style={{ color:T.fg, display:"flex", alignItems:"center" }}>{v}</span>
                </>
              ))}
            </div>
          </div>
        )}

        {/* ── SLIDE NAV (style sidebar Blueprint) ── */}
        <div style={{ padding:"8px 14px", borderBottom:`1px solid ${T.border}`, display:"flex", gap:"4px", flexShrink:0, overflowX:"auto", background:T.sidebarBg }}>
          {slides.map((s, i) => (
            <button key={s.id} onClick={() => setCur(i)} className="bpm-slide-pill" aria-pressed={i === cur}
              style={{ flexShrink:0, padding:"4px 10px", borderRadius:T.radius, border:`1px solid ${i===cur ? T.cyan : T.border}`, background:i===cur ? "rgba(0,163,224,0.08)" : T.bg, color:i===cur ? T.cyan : T.fg, fontSize:"11.5px", cursor:"pointer", transition:"all .15s", whiteSpace:"nowrap", fontWeight:i===cur ? 600 : 400, fontFamily:T.font }}>
              {i+1}. {s.title.split(" ").slice(0,2).join(" ")}
            </button>
          ))}
        </div>

        {/* ── TABS (bpm.tabs) ── */}
        <Tabs tabs={TABS} active={tab} onChange={setTab}/>

        {/* ── CONTENT ── */}
        <div style={{ flex:1, overflowY:"auto", padding:"16px" }}>

          {/* SCRIPT */}
          {tab === "script" && (
            <div style={{ animation:"bpm-in .2s ease" }}>
              <div style={{ fontSize:"11px", fontWeight:600, color:T.muted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"8px" }}>
                {slide.title}
              </div>

              {/* KPIs — bpm.chip */}
              {slide.kpis?.length > 0 && (
                <div style={{ marginBottom:"12px" }}>
                  {slide.kpis.map(k => <Chip key={k} label={k}/>)}
                </div>
              )}

              {/* Script text / edit */}
              {editing ? (
                <textarea value={slide.script} rows={10}
                  onChange={e => { const u=slides.map((s,i)=>i===cur?{...s,script:e.target.value}:s); setPres(p=>({...p,slides:u})); }}
                  onFocus={e => e.target.style.borderColor=T.cyan}
                  onBlur={e => e.target.style.borderColor=T.border}
                  style={{ width:"100%", padding:"10px 12px", background:T.bg, border:`1px solid ${T.cyan}`, borderRadius:T.radius, color:T.fg, fontSize:"13.5px", lineHeight:"1.75", fontFamily:T.font, resize:"vertical", marginBottom:"8px", boxShadow:`0 0 0 2px ${T.cyan}22` }}
                />
              ) : (
                <div onDoubleClick={() => setEditing(true)}
                  title={S.editHint}
                  style={{ color:T.fg, fontSize:"13.5px", lineHeight:"1.75", fontFamily:T.font, marginBottom:"10px", whiteSpace:"pre-line", padding:"12px 14px", background:T.bgCard, borderRadius:T.radius, border:`1px solid ${T.border}`, cursor:"text" }}>
                  {slide.script}
                </div>
              )}

              <div style={{ display:"flex", gap:"8px", marginBottom:"14px" }}>
                <Btn onClick={() => setEditing(e => !e)} variant="ghost" size="sm">
                  {editing ? S.editDone : S.editBtn}
                </Btn>
              </div>

              {/* Note — bpm.panel info */}
              {slide.notes && (
                <Panel variant="info" title={S.presenterNote}>
                  {slide.notes}
                </Panel>
              )}

              {/* Navigation */}
              <div style={{ display:"flex", gap:"8px", marginTop:"4px" }}>
                <Btn onClick={prev} disabled={cur===0} variant="secondary" size="md" fullWidth>{S.prevBtn}</Btn>
                <Btn onClick={next} disabled={cur===slides.length-1} variant="primary" size="md" fullWidth>{S.nextBtn}</Btn>
              </div>
            </div>
          )}

          {/* Questions IA (zone IA live — bpm.toggle FR/EN) */}
          {tab === "ai" && (
            <div style={{ animation:"bpm-in .2s ease" }}>
              <div style={{ fontSize:"12px", color:T.muted, marginBottom:"10px" }}>
                {S.contextLabel} <span style={{ color:T.bleu, fontWeight:600 }}>{slide.title}</span>
              </div>

              <div style={{ display:"flex", gap:"8px", marginBottom:"10px" }}>
                {(["fr","en"] as const).map((val) => (
                  <button key={val} onClick={() => setQLang(val)}
                    style={{ flex:1, padding:"6px 10px", background:qLang===val?"rgba(0,163,224,0.08)":T.bg, border:`1px solid ${qLang===val ? T.cyan : T.border}`, borderRadius:T.radius, color:qLang===val ? T.cyan : T.fg, fontSize:"12px", cursor:"pointer", fontFamily:T.font, fontWeight:qLang===val ? 600 : 400, transition:"all .15s" }}>
                    {val === "fr" ? "🇫🇷 FR" : "🇬🇧 EN"}
                  </button>
                ))}
              </div>

              <Textarea ref={qRef} value={qInput} onChange={e => setQInput(e.target.value)}
                onKeyDown={e => { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();suggest();} }}
                placeholder={S.qPlaceholder} rows={3}
              />
              <Btn onClick={suggest} disabled={!qInput.trim()} loading={loadAI} variant="primary" fullWidth>
                {S.suggestBtn}
              </Btn>

              {(aiResp || aiErr) && (
                <div style={{ background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:T.radius, padding:"12px", marginBottom:"14px", marginTop:"4px" }}>
                  <div style={{ fontSize:"10px", fontWeight:600, color:T.muted, textTransform:"uppercase", letterSpacing:".06em", marginBottom:"8px" }}>{S.suggestedAnswer}</div>
                  <StreamOutput text={aiResp} loading={loadAI} error={aiErr} loadingLabel={S.generating}/>
                </div>
              )}

              {logged.length > 0 && (
                <div>
                  <div style={{ fontSize:"10px", fontWeight:600, color:T.muted, textTransform:"uppercase", letterSpacing:".06em", marginBottom:"8px", marginTop:"4px" }}>
                    {S.loggedQuestions} ({logged.length})
                  </div>
                  {logged.map((l, i) => (
                    <div key={i} className="bpm-hover-row"
                      style={{ padding:"8px 10px", marginBottom:"5px", background:T.bg, border:`1px solid ${T.border}`, borderRadius:T.radius, fontSize:"12.5px", cursor:"default", transition:"background .15s" }}>
                      <div style={{ display:"flex", alignItems:"baseline", gap:"6px" }}>
                        <Badge label={`Q${i+1}`} variant="info"/>
                        <details><summary style={{ cursor:"pointer", color:T.fg }}>{l.question}</summary><p style={{ whiteSpace:"pre-wrap" }}>{l.answer}</p></details>
                      </div>
                      <div style={{ color:T.muted, fontSize:"11px", marginTop:"4px", fontFamily:T.mono }}>{l.slide_title}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TRADUCTION */}
          {tab === "translate" && (
            <div style={{ animation:"bpm-in .2s ease" }}>
              {/* Direction toggle — bpm.radiogroup style */}
              <div style={{ display:"flex", gap:"8px", marginBottom:"12px" }}>
                {([["fr_to_en","🇫🇷 → 🇬🇧"],["en_to_fr","🇬🇧 → 🇫🇷"]] as const).map(([val,label]) => (
                  <button key={val} onClick={() => setTDir(val)}
                    style={{ flex:1, padding:"8px", background:tDir===val?"rgba(0,163,224,0.08)":T.bg, border:`1px solid ${tDir===val ? T.cyan : T.border}`, borderRadius:T.radius, color:tDir===val ? T.cyan : T.fg, fontSize:"13px", cursor:"pointer", fontFamily:T.font, fontWeight:tDir===val ? 600 : 400, transition:"all .15s" }}>
                    {label}
                  </button>
                ))}
              </div>

              <Textarea ref={tRef} value={tInput} onChange={e => setTInput(e.target.value)}
                onKeyDown={e => { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();doTranslate();} }}
                placeholder={tDir==="fr_to_en" ? S.trPlaceholderFrEn : S.trPlaceholderEnFr} rows={4}
              />
              <Btn onClick={doTranslate} disabled={!tInput.trim()} loading={loadT} variant="primary" fullWidth>
                {S.translateBtn}
              </Btn>

              {(tResp || tErr) && (
                <div style={{ background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:T.radius, padding:"12px", marginTop:"4px" }}>
                  <StreamOutput text={tResp} loading={loadT} error={tErr} loadingLabel={S.generating}/>
                </div>
              )}
            </div>
          )}

          {/* RÉSUMÉ */}
          {tab === "summary" && (
            <div style={{ animation:"bpm-in .2s ease" }}>
              <Btn onClick={summarize} loading={loadSum} variant="primary" fullWidth>
                {S.summaryBtn}
              </Btn>

              {(sumResp || sumErr) && (
                <div style={{ background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:T.radius, padding:"12px", marginBottom:"10px", marginTop:"4px" }}>
                  <StreamOutput text={sumResp} loading={loadSum} error={sumErr} loadingLabel={S.generating}/>
                </div>
              )}

              {sumResp && (
                <Btn onClick={() => { navigator.clipboard.writeText(sumResp.replace(/<[^>]+>/g,"")); setCopied(true); setTimeout(()=>setCopied(false),2000); }}
                  variant={copied ? "outline" : "secondary"} fullWidth>
                  {copied ? S.copied : S.copyBtn}
                </Btn>
              )}

              {!sumResp && !loadSum && !sumErr && (
                /* bpm.emptystate */
                <div style={{ textAlign:"center", padding:"28px 16px", background:T.bgCard, borderRadius:T.radius, border:`1px solid ${T.border}`, marginTop:"4px" }}>
                  <div style={{ fontSize:"28px", marginBottom:"10px" }}>📊</div>
                  <div style={{ fontWeight:600, color:T.fg, marginBottom:"6px", fontSize:"14px" }}>{S.emptyTitle}</div>
                  <div style={{ color:T.muted, fontSize:"13px", lineHeight:"1.7" }}>
                    {S.emptyBefore} <kbd style={{ background:T.bleu, color:"#fff", padding:"1px 7px", borderRadius:"4px", fontSize:"12px", fontFamily:T.mono }}>S</kbd> {S.emptyAfter}
                  </div>
                  {logged.length > 0 && (
                    <div style={{ marginTop:"12px" }}>
                      <Badge label={S.loggedBadge(logged.length)} variant="success"/>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <div style={{ padding:"7px 14px", borderTop:`1px solid ${T.border}`, background:T.sidebarBg, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
          <span style={{ fontSize:"11px", color:T.muted, fontFamily:T.mono, letterSpacing:".03em" }}>→ ← Q T S H</span>
          <span style={{ fontSize:"11px", color:T.muted, maxWidth:"220px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {pres.title}
          </span>
        </div>
      </div>
    </>
  );
}

"use client";

import { useState } from "react";
import Link from "@/components/site/LocalLink";
import { StatusBox, CodeBlock } from "@/components/bpm";
import { getPrevNext } from "@/lib/docPages";
import { useI18n } from "@/lib/i18n/LocaleProvider";

type State = "running" | "complete" | "error";

const fr = {
  breadcrumb: "Composants",
  category: "Affichage de données",
  description: "Bloc repliable avec état (running, complete, error).",
  copy: "Copier",
  examples: "Exemples",
  parameters: "Paramètres",
  thParam: "Paramètre",
  thDefault: "Défaut",
  thRequired: "Requis",
  yes: "Oui",
  no: "Non",
  childrenLabel: "children (contenu)",
  contentPlaceholder: "Détails…",
  defaultExpandedLabel: "Ouvert par défaut",
  descLabel: "Libellé du statut (ex. “En cours”, “Terminé”).",
  descState: "État affiché (spinner, checkmark ou erreur).",
  descChildren: "Détails repliables sous le libellé.",
  descDefaultExpanded: "Afficher les détails ouverts par défaut.",
};
const en: typeof fr = {
  breadcrumb: "Components",
  category: "Data display",
  description: "Collapsible block with a state (running, complete, error).",
  copy: "Copy",
  examples: "Examples",
  parameters: "Parameters",
  thParam: "Parameter",
  thDefault: "Default",
  thRequired: "Required",
  yes: "Yes",
  no: "No",
  childrenLabel: "children (content)",
  contentPlaceholder: "Details…",
  defaultExpandedLabel: "Expanded by default",
  descLabel: "Status label (e.g. “Running”, “Done”).",
  descState: "Displayed state (spinner, checkmark or error).",
  descChildren: "Collapsible details below the label.",
  descDefaultExpanded: "Show the details expanded by default.",
};
const L = { fr, en } as const;

export default function DocStatusBoxPage() {
  const { locale } = useI18n();
  const t = L[locale];
  const [label, setLabel] = useState("Traitement en cours");
  const [state, setState] = useState<State>("running");
  const [content, setContent] = useState("Détails ou message additionnel.");
  const [defaultExpanded, setDefaultExpanded] = useState(true);

  const escapedLabel = label.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const escapedContent = content.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const pythonCode = "bpm.statusbox(label=\"" + escapedLabel + "\", state=\"" + state + "\", default_expanded=" + defaultExpanded + ")";
  const { prev, next } = getPrevNext("statusbox");

  return (
    <div className="doc-page">
      <div className="doc-page-header">
        <div className="doc-breadcrumb"><Link href="/composants">{t.breadcrumb}</Link> → bpm.statusbox</div>
        <h1>bpm.statusbox</h1>
        <p className="doc-description">{t.description}</p>
        <div className="doc-meta">
          <span className="doc-badge doc-badge-category">{t.category}</span>
        </div>
      </div>

      <div className="sandbox-container">
        <div className="sandbox-preview">
          <StatusBox
            label={label || "Label"}
            state={state}
            defaultExpanded={defaultExpanded}
          >
            <span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>{content || " "}</span>
          </StatusBox>
        </div>
        <div className="sandbox-controls">
          <div className="sandbox-control-group">
            <label>label</label>
            <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label" />
          </div>
          <div className="sandbox-control-group">
            <label>state</label>
            <select value={state} onChange={(e) => setState(e.target.value as State)}>
              <option value="running">running</option>
              <option value="complete">complete</option>
              <option value="error">error</option>
            </select>
          </div>
          <div className="sandbox-control-group">
            <label>{t.childrenLabel}</label>
            <input type="text" value={content} onChange={(e) => setContent(e.target.value)} placeholder={t.contentPlaceholder} />
          </div>
          <div className="sandbox-control-group">
            <label>defaultExpanded</label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={defaultExpanded} onChange={(e) => setDefaultExpanded(e.target.checked)} />
              {t.defaultExpandedLabel}
            </label>
          </div>
        </div>
        <div className="sandbox-code">
          <div className="sandbox-code-header">
            <span>Python</span>
            <button type="button" onClick={() => navigator.clipboard.writeText(pythonCode)}>{t.copy}</button>
          </div>
          <pre><code>{pythonCode}</code></pre>
        </div>
      </div>

      <h2 className="text-lg font-semibold mt-8 mb-2">{t.parameters}</h2>
      <table className="props-table w-full border-collapse text-sm">
        <thead><tr><th className="text-left p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.thParam}</th><th className="text-left p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>Type</th><th className="text-left p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.thDefault}</th><th className="text-left p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.thRequired}</th><th className="text-left p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>Description</th></tr></thead>
        <tbody>
          <tr><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}><code>label</code></td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>string</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>—</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.yes}</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.descLabel}</td></tr>
          <tr><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}><code>state</code></td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>running | complete | error</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>running</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.no}</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.descState}</td></tr>
          <tr><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}><code>children</code></td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>ReactNode</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>—</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.no}</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.descChildren}</td></tr>
          <tr><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}><code>defaultExpanded</code></td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>boolean</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>true</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.no}</td><td className="p-2 border-b" style={{ borderColor: "var(--bpm-border)" }}>{t.descDefaultExpanded}</td></tr>
        </tbody>
      </table>
      <h2 className="text-lg font-semibold mt-8 mb-2">{t.examples}</h2>
      <CodeBlock code={"bpm.statusbox(label=\"En cours…\", state=\"running\")"} language="python" />
      <CodeBlock code={"bpm.statusbox(label=\"Terminé\", state=\"complete\")"} language="python" />

      <nav className="doc-pagination">
        {prev ? <Link href={"/composants/" + prev}>← bpm.{prev}</Link> : <span />}
        {next ? <Link href={"/composants/" + next}>bpm.{next} →</Link> : <span />}
      </nav>
    </div>
  );
}

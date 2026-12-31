"use client";

import { useState } from "react";
import Link from "@/components/site/LocalLink";
import { Tooltip, Button, CodeBlock } from "@/components/bpm";
import { getPrevNext } from "@/lib/docPages";
import { useI18n } from "@/lib/i18n/LocaleProvider";

type Placement = "top" | "bottom" | "left" | "right";

const fr = {
  breadcrumb: "Composants",
  description: "Info-bulle au survol.",
  category: "Feedback",
  triggerLabel: "Survoler pour le tooltip",
  bgLabel: "backgroundColor (optionnel)",
  textLabel: "textColor (optionnel)",
  copy: "Copier",
  thDefault: "Défaut",
  thRequired: "Requis",
  yes: "Oui",
  no: "Non",
  examples: "Exemples",
  descContent: "Texte du tooltip.",
  descChildren: "Élément déclencheur.",
  descPlacement: "Position.",
  descBg: "Couleur de fond du tooltip (hex, rgb ou nom CSS).",
  descText: "Couleur du texte du tooltip.",
};
const en: typeof fr = {
  breadcrumb: "Components",
  description: "Tooltip shown on hover.",
  category: "Feedback",
  triggerLabel: "Hover for the tooltip",
  bgLabel: "backgroundColor (optional)",
  textLabel: "textColor (optional)",
  copy: "Copy",
  thDefault: "Default",
  thRequired: "Required",
  yes: "Yes",
  no: "No",
  examples: "Examples",
  descContent: "Tooltip text.",
  descChildren: "Trigger element.",
  descPlacement: "Position.",
  descBg: "Tooltip background color (hex, rgb or CSS name).",
  descText: "Tooltip text color.",
};
const L = { fr, en } as const;

export default function DocTooltipPage() {
  const { locale } = useI18n();
  const t = L[locale];
  const [content, setContent] = useState("Aide au survol");
  const [placement, setPlacement] = useState<Placement>("top");
  const [backgroundColor, setBackgroundColor] = useState("");
  const [textColor, setTextColor] = useState("");

  const pyBg = backgroundColor.trim() ? ", background_color=\"" + backgroundColor.replace(/"/g, "\\\"") + "\"" : "";
  const pyText = textColor.trim() ? ", text_color=\"" + textColor.replace(/"/g, "\\\"") + "\"" : "";
  const pythonCode = "bpm.tooltip(content=\"" + content.replace(/"/g, "\\\"") + "\", placement=\"" + placement + "\"" + pyBg + pyText + ")";
  const { prev, next } = getPrevNext("tooltip");

  return (
    <div className="doc-page">
      <div className="doc-page-header">
        <div className="doc-breadcrumb"><Link href="/composants">{t.breadcrumb}</Link> → bpm.tooltip</div>
        <h1>bpm.tooltip</h1>
        <p className="doc-description">{t.description}</p>
        <div className="doc-meta">
          <span className="doc-badge doc-badge-stable">Stable</span>
          <span className="doc-badge doc-badge-category">{t.category}</span>
          <span className="doc-reading-time">⏱ 2 min</span>
        </div>
      </div>
      <div className="sandbox-container">
        <div className="sandbox-preview">
          <Tooltip
            text={content}
            position={placement}
            backgroundColor={backgroundColor.trim() || undefined}
            textColor={textColor.trim() || undefined}
          >
            <Button>{t.triggerLabel}</Button>
          </Tooltip>
        </div>
        <div className="sandbox-controls">
          <div className="sandbox-control-group">
            <label>content</label>
            <input type="text" value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
          <div className="sandbox-control-group">
            <label>placement</label>
            <select value={placement} onChange={(e) => setPlacement(e.target.value as Placement)}>
              <option value="top">top</option>
              <option value="bottom">bottom</option>
              <option value="left">left</option>
              <option value="right">right</option>
            </select>
          </div>
          <div className="sandbox-control-group">
            <label>{t.bgLabel}</label>
            <input
              type="text"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              placeholder="ex. #1d1d1f, #048dc3"
            />
          </div>
          <div className="sandbox-control-group">
            <label>{t.textLabel}</label>
            <input
              type="text"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              placeholder="ex. #fff, var(--bpm-bg-primary)"
            />
          </div>
        </div>
        <div className="sandbox-code">
          <div className="sandbox-code-header"><span>Python</span><button type="button" onClick={() => navigator.clipboard.writeText(pythonCode)}>{t.copy}</button></div>
          <pre><code>{pythonCode}</code></pre>
        </div>
      </div>
      <table className="props-table">
        <thead><tr><th>Prop</th><th>Type</th><th>{t.thDefault}</th><th>{t.thRequired}</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>content</code></td><td><code>string</code></td><td>—</td><td>{t.yes}</td><td>{t.descContent}</td></tr>
          <tr><td><code>children</code></td><td><code>ReactNode</code></td><td>—</td><td>{t.yes}</td><td>{t.descChildren}</td></tr>
          <tr><td><code>placement</code></td><td><code>top|bottom|left|right</code></td><td>top</td><td>{t.no}</td><td>{t.descPlacement}</td></tr>
          <tr><td><code>backgroundColor</code></td><td><code>string</code></td><td>var(--bpm-text-primary)</td><td>{t.no}</td><td>{t.descBg}</td></tr>
          <tr><td><code>textColor</code></td><td><code>string</code></td><td>var(--bpm-bg-primary)</td><td>{t.no}</td><td>{t.descText}</td></tr>
        </tbody>
      </table>
      <h2 className="text-lg font-semibold mt-8 mb-2">{t.examples}</h2>
      <CodeBlock code={'bpm.tooltip(content="Aide", placement="top", trigger=bpm.button("?"))'} language="python" />
      <CodeBlock code={'bpm.tooltip(content="Aide", background_color="#048dc3", text_color="#fff")'} language="python" />
      <nav className="doc-pagination">
        {prev ? <Link href={"/composants/" + prev}>← bpm.{prev}</Link> : <span />}
        {next ? <Link href={"/composants/" + next}>bpm.{next} →</Link> : <span />}
      </nav>
    </div>
  );
}

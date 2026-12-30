"use client";

import { useState } from "react";
import Link from "@/components/site/LocalLink";
import { Title, CodeBlock } from "@/components/bpm";
import { getPrevNext } from "@/lib/docPages";
import { useI18n } from "@/lib/i18n/LocaleProvider";

const fr = {
  breadcrumb: "Composants",
  description: "Titre avec niveaux 1 à 4 (h1–h4). Taille, gras et couleur paramétrables.",
  category: "Affichage de données",
  copy: "Copier",
  thDefault: "Défaut",
  thRequired: "Requis",
  yes: "Oui",
  no: "Non",
  examples: "Exemples",
  sizeOptional: "size (optionnel)",
  boldOptional: "bold (optionnel)",
  colorOptional: "color (optionnel)",
  barOptional: "bar (optionnel)",
  invertedOptional: "inverted (optionnel)",
  barColorOptional: "barColor (optionnel)",
  invertedBgOptional: "invertedBackground (optionnel)",
  boldDefaultLevel: "Défaut du niveau",
  boldYes: "Oui (700)",
  boldNo: "Non (400)",
  barCheckbox: "Barre verticale à gauche",
  invertedCheckbox: "Couleur inversée (blanc sur noir)",
  descLevel: "Niveau (h1–h4). Définit taille et gras par défaut.",
  descChildren: "Texte du titre.",
  descSize: "Taille CSS (ex. 1.5rem, 24px). Surcharge le niveau.",
  descBold: "Gras : true=700, false=400, ou nombre. Surcharge le niveau.",
  descColor: "Couleur CSS (ex. var(--bpm-text-primary), #333).",
  descBar: "Barre verticale sombre à gauche du titre (style en-tête de section).",
  descBarColor: "Couleur de la barre gauche (hex, rgb ou nom CSS). Pris en compte si bar=True.",
  descInverted: "Couleur inversée : fond sombre, texte blanc (style badge / scénario).",
  descInvertedBg: "Couleur de fond quand inverted=True (hex, rgb ou nom CSS).",
};
const en: typeof fr = {
  breadcrumb: "Components",
  description: "Title with levels 1 to 4 (h1–h4). Configurable size, weight and color.",
  category: "Data display",
  copy: "Copy",
  thDefault: "Default",
  thRequired: "Required",
  yes: "Yes",
  no: "No",
  examples: "Examples",
  sizeOptional: "size (optional)",
  boldOptional: "bold (optional)",
  colorOptional: "color (optional)",
  barOptional: "bar (optional)",
  invertedOptional: "inverted (optional)",
  barColorOptional: "barColor (optional)",
  invertedBgOptional: "invertedBackground (optional)",
  boldDefaultLevel: "Level default",
  boldYes: "Yes (700)",
  boldNo: "No (400)",
  barCheckbox: "Vertical bar on the left",
  invertedCheckbox: "Inverted color (white on black)",
  descLevel: "Level (h1–h4). Sets default size and weight.",
  descChildren: "Title text.",
  descSize: "CSS size (e.g. 1.5rem, 24px). Overrides the level.",
  descBold: "Weight: true=700, false=400, or a number. Overrides the level.",
  descColor: "CSS color (e.g. var(--bpm-text-primary), #333).",
  descBar: "Dark vertical bar on the left of the title (section header style).",
  descBarColor: "Color of the left bar (hex, rgb or CSS name). Applied when bar=True.",
  descInverted: "Inverted color: dark background, white text (badge / scenario style).",
  descInvertedBg: "Background color when inverted=True (hex, rgb or CSS name).",
};
const L = { fr, en } as const;

export default function DocTitlePage() {
  const { locale } = useI18n();
  const t = L[locale];
  const [level, setLevel] = useState<1 | 2 | 3 | 4>(1);
  const [children, setChildren] = useState("Titre de la page");
  const [size, setSize] = useState<string>("");
  const [bold, setBold] = useState<string>(""); // "" = défaut niveau, "true", "false"
  const [color, setColor] = useState<string>("");
  const [bar, setBar] = useState(false);
  const [inverted, setInverted] = useState(false);
  const [barColor, setBarColor] = useState("");
  const [invertedBackground, setInvertedBackground] = useState("");

  const sizeProp = size.trim() || null;
  const boldProp = bold === "true" ? true : bold === "false" ? false : null;
  const colorProp = color.trim() || null;
  const barColorProp = barColor.trim() || null;
  const invertedBgProp = invertedBackground.trim() || null;

  const pyLevel = `level=${level}`;
  const pyContent = `content="${children.replace(/"/g, '\\"')}"`;
  const pySize = sizeProp ? `, size="${sizeProp}"` : "";
  const pyBold = bold === "true" ? ", bold=True" : bold === "false" ? ", bold=False" : "";
  const pyColor = colorProp ? `, color="${colorProp.replace(/"/g, '\\"')}"` : "";
  const pyBar = bar ? ", bar=True" : "";
  const pyBarColor = barColorProp ? `, bar_color="${barColorProp.replace(/"/g, '\\"')}"` : "";
  const pyInverted = inverted ? ", inverted=True" : "";
  const pyInvertedBg = invertedBgProp ? `, inverted_background="${invertedBgProp.replace(/"/g, '\\"')}"` : "";
  const pythonCode = `bpm.title(${pyLevel}, ${pyContent}${pySize}${pyBold}${pyColor}${pyBar}${pyBarColor}${pyInverted}${pyInvertedBg})`;
  const { prev, next } = getPrevNext("title");

  return (
    <div className="doc-page">
      <div className="doc-page-header">
        <div className="doc-breadcrumb"><Link href="/composants">{t.breadcrumb}</Link> → bpm.title</div>
        <h1>bpm.title</h1>
        <p className="doc-description">{t.description}</p>
        <div className="doc-meta">
          <span className="doc-badge doc-badge-stable">Stable</span>
          <span className="doc-badge doc-badge-category">{t.category}</span>
          <span className="doc-reading-time">⏱ 2 min</span>
        </div>
      </div>
      <div className="sandbox-container">
        <div className="sandbox-preview">
          <Title
            level={level}
            size={sizeProp}
            bold={boldProp === null ? undefined : boldProp}
            color={colorProp}
            bar={bar}
            barColor={barColorProp}
            inverted={inverted}
            invertedBackground={invertedBgProp}
          >
            {children}
          </Title>
        </div>
        <div className="sandbox-controls">
          <div className="sandbox-control-group">
            <label>level</label>
            <select value={level} onChange={(e) => setLevel(Number(e.target.value) as 1 | 2 | 3 | 4)}>
              <option value={1}>1 (h1)</option>
              <option value={2}>2 (h2)</option>
              <option value={3}>3 (h3)</option>
              <option value={4}>4 (h4)</option>
            </select>
          </div>
          <div className="sandbox-control-group">
            <label>children</label>
            <input type="text" value={children} onChange={(e) => setChildren(e.target.value)} />
          </div>
          <div className="sandbox-control-group">
            <label>{t.sizeOptional}</label>
            <input
              type="text"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="ex. 1.5rem, 24px"
            />
          </div>
          <div className="sandbox-control-group">
            <label>{t.boldOptional}</label>
            <select value={bold} onChange={(e) => setBold(e.target.value)}>
              <option value="">{t.boldDefaultLevel}</option>
              <option value="true">{t.boldYes}</option>
              <option value="false">{t.boldNo}</option>
            </select>
          </div>
          <div className="sandbox-control-group">
            <label>{t.colorOptional}</label>
            <input
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="ex. var(--bpm-text-primary), #333"
            />
          </div>
          <div className="sandbox-control-group">
            <label>{t.barOptional}</label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={bar} onChange={(e) => setBar(e.target.checked)} />
              {t.barCheckbox}
            </label>
          </div>
          <div className="sandbox-control-group">
            <label>{t.invertedOptional}</label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={inverted} onChange={(e) => setInverted(e.target.checked)} />
              {t.invertedCheckbox}
            </label>
          </div>
          {bar && (
            <div className="sandbox-control-group">
              <label>{t.barColorOptional}</label>
              <input
                type="text"
                value={barColor}
                onChange={(e) => setBarColor(e.target.value)}
                placeholder="ex. #048dc3, #1d1d1f"
              />
            </div>
          )}
          {inverted && (
            <div className="sandbox-control-group">
              <label>{t.invertedBgOptional}</label>
              <input
                type="text"
                value={invertedBackground}
                onChange={(e) => setInvertedBackground(e.target.value)}
                placeholder="ex. #1d1d1f, #048dc3"
              />
            </div>
          )}
        </div>
        <div className="sandbox-code">
          <div className="sandbox-code-header"><span>Python</span><button type="button" onClick={() => navigator.clipboard.writeText(pythonCode)}>{t.copy}</button></div>
          <pre><code>{pythonCode}</code></pre>
        </div>
      </div>
      <table className="props-table">
        <thead><tr><th>Prop</th><th>Type</th><th>{t.thDefault}</th><th>{t.thRequired}</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>level</code></td><td><code>1|2|3|4</code></td><td>1</td><td>{t.no}</td><td>{t.descLevel}</td></tr>
          <tr><td><code>children</code></td><td><code>ReactNode</code></td><td>—</td><td>{t.yes}</td><td>{t.descChildren}</td></tr>
          <tr><td><code>size</code></td><td><code>string</code></td><td>—</td><td>{t.no}</td><td>{t.descSize}</td></tr>
          <tr><td><code>bold</code></td><td><code>boolean | number</code></td><td>—</td><td>{t.no}</td><td>{t.descBold}</td></tr>
          <tr><td><code>color</code></td><td><code>string</code></td><td>—</td><td>{t.no}</td><td>{t.descColor}</td></tr>
          <tr><td><code>bar</code></td><td><code>boolean</code></td><td>false</td><td>{t.no}</td><td>{t.descBar}</td></tr>
          <tr><td><code>barColor</code></td><td><code>string</code></td><td>—</td><td>{t.no}</td><td>{t.descBarColor}</td></tr>
          <tr><td><code>inverted</code></td><td><code>boolean</code></td><td>false</td><td>{t.no}</td><td>{t.descInverted}</td></tr>
          <tr><td><code>invertedBackground</code></td><td><code>string</code></td><td>#1d1d1f</td><td>{t.no}</td><td>{t.descInvertedBg}</td></tr>
        </tbody>
      </table>
      <h2 className="text-lg font-semibold mt-8 mb-2">{t.examples}</h2>
      <CodeBlock code={'bpm.title(level=1, content="Tableau de bord")'} language="python" />
      <CodeBlock code={'bpm.title(level=2, content="Section")'} language="python" />
      <CodeBlock code={'bpm.title(level=3, content="Sous-titre", size="1.5rem", bold=True, color="var(--bpm-accent)")'} language="python" />
      <CodeBlock code={'bpm.title(level=2, content="Quel go-to-market ? 3 scénarios évalués", bar=True)'} language="python" />
      <CodeBlock code={'bpm.title(level=3, content="SCÉNARIO 2", inverted=True)'} language="python" />
      <CodeBlock code={'bpm.title(level=2, content="Titre", bar=True, bar_color="#048dc3")'} language="python" />
      <CodeBlock code={'bpm.title(level=3, content="Badge", inverted=True, inverted_background="#048dc3")'} language="python" />
      <nav className="doc-pagination">
        {prev ? <Link href={"/composants/" + prev}>← bpm.{prev}</Link> : <span />}
        {next ? <Link href={"/composants/" + next}>bpm.{next} →</Link> : <span />}
      </nav>
    </div>
  );
}

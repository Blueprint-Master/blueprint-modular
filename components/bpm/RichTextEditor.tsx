"use client";

import { useBpmLocale } from "./i18n";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { sanitizeLocalHtml } from "./sanitizeLocalHtml";

export type RichTextExportFormat = "html" | "markdown";

/**
 * @component bpm.richTextEditor
 * @description Éditeur WYSIWYG contentEditable avec barre d'outils (gras, italique, titres, listes, liens, images) et export HTML/Markdown.
 * @example
 * bpm.richTextEditor({ value: html, onChange: ({ html, markdown }) => save(html), placeholder: "Rédigez ici..." })
 *
 * @param {object} props
 * @param {string} [props.defaultHtml=""] - HTML initial. Optionnel.
 * @param {string} [props.value] - HTML contrôlé. Optionnel.
 * @param {function} [props.onChange] - Callback ({ html, markdown }). Optionnel.
 * @param {"html"|"markdown"} [props.format="html"] - Affiche l'aperçu Markdown si "markdown". Optionnel.
 * @param {number} [props.minHeight=160] - Hauteur minimale. Optionnel.
 * @param {number} [props.maxHeight=360] - Hauteur maximale. Optionnel.
 * @param {boolean} [props.readOnly=false] - Mode lecture seule. Optionnel.
 * @param {string} [props.placeholder=""] - Placeholder. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.textarea, bpm.markdown, bpm.codeEditor
 */
export interface RichTextEditorProps {
  defaultHtml?: string;
  value?: string;
  onChange?: (payload: { html: string; markdown: string }) => void;
  format?: RichTextExportFormat;
  minHeight?: number;
  maxHeight?: number;
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
}

function htmlToBasicMarkdown(html: string): string {
  let s = html;
  s = s.replace(/<h1[^>]*>(.*?)<\/h1>/gi, "# $1\n\n");
  s = s.replace(/<h2[^>]*>(.*?)<\/h2>/gi, "## $1\n\n");
  s = s.replace(/<b[^>]*>(.*?)<\/b>/gi, "**$1**");
  s = s.replace(/<strong[^>]*>(.*?)<\/strong>/gi, "**$1**");
  s = s.replace(/<i[^>]*>(.*?)<\/i>/gi, "*$1*");
  s = s.replace(/<em[^>]*>(.*?)<\/em>/gi, "*$1*");
  s = s.replace(/<u[^>]*>(.*?)<\/u>/gi, "_$1_");
  s = s.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, "[$2]($1)");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/p>/gi, "\n\n");
  s = s.replace(/<\/li>/gi, "\n");
  s = s.replace(/<li[^>]*>/gi, "- ");
  s = s.replace(/<[^>]+>/g, "");
  return s.replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Éditeur riche contentEditable ; la barre d’outils n’appelle document.execCommand que dans des gestionnaires de clic.
 */
export function RichTextEditor({
  defaultHtml = "",
  value,
  onChange,
  format = "html",
  minHeight = 160,
  maxHeight = 360,
  readOnly = false,
  placeholder = "",
  className = "",
}: RichTextEditorProps) {
  const en = useBpmLocale() === "en";
  const ref = useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = useState(true);
  const [htmlSnap, setHtmlSnap] = useState(() => sanitizeLocalHtml(defaultHtml));

  const emit = useCallback(() => {
    const el = ref.current;
    if (!el || !onChange) return;
    const html = sanitizeLocalHtml(el.innerHTML);
    if (el.innerHTML !== html) el.innerHTML = html;
    setHtmlSnap(html);
    onChange({ html, markdown: htmlToBasicMarkdown(html) });
  }, [onChange]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const html = sanitizeLocalHtml(value ?? defaultHtml);
    if (html && el.innerHTML !== html) el.innerHTML = html;
    setHtmlSnap(el.innerHTML);
    setEmpty(!el.textContent?.trim());
  }, [value, defaultHtml]);

  const checkEmpty = useCallback(() => {
    const el = ref.current;
    setEmpty(!el?.textContent?.trim());
  }, []);

  const run = useCallback(
    (command: string, arg?: string) => {
      if (readOnly) return;
      ref.current?.focus();
      document.execCommand(command, false, arg);
      checkEmpty();
      emit();
    },
    [readOnly, checkEmpty, emit]
  );

  const onBold = useCallback(() => run("bold"), [run]);
  const onItalic = useCallback(() => run("italic"), [run]);
  const onUnderline = useCallback(() => run("underline"), [run]);
  const onH1 = useCallback(() => run("formatBlock", "h1"), [run]);
  const onH2 = useCallback(() => run("formatBlock", "h2"), [run]);
  const onUl = useCallback(() => run("insertUnorderedList"), [run]);
  const onOl = useCallback(() => run("insertOrderedList"), [run]);
  const mdPreview = htmlToBasicMarkdown(htmlSnap);

  return (
    <div
      className={className}
      style={{
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius)",
        background: "var(--bpm-surface)",
        color: "var(--bpm-text-primary)",
        overflow: "hidden",
      }}
    >
      {!readOnly ? (
        <div
          role="toolbar"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
            padding: 8,
            borderBottom: "1px solid var(--bpm-border)",
            background: "var(--bpm-bg-secondary, var(--bpm-surface))",
          }}
        >
          {(
            [
              ["B", onBold, "Gras"],
              ["I", onItalic, "Italique"],
              ["U", onUnderline, "Souligné"],
              ["H1", onH1, "Titre 1"],
              ["H2", onH2, "Titre 2"],
              ["UL", onUl, "Liste"],
              ["OL", onOl, "Liste num."],
            ] as const
          ).map(([label, fn, title]) => (
            <button
              key={label}
              type="button"
              title={title}
              onClick={fn}
              style={{
                padding: "4px 10px",
                borderRadius: "var(--bpm-radius-sm)",
                border: "1px solid var(--bpm-border)",
                background: "var(--bpm-surface)",
                color: "var(--bpm-text-primary)",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: label === "B" ? 700 : label === "I" ? 500 : 600,
                textDecoration: label === "U" ? "underline" : undefined,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <div style={{ position: "relative" }}>
        {empty && !readOnly ? (
          <div
            style={{
              position: "absolute",
              left: 12,
              top: 10,
              pointerEvents: "none",
              color: "var(--bpm-text-secondary)",
              fontSize: 14,
            }}
          >
            {placeholder}
          </div>
        ) : null}
        <div
          ref={ref}
          role="textbox" aria-multiline="true" aria-readonly={readOnly} aria-label={en ? "Rich text" : "Texte enrichi"}
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onInput={() => {
            if (ref.current) {
              const safe = sanitizeLocalHtml(ref.current.innerHTML);
              if (safe !== ref.current.innerHTML) ref.current.innerHTML = safe;
              setHtmlSnap(safe);
            }
            checkEmpty();
            emit();
          }}
          onPaste={(event) => {
            event.preventDefault();
            document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
          }}
          style={{
            minHeight,
            maxHeight,
            overflowY: "auto",
            padding: 12,
            outline: "none",
            fontSize: 14,
            lineHeight: 1.5,
          }}
        />
      </div>
      {format === "markdown" ? (
        <pre
          style={{
            margin: 0,
            padding: 8,
            fontSize: 11,
            borderTop: "1px solid var(--bpm-border)",
            color: "var(--bpm-text-secondary)",
            maxHeight: 120,
            overflow: "auto",
            whiteSpace: "pre-wrap",
          }}
        >
          {mdPreview}
        </pre>
      ) : null}
    </div>
  );
}

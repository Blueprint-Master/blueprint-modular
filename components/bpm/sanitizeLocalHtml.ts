const ALLOWED = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "h1", "h2", "h3",
  "ul", "ol", "li", "blockquote", "code",
]);

const DANGEROUS_BLOCK = /<(script|style|iframe|object|embed|form|svg|math|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const TAG = /<\/?([a-z][a-z0-9]*)\b[^>]*>/gi;

/**
 * Conservative local-content contract shared by bpm.html and rich editors.
 * It keeps only a small formatting subset and removes every attribute, URL,
 * form, embedded document, scriptable namespace and active element.
 */
export function sanitizeLocalHtml(input: string): string {
  let html = String(input ?? "").replace(/\0/g, "");
  let previous = "";
  while (previous !== html) {
    previous = html;
    html = html.replace(DANGEROUS_BLOCK, "");
  }
  html = html.replace(/<!--[\s\S]*?-->|<![^>]*>/g, "");
  html = html.replace(TAG, (token, rawName: string) => {
    const name = rawName.toLowerCase();
    if (!ALLOWED.has(name)) return "";
    const closing = /^<\//.test(token);
    if (name === "br") return closing ? "" : "<br>";
    return closing ? `</${name}>` : `<${name}>`;
  });
  return html.replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/&lt;(\/?(?:p|strong|b|em|i|u|h1|h2|h3|ul|ol|li|blockquote|code))&gt;/g, "<$1>")
    .replace(/&lt;br&gt;/g, "<br>");
}

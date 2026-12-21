import { describe, expect, it } from "vitest";
import { sanitizeLocalHtml } from "../components/bpm/sanitizeLocalHtml";

describe("sanitizeLocalHtml", () => {
  it("conserve uniquement la mise en forme locale autorisée", () => {
    expect(sanitizeLocalHtml('<h2 class="x">Atelier</h2><p onclick="x">Texte <strong>fort</strong></p>'))
      .toBe("<h2>Atelier</h2><p>Texte <strong>fort</strong></p>");
  });

  it("retire les blocs actifs et les ressources distantes avec leur contenu", () => {
    const dirty = '<script>alert(1)</script><iframe src="https://example.com">fallback</iframe><p>Visible</p><img src=x>';
    expect(sanitizeLocalHtml(dirty)).toBe("<p>Visible</p>");
  });

  it("neutralise les chevrons malformés restants", () => {
    expect(sanitizeLocalHtml("2 < 3 et 5 > 4")).toBe("2 &lt; 3 et 5 &gt; 4");
  });
});

import type { Locale } from "@/lib/i18n";

/** The registry names its categories in French: that name stays the key, only the label changes. */
const EN: Record<string, string> = {
  "Affichage de données": "Data display",
  Feedback: "Feedback",
  Graphiques: "Charts",
  "IA & Spécialisés": "AI and specialized",
  "Identification & traçabilité": "Identification and traceability",
  Interaction: "Interaction",
  "Mise en page": "Layout",
  Média: "Media",
  Navigation: "Navigation",
  Utilitaires: "Utilities",
};

export function categoryLabel(category: string, locale: Locale): string {
  return locale === "en" ? EN[category] ?? category : category;
}

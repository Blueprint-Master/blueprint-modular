import { ComponentUsage } from "@/components/site/ComponentUsage";
import { JsonLd } from "@/components/site/JsonLd";
import { ficheMetadata } from "@/lib/ficheMetadata";
import { getLocale } from "@/lib/i18n/server";
import { componentJsonLd } from "@/lib/structuredData";
import Fiche from "./Fiche";

// Page serveur générée (scripts/generate-fiche-pages.mjs) : porte la métadonnée
// SEO ; la démo interactive vit dans l'îlot client ./Fiche.tsx.
export const generateMetadata = async () => ficheMetadata("pdf", await getLocale());

export default async function PdfFichePage() {
  const locale = await getLocale();
  const data = componentJsonLd("pdf", locale);
  return (
    <>
      {data && <JsonLd data={data} />}
      <Fiche />
      <ComponentUsage slug="pdf" locale={locale} />
    </>
  );
}

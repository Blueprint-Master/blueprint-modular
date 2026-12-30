import { ComponentUsage } from "@/components/site/ComponentUsage";
import { JsonLd } from "@/components/site/JsonLd";
import { ficheMetadata } from "@/lib/ficheMetadata";
import { getLocale } from "@/lib/i18n/server";
import { componentJsonLd } from "@/lib/structuredData";
import Fiche from "./Fiche";

// Page serveur générée (scripts/generate-fiche-pages.mjs) : porte la métadonnée
// SEO ; la démo interactive vit dans l'îlot client ./Fiche.tsx.
export const generateMetadata = async () => ficheMetadata("notificationcenter", await getLocale());

export default async function NotificationcenterFichePage() {
  const locale = await getLocale();
  const data = componentJsonLd("notificationcenter", locale);
  return (
    <>
      {data && <JsonLd data={data} />}
      <Fiche />
      <ComponentUsage slug="notificationcenter" locale={locale} />
    </>
  );
}

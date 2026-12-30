import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { ficheMetadata } from "@/lib/ficheMetadata";
import { componentJsonLd } from "@/lib/structuredData";
import Fiche from "./Fiche";

// Page serveur générée (scripts/generate-fiche-pages.mjs) : porte la métadonnée
// SEO ; la démo interactive vit dans l'îlot client ./Fiche.tsx.
export const metadata: Metadata = ficheMetadata("nfcbadge");

export default function NfcbadgeFichePage() {
  const data = componentJsonLd("nfcbadge");
  return (
    <>
      {data && <JsonLd data={data} />}
      <Fiche />
    </>
  );
}

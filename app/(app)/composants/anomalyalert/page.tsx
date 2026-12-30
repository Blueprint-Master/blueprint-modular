import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { ficheMetadata } from "@/lib/ficheMetadata";
import { componentJsonLd } from "@/lib/structuredData";
import Fiche from "./Fiche";

// Page serveur générée (scripts/generate-fiche-pages.mjs) : porte la métadonnée
// SEO ; la démo interactive vit dans l'îlot client ./Fiche.tsx.
export const metadata: Metadata = ficheMetadata("anomalyalert");

export default function AnomalyalertFichePage() {
  const data = componentJsonLd("anomalyalert");
  return (
    <>
      {data && <JsonLd data={data} />}
      <Fiche />
    </>
  );
}

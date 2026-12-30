import type { Metadata } from "next";
import { localizedAlternates } from "@/lib/i18n/paths";
import { getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  const { title, lead } = dict.gettingStarted;
  return { title: { absolute: `${title} · Blueprint Modular` }, description: lead, alternates: localizedAlternates("/docs/getting-started", locale) };
}

export default function GettingStartedLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

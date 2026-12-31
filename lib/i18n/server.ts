import { cookies, headers } from "next/headers";
import { LOCALE_HEADER, VISIT_COOKIE } from "./constants";
import { DEFAULT_LOCALE, LOCALE_COOKIE, getDictionary, isLocale, type Dictionary, type Locale } from "./index";

/** Locale côté serveur : l'adresse d'abord, puis le choix du lecteur, puis sa dernière visite sous /en, puis le français. */
export async function getLocale(): Promise<Locale> {
  const fromAddress = (await headers()).get(LOCALE_HEADER);
  if (isLocale(fromAddress)) return fromAddress;
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value ?? store.get(VISIT_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function getDict(): Promise<{ locale: Locale; dict: Dictionary }> {
  const locale = await getLocale();
  return { locale, dict: await getDictionary(locale) };
}

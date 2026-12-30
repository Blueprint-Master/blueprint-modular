import { cookies, headers } from "next/headers";
import { LOCALE_HEADER } from "./constants";
import { DEFAULT_LOCALE, LOCALE_COOKIE, getDictionary, isLocale, type Dictionary, type Locale } from "./index";

/** Locale côté serveur : l'adresse /en d'abord, puis le cookie bpm-locale, puis le français. */
export async function getLocale(): Promise<Locale> {
  const fromAddress = (await headers()).get(LOCALE_HEADER);
  if (isLocale(fromAddress)) return fromAddress;
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function getDict(): Promise<{ locale: Locale; dict: Dictionary }> {
  const locale = await getLocale();
  return { locale, dict: await getDictionary(locale) };
}

"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { localizedHref } from "@/lib/i18n/paths";
import { useI18n } from "@/lib/i18n/LocaleProvider";

/** next/link that keeps an English reader, or crawler, on the English addresses. */
export default function LocalLink({ href, ...rest }: ComponentProps<typeof Link>) {
  const { locale } = useI18n();
  return <Link href={typeof href === "string" ? localizedHref(href, locale) : href} {...rest} />;
}

import { siteContent } from "@/data/site-content";
import { siteContentEn } from "@/data/site-content-en";
import { DEFAULT_LOCALE, type Locale } from "@/types/locale";
import type { SiteContent } from "@/types/content";

const byLocale: Record<Locale, SiteContent> = {
  pl: siteContent,
  en: siteContentEn,
};

export function getSiteContent(locale: Locale = DEFAULT_LOCALE): SiteContent {
  return byLocale[locale];
}

export function getAllSiteContent(): Record<Locale, SiteContent> {
  return byLocale;
}

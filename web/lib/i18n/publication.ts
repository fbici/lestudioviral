import type { Locale } from "./index";
// Explicit editorial fallback approved by the owner. Applies only to published
// content repositories; never to admin drafts or shared interface/CMS page copy.
export function publicationLocaleFilter(locale: Locale) {
  return locale === "en" ? "in.(en,fr)" : "eq.fr";
}
export function pickPublicationTranslation<T extends { locale: string }>(
  items: T[],
  locale: Locale,
): T | undefined {
  return (
    items.find((item) => item.locale === locale) ||
    (locale === "en" ? items.find((item) => item.locale === "fr") : undefined)
  );
}

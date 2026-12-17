import { resolveLocaleAlternate } from "./resolve-alternate";
import type { Locale } from "./index";
export async function LocaleAlternate({
  kind,
  id,
  locale,
  suffix = "",
}: {
  kind: "project" | "product" | "expertise" | "blog" | "creative";
  id: string;
  locale: Locale;
  suffix?: "/access" | "";
}) {
  const result = await resolveLocaleAlternate(kind, id, locale, suffix);
  return (
    <span
      hidden
      data-locale-alternate={result.href}
      data-translation-available={result.available}
    />
  );
}

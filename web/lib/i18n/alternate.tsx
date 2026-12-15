import { resolveLocaleAlternate } from "./resolve-alternate";
import type { Locale } from "./index";
export async function LocaleAlternate({
  kind,
  id,
  locale,
}: {
  kind: "project" | "product" | "expertise" | "blog";
  id: string;
  locale: Locale;
}) {
  const result = await resolveLocaleAlternate(kind, id, locale);
  return (
    <span
      hidden
      data-locale-alternate={result.href}
      data-translation-available={result.available}
    />
  );
}

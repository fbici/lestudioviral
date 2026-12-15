import type { Locale } from "../lib/i18n";
export function ContentLanguageNote({
  locale,
  contentLocale,
  detail = false,
}: {
  locale: Locale;
  contentLocale?: string;
  detail?: boolean;
}) {
  if (locale !== "en" || contentLocale !== "fr") return null;
  return (
    <span
      className={
        detail
          ? "content-language-note content-language-note--detail"
          : "content-language-note"
      }
      lang="en"
    >
      Available in French
      {detail ? " — the English translation has not been published yet." : ""}
    </span>
  );
}

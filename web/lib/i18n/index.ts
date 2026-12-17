import { english } from "./en";
export type Locale = "fr" | "en";
export const translator = (locale: Locale) => (text: string) =>
  locale === "en" ? (english[text] ?? text) : text;
const paths = [
  ["/", "/en"],
  ["/expertises", "/en/expertise"],
  ["/projets", "/en/projects"],
  ["/a-propos", "/en/about"],
  ["/studio", "/en/studio"],
  ["/boutique", "/en/shop"],
  ["/produits", "/en/products"],
  ["/blog", "/en/blog"],
  ["/contact", "/en/contact"],
  ["/mentions-legales", "/en/legal"],
  ["/confidentialite", "/en/privacy"],
  ["/conditions-utilisation", "/en/terms"],
  ["/cookies", "/en/cookies"],
  ["/informations-achats", "/en/purchases"],
];
// Only known public routes are localized: media/API/admin and external URLs stay intact.
export function localizedPath(value: string, locale: Locale): string {
  if (!value.startsWith("/") || value.startsWith("//")) return value;
  if (value === "/en#about") return locale === "en" ? "/en/about" : "/a-propos";
  const [, path, suffix] = value.match(/^([^?#]*)([\s\S]*)$/)!;
  for (const [fr, en] of paths) {
    if (path === fr || path === en) return (locale === "en" ? en : fr) + suffix;
    if (
      fr !== "/" &&
      (path.startsWith(fr + "/") || path.startsWith(en + "/"))
    ) {
      const source = path.startsWith(en + "/") ? en : fr;
      return (locale === "en" ? en : fr) + path.slice(source.length) + suffix;
    }
  }
  return value;
}
export function switchLocalePath(path: string, locale: Locale): string {
  const result = localizedPath(path, locale);
  // A translated editorial slug may differ. A page-specific alternate, when
  // available, overrides this safe index fallback in SiteHeader.
  const match = result.match(
    /^(\/en\/(?:projects|products|expertise|blog|studio)|\/(?:projets|produits|expertises|blog|studio))\//,
  );
  return match ? match[1] : result;
}

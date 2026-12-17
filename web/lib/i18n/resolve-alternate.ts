import { queryPublicRest } from "../supabase/public";
import type { Locale } from "./index";
const sources = {
  creative: {
    table: "catalog_item_translations",
    column: "item_id",
    fr: "/studio",
    en: "/en/studio",
  },
  project: {
    table: "catalog_item_translations",
    column: "item_id",
    fr: "/projets",
    en: "/en/projects",
  },
  product: {
    table: "catalog_item_translations",
    column: "item_id",
    fr: "/produits",
    en: "/en/products",
  },
  expertise: {
    table: "service_offer_translations",
    column: "service_id",
    fr: "/expertises",
    en: "/en/expertise",
  },
  blog: {
    table: "blog_post_translations",
    column: "post_id",
    fr: "/blog",
    en: "/en/blog",
  },
};
export async function resolveLocaleAlternate(
  kind: keyof typeof sources,
  id: string,
  locale: Locale,
  suffix = "",
) {
  const source = sources[kind],
    target = locale === "fr" ? "en" : "fr";
  const result = await queryPublicRest<{ slug: string }[]>(
    source.table,
    new URLSearchParams({
      select: "slug",
      [source.column]: `eq.${id}`,
      locale: `eq.${target}`,
      limit: "1",
    }),
  );
  let slug = result.data?.[0]?.slug;
  const translated = !!slug;
  if (!slug && !result.error && target === "en") {
    const original = await queryPublicRest<{ slug: string }[]>(
      source.table,
      new URLSearchParams({
        select: "slug",
        [source.column]: `eq.${id}`,
        locale: "eq.fr",
        limit: "1",
      }),
    );
    slug = original.data?.[0]?.slug;
  }
  const href =
    source[target] + (slug ? `/${encodeURIComponent(slug)}${suffix}` : "");
  return { href, available: translated };
}

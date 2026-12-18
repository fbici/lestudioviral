import {
  publicationLocaleFilter,
  pickPublicationTranslation,
} from "../../lib/i18n/publication";
import { queryPublicRest } from "../../lib/supabase/public";
import { oneRelation } from "../../lib/supabase/relation";
import { socialVideo, type CreativeDetails } from "./schema";
export type CreativeItem = {
  contentLocale?: string;
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  description?: string | null;
  type: string;
  details?: CreativeDetails | null;
  media: {
    url: string;
    mimeType: string;
    alt: string;
    caption: string | null;
    role: string;
  }[];
};
type Row = {
  id: string;
  item_type: string;
  creative?: CreativeDetails | CreativeDetails[];
  translation: {
    locale: string;
    title: string;
    slug: string;
    excerpt: string | null;
    description?: string | null;
  }[];
  media:
    | {
        media_role: string;
        sort_order?: number;
        caption: Record<string, string> | null;
        asset: {
          storage_key: string;
          mime_type: string;
          alt_text: Record<string, string> | null;
        } | null;
      }[]
    | null;
};
function map(row: Row, locale: "fr" | "en"): CreativeItem | null {
  const t = pickPublicationTranslation(row.translation, locale);
  if (!t) return null;
  const detail = oneRelation(row.creative);
  const media = [...(row.media || [])]
    .sort(
      (a, b) =>
        Number(b.media_role === "cover") - Number(a.media_role === "cover") ||
        (a.sort_order || 0) - (b.sort_order || 0),
    )
    .flatMap((m) =>
      m.asset
        ? [
            {
              url: `/api/media/${m.asset.storage_key.split("/").map(encodeURIComponent).join("/")}`,
              mimeType: m.asset.mime_type,
              alt: m.asset.alt_text?.[locale] || t.title,
              caption: m.caption?.[locale] || null,
              role: m.media_role,
            },
          ]
        : [],
    );
  return {
    id: row.id,
    slug: t.slug,
    title: t.title,
    excerpt: t.excerpt,
    description: t.description,
    contentLocale: t.locale,
    type: row.item_type,
    details: detail
      ? {
          ...detail,
          video_url: socialVideo(detail.video_url)?.url || null,
          video_url_secondary:
            socialVideo(detail.video_url_secondary)?.url || null,
        }
      : null,
    media,
  };
}
async function query(locale: "fr" | "en", slug?: string, motivation = false) {
  const params = new URLSearchParams({
    select:
      "id,item_type,creative:creative_details(*),translation:catalog_item_translations!inner(locale,title,slug,excerpt,description),media:catalog_item_media(media_role,sort_order,caption,asset:media_assets!inner(storage_key,mime_type,alt_text))",
    item_type: "eq.creative",
    status: "eq.published",
    visibility: "eq.public",
    "translation.locale": publicationLocaleFilter(locale),
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    order: "featured.desc,sort_order.asc,published_at.desc.nullslast",
  });
  if (motivation) {
    params.set(
      "select",
      params.get("select") +
        ",categoryLinks:catalog_item_categories!inner(category:categories!inner(categoryTranslations:category_translations!inner(locale,slug)))",
    );
    params.set("categoryLinks.category.categoryTranslations.locale", "eq.fr");
    params.set(
      "categoryLinks.category.categoryTranslations.slug",
      "eq.video-de-motivation",
    );
  }
  if (slug) {
    params.set("translation.slug", `eq.${slug}`);
    params.set("limit", "1");
  }
  let result = await queryPublicRest<Row[]>("catalog_items", params);
  // Existing publications stay visible while migration 005 is being installed.
  if (result.error === "query") {
    params.set(
      "select",
      params.get("select")!.replace("creative:creative_details(*),", ""),
    );
    result = await queryPublicRest<Row[]>("catalog_items", params);
  }
  return {
    configured: result.configured,
    items: (result.data || []).flatMap((row) => {
      const item = map(row, locale);
      return item ? [item] : [];
    }),
  };
}
export async function listCreative(locale: "fr" | "en", type?: string) {
  const result = await query(locale, undefined, type === "motivation");
  return {
    ...result,
    items: result.items.filter(
      (item) =>
        !type ||
        (["video", "motivation"].includes(type) &&
          ["video", "series"].includes(item.details?.format || "")) ||
        (type === "audio" && item.details?.format === "music") ||
        (type !== "motivation" && item.media.some((m) => m.role === type)),
    ),
  };
}
export async function getCreative(slug: string, locale: "fr" | "en") {
  return (await query(locale, slug)).items[0] || null;
}

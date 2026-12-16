import {
  publicationLocaleFilter,
  pickPublicationTranslation,
} from "../../lib/i18n/publication";
import { queryPublicRest } from "../../lib/supabase/public";

export type CreativeItem = {
  contentLocale?: string;
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  type: string;
  media: {
    url: string;
    mimeType: string;
    alt: string;
    caption: string | null;
    role: string;
  }[];
};

type MediaRow = {
  media_role: string;
  caption: Record<string, string> | null;
  asset: {
    storage_key: string;
    mime_type: string;
    alt_text: Record<string, string> | null;
  } | null;
};
type CreativeRow = {
  id: string;
  item_type: string;
  translation: {
    locale: string;
    title: string;
    slug: string;
    excerpt: string | null;
  }[];
  media: MediaRow[] | null;
};

export async function listCreative(locale: "fr" | "en", type?: string) {
  const params = new URLSearchParams({
    select:
      "id,item_type,translation:catalog_item_translations!inner(locale,title,slug,excerpt),media:catalog_item_media(media_role,sort_order,caption,asset:media_assets!inner(storage_key,mime_type,alt_text))",
    item_type: "eq.creative",
    status: "eq.published",
    visibility: "eq.public",
    "translation.locale": publicationLocaleFilter(locale),
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    order: "featured.desc,sort_order.asc,published_at.desc.nullslast",
  });
  if (type) {
    params.set(
      "select",
      params
        .get("select")!
        .replace(
          "media:catalog_item_media(",
          "media:catalog_item_media!inner(",
        ),
    );
    params.set("media.media_role", `eq.${type}`);
  }
  const result = await queryPublicRest<CreativeRow[]>("catalog_items", params);
  const items = (result.data ?? []).flatMap((row) => {
    const translation = pickPublicationTranslation(row.translation, locale);
    if (!translation) return [];
    const media = (row.media ?? [])
      .flatMap((entry) => {
        if (!entry.asset) return [];
        const key = entry.asset.storage_key
          .split("/")
          .map(encodeURIComponent)
          .join("/");
        return [
          {
            url: `/api/media/${key}`,
            mimeType: entry.asset.mime_type,
            alt: entry.asset.alt_text?.[locale] ?? translation.title,
            caption: entry.caption?.[locale] ?? null,
            role: entry.media_role,
          },
        ];
      })
      .sort((a, b) => a.role.localeCompare(b.role));
    return [
      {
        id: row.id,
        contentLocale: translation.locale,
        slug: translation.slug,
        title: translation.title,
        excerpt: translation.excerpt,
        type: row.item_type,
        media,
      },
    ];
  });
  return { configured: result.configured, items };
}

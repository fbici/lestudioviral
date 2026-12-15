import {
  publicationLocaleFilter,
  pickPublicationTranslation,
} from "../../lib/i18n/publication";
import { queryPublicRest } from "../../lib/supabase/public";

export type BlogPost = {
  contentLocale?: string;
  coverUrl?: string | null;
  coverAlt?: string;
  id: string;
  featured: boolean;
  publishedAt: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  seoTitle: string | null;
  seoDescription: string | null;
  categories: { name: string; slug: string }[];
};

type PostRow = {
  cover_media_id?: string | null;
  cover?: { storage_key: string; alt_text?: Record<string, string> } | null;
  id: string;
  featured: boolean;
  published_at: string | null;
  translation: {
    locale: string;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string;
    seo_title: string | null;
    seo_description: string | null;
  }[];
  categoryLinks:
    | {
        category: {
          slug: string;
          category_translations: {
            locale: string;
            name: string;
          }[];
        } | null;
      }[]
    | null;
};

const select =
  "id,featured,published_at,cover_media_id,cover:media_assets!blog_posts_cover_media_id_fkey(storage_key,alt_text),translation:blog_post_translations!inner(locale,title,slug,excerpt,body,seo_title,seo_description),categoryLinks:blog_post_category_links(category:blog_categories(slug,category_translations:blog_category_translations!inner(locale,name)))";

function mapPost(row: PostRow, locale: "fr" | "en"): BlogPost | null {
  const t = pickPublicationTranslation(row.translation, locale);
  if (!t) return null;
  const categories = (row.categoryLinks ?? []).flatMap(({ category }) => {
    const localized = pickPublicationTranslation(
      category?.category_translations ?? [],
      locale,
    );
    return localized ? [{ name: localized.name, slug: category!.slug }] : [];
  });
  return {
    coverAlt: row.cover?.alt_text?.[locale] || "",
    coverUrl: row.cover_media_id
      ? `/api/blog/${encodeURIComponent(row.id)}/cover`
      : row.cover
        ? `/api/media/${row.cover.storage_key}`
        : null,
    id: row.id,
    contentLocale: t.locale,
    featured: row.featured,
    publishedAt: row.published_at,
    title: t.title,
    slug: t.slug,
    excerpt: t.excerpt,
    body: t.body,
    seoTitle: t.seo_title,
    seoDescription: t.seo_description,
    categories,
  };
}

export async function listBlogPosts(
  locale: "fr" | "en",
  query?: string,
  category?: string,
  limit = 12,
) {
  const params = new URLSearchParams({
    select,
    status: "eq.published",
    "translation.locale": publicationLocaleFilter(locale),
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    order: "featured.desc,published_at.desc.nullslast",
    limit: String(Math.min(48, Math.max(1, limit))),
  });
  if (query) {
    const term = query
      .replace(/[,*()%]/g, " ")
      .trim()
      .slice(0, 80);
    if (term)
      params.set(
        "translation.or",
        `(title.ilike.*${term}*,excerpt.ilike.*${term}*)`,
      );
  }
  if (category) params.set("categoryLinks.category.slug", `eq.${category}`);
  const result = await queryPublicRest<PostRow[]>("blog_posts", params);
  return {
    configured: result.configured,
    items: (result.data ?? []).flatMap((row) => mapPost(row, locale) ?? []),
  };
}

export async function getBlogPost(slug: string, locale: "fr" | "en") {
  const params = new URLSearchParams({
    select,
    status: "eq.published",
    "translation.locale": publicationLocaleFilter(locale),
    "translation.slug": `eq.${slug}`,
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    limit: "1",
  });
  const result = await queryPublicRest<PostRow[]>("blog_posts", params);
  return result.data?.[0] ? mapPost(result.data[0], locale) : null;
}

export function getReadingTime(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function toSafeParagraphs(markdown: string) {
  return markdown
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => ({
      heading: block.match(/^#{1,3}\s+(.+)$/)?.[1] ?? null,
      text: block.replace(/^#{1,3}\s+/, "").replace(/^[-*]\s+/gm, "• "),
    }));
}

export type PublicPage = {
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  sections: { type: string; content: Record<string, unknown> }[];
};

export async function getPublicPage(
  slug: string,
  locale: "fr" | "en",
): Promise<PublicPage | null> {
  const params = new URLSearchParams({
    select:
      "title,seo_title,seo_description,sections:page_sections(section_type,content_json,sort_order)",
    slug: `eq.${slug}`,
    locale: `eq.${locale}`,
    "sections.is_visible": "eq.true",
    "sections.order": "sort_order.asc",
    limit: "1",
  });
  const result = await queryPublicRest<
    {
      title: string;
      seo_title: string | null;
      seo_description: string | null;
      sections: {
        section_type: string;
        content_json: Record<string, unknown>;
        sort_order: number;
      }[];
    }[]
  >("page_translations", params);
  const row = result.data?.[0];
  return row
    ? {
        title: row.title,
        seoTitle: row.seo_title,
        seoDescription: row.seo_description,
        sections: (row.sections ?? []).map(
          ({ section_type, content_json }) => ({
            type: section_type,
            content: content_json,
          }),
        ),
      }
    : null;
}

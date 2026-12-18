import { contentUrl } from "../site-content/schema";
import { oneRelation } from "../../lib/supabase/relation";
import {
  publicationLocaleFilter,
  pickPublicationTranslation,
} from "../../lib/i18n/publication";
import {
  getPublicSupabaseConfig,
  queryPublicRest,
} from "../../lib/supabase/public";
import type {
  CatalogFilters,
  CatalogItem,
  CatalogPage,
  CatalogTranslation,
} from "./types";

const itemSelect = [
  "id,item_type,progress_status,featured,start_date,completion_date",
  "translation:catalog_item_translations!inner(locale,title,slug,excerpt,description,objectives,problem_statement,solution,features,target_audience,seo_title,seo_description)",
  "categoryLinks:catalog_item_categories(category_id,category:categories(id,category_translations!inner(locale,name,slug)))",
  "technologyLinks:catalog_item_technologies(technology_id,technology:technologies(*))",
  "links:catalog_item_links(id,label,url,link_type,is_public,sort_order)",
  "media:catalog_item_media(media_role,sort_order,caption,asset:media_assets!inner(storage_key,mime_type,alt_text))",
  "product:product_details(store_key,cover_image_url,external_purchase_url)",
].join(",");

type RestCatalogRow = Record<string, unknown>;
type RestCategoryLink = {
  category: {
    id: string;
    category_translations: { locale: string; name: string; slug: string }[];
  };
};
type RestTechnologyLink = {
  technology: { id: string; name: string; slug: string; icon_key?: string | null };
};
type RestLink = {
  id: string;
  label: string;
  url: string;
  link_type: string;
  is_public: boolean;
  sort_order: number;
};
type RestMedia = {
  media_role: string;
  sort_order: number;
  caption: Record<string, string> | null;
  asset: {
    storage_key: string;
    mime_type: string;
    alt_text: Record<string, string> | null;
  } | null;
};

function safeExternalUrl(value: string) {
  return contentUrl(value) || null;
}

function mapItem(row: RestCatalogRow, locale: "fr" | "en"): CatalogItem | null {
  const translations = (row.translation as CatalogTranslation[] | null) ?? [];
  const translation = pickPublicationTranslation(translations, locale);
  if (!translation) return null;
  const categoryLinks = (row.categoryLinks as RestCategoryLink[] | null) ?? [];
  const technologyLinks =
    (row.technologyLinks as RestTechnologyLink[] | null) ?? [];
  const links = (row.links as RestLink[] | null) ?? [];
  const media = (row.media as RestMedia[] | null) ?? [];
  const product = oneRelation(
    row.product as CatalogItem["product"] | CatalogItem["product"][],
  );

  return {
    id: String(row.id),
    item_type: row.item_type as CatalogItem["item_type"],
    progress_status: row.progress_status as CatalogItem["progress_status"],
    featured: Boolean(row.featured),
    start_date: row.start_date ? String(row.start_date) : null,
    completion_date: row.completion_date ? String(row.completion_date) : null,
    translation,
    categories: categoryLinks.flatMap(({ category }) => {
      if (!category) return [];
      const localized = pickPublicationTranslation(
        category.category_translations,
        locale,
      );
      return localized
        ? [{ id: category.id, name: localized.name, slug: localized.slug }]
        : [];
    }),
    technologies: technologyLinks.flatMap(({ technology }) =>
      technology ? [technology] : [],
    ),
    links: links
      .filter((link) => link.is_public && safeExternalUrl(link.url))
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(({ id, label, url, link_type }) => ({ id, label, url, link_type })),
    media: [...media]
      .sort(
        (a, b) =>
          Number(b.media_role === "cover") - Number(a.media_role === "cover") ||
          a.sort_order - b.sort_order,
      )
      .flatMap((entry) => {
        if (!entry.asset) return [];
        const key = entry.asset.storage_key
          .split("/")
          .map(encodeURIComponent)
          .join("/");
        return [
          {
            url: `/api/media/${key}`,
            mime_type: entry.asset.mime_type,
            alt: entry.asset.alt_text?.[locale] ?? translation.title,
            role: entry.media_role,
            caption: entry.caption?.[locale] ?? null,
          },
        ];
      }),
    product,
  };
}

export async function listCatalog(
  filters: CatalogFilters,
): Promise<CatalogPage> {
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const pageSize = Math.min(
    48,
    Math.max(1, Math.floor(filters.pageSize ?? 12)),
  );
  const empty = {
    items: [],
    total: 0,
    page,
    pageSize,
    configured: Boolean(getPublicSupabaseConfig()),
  };
  // Embedded filters alone only trim the relation; !inner also filters the
  // parent catalogue rows and keeps server-side pagination/counts correct.
  let selectedFields = itemSelect;
  if (filters.technology)
    selectedFields = selectedFields.replace(
      "technologyLinks:catalog_item_technologies(",
      "technologyLinks:catalog_item_technologies!inner(",
    );
  if (filters.category && filters.type !== "product")
    selectedFields = selectedFields.replace(
      "categoryLinks:catalog_item_categories(",
      "categoryLinks:catalog_item_categories!inner(",
    );
  const params = new URLSearchParams({
    select: selectedFields,
    status: "eq.published",
    visibility: "eq.public",
    "translation.locale": publicationLocaleFilter(filters.locale),
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    order: "featured.desc,sort_order.asc,published_at.desc.nullslast",
    limit: String(pageSize),
    offset: String((page - 1) * pageSize),
  });

  if (filters.type) params.set("item_type", `eq.${filters.type}`);
  else if (filters.types?.length)
    params.set("item_type", `in.(${filters.types.join(",")})`);
  if (filters.type === "product" && filters.category)
    params.set("product.store_key", `eq.${filters.category}`);
  if (filters.featured) params.set("featured", "eq.true");
  if (filters.progress) params.set("progress_status", `eq.${filters.progress}`);
  if (filters.query) {
    const term = filters.query
      .replace(/[,*()%]/g, " ")
      .trim()
      .slice(0, 80);
    if (term)
      params.set(
        "translation.or",
        `(title.ilike.*${term}*,excerpt.ilike.*${term}*)`,
      );
  }
  if (filters.category)
    params.set("categoryLinks.category_id", `eq.${filters.category}`);
  if (filters.technology)
    params.set("technologyLinks.technology_id", `eq.${filters.technology}`);
  if (filters.year) {
    params.set("start_date", `gte.${filters.year}-01-01`);
    params.set("and", `(start_date.lte.${filters.year}-12-31)`);
  }

  const result = await queryPublicRest<RestCatalogRow[]>(
    "catalog_items",
    params,
    true,
  );
  if (!result.data) return { ...empty, configured: result.configured };
  return {
    ...empty,
    configured: true,
    items: result.data.flatMap((row) => {
      const item = mapItem(row, filters.locale);
      return item ? [item] : [];
    }),
    total: result.count,
  };
}

export async function getCatalogItem(
  slug: string,
  locale: "fr" | "en",
  projectOnly = false,
) {
  const params = new URLSearchParams({
    select: itemSelect,
    status: "eq.published",
    visibility: "eq.public",
    "translation.locale": publicationLocaleFilter(locale),
    "translation.slug": `eq.${slug}`,
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    limit: "1",
  });
  if (projectOnly) params.set("item_type", "in.(project,experiment)");
  const result = await queryPublicRest<RestCatalogRow[]>(
    "catalog_items",
    params,
  );
  if (!result.data?.[0]) return null;
  return mapItem(result.data[0], locale);
}

export async function listCatalogFacets(locale: "fr" | "en") {
  const categoriesParams = new URLSearchParams({
    select: "category_id,name,slug,locale",
    locale: publicationLocaleFilter(locale),
    order: "name.asc",
  });
  const technologyParams = new URLSearchParams({
    select: "id,name,slug",
    order: "name.asc",
  });
  const [categories, technologies] = await Promise.all([
    queryPublicRest<
      { category_id: string; name: string; slug: string; locale: string }[]
    >("category_translations", categoriesParams),
    queryPublicRest<{ id: string; name: string; slug: string }[]>(
      "technologies",
      technologyParams,
    ),
  ]);
  return {
    categories: Array.from(
      new Set((categories.data || []).map((c) => c.category_id)),
    ).flatMap((id) => {
      const translation = pickPublicationTranslation(
        (categories.data || []).filter((c) => c.category_id === id),
        locale,
      );
      return translation ? [translation] : [];
    }),
    technologies: technologies.data ?? [],
  };
}

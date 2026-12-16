import {
  resolveProductCover,
  productCoverCandidates,
  type ProductMedia,
} from "../catalog/product-cover";
import { oneRelation } from "../../lib/supabase/relation";
import { expertiseIcon, type ExpertiseIcon } from "./icons";
import {
  publicationLocaleFilter,
  pickPublicationTranslation,
} from "../../lib/i18n/publication";
import { queryPublicRest } from "../../lib/supabase/public";
export type ExpertiseCategory = {
  sortOrder?: number;
  id: string;
  name: string;
  slug: string;
  contentLocale?: string;
};
export type Expertise = {
  iconName?: ExpertiseIcon;
  categories?: ExpertiseCategory[];
  contentLocale?: string;
  illustrationUrl?: string | null;
  illustrationAlt?: string;
  id: string;
  slug: string;
  title: string;
  description: string | null;
  benefits: string[];
  featured: boolean;
};
export type Product = {
  featured?: boolean;
  publishedAt?: string | null;
  contentLocale?: string;
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  description: string | null;
  features: string[];
  targetAudience: string | null;
  productType: string;
  availability: "available" | "coming_soon" | "unavailable" | "discontinued";
  price: {
    amount: number;
    currency: string;
  } | null;
  purchaseUrl: string | null;
  storeKey: "lsv" | "academi-digital";
  coverImageUrl: string | null;
  coverCandidates?: string[];
  faq: {
    question: string;
    answer: string;
  }[];
};
type ExpertiseRow = {
  icon_name?: string;
  categoryLinks?: {
    category: {
      id: string;
      is_active: boolean;
      sort_order?: number;
      translations: { locale: string; name: string; slug: string }[];
    } | null;
  }[];
  illustration?: {
    storage_key: string;
    alt_text?: Record<string, string>;
  } | null;
  id: string;
  featured: boolean;
  translation: {
    locale: string;
    title: string;
    slug: string;
    description: string | null;
    benefits: string[];
  }[];
};
type ProductRow = {
  featured?: boolean;
  published_at?: string | null;
  media?: ProductMedia[];
  id: string;
  translation: {
    locale: string;
    title: string;
    slug: string;
    excerpt: string | null;
    description: string | null;
    features: string[];
    target_audience?: string | null;
  }[];
  product: ProductDetails | ProductDetails[] | null;
};
type ProductDetails = {
  product_type: string;
  availability: Product["availability"];
  price_amount: number | null;
  currency: string | null;
  external_purchase_url: string | null;
  faq: Product["faq"];
  store_key?: Product["storeKey"];
  cover_image_url?: string | null;
};
const safePurchaseUrl = (value: string | null) => {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
};
async function queryExpertises(params: URLSearchParams) {
  let result = await queryPublicRest<ExpertiseRow[]>("service_offers", params);
  if (!result.error) return result;
  // Optional additive migrations: degrade to unclassified, never keyword guesses.
  const legacy = new URLSearchParams(params);
  // The optional icon column must not hide existing offers before migration.
  legacy.set("select", (legacy.get("select") || "").replace("icon_name,", ""));
  if (legacy.get("select") !== params.get("select")) {
    result = await queryPublicRest<ExpertiseRow[]>("service_offers", legacy);
    if (!result.error) return result;
  }
  legacy.set(
    "select",
    (legacy.get("select") || "").replace(
      /,categoryLinks:service_offer_categories\(category:categories\(id,is_active,sort_order,translations:category_translations\(locale,name,slug\)\)\)/,
      "",
    ),
  );
  if (legacy.get("select") !== params.get("select")) {
    result = await queryPublicRest<ExpertiseRow[]>("service_offers", legacy);
    if (!result.error) return result;
  }
  legacy.set(
    "select",
    (legacy.get("select") || "").replace(
      /,illustration:media_assets!service_offers_illustration_media_id_fkey\(storage_key,alt_text\)/,
      "",
    ),
  );
  return queryPublicRest<ExpertiseRow[]>("service_offers", legacy);
}
function expertiseCategories(
  row: ExpertiseRow,
  locale: "fr" | "en",
): ExpertiseCategory[] {
  return (row.categoryLinks || []).flatMap(({ category }) => {
    if (!category || !category.is_active) return [];
    const tr = pickPublicationTranslation(category.translations, locale);
    return tr
      ? [
          {
            id: category.id,
            sortOrder: category.sort_order,
            name: tr.name,
            slug: tr.slug,
            contentLocale: tr.locale,
          },
        ]
      : [];
  });
}

export async function listExpertises(locale: "fr" | "en") {
  const params = new URLSearchParams({
    select:
      "id,featured,icon_name,illustration:media_assets!service_offers_illustration_media_id_fkey(storage_key,alt_text),translation:service_offer_translations!inner(locale,title,slug,description,benefits),categoryLinks:service_offer_categories(category:categories(id,is_active,sort_order,translations:category_translations(locale,name,slug)))",
    status: "eq.published",
    "translation.locale": publicationLocaleFilter(locale),
    order: "featured.desc,sort_order.asc",
  });
  const result = await queryExpertises(params);
  const items = (result.data ?? []).flatMap((row) => {
    const translation = pickPublicationTranslation(row.translation, locale);
    return translation
      ? [
          {
            id: row.id,
            iconName: expertiseIcon(row.icon_name),
            contentLocale: translation.locale,
            categories: expertiseCategories(row, locale),
            illustrationUrl: row.illustration
              ? `/api/media/${row.illustration.storage_key}`
              : null,
            illustrationAlt: row.illustration?.alt_text?.[locale] || "",
            slug: translation.slug,
            title: translation.title,
            description: translation.description,
            benefits: translation.benefits ?? [],
            featured: row.featured,
          },
        ]
      : [];
  });
  return {
    configured: result.configured,
    items,
  };
}
export async function getExpertise(slug: string, locale: "fr" | "en") {
  const params = new URLSearchParams({
    select:
      "id,featured,icon_name,illustration:media_assets!service_offers_illustration_media_id_fkey(storage_key,alt_text),translation:service_offer_translations!inner(locale,title,slug,description,benefits,seo_title,seo_description),categoryLinks:service_offer_categories(category:categories(id,is_active,sort_order,translations:category_translations(locale,name,slug)))",
    status: "eq.published",
    "translation.locale": publicationLocaleFilter(locale),
    "translation.slug": `eq.${slug}`,
    limit: "1",
  });
  const result = await queryExpertises(params);
  const row = result.data?.[0];
  const translation = row
    ? pickPublicationTranslation(row.translation, locale)
    : undefined;
  return row && translation
    ? {
        id: row.id,
        iconName: expertiseIcon(row.icon_name),
        contentLocale: translation.locale,
        categories: expertiseCategories(row, locale),
        illustrationUrl: row.illustration
          ? `/api/media/${row.illustration.storage_key}`
          : null,
        illustrationAlt: row.illustration?.alt_text?.[locale] || "",
        slug: translation.slug,
        title: translation.title,
        description: translation.description,
        benefits: translation.benefits ?? [],
        featured: row.featured,
        seoTitle: (
          translation as typeof translation & {
            seo_title?: string;
          }
        ).seo_title,
        seoDescription: (
          translation as typeof translation & {
            seo_description?: string;
          }
        ).seo_description,
      }
    : null;
}
export async function listProducts(
  locale: "fr" | "en",
  options: { home?: boolean } = {},
) {
  const params = new URLSearchParams({
    select:
      "id,featured,published_at,media:catalog_item_media(media_role,sort_order,asset:media_assets(storage_key,mime_type)),translation:catalog_item_translations!inner(locale,title,slug,excerpt,description,features,target_audience),product:product_details!inner(product_type,availability,price_amount,currency,external_purchase_url,faq,store_key,cover_image_url)",
    item_type: "eq.product",
    status: "eq.published",
    visibility: "eq.public",
    "translation.locale": publicationLocaleFilter(locale),
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    order: options.home
      ? "featured.desc,published_at.desc.nullslast,id.asc"
      : "sort_order.asc,published_at.desc.nullslast,id.asc",
  });
  if (options.home) {
    params.set("product.product_type", "ilike.ebook");
    params.set("limit", "3");
  }
  const result = await queryPublicRest<ProductRow[]>("catalog_items", params);
  return {
    configured: result.configured,
    items: (result.data ?? []).flatMap((row) => mapProduct(row, locale) ?? []),
  };
}
export async function getProduct(slug: string, locale: "fr" | "en") {
  const params = new URLSearchParams({
    select:
      "id,featured,published_at,media:catalog_item_media(media_role,sort_order,asset:media_assets(storage_key,mime_type)),translation:catalog_item_translations!inner(locale,title,slug,excerpt,description,features,target_audience,seo_title,seo_description),product:product_details!inner(product_type,availability,price_amount,currency,external_purchase_url,faq,store_key,cover_image_url)",
    item_type: "eq.product",
    status: "eq.published",
    visibility: "eq.public",
    "translation.locale": publicationLocaleFilter(locale),
    "translation.slug": `eq.${slug}`,
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    limit: "1",
  });
  const result = await queryPublicRest<ProductRow[]>("catalog_items", params);
  return result.data?.[0] ? mapProduct(result.data[0], locale) : null;
}
function mapProduct(row: ProductRow, locale: "fr" | "en"): Product | null {
  const t = pickPublicationTranslation(row.translation, locale);
  const details = oneRelation(row.product);
  if (!t || !details) return null;
  const faq = Array.isArray(details.faq)
    ? details.faq.filter(
        (item) =>
          item &&
          typeof item.question === "string" &&
          typeof item.answer === "string",
      )
    : [];
  return {
    id: row.id,
    contentLocale: t.locale,
    featured: row.featured,
    publishedAt: row.published_at,
    slug: t.slug,
    title: t.title,
    excerpt: t.excerpt,
    description: t.description,
    features: t.features ?? [],
    targetAudience: t.target_audience ?? null,
    productType: details.product_type,
    availability: details.availability,
    price:
      details.price_amount !== null && details.currency
        ? {
            amount: Number(details.price_amount),
            currency: details.currency,
          }
        : null,
    purchaseUrl: safePurchaseUrl(details.external_purchase_url),
    faq,
    storeKey:
      details.store_key === "academi-digital" ? "academi-digital" : "lsv",
    coverImageUrl: resolveProductCover(details.cover_image_url, row.media),
    coverCandidates: productCoverCandidates(details.cover_image_url, row.media),
  };
}

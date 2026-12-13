import { contentUrl } from "../site-content/schema";
import { queryPublicRest } from "../../lib/supabase/public";

export type Expertise = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  benefits: string[];
  featured: boolean;
};

export type Product = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  description: string | null;
  features: string[];
  targetAudience: string | null;
  productType: string;
  availability: "available" | "coming_soon" | "unavailable" | "discontinued";
  price: { amount: number; currency: string } | null;
  purchaseUrl: string | null;
  storeKey: "lsv" | "academi-digital";
  coverImageUrl: string | null;
  faq: { question: string; answer: string }[];
};

type ExpertiseRow = {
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
  product: {
    product_type: string;
    availability: Product["availability"];
    price_amount: number | null;
    currency: string | null;
    external_purchase_url: string | null;
    faq: Product["faq"];
    store_key?: Product["storeKey"];
    cover_image_url?: string | null;
  }[];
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

export async function listExpertises(locale: "fr" | "en") {
  const params = new URLSearchParams({
    select:
      "id,featured,translation:service_offer_translations!inner(locale,title,slug,description,benefits)",
    status: "eq.published",
    "translation.locale": `eq.${locale}`,
    order: "featured.desc,sort_order.asc",
  });
  const result = await queryPublicRest<ExpertiseRow[]>(
    "service_offers",
    params,
  );
  const items = (result.data ?? []).flatMap((row) => {
    const translation = row.translation.find((item) => item.locale === locale);
    return translation
      ? [
          {
            id: row.id,
            slug: translation.slug,
            title: translation.title,
            description: translation.description,
            benefits: translation.benefits ?? [],
            featured: row.featured,
          },
        ]
      : [];
  });
  return { configured: result.configured, items };
}

export async function getExpertise(slug: string, locale: "fr" | "en") {
  const params = new URLSearchParams({
    select:
      "id,featured,translation:service_offer_translations!inner(locale,title,slug,description,benefits,seo_title,seo_description)",
    status: "eq.published",
    "translation.locale": `eq.${locale}`,
    "translation.slug": `eq.${slug}`,
    limit: "1",
  });
  const result = await queryPublicRest<ExpertiseRow[]>(
    "service_offers",
    params,
  );
  const row = result.data?.[0];
  const translation = row?.translation.find((item) => item.locale === locale);
  return row && translation
    ? {
        id: row.id,
        slug: translation.slug,
        title: translation.title,
        description: translation.description,
        benefits: translation.benefits ?? [],
        featured: row.featured,
        seoTitle: (translation as typeof translation & { seo_title?: string })
          .seo_title,
        seoDescription: (
          translation as typeof translation & { seo_description?: string }
        ).seo_description,
      }
    : null;
}

export async function listProducts(locale: "fr" | "en") {
  const params = new URLSearchParams({
    select:
      "id,translation:catalog_item_translations!inner(locale,title,slug,excerpt,description,features,target_audience),product:product_details!inner(product_type,availability,price_amount,currency,external_purchase_url,faq,store_key,cover_image_url)",
    item_type: "eq.product",
    status: "eq.published",
    visibility: "eq.public",
    "translation.locale": `eq.${locale}`,
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    order: "featured.desc,sort_order.asc,published_at.desc.nullslast",
  });
  const result = await queryPublicRest<ProductRow[]>("catalog_items", params);
  return {
    configured: result.configured,
    items: (result.data ?? []).flatMap((row) => mapProduct(row, locale) ?? []),
  };
}

export async function getProduct(slug: string, locale: "fr" | "en") {
  const params = new URLSearchParams({
    select:
      "id,translation:catalog_item_translations!inner(locale,title,slug,excerpt,description,features,target_audience,seo_title,seo_description),product:product_details!inner(product_type,availability,price_amount,currency,external_purchase_url,faq,store_key,cover_image_url)",
    item_type: "eq.product",
    status: "eq.published",
    visibility: "eq.public",
    "translation.locale": `eq.${locale}`,
    "translation.slug": `eq.${slug}`,
    or: `(published_at.is.null,published_at.lte.${new Date().toISOString()})`,
    limit: "1",
  });
  const result = await queryPublicRest<ProductRow[]>("catalog_items", params);
  return result.data?.[0] ? mapProduct(result.data[0], locale) : null;
}

function mapProduct(row: ProductRow, locale: "fr" | "en"): Product | null {
  const t = row.translation.find((item) => item.locale === locale);
  const details = row.product[0];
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
        ? { amount: Number(details.price_amount), currency: details.currency }
        : null,
    purchaseUrl: safePurchaseUrl(details.external_purchase_url),
    faq,
    storeKey:
      details.store_key === "academi-digital" ? "academi-digital" : "lsv",
    coverImageUrl: contentUrl(details.cover_image_url, true) || null,
  };
}

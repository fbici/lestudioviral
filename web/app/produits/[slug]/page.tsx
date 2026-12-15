import { LocaleAlternate } from "../../../lib/i18n/alternate";
import type { Locale } from "../../../lib/i18n";
import { notFound } from "next/navigation";
import { getProduct } from "../../../features/offers/repository";
import { ProductDetail } from "../../../components/product-detail";
type Props = {
  params: Promise<{
    slug: string;
  }>;
  locale?: Locale;
};
export async function generateMetadata({ params, locale = "fr" }: Props) {
  const { slug } = await params;
  const item = await getProduct(slug, locale);
  return item
    ? {
        title: `${item.title} — Le Studio Viral`,
        description: item.excerpt || item.description || undefined,
      }
    : {
        title: locale === "en" ? "Product not found" : "Produit introuvable",
      };
}
export default async function ProductDetailPage({
  params,
  locale = "fr",
}: Props) {
  const { slug } = await params;
  const item = await getProduct(slug, locale);
  if (!item) notFound();
  return (
    <>
      <LocaleAlternate kind="product" id={item.id} locale={locale} />
      <ProductDetail product={item} locale={locale} />
    </>
  );
}

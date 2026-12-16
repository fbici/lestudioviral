// Kept for existing internal integrations; all product cards share one renderer.
import type { Product } from "../features/offers/repository";
import type { Locale } from "../lib/i18n";
import { ProductCards } from "./product-cards";
export function ProductPreviewGrid({
  items,
  locale = "fr",
}: {
  items: Product[];
  locale?: Locale;
}) {
  return <ProductCards items={items} locale={locale} />;
}

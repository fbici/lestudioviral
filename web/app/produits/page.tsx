import { Icon } from "../../components/ui/icon";
import { StorefrontHero } from "../../components/storefront-hero";
import Link from "next/link";
import { redirect } from "next/navigation";
import { type Locale, localizedPath } from "../../lib/i18n";
import { getSitePage } from "../../features/site-content/repository";
import { ManagedPageContent } from "../../components/managed-page-content";
import { listProducts } from "../../features/offers/repository";
import { ProductCards } from "../../components/product-cards";
export const metadata = {
  title: "Produits — Le Studio Viral",
  description:
    "Ebooks et ressources numériques des boutiques Le Studio Viral et Academi Digital.",
};
export default async function ProductsPage({
  searchParams,
  locale = "fr",
}: {
  searchParams: Promise<{ boutique?: string }>;
  locale?: Locale;
}) {
  const query = await searchParams,
    en = locale === "en";
  const store =
    query.boutique === "lsv" || query.boutique === "academi-digital"
      ? query.boutique
      : null;
  if (!store) redirect(localizedPath("/boutique", locale));
  const [products, settings] = await Promise.all([
    listProducts(locale),
    getSitePage("shop", locale),
  ]);
  const names = {
    lsv: settings.elements?.["store-0-name"] || "Le Studio Viral",
    "academi-digital": settings.elements?.["store-1-name"] || "Academi Digital",
  };
  const urls = {
    lsv:
      settings.elements?.["store-0-url"] || "https://rxorzera.mychariow.shop",
    "academi-digital":
      settings.elements?.["store-1-url"] || "https://blgbiwds.mychariow.shop",
  };
  const index = store === "lsv" ? 0 : 1;
  const intro =
    settings.elements?.[`store-${index}-description`] ||
    (store === "lsv"
      ? en
        ? "Digital creations and practical resources from Le Studio Viral."
        : "Les créations numériques et ressources pratiques du Studio Viral."
      : en
        ? "Resources to learn, develop your skills and move forward."
        : "Des ressources pour apprendre, développer ses compétences et avancer.");
  const items = products.items.filter((item) => item.storeKey === store);
  return (
    <main className={`storefront-page storefront-page--${store}`}>
      <Link
        className="lux-button lux-button--outline storefront-back"
        href={localizedPath("/boutique", locale)}
      >
        {en ? "← Our shops" : "← Les boutiques"}
      </Link>
      <StorefrontHero
        name={names[store]}
        intro={intro}
        url={urls[store]}
        store={store}
        count={items.length}
        locale={locale}
      />
      <section
        className="storefront-selection"
        aria-labelledby="storefront-selection-title"
      >
        <header>
          <h2 id="storefront-selection-title">
            {en ? "Explore the collection" : "Explorer la collection"}
          </h2>
          <p>
            {en
              ? "A short introduction here. The complete presentation is on each product page."
              : "Un aperçu ici. La présentation complète vous attend sur la fiche de chaque produit."}
          </p>
        </header>
        {items.length ? (
          <ProductCards
            items={items}
            locale={locale}
            storeUrls={urls}
            storeNames={names}
          />
        ) : (
          <div className="storefront-empty">
            <Icon name="book" width="40" height="40" />
            <h3>
              {en ? "The collection is on its way" : "La collection se prépare"}
            </h3>
            <p>
              {products.configured
                ? en
                  ? "Published resources from this shop will appear here."
                  : "Les ressources publiées dans cette boutique apparaîtront ici."
                : en
                  ? "The catalogue is being prepared."
                  : "Le catalogue est en préparation."}
            </p>
            <a
              className="lux-button"
              href={urls[store]}
              target="_blank"
              rel="noopener noreferrer"
            >
              {en ? "Visit Chariow" : "Visiter Chariow"} ↗
            </a>
          </div>
        )}
      </section>
      <ManagedPageContent pageKey="products" locale={locale} />
    </main>
  );
}

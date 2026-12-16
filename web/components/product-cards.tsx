import { ProductCover } from "./product-cover";
import Link from "next/link";
import { localizedPath, type Locale } from "../lib/i18n";
import type { Product } from "../features/offers/repository";
import { shortDescription } from "../features/offers/presentation";
import { ContentLanguageNote } from "./content-language-note";
export function ProductCards({
  items,
  locale = "fr",
  variant = "shop",
  storeUrls,
  storeNames,
}: {
  items: Product[];
  locale?: Locale;
  variant?: "home" | "shop";
  storeUrls?: Record<string, string>;
  storeNames?: Record<string, string>;
}) {
  const en = locale === "en";
  const names = {
    lsv: "Le Studio Viral",
    "academi-digital": "Academi Digital",
    ...storeNames,
  };
  const urls = {
    lsv: "https://rxorzera.mychariow.shop",
    "academi-digital": "https://blgbiwds.mychariow.shop",
    ...storeUrls,
  };
  const availability = {
    available: en ? "Available" : "Disponible",
    coming_soon: en ? "Coming soon" : "Bientôt disponible",
    unavailable: en ? "Unavailable" : "Indisponible",
    discontinued: en ? "Discontinued" : "Retiré",
  };
  const Title = variant === "home" ? "h3" : "h2";
  return (
    <div
      className={`product-tiles product-tiles--${variant}${items.length === 1 ? " product-tiles--single" : ""}`}
    >
      {items.map((item) => {
        const href = localizedPath(
          `/produits/${encodeURIComponent(item.slug)}`,
          locale,
        );
        let price: string | null = null;
        if (item.price)
          try {
            price = new Intl.NumberFormat(en ? "en-GB" : "fr-FR", {
              style: "currency",
              currency: item.price.currency,
              maximumFractionDigits: 2,
            }).format(item.price.amount);
          } catch {
            price = `${item.price.amount} ${item.price.currency}`;
          }
        return (
          <article
            className="product-tile"
            key={item.id}
            data-product-id={item.id}
          >
            <Link
              href={href}
              className="product-tile__visual"
              aria-label={
                en ? `Details of ${item.title}` : `Détails de ${item.title}`
              }
            >
              <ProductCover
                src={item.coverImageUrl}
                candidates={item.coverCandidates}
                alt={
                  en ? `Cover of ${item.title}` : `Couverture de ${item.title}`
                }
                fallback={en ? "Cover coming soon" : "Couverture à venir"}
              />
            </Link>
            <div className="product-tile__body">
              <div className="product-tile__labels">
                <span>
                  {item.productType.toLowerCase() === "ebook"
                    ? "Ebook"
                    : en
                      ? "Digital product"
                      : "Produit numérique"}
                </span>
                {variant === "home" && <span>{names[item.storeKey]}</span>}
              </div>
              <ContentLanguageNote
                locale={locale}
                contentLocale={item.contentLocale}
              />
              <Title className="product-tile__title" lang={item.contentLocale}>
                <Link href={href}>{item.title}</Link>
              </Title>
              <p className="product-tile__summary" lang={item.contentLocale}>
                {shortDescription(item.excerpt || item.description, 160)}
              </p>
              <div className="product-tile__offer">
                <span
                  className={`product-tile__availability product-tile__availability--${item.availability}`}
                >
                  <i aria-hidden="true" />
                  {availability[item.availability]}
                </span>
                {price && (
                  <strong
                    aria-label={en ? `Price: ${price}` : `Prix : ${price}`}
                  >
                    {price}
                  </strong>
                )}
              </div>
              <div className="product-tile__actions">
                <a
                  className="lux-button"
                  href={item.purchaseUrl || urls[item.storeKey]}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {en ? "View on Chariow" : "Voir sur Chariow"}{" "}
                  <span aria-hidden="true">↗</span>
                </a>
                <Link className="lux-button lux-button--outline" href={href}>
                  {en ? "Product details" : "Détails du produit"}{" "}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

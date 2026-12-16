import Link from "next/link";
import type { Product } from "../features/offers/repository";
import { shortDescription } from "../features/offers/presentation";
import { localizedPath, type Locale } from "../lib/i18n";
import { ContentLanguageNote } from "./content-language-note";
export function ProductPreviewGrid({
  items,
  locale = "fr",
}: {
  items: Product[];
  locale?: Locale;
}) {
  const en = locale === "en";
  return (
    <div className="published-product-grid">
      {items.map((item) => (
        <Link
          className="published-product-card"
          href={localizedPath(
            `/produits/${encodeURIComponent(item.slug)}`,
            locale,
          )}
          key={item.id}
        >
          {item.coverImageUrl ? (
            <img src={item.coverImageUrl} alt="" loading="lazy" />
          ) : (
            <div className="published-product-placeholder" aria-hidden="true">
              {item.productType === "ebook" ? "E-BOOK" : "LSV"}
            </div>
          )}
          <div className="published-product-copy">
            <small>
              {item.storeKey === "academi-digital"
                ? "Academi Digital"
                : "Le Studio Viral"}{" "}
              · {item.productType}
            </small>
            <ContentLanguageNote
              locale={locale}
              contentLocale={item.contentLocale}
            />
            <h3 lang={item.contentLocale}>{item.title}</h3>
            <p lang={item.contentLocale}>
              {shortDescription(item.excerpt || item.description)}
            </p>
            <b>{en ? "Discover" : "Découvrir"} ↗</b>
          </div>
        </Link>
      ))}
    </div>
  );
}

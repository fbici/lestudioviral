import { ProductCover } from "./product-cover";
import { ContentLanguageNote } from "./content-language-note";
import { type Locale } from "../lib/i18n";
import { translator, localizedPath } from "../lib/i18n";
import Link from "next/link";
import type { Product } from "../features/offers/repository";
import { Icon } from "./ui/icon";
import { EditorialContent } from "./editorial-content";
export function ProductDetail({
  product,
  locale = "fr",
}: {
  product: Product;
  locale?: Locale;
}) {
  const t = translator(locale);
  const availability = {
    available: t("Disponible"),
    coming_soon: t("Bientôt disponible"),
    unavailable: t("Indisponible"),
    discontinued: t("Retiré"),
  };
  const stores = {
    lsv: {
      name: "Le Studio Viral",
      url: "https://rxorzera.mychariow.shop",
    },
    "academi-digital": {
      name: "Academi Digital",
      url: "https://blgbiwds.mychariow.shop",
    },
  };
  let price: string | null = null;
  if (product.price) {
    try {
      price = new Intl.NumberFormat(locale === "en" ? "en-GB" : "fr-FR", {
        style: "currency",
        currency: product.price.currency,
      }).format(product.price.amount);
    } catch {
      price = `${product.price.amount} ${product.price.currency}`;
    }
  }
  const store = stores[product.storeKey],
    purchase = product.purchaseUrl || store.url;
  return (
    <main className="public-product-detail">
      <Link
        className="case-back"
        href={localizedPath(`/produits?boutique=${product.storeKey}`, locale)}
      >
        {locale === "en" ? "← Back to the shop" : "← Retour à la boutique"}
      </Link>
      <nav className="public-breadcrumb" aria-label={t("Fil d’Ariane")}>
        <Link href={localizedPath("/boutique", locale)}>
          {t("La Boutique")}
        </Link>
        <span>/</span>
        <Link
          href={localizedPath(`/produits?boutique=${product.storeKey}`, locale)}
        >
          {store.name}
        </Link>
        <span>/</span>
        <span>{product.title}</span>
      </nav>
      <section className="public-product-hero">
        <div className="public-product-visual">
          <ProductCover
            src={product.coverImageUrl}
            candidates={product.coverCandidates}
            alt={
              locale === "en"
                ? `Cover of ${product.title}`
                : `Couverture de ${product.title}`
            }
            fallback={
              locale === "en" ? "Cover coming soon" : "Couverture à venir"
            }
          />
        </div>
        <div className="public-product-copy">
          <ContentLanguageNote
            locale={locale}
            contentLocale={product.contentLocale}
            detail
          />
          <h1 lang={product.contentLocale}>{product.title}</h1>
          <span
            className={`product-availability-pill ${product.availability === "available" ? "is-available" : ""}`}
          >
            <i />
            {availability[product.availability]}
          </span>
          {product.excerpt && (
            <p className="public-product-lead">{product.excerpt}</p>
          )}
          {price && <p className="public-product-price">{price}</p>}
          {product.availability === "available" ? (
            <a
              href={localizedPath(purchase, locale)}
              className="lux-button"
              target="_blank"
              rel="noreferrer"
            >
              {product.purchaseUrl
                ? t("Découvrir ce produit sur Chariow")
                : t("Visiter la boutique officielle")}{" "}
              ↗
            </a>
          ) : (
            <Link
              className="lux-button lux-button--outline"
              href={localizedPath("/contact", locale)}
            >
              {t("Être accompagné dans mon choix ↗")}
            </Link>
          )}
          <p className="public-purchase-note">
            <Icon name="shield" width="15" height="15" />
            {t("Commande et livraison gérées par la boutique officielle.")}
          </p>
          <Link
            className="public-return"
            href={localizedPath(
              `/produits?boutique=${product.storeKey}`,
              locale,
            )}
          >
            {t("← Explorer la sélection")}
          </Link>
        </div>
      </section>
      <div className="public-product-sections">
        {product.description && (
          <section>
            <h2>{t("À propos de ce produit")}</h2>
            <EditorialContent
              text={product.description}
              lang={product.contentLocale}
            />
          </section>
        )}
        {product.features.length > 0 && (
          <section>
            <h2>{t("À l’intérieur")}</h2>
            <div className="public-product-features">
              {product.features.map((feature, i) => (
                <article key={feature}>
                  <span>0{i + 1}</span>
                  <Icon name="check" width="19" height="19" />
                  <p>{feature}</p>
                </article>
              ))}
            </div>
          </section>
        )}
        {product.targetAudience && (
          <section className="public-product-audience">
            <Icon name="users" width="32" height="32" />
            <div>
              <h2>{t("Pour qui ?")}</h2>
              <p>{product.targetAudience}</p>
            </div>
          </section>
        )}
        {product.faq.length > 0 && (
          <section className="public-product-faq">
            <h2>{t("Vos questions, nos réponses.")}</h2>
            {product.faq.map((entry) => (
              <details key={entry.question}>
                <summary>
                  {entry.question}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{entry.answer}</p>
              </details>
            ))}
          </section>
        )}
        <section className="public-detail-cta">
          <h2>{t("Le studio est à votre écoute.")}</h2>
          <Link
            href={localizedPath("/contact", locale)}
            className="lux-button lux-button--outline"
          >
            {t("Échangeons ↗")}
          </Link>
        </section>
      </div>
    </main>
  );
}

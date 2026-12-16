import { ContentLanguageNote } from "../../components/content-language-note";
import { type Locale } from "../../lib/i18n";
import { translator, localizedPath } from "../../lib/i18n";
import { getSitePage } from "../../features/site-content/repository";
import {
  ManagedLink,
  ManagedAnchor,
} from "../../components/managed-page-content";
import {
  ManagedText,
  ManagedImage,
} from "../../components/managed-page-content";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../../components/managed-page-content";
import Link from "next/link";
import { listProducts } from "../../features/offers/repository";
import styles from "../../features/catalog/catalog.module.css";
export const metadata = {
  title: "Produits — Le Studio Viral",
  description: "Les produits numériques publiés par Le Studio Viral.",
};
export default async function ProductsPage({
  searchParams,
  locale = "fr",
}: {
  searchParams: Promise<{
    boutique?: string;
  }>;
  locale?: Locale;
}) {
  const t = translator(locale);
  const availability = {
    available: t("Disponible"),
    coming_soon: t("Bientôt disponible"),
    unavailable: t("Indisponible"),
    discontinued: t("Retiré"),
  } as const;
  const query = await searchParams;
  const store =
    query.boutique === "academi-digital"
      ? "academi-digital"
      : query.boutique === "lsv"
        ? "lsv"
        : null;
  const { configured, items } = await listProducts(locale);
  const filteredItems = items.filter(
    (item) => !store || item.storeKey === store,
  );
  const settings = await getSitePage("shop", locale);
  const index = store === "lsv" ? 0 : 1;
  const baseShop =
    store === "lsv"
      ? {
          name: "Le Studio Viral",
          url: "https://rxorzera.mychariow.shop",
          mark: "LSV",
          intro: t("Créations numériques pensées par Le Studio Viral."),
        }
      : {
          name: "Academi Digital",
          url: "https://blgbiwds.mychariow.shop",
          mark: "AD",
          intro: t("Ressources et produits pour apprendre et progresser."),
        };
  const shop = store
    ? {
        ...baseShop,
        name: settings.elements?.[`store-${index}-name`] || baseShop.name,
        url: settings.elements?.[`store-${index}-url`] || baseShop.url,
        intro:
          settings.elements?.[`store-${index}-description`] || baseShop.intro,
      }
    : {
        name: locale === "en" ? "All products" : "Tous les produits",
        url: localizedPath("/boutique", locale),
        mark: "LSV × AD",
        intro:
          locale === "en"
            ? "Digital products and ebooks from both our shops. "
            : "Les produits numériques et ebooks de nos deux boutiques. ",
      };
  const storeUrl = (key: string) =>
    settings.elements?.[`store-${key === "lsv" ? 0 : 1}-url`] ||
    (key === "lsv"
      ? "https://rxorzera.mychariow.shop"
      : "https://blgbiwds.mychariow.shop");
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href={localizedPath("/", locale)}
          pageKey="products"
          locale={locale}
          field="link-1"
        >
          <ManagedText pageKey="products" locale={locale} field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <nav className="product-header-nav">
          <ManagedLink
            href={localizedPath("/", locale)}
            pageKey="products"
            locale={locale}
            field="link-2"
          >
            <ManagedText pageKey="products" locale={locale} field="text-2">
              {t("Accueil")}
            </ManagedText>
          </ManagedLink>
          <ManagedLink
            href={localizedPath("/boutique", locale)}
            pageKey="products"
            locale={locale}
            field="link-3"
          >
            <ManagedText pageKey="products" locale={locale} field="text-3">
              {t("Les boutiques")}
            </ManagedText>
          </ManagedLink>
          <ManagedLink
            href={localizedPath("/contact", locale)}
            pageKey="products"
            locale={locale}
            field="link-4"
          >
            <ManagedText pageKey="products" locale={locale} field="text-4">
              Contact
            </ManagedText>
          </ManagedLink>
        </nav>
        <ManagedLink
          className={styles.back}
          href={localizedPath("/boutique", locale)}
          pageKey="products"
          locale={locale}
          field="link-5"
        >
          <ManagedText pageKey="products" locale={locale} field="text-5">
            {t("← Les boutiques")}
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={`${styles.intro} product-intro`}>
        <h1>
          <PageTitle pageKey="products" locale={locale}>
            {shop.name}
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="products" locale={locale}>
            {shop.intro}
            {t(
              "Découvre la sélection ici, puis commande directement auprès de la boutique officielle.",
            )}
          </PageIntro>
        </p>
        {store && (
          <a
            className="product-shop-cta"
            href={localizedPath(shop.url, locale)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ManagedText pageKey="products" locale={locale} field="text-6">
              {t("Visiter la boutique Chariow ↗")}
            </ManagedText>
          </a>
        )}
      </section>
      <nav
        className="product-store-switch"
        aria-label={t("Choisir une boutique")}
      >
        <Link
          href={localizedPath("/produits", locale)}
          aria-current={!store ? "page" : undefined}
        >
          {locale === "en" ? "All" : "Tout"}
        </Link>
        <ManagedLink
          aria-current={store === "lsv" ? "page" : undefined}
          href={localizedPath("/produits?boutique=lsv", locale)}
          pageKey="products"
          locale={locale}
          field="link-6"
        >
          <ManagedText pageKey="products" locale={locale} field="text-7">
            Le Studio Viral
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          aria-current={store === "academi-digital" ? "page" : undefined}
          href={localizedPath("/produits?boutique=academi-digital", locale)}
          pageKey="products"
          locale={locale}
          field="link-7"
        >
          <ManagedText pageKey="products" locale={locale} field="text-8">
            Academi Digital
          </ManagedText>
        </ManagedLink>
      </nav>
      {filteredItems.length ? (
        <section
          className={`${styles.results} product-cards`}
          aria-label={`Produits ${shop.name}`}
        >
          {filteredItems.map((item) => (
            <article className="product-showcase-card" key={item.id}>
              <Link
                className="product-showcase-card__image"
                href={localizedPath(
                  `/produits/${encodeURIComponent(item.slug)}`,
                  locale,
                )}
              >
                {item.coverImageUrl ? (
                  <img
                    src={item.coverImageUrl}
                    alt={`Couverture de ${item.title}`}
                  />
                ) : (
                  <span aria-hidden="true">{shop.mark}</span>
                )}
              </Link>
              <div className={styles.cardMeta}>
                <span>{availability[item.availability]}</span>
                <span>
                  {item.storeKey === "lsv"
                    ? "Le Studio Viral"
                    : "Academi Digital"}
                </span>
                {item.price && (
                  <span>
                    {new Intl.NumberFormat("fr-FR", {
                      style: "currency",
                      currency: item.price.currency,
                    }).format(item.price.amount)}
                  </span>
                )}
              </div>
              <ContentLanguageNote
                locale={locale}
                contentLocale={item.contentLocale}
              />
              <h2>
                <Link
                  href={localizedPath(
                    `/produits/${encodeURIComponent(item.slug)}`,
                    locale,
                  )}
                >
                  {item.title}
                </Link>
              </h2>
              <p>{item.excerpt}</p>
              <a
                className="product-buy-link"
                href={localizedPath(
                  item.purchaseUrl || storeUrl(item.storeKey),
                  locale,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ManagedText pageKey="products" locale={locale} field="text-9">
                  {t("Voir sur Chariow ↗")}
                </ManagedText>
              </a>
            </article>
          ))}
        </section>
      ) : (
        <div className={styles.empty}>
          <h2>
            {configured
              ? t("Sélection bientôt disponible")
              : t("Catalogue en préparation")}
          </h2>
          <p>
            {t("Les produits de")} {shop.name}{" "}
            {t("apparaîtront ici une fois ajoutés depuis le backoffice.")}
          </p>
          <a
            className="product-buy-link"
            href={localizedPath(shop.url, locale)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ManagedText pageKey="products" locale={locale} field="text-10">
              {t("Découvrir la boutique Chariow ↗")}
            </ManagedText>
          </a>
        </div>
      )}
      <ManagedPageContent pageKey="products" locale={locale} />
    </main>
  );
}

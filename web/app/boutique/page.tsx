import { listProducts } from "../../features/offers/repository";
import { ProductPreviewGrid } from "../../components/product-preview-grid";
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
import styles from "../../features/catalog/catalog.module.css";
export const metadata = {
  title: "Boutiques des créateurs — Le Studio Viral",
  description:
    "Découvrez Le Studio Viral et Academi Digital, leurs produits numériques et leurs boutiques officielles sur Chariow.",
};
export default async function ShopPage({
  locale = "fr",
}: {
  locale?: Locale;
} = {}) {
  const t = translator(locale);
  const shops = [
    {
      name: "Le Studio Viral",
      mark: "LSV",
      label: t("CRÉATION · DESIGN · NUMÉRIQUE"),
      description: t(
        "Les créations et ressources numériques du Studio Viral, entre idées, technologie et univers créatif.",
      ),
      url: "https://rxorzera.mychariow.shop",
      number: "01",
    },
    {
      name: "Academi Digital",
      mark: "AD",
      label: t("APPRENTISSAGE · COMPÉTENCES"),
      description: t(
        "Des ressources digitales pour apprendre, progresser et développer de nouvelles compétences.",
      ),
      url: "https://blgbiwds.mychariow.shop",
      number: "02",
    },
  ];
  const [settings, products] = await Promise.all([
    getSitePage("shop", locale),
    listProducts(locale),
  ]);
  const managedShops = shops.map((shop, index) => ({
    ...shop,
    ...Object.fromEntries(
      ["name", "description", "url"].map((key) => [
        key,
        settings.elements?.[`store-${index}-${key}`] ||
          shop[key as keyof typeof shop],
      ]),
    ),
  }));
  return (
    <main className={`${styles.page} creator-shops-page`}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href={localizedPath("/", locale)}
          pageKey="shop"
          locale={locale}
          field="link-1"
        >
          <ManagedText pageKey="shop" locale={locale} field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href={localizedPath("/", locale)}
          pageKey="shop"
          locale={locale}
          field="link-2"
        >
          <ManagedText pageKey="shop" locale={locale} field="text-2">
            {t("← Accueil")}
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={`${styles.intro} product-intro shop-hero`}>
        <div className="shop-hero__copy">
          <h1>
            <PageTitle pageKey="shop" locale={locale}>
              {t("La Boutique")}
            </PageTitle>
          </h1>
          <p>
            <PageIntro pageKey="shop" locale={locale}>
              {t(
                "Deux écosystèmes exclusifs conçus pour accélérer votre évolution.",
              )}
            </PageIntro>
          </p>
          <a className="lux-button lux-button--outline" href="#boutiques">
            {locale === "en"
              ? "Explore the two universes ↓"
              : "Explorer les deux univers ↓"}
          </a>
        </div>
        <div className="shop-hero__visual" aria-hidden="true">
          <span className="shop-orbit" />
          <img src="/images/digital-suite.jpg" alt="" />
          <span className="shop-hero__signature">
            LSV <i>×</i> AD
          </span>
        </div>
      </section>
      <section
        id="boutiques"
        className={`${styles.shopGrid} creator-shop-grid`}
        aria-label={t("Boutiques Chariow")}
      >
        {managedShops.map((shop) => (
          <article
            className={`${styles.shopCard} creator-shop-card creator-shop-card--feature`}
            key={shop.number}
            data-shop={shop.number}
          >
            <span
              className="creator-shop-card__seal creator-shop-card__art creator-shop-card__art-image creator-shop-card__art-mockup"
              aria-hidden="true"
            >
              {shop.mark}
            </span>

            <h2>{shop.name}</h2>
            <p>{shop.description}</p>
            <Link
              className="creator-shop-card__link lux-button"
              href={localizedPath(
                `/produits?boutique=${shop.number === "01" ? "lsv" : "academi-digital"}`,
                locale,
              )}
            >
              {t("Explorer la sélection")}
              <span aria-hidden="true">↗</span>
            </Link>
            <a
              className="creator-shop-card__direct lux-button lux-button--outline"
              href={localizedPath(shop.url, locale)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ManagedText pageKey="shop" locale={locale} field="text-3">
                {t("Ouvrir la boutique Chariow ↗")}
              </ManagedText>
            </a>
            <span className="creator-shop-card__host">
              {t("BOUTIQUE OFFICIELLE · CHARIOW")}
            </span>
          </article>
        ))}
      </section>
      {products.items.length > 0 && (
        <section
          className="shop-publications"
          aria-labelledby="shop-publications-title"
        >
          <header>
            <h2 id="shop-publications-title">
              {locale === "en"
                ? "Resources from our shops"
                : "Les ressources de nos boutiques"}
            </h2>
            <Link href={localizedPath("/produits", locale)}>
              {locale === "en" ? "All products" : "Tous les produits"} ↗
            </Link>
          </header>
          <ProductPreviewGrid
            items={products.items.slice(0, 6)}
            locale={locale}
          />
        </section>
      )}
      <aside className={`${styles.shopCommunity} shop-community`}>
        <h2>
          <ManagedText pageKey="shop" locale={locale} field="text-4">
            {t("Suivre les nouvelles du studio")}
          </ManagedText>
        </h2>
        <p>
          <ManagedText pageKey="shop" locale={locale} field="text-5">
            {t("Le canal officiel de la communauté est sur WhatsApp.")}
          </ManagedText>
        </p>
        <ManagedAnchor
          className="lux-button"
          href={localizedPath(
            "https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f",
            locale,
          )}
          target="_blank"
          rel="noopener noreferrer"
          pageKey="shop"
          locale={locale}
          field="link-3"
        >
          <ManagedText pageKey="shop" locale={locale} field="text-6">
            {t("Rejoindre le canal WhatsApp ↗")}
          </ManagedText>
        </ManagedAnchor>
      </aside>
      <ManagedPageContent pageKey="shop" locale={locale} />
    </main>
  );
}

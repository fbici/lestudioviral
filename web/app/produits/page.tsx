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
const availability = {
  available: "Disponible",
  coming_soon: "Bientôt disponible",
  unavailable: "Indisponible",
  discontinued: "Retiré",
} as const;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ boutique?: string }>;
}) {
  const query = await searchParams;
  const store =
    query.boutique === "academi-digital" ? "academi-digital" : "lsv";
  const { configured, items } = await listProducts("fr");
  const filteredItems = items.filter((item) => item.storeKey === store);
  const settings = await getSitePage("shop", "fr");
  const index = store === "lsv" ? 0 : 1;
  const baseShop =
    store === "lsv"
      ? {
          name: "Le Studio Viral",
          url: "https://rxorzera.mychariow.shop",
          mark: "LSV",
          intro: "Créations numériques pensées par Le Studio Viral.",
        }
      : {
          name: "Academi Digital",
          url: "https://blgbiwds.mychariow.shop",
          mark: "AD",
          intro: "Ressources et produits pour apprendre et progresser.",
        };
  const shop = {
    ...baseShop,
    name: settings.elements?.[`store-${index}-name`] || baseShop.name,
    url: settings.elements?.[`store-${index}-url`] || baseShop.url,
    intro: settings.elements?.[`store-${index}-description`] || baseShop.intro,
  };
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href="/"
          pageKey="products"
          locale="fr"
          field="link-1"
        >
          <ManagedText pageKey="products" locale="fr" field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <nav className="product-header-nav">
          <ManagedLink href="/" pageKey="products" locale="fr" field="link-2">
            <ManagedText pageKey="products" locale="fr" field="text-2">
              Accueil
            </ManagedText>
          </ManagedLink>
          <ManagedLink
            href="/boutique"
            pageKey="products"
            locale="fr"
            field="link-3"
          >
            <ManagedText pageKey="products" locale="fr" field="text-3">
              Les boutiques
            </ManagedText>
          </ManagedLink>
          <ManagedLink
            href="/contact"
            pageKey="products"
            locale="fr"
            field="link-4"
          >
            <ManagedText pageKey="products" locale="fr" field="text-4">
              Contact
            </ManagedText>
          </ManagedLink>
        </nav>
        <ManagedLink
          className={styles.back}
          href="/boutique"
          pageKey="products"
          locale="fr"
          field="link-5"
        >
          <ManagedText pageKey="products" locale="fr" field="text-5">
            ← Les boutiques
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={`${styles.intro} product-intro`}>
        <h1>
          <PageTitle pageKey="products" locale="fr">
            {shop.name}
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="products" locale="fr">
            {shop.intro} Découvre la sélection ici, puis commande directement
            auprès de la boutique officielle.
          </PageIntro>
        </p>
        <a
          className="product-shop-cta"
          href={shop.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ManagedText pageKey="products" locale="fr" field="text-6">
            Visiter la boutique Chariow ↗
          </ManagedText>
        </a>
      </section>
      <nav className="product-store-switch" aria-label="Choisir une boutique">
        <ManagedLink
          aria-current={store === "lsv" ? "page" : undefined}
          href="/produits?boutique=lsv"
          pageKey="products"
          locale="fr"
          field="link-6"
        >
          <ManagedText pageKey="products" locale="fr" field="text-7">
            Le Studio Viral
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          aria-current={store === "academi-digital" ? "page" : undefined}
          href="/produits?boutique=academi-digital"
          pageKey="products"
          locale="fr"
          field="link-7"
        >
          <ManagedText pageKey="products" locale="fr" field="text-8">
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
                href={`/produits/${encodeURIComponent(item.slug)}`}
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
                {item.price && (
                  <span>
                    {new Intl.NumberFormat("fr-FR", {
                      style: "currency",
                      currency: item.price.currency,
                    }).format(item.price.amount)}
                  </span>
                )}
              </div>
              <h2>
                <Link href={`/produits/${encodeURIComponent(item.slug)}`}>
                  {item.title}
                </Link>
              </h2>
              <p>{item.excerpt}</p>
              <a
                className="product-buy-link"
                href={item.purchaseUrl || shop.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ManagedText pageKey="products" locale="fr" field="text-9">
                  Voir sur Chariow ↗
                </ManagedText>
              </a>
            </article>
          ))}
        </section>
      ) : (
        <div className={styles.empty}>
          <h2>
            {configured
              ? "Sélection bientôt disponible"
              : "Catalogue en préparation"}
          </h2>
          <p>
            Les produits de {shop.name} apparaîtront ici une fois ajoutés depuis
            le backoffice.
          </p>
          <a
            className="product-buy-link"
            href={shop.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ManagedText pageKey="products" locale="fr" field="text-10">
              Découvrir la boutique Chariow ↗
            </ManagedText>
          </a>
        </div>
      )}
      <ManagedPageContent pageKey="products" locale="fr" />
    </main>
  );
}

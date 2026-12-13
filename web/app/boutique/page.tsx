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

const shops = [
  {
    name: "Le Studio Viral",
    mark: "LSV",
    label: "CRÉATION · DESIGN · NUMÉRIQUE",
    description:
      "Les créations et ressources numériques du Studio Viral, entre idées, technologie et univers créatif.",
    url: "https://rxorzera.mychariow.shop",
    number: "01",
  },
  {
    name: "Academi Digital",
    mark: "AD",
    label: "APPRENTISSAGE · COMPÉTENCES",
    description:
      "Des ressources digitales pour apprendre, progresser et développer de nouvelles compétences.",
    url: "https://blgbiwds.mychariow.shop",
    number: "02",
  },
];

export default async function ShopPage() {
  const settings = await getSitePage("shop", "fr");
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
          href="/"
          pageKey="shop"
          locale="fr"
          field="link-1"
        >
          <ManagedText pageKey="shop" locale="fr" field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href="/"
          pageKey="shop"
          locale="fr"
          field="link-2"
        >
          <ManagedText pageKey="shop" locale="fr" field="text-2">
            ← Accueil
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={`${styles.intro} product-intro`}>
        <h1>
          <PageTitle pageKey="shop" locale="fr">
            La Boutique
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="shop" locale="fr">
            Deux écosystèmes exclusifs conçus pour accélérer votre évolution.
          </PageIntro>
        </p>
      </section>
      <section
        className={`${styles.shopGrid} creator-shop-grid`}
        aria-label="Boutiques Chariow"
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
              href={`/produits?boutique=${shop.number === "01" ? "lsv" : "academi-digital"}`}
            >
              Explorer la sélection <span aria-hidden="true">↗</span>
            </Link>
            <a
              className="creator-shop-card__direct"
              href={shop.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ManagedText pageKey="shop" locale="fr" field="text-3">
                Ouvrir la boutique Chariow ↗
              </ManagedText>
            </a>
            <span className="creator-shop-card__host">
              BOUTIQUE OFFICIELLE · CHARIOW
            </span>
          </article>
        ))}
      </section>
      <aside className={styles.shopCommunity}>
        <h2>
          <ManagedText pageKey="shop" locale="fr" field="text-4">
            Suivre les nouvelles du studio
          </ManagedText>
        </h2>
        <p>
          <ManagedText pageKey="shop" locale="fr" field="text-5">
            Le canal officiel de la communauté est sur WhatsApp.
          </ManagedText>
        </p>
        <ManagedAnchor
          href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f"
          target="_blank"
          rel="noopener noreferrer"
          pageKey="shop"
          locale="fr"
          field="link-3"
        >
          <ManagedText pageKey="shop" locale="fr" field="text-6">
            Rejoindre le canal WhatsApp ↗
          </ManagedText>
        </ManagedAnchor>
      </aside>
      <ManagedPageContent pageKey="shop" locale="fr" />
    </main>
  );
}

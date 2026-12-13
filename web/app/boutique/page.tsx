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

export default function ShopPage() {
  return (
    <main className={`${styles.page} creator-shops-page`}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          LE STUDIO VIRAL
        </Link>
        <Link className={styles.back} href="/">
          ← Accueil
        </Link>
      </header>
      <section className={`${styles.intro} product-intro`}>
        <p className={styles.eyebrow}>LA SÉLECTION DU STUDIO</p>
        <h1>La Boutique</h1>
        <p>Deux écosystèmes exclusifs conçus pour accélérer votre évolution.</p>
      </section>
      <section
        className={`${styles.shopGrid} creator-shop-grid`}
        aria-label="Boutiques Chariow"
      >
        {shops.map((shop) => (
          <article
            className={`${styles.shopCard} creator-shop-card creator-shop-card--feature`}
            key={shop.number}
            data-shop={shop.number}
          >
            <p className={styles.eyebrow}>BOUTIQUE · {shop.number}</p>
            <span
              className="creator-shop-card__seal creator-shop-card__art creator-shop-card__art-image creator-shop-card__art-mockup"
              aria-hidden="true"
            >
              {shop.mark}
            </span>
            <p className="creator-shop-card__label">{shop.label}</p>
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
              Ouvrir la boutique Chariow ↗
            </a>
            <span className="creator-shop-card__host">
              BOUTIQUE OFFICIELLE · CHARIOW
            </span>
          </article>
        ))}
      </section>
      <aside className={styles.shopCommunity}>
        <h2>Suivre les nouvelles du studio</h2>
        <p>Le canal officiel de la communauté est sur WhatsApp.</p>
        <a
          href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f"
          target="_blank"
          rel="noopener noreferrer"
        >
          Rejoindre le canal WhatsApp ↗
        </a>
      </aside>
    </main>
  );
}

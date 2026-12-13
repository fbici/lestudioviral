import Link from "next/link";
import type { Product } from "../features/offers/repository";
import { Icon } from "./ui/icon";
import { MarkdownContent } from "./markdown-content";
const availability = {
  available: "Disponible",
  coming_soon: "Bientôt disponible",
  unavailable: "Indisponible",
  discontinued: "Retiré",
};
const stores = {
  lsv: { name: "Le Studio Viral", url: "https://rxorzera.mychariow.shop" },
  "academi-digital": {
    name: "Academi Digital",
    url: "https://blgbiwds.mychariow.shop",
  },
};
export function ProductDetail({ product }: { product: Product }) {
  let price: string | null = null;
  if (product.price) {
    try {
      price = new Intl.NumberFormat("fr-FR", {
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
      <nav className="public-breadcrumb" aria-label="Fil d’Ariane">
        <Link href="/boutique">La Boutique</Link>
        <span>/</span>
        <Link href={`/produits?boutique=${product.storeKey}`}>
          {store.name}
        </Link>
        <span>/</span>
        <span>{product.title}</span>
      </nav>
      <section className="public-product-hero">
        <div className="public-product-visual">
          {product.coverImageUrl ? (
            <img
              src={product.coverImageUrl}
              alt={`Présentation de ${product.title}`}
            />
          ) : (
            <div>
              <Icon name="book" width="90" height="90" />
              <span>{store.name}</span>
            </div>
          )}
        </div>
        <div className="public-product-copy">
          <p className="lux-eyebrow">LA SÉLECTION / {store.name}</p>
          <h1>{product.title}</h1>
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
              href={purchase}
              className="lux-button"
              target="_blank"
              rel="noreferrer"
            >
              {product.purchaseUrl
                ? "Découvrir ce produit sur Chariow"
                : "Visiter la boutique officielle"}{" "}
              ↗
            </a>
          ) : (
            <Link className="lux-button lux-button--outline" href="/contact">
              Être accompagné dans mon choix ↗
            </Link>
          )}
          <p className="public-purchase-note">
            <Icon name="shield" width="15" height="15" />
            Commande et livraison gérées par la boutique officielle.
          </p>
          <Link
            className="public-return"
            href={`/produits?boutique=${product.storeKey}`}
          >
            ← Explorer la sélection
          </Link>
        </div>
      </section>
      <div className="public-product-sections">
        {product.description && (
          <section>
            <p className="lux-eyebrow">CONÇU POUR VOUS ACCOMPAGNER</p>
            <h2>À propos de ce produit</h2>
            <MarkdownContent text={product.description} />
          </section>
        )}
        {product.features.length > 0 && (
          <section>
            <h2>À l’intérieur</h2>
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
              <h2>Pour qui ?</h2>
              <p>{product.targetAudience}</p>
            </div>
          </section>
        )}
        {product.faq.length > 0 && (
          <section className="public-product-faq">
            <h2>Vos questions, nos réponses.</h2>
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
          <p className="lux-eyebrow">UNE QUESTION AVANT DE VOUS LANCER ?</p>
          <h2>Le studio est à votre écoute.</h2>
          <Link href="/contact" className="lux-button lux-button--outline">
            Échangeons ↗
          </Link>
        </section>
      </div>
    </main>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "../../../features/offers/repository";
import { Icon } from "../../../components/ui/icon";
import styles from "../../../features/catalog/catalog.module.css";

type Props = { params: Promise<{ slug: string }> };
const availability = { available: "Disponible", coming_soon: "Bientôt disponible", unavailable: "Indisponible", discontinued: "Retiré" } as const;
const stores = {
  lsv: { name: "Le Studio Viral", url: "https://rxorzera.mychariow.shop" },
  "academi-digital": { name: "Academi Digital", url: "https://blgbiwds.mychariow.shop" },
} as const;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug, "fr");
  return product ? { title: `${product.title} — Le Studio Viral`, description: product.excerpt || product.description || undefined } : { title: "Produit introuvable — Le Studio Viral" };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug, "fr");
  if (!product) notFound();
  const price = product.price ? new Intl.NumberFormat("fr-FR", { style: "currency", currency: product.price.currency }).format(product.price.amount) : null;
  const store = stores[product.storeKey];
  const purchaseUrl = product.purchaseUrl || store.url;

  return <main className={`${styles.page} productDetailPage`}>
    <section className="product-detail-hero">
      <div className="product-detail-visual">
        {product.coverImageUrl ? <img src={product.coverImageUrl} alt={`Visuel de ${product.title}`} /> : <div className="product-detail-visual__empty"><span>{product.storeKey === "lsv" ? "LSV" : "AD"}</span><small>VISUEL DU PRODUIT À FOURNIR</small></div>}
      </div>
      <div className="product-detail-copy">
        <p className={styles.eyebrow}>PRODUIT NUMÉRIQUE / {availability[product.availability].toUpperCase()}</p>
        <h1>{product.title}</h1>
        {price && <p className="product-detail-price">{price}</p>}
        {product.excerpt && <p className="product-detail-lead">{product.excerpt}</p>}
        {product.availability === "available" ? <a className="product-shop-cta" href={purchaseUrl} rel="noreferrer" target="_blank">{product.purchaseUrl ? "Acheter le produit" : "Visiter la boutique officielle"} <span aria-hidden="true">↗</span></a> : <p className="product-availability">{availability[product.availability]}</p>}
        <Link className="product-detail-back" href={`/produits?boutique=${product.storeKey}`}>← Retour à {store.name}</Link>
      </div>
    </section>
    <article className={`${styles.detail} product-detail-content`}>
      {product.description && <section className={`${styles.detailSection} product-detail-section`}><p className={styles.eyebrow}>APERÇU</p><h2>À propos de ce produit</h2><p>{product.description}</p></section>}
      {product.features.length > 0 && <section className={`${styles.detailSection} product-detail-section`}><h2>Ce que vous trouverez</h2><ul className="product-feature-list">{product.features.map((feature) => <li key={feature}><Icon name="check" width="18" height="18" />{feature}</li>)}</ul></section>}
      {product.targetAudience && <section className={`${styles.detailSection} product-detail-section`}><h2>Pour qui ?</h2><p>{product.targetAudience}</p></section>}
      {product.faq.length > 0 && <section className={`${styles.detailSection} product-detail-section`}><h2>Questions fréquentes</h2><div className="product-faq">{product.faq.map((entry) => <details key={entry.question}><summary>{entry.question}</summary><p>{entry.answer}</p></details>)}</div></section>}
      <section className="product-detail-final"><div><p className={styles.eyebrow}>BOUTIQUE OFFICIELLE · {store.name}</p><h2>{product.availability === "available" ? "Prêt à découvrir ce produit ?" : "Découvrir la boutique officielle"}</h2></div>{product.availability === "available" ? <a className="product-shop-cta" href={purchaseUrl} rel="noreferrer" target="_blank">Continuer sur Chariow <span aria-hidden="true">↗</span></a> : <Link className="hero__secondary" href={`/produits?boutique=${product.storeKey}`}>Parcourir la boutique</Link>}</section>
    </article>
  </main>;
}

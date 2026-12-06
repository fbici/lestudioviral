import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "../../../features/offers/repository";
import styles from "../../../features/catalog/catalog.module.css";

type Props = { params: Promise<{ slug: string }> };
const availability = { available: "Disponible", coming_soon: "Bientôt disponible", unavailable: "Indisponible", discontinued: "Retiré" } as const;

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
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/produits">← Tous les produits</Link></header>
    <article className={styles.detail}><p className={styles.eyebrow}>PRODUIT NUMÉRIQUE / {availability[product.availability].toUpperCase()}</p><h1>{product.title}</h1>{product.excerpt && <p className={styles.detailLead}>{product.excerpt}</p>}
      {product.description && <section className={styles.detailSection}><h2>Présentation</h2><p>{product.description}</p></section>}
      {product.features.length > 0 && <section className={styles.detailSection}><h2>Fonctionnalités &amp; avantages</h2><ul>{product.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>}
      <section className={styles.detailSection}><h2>Disponibilité</h2><p>{availability[product.availability]}{price ? ` · ${price}` : ""}</p>{product.purchaseUrl && product.availability === "available" && <a className={styles.button} href={product.purchaseUrl} rel="noreferrer" target="_blank">Accéder au produit ↗</a>}</section>
      {product.faq.length > 0 && <section className={styles.detailSection}><h2>Questions fréquentes</h2>{product.faq.map((entry) => <details key={entry.question}><summary>{entry.question}</summary><p>{entry.answer}</p></details>)}</section>}
    </article>
  </main>;
}

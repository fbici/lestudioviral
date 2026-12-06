import Link from "next/link";
import { listProducts } from "../../features/offers/repository";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Boutique — Le Studio Viral", description: "Guides, éditions et ressources numériques publiés par Le Studio Viral." };

export default async function ShopPage() {
  const { configured, items } = await listProducts("fr");
  const resources = items.filter((item) => ["digital_resource", "ebook", "course", "edition"].includes(item.productType));
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>GUIDES · ÉDITIONS · RESSOURCES</p><h1>La boutique.</h1><p>Des ressources numériques disponibles à l’achat via les liens de vente configurés pour chaque produit. Aucun paiement n’est traité sur ce site.</p></section>
    {resources.length ? <section className={styles.shopGrid} aria-label="Ressources numériques">{resources.map((item) => <article className={styles.shopCard} key={item.id}><p className={styles.eyebrow}>{item.availability === "available" ? "DISPONIBLE" : item.availability === "coming_soon" ? "BIENTÔT" : "NON DISPONIBLE"}</p><h2>{item.title}</h2>{item.excerpt && <p>{item.excerpt}</p>}{item.price && <p className={styles.shopPrice}>{new Intl.NumberFormat("fr-FR", { style: "currency", currency: item.price.currency }).format(item.price.amount)}</p>}<Link href={`/produits/${encodeURIComponent(item.slug)}`}>Détails du produit ↗</Link>{item.purchaseUrl && item.availability === "available" && <a href={item.purchaseUrl} target="_blank" rel="noreferrer">Acheter via le lien officiel ↗</a>}</article>)}</section> : <div className={styles.empty}><h2>{configured ? "Aucune ressource en vente" : "Boutique en préparation"}</h2><p>Les ressources apparaîtront lorsqu’elles auront été vérifiées et publiées avec leurs conditions de vente.</p></div>}
    <aside className={styles.shopCommunity}><h2>Suivre les nouvelles du studio</h2><p>Le canal officiel de la communauté est sur WhatsApp.</p><a href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f" target="_blank" rel="noreferrer">Rejoindre le canal WhatsApp ↗</a></aside>
  </main>;
}

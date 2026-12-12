import Link from "next/link";
import { listProducts } from "../../features/offers/repository";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Produits — Le Studio Viral", description: "Les produits numériques publiés par Le Studio Viral." };
const availability = { available: "Disponible", coming_soon: "Bientôt disponible", unavailable: "Indisponible", discontinued: "Retiré" } as const;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ boutique?: string }> }) {
  const query = await searchParams;
  const store = query.boutique === "academi-digital" ? "academi-digital" : "lsv";
  const { configured, items } = await listProducts("fr");
  const filteredItems = items.filter((item) => item.storeKey === store);
  const shop = store === "lsv" ? { name: "Le Studio Viral", url: "https://rxorzera.mychariow.shop", mark: "LSV", intro: "Créations numériques pensées par Le Studio Viral." } : { name: "Academi Digital", url: "https://blgbiwds.mychariow.shop", mark: "AD", intro: "Ressources et produits pour apprendre et progresser." };
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><nav className="product-header-nav"><Link href="/">Accueil</Link><Link href="/boutique">Les boutiques</Link><Link href="/contact">Contact</Link></nav><Link className={styles.back} href="/boutique">← Les boutiques</Link></header>
    <section className={`${styles.intro} product-intro`}><p className={styles.eyebrow}>BOUTIQUE OFFICIELLE · {shop.mark}</p><h1>{shop.name}</h1><p>{shop.intro} Découvre la sélection ici, puis commande directement auprès de la boutique officielle.</p><a className="product-shop-cta" href={shop.url} target="_blank" rel="noopener noreferrer">Visiter la boutique Chariow ↗</a></section>
    <nav className="product-store-switch" aria-label="Choisir une boutique"><Link aria-current={store === "lsv" ? "page" : undefined} href="/produits?boutique=lsv">Le Studio Viral</Link><Link aria-current={store === "academi-digital" ? "page" : undefined} href="/produits?boutique=academi-digital">Academi Digital</Link></nav>
    {filteredItems.length ? <section className={`${styles.results} product-cards`} aria-label={`Produits ${shop.name}`}>{filteredItems.map((item) => <article className="product-showcase-card" key={item.id}><Link className="product-showcase-card__image" href={`/produits/${encodeURIComponent(item.slug)}`}>{item.coverImageUrl ? <img src={item.coverImageUrl} alt={`Couverture de ${item.title}`} /> : <span aria-hidden="true">{shop.mark}</span>}</Link><div className={styles.cardMeta}><span>{availability[item.availability]}</span>{item.price && <span>{new Intl.NumberFormat("fr-FR", { style: "currency", currency: item.price.currency }).format(item.price.amount)}</span>}</div><h2><Link href={`/produits/${encodeURIComponent(item.slug)}`}>{item.title}</Link></h2><p>{item.excerpt}</p><a className="product-buy-link" href={item.purchaseUrl || shop.url} target="_blank" rel="noopener noreferrer">Voir sur Chariow ↗</a></article>)}</section> : <div className={styles.empty}><h2>{configured ? "Sélection bientôt disponible" : "Catalogue en préparation"}</h2><p>Les produits de {shop.name} apparaîtront ici une fois ajoutés depuis le backoffice.</p><a className="product-buy-link" href={shop.url} target="_blank" rel="noopener noreferrer">Découvrir la boutique Chariow ↗</a></div>}
  </main>;
}

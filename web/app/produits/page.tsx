import Link from "next/link";
import { listProducts } from "../../features/offers/repository";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Produits — Le Studio Viral", description: "Les produits numériques publiés par Le Studio Viral." };
const availability = { available: "Disponible", coming_soon: "Bientôt disponible", unavailable: "Indisponible", discontinued: "Retiré" } as const;

export default async function ProductsPage() {
  const { configured, items } = await listProducts("fr");
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>OUTILS · RESSOURCES · PLATEFORMES</p><h1>Nos produits.</h1><p>Des solutions et ressources numériques présentées avec leur disponibilité et leurs informations commerciales vérifiées.</p></section>
    {items.length ? <section className={styles.results} aria-label="Produits">{items.map((item) => <Link className={styles.card} href={`/produits/${encodeURIComponent(item.slug)}`} key={item.id}><div className={styles.cardMeta}><span>{availability[item.availability]}</span>{item.price && <span>{new Intl.NumberFormat("fr-FR", { style: "currency", currency: item.price.currency }).format(item.price.amount)}</span>}</div><h2>{item.title}</h2><p>{item.excerpt}</p><span className={styles.tags}><span className={styles.tag}>Voir la fiche ↗</span></span></Link>)}</section> : <div className={styles.empty}><h2>{configured ? "Aucun produit publié" : "Catalogue en préparation"}</h2><p>Les produits apparaîtront ici après vérification de leur présentation, prix et disponibilité.</p></div>}
  </main>;
}

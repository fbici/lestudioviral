import Link from "next/link";
import { notFound } from "next/navigation";
import { getExpertise } from "../../../features/offers/repository";
import styles from "../../../features/catalog/catalog.module.css";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await getExpertise(slug, "fr");
  return item ? { title: item.seoTitle || `${item.title} — Le Studio Viral`, description: item.seoDescription || item.description || undefined } : { title: "Expertise introuvable — Le Studio Viral" };
}

export default async function ExpertiseDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getExpertise(slug, "fr");
  if (!item) notFound();
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/expertises">← Toutes les expertises</Link></header>
    <article className={styles.detail}><p className={styles.eyebrow}>EXPERTISE{item.featured ? " / À LA UNE" : ""}</p><h1>{item.title}</h1>{item.description && <p className={styles.detailLead}>{item.description}</p>}{item.benefits.length > 0 && <section className={styles.detailSection}><h2>Ce que comprend cette expertise</h2><ul>{item.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul></section>}<nav className={styles.detailLinks} aria-label="Contact et catalogue"><Link href="/projets">Voir les projets</Link><Link href="/contact">Parler au studio</Link></nav></article>
  </main>;
}

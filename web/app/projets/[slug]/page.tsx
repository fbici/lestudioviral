import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalogItem } from "../../../features/catalog/repository";
import styles from "../../../features/catalog/catalog.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await getCatalogItem(slug, "fr");
  if (!item) return { title: "Projet introuvable — Le Studio Viral" };
  return {
    title: item.translation.seo_title || `${item.translation.title} — Le Studio Viral`,
    description: item.translation.seo_description || item.translation.excerpt || undefined,
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getCatalogItem(slug, "fr");
  if (!item) notFound();

  const t = item.translation;
  return (
    <main className={styles.page}>
      <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/projets">← Tous les projets</Link></header>
      <article className={styles.detail}>
        <p className={styles.eyebrow}>{item.item_type.toUpperCase()}{item.featured ? " / À LA UNE" : ""}</p>
        <h1>{t.title}</h1>
        {t.excerpt && <p className={styles.detailLead}>{t.excerpt}</p>}
        {item.categories.length > 0 && <div className={styles.tags}>{item.categories.map((category) => <span className={styles.tag} key={category.id}>{category.name}</span>)}</div>}
        {t.description && <section className={styles.detailSection}><h2>Présentation</h2><p>{t.description}</p></section>}
        {t.objectives && <section className={styles.detailSection}><h2>Objectifs</h2><p>{t.objectives}</p></section>}
        {t.problem_statement && <section className={styles.detailSection}><h2>Contexte &amp; problématique</h2><p>{t.problem_statement}</p></section>}
        {t.solution && <section className={styles.detailSection}><h2>La solution</h2><p>{t.solution}</p></section>}
        {t.features.length > 0 && <section className={styles.detailSection}><h2>Fonctionnalités</h2><ul>{t.features.map((feature, index) => <li key={`${index}-${feature}`}>{feature}</li>)}</ul></section>}
        {item.technologies.length > 0 && <section className={styles.detailSection}><h2>Technologies</h2><div className={styles.tags}>{item.technologies.map((technology) => <span className={styles.tag} key={technology.id}>{technology.name}</span>)}</div></section>}
        {t.target_audience && <section className={styles.detailSection}><h2>Public concerné</h2><p>{t.target_audience}</p></section>}
        {item.links.length > 0 && <nav className={styles.detailLinks} aria-label="Liens du projet">{item.links.map((link) => <a key={link.id} href={link.url} rel="noreferrer" target="_blank">{link.label} ↗</a>)}</nav>}
      </article>
    </main>
  );
}

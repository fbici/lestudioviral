import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalogItem, listCatalog } from "../../../features/catalog/repository";
import styles from "../../../features/catalog/catalog.module.css";

type Props = { params: Promise<{ slug: string }> };
const progressLabels = { unspecified: "Non précisé", planned: "Prévu", in_progress: "En cours", paused: "En pause", completed: "Terminé" } as const;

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
  const relatedResult = await listCatalog({ locale: "fr", type: item.item_type, pageSize: 4 });
  const related = relatedResult.items.filter((entry) => entry.id !== item.id).slice(0, 3);
  const t = item.translation;
  const cover = item.media.find((media) => media.role === "cover" || media.role === "gallery");
  const gallery = item.media.filter((media) => media.role === "gallery" && media.url !== cover?.url);

  return <main className={`${styles.page} project-case-page`}>
    <section className="project-case-hero">
      {cover && <img className="project-case-hero__image" src={cover.url} alt={cover.alt} />}
      <div className="project-case-hero__overlay" />
      <div className="project-case-hero__copy">
        <p className={styles.eyebrow}>{item.item_type.toUpperCase()}{item.featured ? " / À LA UNE" : ""}</p>
        <h1>{t.title}</h1>
        {t.excerpt && <p>{t.excerpt}</p>}
        {item.categories.length > 0 && <div className="project-case-tags">{item.categories.map((category) => <span key={category.id}>{category.name}</span>)}</div>}
      </div>
    </section>
    <div className="project-detail-layout section-wrap">
      <article className="project-case-content">
        {t.description && <section className={`${styles.detailSection} project-case-section`}><p className={styles.eyebrow}>LE PROJET</p><h2>Présentation</h2><p>{t.description}</p></section>}
        {t.problem_statement && <section className={`${styles.detailSection} project-case-section`}><h2>Contexte &amp; problématique</h2><p>{t.problem_statement}</p></section>}
        {t.objectives && <section className={`${styles.detailSection} project-case-section`}><h2>Objectifs</h2><p>{t.objectives}</p></section>}
        {t.solution && <section className={`${styles.detailSection} project-case-section`}><h2>La solution</h2><p>{t.solution}</p></section>}
        {t.features.length > 0 && <section className={`${styles.detailSection} project-case-section`}><h2>Fonctionnalités</h2><ul>{t.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>}
        {t.target_audience && <section className={`${styles.detailSection} project-case-section`}><h2>Public concerné</h2><p>{t.target_audience}</p></section>}
        {gallery.length > 0 && <section className={`${styles.detailSection} project-case-section`}><h2>Galerie</h2><div className="project-case-gallery">{gallery.map((media) => <figure key={media.url}><img src={media.url} alt={media.alt} loading="lazy" />{media.caption && <figcaption>{media.caption}</figcaption>}</figure>)}</div></section>}
        {item.links.length > 0 && <nav className={styles.detailLinks} aria-label="Liens du projet">{item.links.map((link) => <a key={link.id} href={link.url} rel="noreferrer" target="_blank">{link.label} ↗</a>)}</nav>}
      </article>
      <aside className="project-facts" aria-label="Informations du projet">
        <p className={styles.eyebrow}>EN BREF</p>
        <dl><div><dt>Avancement</dt><dd>{progressLabels[item.progress_status]}</dd></div>
          {item.start_date && <div><dt>Début</dt><dd>{new Date(`${item.start_date}T00:00:00`).toLocaleDateString("fr-FR", { year: "numeric", month: "long" })}</dd></div>}
          {item.completion_date && <div><dt>Livraison</dt><dd>{new Date(`${item.completion_date}T00:00:00`).toLocaleDateString("fr-FR", { year: "numeric", month: "long" })}</dd></div>}
        </dl>
        {item.technologies.length > 0 && <div><span className="project-facts__label">TECHNOLOGIES</span><div className="project-case-tags">{item.technologies.map((technology) => <span key={technology.id}>{technology.name}</span>)}</div></div>}
        <Link className="text-link" href="/contact">Parler d’un projet <span aria-hidden="true">↗</span></Link>
      </aside>
    </div>
    {related.length > 0 && <section className="related-projects section-wrap"><div className="section-kicker"><span>À DÉCOUVRIR</span><Link href="/projets">Tous les projets ↗</Link></div><div className="home-projects">{related.map((entry) => {
      const image = entry.media.find((media) => media.role === "cover" || media.role === "gallery");
      return <Link className="home-project" href={`/projets/${encodeURIComponent(entry.translation.slug)}`} key={entry.id}><span>{entry.item_type.toUpperCase()}</span><div className="home-project__art" aria-hidden="true">{image ? <img src={image.url} alt="" loading="lazy" /> : <><i /><i /><i /></>}</div><h3>{entry.translation.title}</h3><p>{entry.translation.excerpt}</p><b>Voir le projet ↗</b></Link>;
    })}</div></section>}
  </main>;
}

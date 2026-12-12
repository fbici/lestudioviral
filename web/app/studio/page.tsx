import Link from "next/link";
import { listCreative } from "../../features/creative/repository";
import { ClockworkLens } from "../../components/visuals/clockwork-lens";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Studio créatif — Le Studio Viral", description: "Les créations visuelles, vidéos, productions 3D et projets sonores publiés par Le Studio Viral." };

export default async function CreativeStudioPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const params = await searchParams;
  const validType = ["cover", "gallery", "video", "audio", "document"].includes(params.type ?? "") ? params.type : undefined;
  const { configured, items } = await listCreative("fr", validType);
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className="creative-hero"><div className="creative-hero__copy"><p className={styles.eyebrow}>IMAGE · SON · MOUVEMENT</p><h1>Le studio<br /><em>créatif.</em></h1><p>Explorez les créations visuelles, sonores et éditoriales publiées par le studio.</p></div><div className="creative-hero__visual" aria-hidden="true"><ClockworkLens /></div></section>
    <nav className={styles.creativeFilters} aria-label="Filtrer les créations"><Link href="/studio" aria-current={!validType ? "page" : undefined}>Tout</Link><Link href="/studio?type=video" aria-current={validType === "video" ? "page" : undefined}>Vidéo &amp; 3D</Link><Link href="/studio?type=audio" aria-current={validType === "audio" ? "page" : undefined}>Musique &amp; audio</Link><Link href="/studio?type=gallery" aria-current={validType === "gallery" ? "page" : undefined}>Galeries</Link><Link href="/studio?type=document" aria-current={validType === "document" ? "page" : undefined}>Éditions</Link></nav>
    {items.length ? <section className={styles.creativeGallery} aria-label="Créations publiées">{items.map((item) => <article className={styles.creativeCard} key={item.id}><Link href={`/projets/${encodeURIComponent(item.slug)}`} className={styles.creativeCard__title}><span className={styles.eyebrow}>{item.type.toUpperCase()}</span><h2>{item.title}</h2>{item.excerpt && <p>{item.excerpt}</p>}</Link><div className={styles.creativeCard__media}>{item.media.map((media) => media.mimeType.startsWith("video/") ? <video controls preload="metadata" key={media.url} aria-label={media.alt}><source src={media.url} type={media.mimeType} />Votre navigateur ne prend pas en charge la vidéo.</video> : media.mimeType.startsWith("audio/") ? <audio controls preload="none" key={media.url} aria-label={media.alt}><source src={media.url} type={media.mimeType} /></audio> : media.mimeType === "application/pdf" ? <a key={media.url} href={media.url} target="_blank" rel="noreferrer">Ouvrir l’édition ↗</a> : <img key={media.url} src={media.url} alt={media.alt} loading="lazy" />)}</div>{item.media.map((media) => media.caption && <p className={styles.creativeCaption} key={`${media.url}-caption`}>{media.caption}</p>)}</article>)}</section> : <div className={styles.empty}><h2>{configured ? "Aucune création publiée" : "Galerie en préparation"}</h2><p>Les œuvres et productions apparaîtront ici lorsqu’elles auront été publiées dans le catalogue.</p></div>}
  </main>;
}

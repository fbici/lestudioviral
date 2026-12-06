import Link from "next/link";
import { listExpertises } from "../../features/offers/repository";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Expertises — Le Studio Viral", description: "Les domaines d’expertise proposés par Le Studio Viral." };

export default async function ExpertiseIndexPage() {
  const { configured, items } = await listExpertises("fr");
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>CE QUE NOUS SAVONS FAIRE</p><h1>Nos expertises.</h1><p>Les compétences et domaines que le studio choisit de rendre publics.</p></section>
    {items.length ? <section className={styles.results} aria-label="Expertises">{items.map((item) => <Link className={styles.card} href={`/expertises/${encodeURIComponent(item.slug)}`} key={item.id}><div className={styles.cardMeta}><span>Expertise</span>{item.featured && <span>À la une</span>}</div><h2>{item.title}</h2>{item.description && <p>{item.description}</p>}<span className={styles.tags}><span className={styles.tag}>Découvrir ↗</span></span></Link>)}</section> : <div className={styles.empty}><h2>{configured ? "Aucune expertise publiée" : "Catalogue en préparation"}</h2><p>Les expertises apparaîtront ici après rédaction et validation de leur présentation.</p></div>}
  </main>;
}

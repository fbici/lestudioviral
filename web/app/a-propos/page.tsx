import Link from "next/link";
import { getPublicPage } from "../../features/content/repository";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "À propos — Le Studio Viral", description: "Découvrez la démarche du Studio Viral." };

export default async function AboutPage() {
  const page = await getPublicPage("a-propos", "fr");
  return <main className={styles.page}><header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>LE STUDIO / À PROPOS</p><h1>{page?.title ?? "Une maison pour les idées."}</h1><p>Un studio indépendant à la croisée de la technologie et de la création.</p></section>
    {page ? <div className={styles.detailSection}>{page.sections.map((section, index) => <section key={index}><h2>{typeof section.content.heading === "string" ? section.content.heading : section.type === "hero" ? page.title : ""}</h2>{typeof section.content.body === "string" && <p>{section.content.body}</p>}{typeof section.content.caption === "string" && <p>{section.content.caption}</p>}</section>)}</div> : <section className={styles.empty}><h2>Le portrait détaillé arrive bientôt</h2><p>Cette page sera complétée depuis le contenu du studio dès que la base éditoriale sera configurée.</p></section>}
    <p><Link className={styles.back} href="/contact">Parler de votre projet →</Link></p>
  </main>;
}

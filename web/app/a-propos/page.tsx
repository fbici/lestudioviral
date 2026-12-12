import Link from "next/link";
import { getPublicPage } from "../../features/content/repository";
import { ClockworkLens } from "../../components/visuals/clockwork-lens";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "À propos — Le Studio Viral", description: "Découvrez la démarche du Studio Viral." };

export default async function AboutPage() {
  const page = await getPublicPage("a-propos", "fr");
  const sections = page?.sections.filter((section) => section.type !== "hero") ?? [];

  return (
    <main className={`${styles.page} aboutPage`}>
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero__visual" aria-hidden="true"><ClockworkLens /></div>
        <div className="about-hero__copy">
          <p className={styles.eyebrow}>LE STUDIO / À PROPOS</p>
          <h1 id="about-title">{page?.title ?? "Une maison pour les idées."}</h1>
          <p>Un studio indépendant à la croisée de la technologie et de la création. Nous imaginons des expériences numériques avec intention, du premier échange jusqu’au dernier détail.</p>
          <Link className="text-link" href="/contact">Parler de votre projet <span aria-hidden="true">↗</span></Link>
        </div>
        <span className="about-hero__index" aria-hidden="true">LSV / ABJ</span>
      </section>
      <section className="about-values section-wrap">
        <div className="section-kicker"><span>01 / NOTRE DÉMARCHE</span><span>TECHNOLOGIE UTILE · CRÉATION EXIGEANTE</span></div>
        {sections.length ? <div className="about-values__grid">{sections.map((section, index) => {
          const heading = typeof section.content.heading === "string" ? section.content.heading : "";
          const body = typeof section.content.body === "string" ? section.content.body : "";
          const caption = typeof section.content.caption === "string" ? section.content.caption : "";
          if (!heading && !body && !caption) return null;
          return <article key={index}><span>{String(index + 1).padStart(2, "0")}</span>{heading && <h2>{heading}</h2>}{body && <p>{body}</p>}{caption && <p>{caption}</p>}</article>;
        })}</div> : <div className="about-values__grid">
          <article><span>01</span><h2>Comprendre avant de construire.</h2><p>Chaque projet commence par l’écoute et la compréhension des usages, des contraintes et de l’intention.</p></article>
          <article><span>02</span><h2>Créer avec intention.</h2><p>Le design et la technologie servent un objectif clair : rendre l’expérience plus simple, plus cohérente et plus mémorable.</p></article>
          <article><span>03</span><h2>Soigner chaque détail.</h2><p>Une réalisation exigeante se construit dans la durée, du système visuel à la qualité de l’interface.</p></article>
        </div>}
      </section>
      <section className="about-contact section-wrap">
        <p className={styles.eyebrow}>UNE IDÉE À FAIRE GRANDIR ?</p>
        <h2>Faisons le premier pas.</h2>
        <Link className="manifesto__cta" href="/contact">Démarrer une conversation <span aria-hidden="true">↗</span></Link>
      </section>
    </main>
  );
}

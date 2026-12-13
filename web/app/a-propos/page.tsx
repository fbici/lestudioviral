import Link from "next/link";
import { getPublicPage } from "../../features/content/repository";

export const metadata = {
  title: "À propos — Le Studio Viral",
  description: "Découvrez la vision et les valeurs du Studio Viral.",
};
const values = [
  {
    title: "Excellence",
    body: "Soigner chaque détail, de la première intention à l’expérience finale.",
  },
  {
    title: "Audace",
    body: "Explorer les possibles et créer des expériences qui sortent du cadre.",
  },
  {
    title: "Engagement",
    body: "Écouter, comprendre et construire une relation de confiance.",
  },
];
export default async function AboutPage() {
  const page = await getPublicPage("a-propos", "fr");
  const sections =
    page?.sections.filter((section) => section.type !== "hero") ?? [];
  return (
    <main className="lux-about">
      <section className="lux-about__hero">
        <img src="/images/studio-interior.jpg" alt="" />
        <div>
          <p className="lux-eyebrow">UNE MAISON POUR LES IDÉES</p>
          <h1>{page?.title ?? "Notre vision."}</h1>
        </div>
        <a href="#notre-mission" aria-label="Découvrir notre mission">
          ↓
        </a>
      </section>
      <section className="lux-about__mission" id="notre-mission">
        <article>
          <p className="lux-eyebrow">01 / CE QUI NOUS ANIME</p>
          <h2>Notre mission</h2>
          <p>
            Donner vie aux idées en réunissant création, design et technologie.
            Nous imaginons des expériences numériques utiles, cohérentes et
            mémorables.
          </p>
        </article>
        <span className="lux-ornament" aria-hidden="true">
          ◇
        </span>
        <article>
          <p className="lux-eyebrow">02 / CE QUI NOUS GUIDE</p>
          <h2>L’aspiration</h2>
          <p>
            Un studio indépendant où chaque projet se construit avec intention.
            Comprendre votre vision et lui donner une forme singulière, sans
            compromis sur le détail.
          </p>
        </article>
      </section>
      {sections.length > 0 && (
        <section className="lux-about__editorial">
          {sections.map((section, index) => (
            <article key={index}>
              {typeof section.content.heading === "string" && (
                <h2>{section.content.heading}</h2>
              )}
              {typeof section.content.body === "string" && (
                <p>{section.content.body}</p>
              )}
            </article>
          ))}
        </section>
      )}
      <section className="lux-values">
        <p className="lux-eyebrow">NOTRE SOCLE COMMUN</p>
        <h2>Nos valeurs</h2>
        <div>
          {values.map((value, index) => (
            <article key={value.title}>
              <b>0{index + 1}</b>
              <h3>{value.title}</h3>
              <span aria-hidden="true">── ◇ ──</span>
              <p>{value.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="lux-about__cta">
        <p className="lux-eyebrow">UNE VISION À PARTAGER</p>
        <h2>
          Votre prochaine histoire
          <br />
          s’écrit ici.
        </h2>
        <Link className="lux-button" href="/contact">
          Rencontrons-nous ↗
        </Link>
      </section>
    </main>
  );
}

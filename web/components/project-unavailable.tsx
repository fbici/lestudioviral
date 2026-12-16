import Link from "next/link";
import type { Locale } from "../lib/i18n";
export function ProjectUnavailable({
  title,
  slug,
  locale = "fr",
  development = true,
}: {
  title: string;
  slug: string;
  locale?: Locale;
  development?: boolean;
}) {
  const en = locale === "en",
    index = en ? "/en/projects" : "/projets";
  return (
    <main className="project-unavailable project-unavailable--fullscreen">
      <section className="project-unavailable__frame">
        <div className="project-unavailable__image">
          <img
            src="/images/project-mechanism-repair.jpg"
            alt={
              en
                ? "A shattered gold mechanical gear surrounded by glass fragments"
                : "Un engrenage doré brisé entouré d’éclats de verre"
            }
          />
        </div>
        <div className="project-unavailable__copy">
          <span className="project-phase">
            {en ? "Access not available yet" : "Accès bientôt disponible"}
          </span>
          <h1>
            {development
              ? en
                ? "The gears are still being assembled."
                : "Les rouages prennent encore leur place."
              : en
                ? "The public link is on its way."
                : "Le lien public se prépare."}
          </h1>
          <h2>{title}</h2>
          <p>
            {development
              ? en
                ? "This project is under development. Its website is not operational yet and its public link is not available. You will discover more once it goes live."
                : "Ce projet est en cours de développement. Son site n’est pas encore opérationnel et son lien public n’est pas disponible. Vous en saurez plus lors de sa mise en production."
              : en
                ? "The public link for this project has not been announced yet. Come back soon or contact the studio to learn more."
                : "Le lien public de ce projet n’a pas encore été communiqué. Revenez prochainement ou contactez le studio pour en savoir plus."}
          </p>
          <div className="project-unavailable__actions">
            <Link
              className="lux-button"
              href={`${index}/${encodeURIComponent(slug)}`}
            >
              {en ? "Back to the project" : "Retour au projet"} ↗
            </Link>
            <Link className="lux-button lux-button--outline" href={index}>
              {en ? "All projects" : "Tous les projets"} →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

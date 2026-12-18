import { TechnologyLabel } from "./technology-label";
import { ContentLanguageNote } from "./content-language-note";
import Link from "next/link";
import type { CatalogItem } from "../features/catalog/types";
import { EditorialContent } from "./editorial-content";
import {
  isProjectDevelopment,
  projectAccessPath,
} from "../features/catalog/project-publication";
import { Icon } from "./ui/icon";
import { shortDescription } from "../features/offers/presentation";
const progress = {
  fr: {
    unspecified: "Non précisé",
    planned: "Prévu",
    in_progress: "En développement",
    paused: "En pause",
    completed: "Terminé",
  },
  en: {
    unspecified: "Not specified",
    planned: "Planned",
    in_progress: "In development",
    paused: "Paused",
    completed: "Completed",
  },
};
export function ProjectCase({
  item,
  related = [],
  locale = "fr",
}: {
  item: CatalogItem;
  related?: CatalogItem[];
  locale?: "fr" | "en";
}) {
  const en = locale === "en",
    index = en ? "/en/projects" : "/projets",
    t = item.translation;
  const development = isProjectDevelopment(item);
  const cover = item.media.find(
    (media) =>
      media.mime_type.startsWith("image/") &&
      (media.role === "cover" || media.role === "gallery"),
  );
  const gallery = item.media.filter(
    (media) =>
      media.url !== cover?.url &&
      ["gallery", "video", "audio", "document"].includes(media.role),
  );
  const blocks = [
    { title: en ? "The project" : "Le projet", text: t.description },
    {
      title: en ? "Context & challenge" : "Contexte & problématique",
      text: t.problem_statement,
    },
    { title: en ? "Our objectives" : "Les objectifs", text: t.objectives },
    { title: en ? "The solution" : "La solution", text: t.solution },
    { title: en ? "Who it is for" : "Pour qui ?", text: t.target_audience },
  ].filter((block) => block.text);
  return (
    <main className="public-case-page">
      <section className={`case-cover ${cover ? "has-cover" : ""}`}>
        {cover ? (
          <img className="case-cover__image" src={cover.url} alt={cover.alt} />
        ) : (
          <div className="case-cover__placeholder" aria-hidden="true">
            <Icon name="layers" width="130" height="130" />
          </div>
        )}
        <div className="case-cover__shade" />
        <div className="case-cover__copy">
          <Link className="case-back" href={index}>
            ← {en ? "All projects" : "Tous les projets"}
          </Link>
          <ContentLanguageNote
            locale={locale}
            contentLocale={t.locale}
            detail
          />
          <h1 lang={t.locale}>{t.title}</h1>
          {t.excerpt && <p>{t.excerpt}</p>}
          <div className="case-tags">
            {item.categories.map((category) => (
              <span key={category.id}>{category.name}</span>
            ))}
          </div>
        </div>
      </section>
      <div className="public-case-grid">
        <article className="public-case-body">
          {development && (
            <section className="project-development-notice">
              <span className="project-phase">
                {en ? "In development" : "En développement"}
              </span>
              <h2>
                {en
                  ? "An idea taking shape. More to come."
                  : "Une idée prend forme. La suite se prépare."}
              </h2>
              <p>
                {en
                  ? "This project is currently under development. We are preparing its launch: you will discover its full presentation and features once it goes live."
                  : "Ce projet est actuellement en cours de développement. Nous préparons sa mise en production : vous découvrirez sa présentation complète et ses fonctionnalités lors de son lancement."}
              </p>
              <Link
                className="lux-button lux-button--outline"
                href={projectAccessPath(t.slug, locale)}
              >
                {en ? "Project access" : "Accéder au projet"} ↗
              </Link>
            </section>
          )}
          {!development &&
            blocks.map((block, i) => (
              <section key={block.title}>
                <span className="public-section-number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2>{block.title}</h2>
                <EditorialContent text={block.text!} lang={t.locale} />
              </section>
            ))}
          {!development && t.features.length > 0 && (
            <section>
              <h2>{en ? "Key features" : "Ce qui fait la différence"}</h2>
              <ul className="case-feature-list">
                {t.features.map((feature) => (
                  <li key={feature}>
                    <Icon name="check" width="18" height="18" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {gallery.length > 0 && (
            <section>
              <h2>{en ? "Inside the project" : "Au cœur du projet"}</h2>
              <div className="case-media-gallery">
                {gallery.map((media) => (
                  <figure key={media.url}>
                    {media.mime_type.startsWith("image/") ? (
                      <img src={media.url} alt={media.alt} loading="lazy" />
                    ) : media.mime_type.startsWith("video/") ? (
                      <video
                        controls
                        preload="metadata"
                        src={media.url}
                        aria-label={media.alt}
                      />
                    ) : media.mime_type.startsWith("audio/") ? (
                      <audio
                        controls
                        preload="none"
                        src={media.url}
                        aria-label={media.alt}
                      />
                    ) : (
                      <a href={media.url} target="_blank" rel="noreferrer">
                        {media.alt ||
                          (en ? "Open document" : "Ouvrir le document")}{" "}
                        ↗
                      </a>
                    )}
                    {media.caption && <figcaption>{media.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          )}
        </article>
        <aside className="public-case-facts">
          <dl>
            <div>
              <dt>{en ? "Status" : "Avancement"}</dt>
              <dd>
                <span className="case-status">
                  {progress[locale][item.progress_status]}
                </span>
              </dd>
            </div>
            {item.start_date && (
              <div>
                <dt>{en ? "Started" : "Début"}</dt>
                <dd>
                  {new Date(`${item.start_date}T00:00:00`).toLocaleDateString(
                    en ? "en-GB" : "fr-FR",
                    { year: "numeric", month: "long" },
                  )}
                </dd>
              </div>
            )}
            {item.completion_date && (
              <div>
                <dt>{en ? "Delivered" : "Livraison"}</dt>
                <dd>
                  {new Date(
                    `${item.completion_date}T00:00:00`,
                  ).toLocaleDateString(en ? "en-GB" : "fr-FR", {
                    year: "numeric",
                    month: "long",
                  })}
                </dd>
              </div>
            )}
          </dl>
          {item.technologies.length > 0 && (
            <>
              <h2>{en ? "Technologies" : "Savoir-faire & technologies"}</h2>
              <div className="case-tags">
                {item.technologies.map((tech) => (
                  <span key={tech.id}>
                    <TechnologyLabel technology={tech} />
                  </span>
                ))}
              </div>
            </>
          )}
          <nav
            className="case-external-links"
            aria-label={en ? "Project access" : "Accès au projet"}
          >
            {development || !item.links.length ? (
              <Link
                className="lux-button lux-button--outline"
                href={projectAccessPath(t.slug, locale)}
              >
                {en ? "Project access" : "Accéder au projet"} ↗
              </Link>
            ) : (
              item.links.map((link) => (
                <a
                  className="lux-button lux-button--outline"
                  href={link.url}
                  key={link.id}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label} ↗
                </a>
              ))
            )}
          </nav>
          <Link className="lux-button" href={en ? "/en/contact" : "/contact"}>
            {en ? "Start a conversation" : "Parlons de votre projet"} ↗
          </Link>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="case-related">
          <div className="lux-section-line">
            <h2>{en ? "Other perspectives" : "D’autres perspectives"}</h2>
            <Link href={index}>
              {en ? "All projects" : "Tous les projets"} ↗
            </Link>
          </div>
          <div className="case-related__grid">
            {related.map((entry) => {
              const image =
                entry.media.find(
                  (media) =>
                    media.role === "cover" &&
                    media.mime_type.startsWith("image/"),
                ) ||
                entry.media.find((media) =>
                  media.mime_type.startsWith("image/"),
                );
              return (
                <Link
                  key={entry.id}
                  className="case-related-card"
                  href={`${index}/${encodeURIComponent(entry.translation.slug)}`}
                >
                  <div className="case-related-card__visual">
                    {image ? (
                      <img src={image.url} alt={image.alt} loading="lazy" />
                    ) : (
                      <div className="case-related-placeholder">
                        <Icon name="layers" width="40" height="40" />
                      </div>
                    )}
                    <i className="case-related-card__arrow" aria-hidden="true">
                      ↗
                    </i>
                  </div>
                  <div className="case-related-card__body">
                    <div className="case-related-card__meta">
                      {entry.categories[0] && (
                        <span>{entry.categories[0].name}</span>
                      )}
                      {entry.progress_status !== "unspecified" && (
                        <span className="case-related-card__status">
                          {progress[locale][entry.progress_status]}
                        </span>
                      )}
                    </div>
                    <ContentLanguageNote
                      locale={locale}
                      contentLocale={entry.translation.locale}
                    />
                    <h3 lang={entry.translation.locale}>
                      {entry.translation.title}
                    </h3>
                    {entry.translation.excerpt && (
                      <p lang={entry.translation.locale}>
                        {shortDescription(entry.translation.excerpt, 145)}
                      </p>
                    )}
                    <div className="case-related-card__footer">
                      {en ? "Explore the project" : "Découvrir le projet"}
                      <i aria-hidden="true">↗</i>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}

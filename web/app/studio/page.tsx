import {
  ManagedLink,
  ManagedAnchor,
} from "../../components/managed-page-content";
import {
  ManagedText,
  ManagedImage,
} from "../../components/managed-page-content";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../../components/managed-page-content";
import Link from "next/link";
import { listCreative } from "../../features/creative/repository";
import { ClockworkLens } from "../../components/visuals/clockwork-lens";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = {
  title: "Studio créatif — Le Studio Viral",
  description:
    "Les créations visuelles, vidéos, productions 3D et projets sonores publiés par Le Studio Viral.",
};

export default async function CreativeStudioPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const validType = ["cover", "gallery", "video", "audio", "document"].includes(
    params.type ?? "",
  )
    ? params.type
    : undefined;
  const { configured, items } = await listCreative("fr", validType);
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href="/"
          pageKey="studio"
          locale="fr"
          field="link-1"
        >
          <ManagedText pageKey="studio" locale="fr" field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href="/"
          pageKey="studio"
          locale="fr"
          field="link-2"
        >
          <ManagedText pageKey="studio" locale="fr" field="text-2">
            ← Accueil
          </ManagedText>
        </ManagedLink>
      </header>
      <section className="creative-hero">
        <div className="creative-hero__copy">
          <h1>
            <PageTitle pageKey="studio" locale="fr">
              Le studio <em>créatif.</em>
            </PageTitle>
          </h1>
          <p>
            <PageIntro pageKey="studio" locale="fr">
              Explorez les créations visuelles, sonores et éditoriales publiées
              par le studio.
            </PageIntro>
          </p>
        </div>
        <div className="creative-hero__visual" aria-hidden="true">
          <ClockworkLens />
        </div>
      </section>
      <nav
        className={styles.creativeFilters}
        aria-label="Filtrer les créations"
      >
        <ManagedLink
          href="/studio"
          aria-current={!validType ? "page" : undefined}
          pageKey="studio"
          locale="fr"
          field="link-3"
        >
          <ManagedText pageKey="studio" locale="fr" field="text-3">
            Tout
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          href="/studio?type=video"
          aria-current={validType === "video" ? "page" : undefined}
          pageKey="studio"
          locale="fr"
          field="link-4"
        >
          <ManagedText pageKey="studio" locale="fr" field="text-4">
            Vidéo &amp; 3D
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          href="/studio?type=audio"
          aria-current={validType === "audio" ? "page" : undefined}
          pageKey="studio"
          locale="fr"
          field="link-5"
        >
          <ManagedText pageKey="studio" locale="fr" field="text-5">
            Musique &amp; audio
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          href="/studio?type=gallery"
          aria-current={validType === "gallery" ? "page" : undefined}
          pageKey="studio"
          locale="fr"
          field="link-6"
        >
          <ManagedText pageKey="studio" locale="fr" field="text-6">
            Galeries
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          href="/studio?type=document"
          aria-current={validType === "document" ? "page" : undefined}
          pageKey="studio"
          locale="fr"
          field="link-7"
        >
          <ManagedText pageKey="studio" locale="fr" field="text-7">
            Éditions
          </ManagedText>
        </ManagedLink>
      </nav>
      {items.length ? (
        <section
          className={styles.creativeGallery}
          aria-label="Créations publiées"
        >
          {items.map((item) => (
            <article className={styles.creativeCard} key={item.id}>
              <Link
                href={`/projets/${encodeURIComponent(item.slug)}`}
                className={styles.creativeCard__title}
              >
                <span className={styles.eyebrow}>
                  {item.type.toUpperCase()}
                </span>
                <h2>{item.title}</h2>
                {item.excerpt && <p>{item.excerpt}</p>}
              </Link>
              <div className={styles.creativeCard__media}>
                {item.media.map((media) =>
                  media.mimeType.startsWith("video/") ? (
                    <video
                      controls
                      preload="metadata"
                      key={media.url}
                      aria-label={media.alt}
                    >
                      <source src={media.url} type={media.mimeType} />
                      Votre navigateur ne prend pas en charge la vidéo.
                    </video>
                  ) : media.mimeType.startsWith("audio/") ? (
                    <audio
                      controls
                      preload="none"
                      key={media.url}
                      aria-label={media.alt}
                    >
                      <source src={media.url} type={media.mimeType} />
                    </audio>
                  ) : media.mimeType === "application/pdf" ? (
                    <a
                      key={media.url}
                      href={media.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ManagedText pageKey="studio" locale="fr" field="text-8">
                        Ouvrir l’édition ↗
                      </ManagedText>
                    </a>
                  ) : (
                    <img
                      key={media.url}
                      src={media.url}
                      alt={media.alt}
                      loading="lazy"
                    />
                  ),
                )}
              </div>
              {item.media.map(
                (media) =>
                  media.caption && (
                    <p
                      className={styles.creativeCaption}
                      key={`${media.url}-caption`}
                    >
                      {media.caption}
                    </p>
                  ),
              )}
            </article>
          ))}
        </section>
      ) : (
        <div className={styles.empty}>
          <h2>
            {configured ? "Aucune création publiée" : "Galerie en préparation"}
          </h2>
          <p>
            <ManagedText pageKey="studio" locale="fr" field="text-9">
              Les œuvres et productions apparaîtront ici lorsqu’elles auront été
              publiées dans le catalogue.
            </ManagedText>
          </p>
        </div>
      )}
      <ManagedPageContent pageKey="studio" locale="fr" />
    </main>
  );
}

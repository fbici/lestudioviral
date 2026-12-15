import { StudioSignals } from "../../components/studio-signals";
import { ContentLanguageNote } from "../../components/content-language-note";
import { type Locale } from "../../lib/i18n";
import { translator, localizedPath } from "../../lib/i18n";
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
  locale = "fr",
}: {
  searchParams: Promise<{
    type?: string;
  }>;
  locale?: Locale;
}) {
  const t = translator(locale);
  const params = await searchParams;
  const validType = ["cover", "gallery", "video", "audio", "document"].includes(
    params.type ?? "",
  )
    ? params.type
    : undefined;
  const { configured, items } = await listCreative(locale, validType);
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href={localizedPath("/", locale)}
          pageKey="studio"
          locale={locale}
          field="link-1"
        >
          <ManagedText pageKey="studio" locale={locale} field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href={localizedPath("/", locale)}
          pageKey="studio"
          locale={locale}
          field="link-2"
        >
          <ManagedText pageKey="studio" locale={locale} field="text-2">
            {t("← Accueil")}
          </ManagedText>
        </ManagedLink>
      </header>
      <section className="creative-hero">
        <div className="creative-hero__copy">
          <h1>
            <PageTitle pageKey="studio" locale={locale}>
              {t("Le studio")} <em>{t("créatif.")}</em>
            </PageTitle>
          </h1>
          <p>
            <PageIntro pageKey="studio" locale={locale}>
              {t(
                "Explorez les créations visuelles, sonores et éditoriales publiées par le studio.",
              )}
            </PageIntro>
          </p>
          <Link
            href="#studio-creations"
            className="lux-button lux-button--outline"
          >
            {locale === "en"
              ? "Explore the creations ↓"
              : "Explorer les créations ↓"}
          </Link>
        </div>
        <StudioSignals locale={locale} />
        <div className="creative-hero__visual" aria-hidden="true">
          <ClockworkLens locale={locale} />
        </div>
      </section>
      <nav
        id="studio-creations"
        className={styles.creativeFilters}
        aria-label={t("Filtrer les créations")}
      >
        <ManagedLink
          href={localizedPath("/studio", locale)}
          aria-current={!validType ? "page" : undefined}
          pageKey="studio"
          locale={locale}
          field="link-3"
        >
          <ManagedText pageKey="studio" locale={locale} field="text-3">
            {t("Tout")}
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          href={localizedPath("/studio?type=video", locale)}
          aria-current={validType === "video" ? "page" : undefined}
          pageKey="studio"
          locale={locale}
          field="link-4"
        >
          <ManagedText pageKey="studio" locale={locale} field="text-4">
            {t("Vidéo & 3D")}
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          href={localizedPath("/studio?type=audio", locale)}
          aria-current={validType === "audio" ? "page" : undefined}
          pageKey="studio"
          locale={locale}
          field="link-5"
        >
          <ManagedText pageKey="studio" locale={locale} field="text-5">
            {t("Musique & audio")}
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          href={localizedPath("/studio?type=gallery", locale)}
          aria-current={validType === "gallery" ? "page" : undefined}
          pageKey="studio"
          locale={locale}
          field="link-6"
        >
          <ManagedText pageKey="studio" locale={locale} field="text-6">
            {t("Galeries")}
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          href={localizedPath("/studio?type=document", locale)}
          aria-current={validType === "document" ? "page" : undefined}
          pageKey="studio"
          locale={locale}
          field="link-7"
        >
          <ManagedText pageKey="studio" locale={locale} field="text-7">
            {t("Éditions")}
          </ManagedText>
        </ManagedLink>
      </nav>
      {items.length ? (
        <section
          className={styles.creativeGallery}
          aria-label={t("Créations publiées")}
        >
          {items.map((item) => (
            <article className={styles.creativeCard} key={item.id}>
              <Link
                href={localizedPath(
                  `/projets/${encodeURIComponent(item.slug)}`,
                  locale,
                )}
                className={styles.creativeCard__title}
              >
                <span className={styles.eyebrow}>
                  {item.type.toUpperCase()}
                </span>
                <ContentLanguageNote
                  locale={locale}
                  contentLocale={item.contentLocale}
                />
                <h2 lang={item.contentLocale}>{item.title}</h2>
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
                      {t("Votre navigateur ne prend pas en charge la vidéo.")}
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
                      href={localizedPath(media.url, locale)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ManagedText
                        pageKey="studio"
                        locale={locale}
                        field="text-8"
                      >
                        {t("Ouvrir l’édition ↗")}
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
            {configured
              ? t("Aucune création publiée")
              : t("Galerie en préparation")}
          </h2>
          <p>
            <ManagedText pageKey="studio" locale={locale} field="text-9">
              {t(
                "Les œuvres et productions apparaîtront ici lorsqu’elles auront été publiées dans le catalogue.",
              )}
            </ManagedText>
          </p>
        </div>
      )}
      <ManagedPageContent pageKey="studio" locale={locale} />
    </main>
  );
}

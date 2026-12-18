import { StudioHero } from "../../components/studio-hero";
import { CreativeCards } from "../../components/creative-cards";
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
  const validType = [
    "cover",
    "gallery",
    "video",
    "audio",
    "document",
    "motivation",
  ].includes(params.type ?? "")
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
      <StudioHero
        locale={locale}
        title={
          <PageTitle pageKey="studio" locale={locale}>
            {t("Le studio")} <em>{t("créatif.")}</em>
          </PageTitle>
        }
        intro={
          <PageIntro pageKey="studio" locale={locale}>
            {t(
              "Explorez les créations visuelles, sonores et éditoriales publiées par le studio.",
            )}
          </PageIntro>
        }
      />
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
        <Link
          href={localizedPath("/studio?type=motivation", locale)}
          aria-current={validType === "motivation" ? "page" : undefined}
        >
          {locale === "en" ? "Motivational videos" : "Vidéos de motivation"}
        </Link>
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
        <CreativeCards items={items} locale={locale} />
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

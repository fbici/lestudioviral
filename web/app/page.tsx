import { ContentLanguageNote } from "../components/content-language-note";
import { type Locale } from "../lib/i18n";
import { translator, localizedPath } from "../lib/i18n";
import { ManagedLink, ManagedAnchor } from "../components/managed-page-content";
import { ManagedText, ManagedImage } from "../components/managed-page-content";
import { HomeDiscoveries } from "../components/home-discoveries";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../components/managed-page-content";
import Link from "next/link";
import { listCatalog } from "../features/catalog/repository";
import { listExpertises } from "../features/offers/repository";
import { ClockworkLens } from "../components/visuals/clockwork-lens";
import { Icon, type IconName } from "../components/ui/icon";
export default async function Home({
  locale = "fr",
}: {
  locale?: Locale;
} = {}) {
  const t = translator(locale);
  const capabilities: {
    title: string;
    text: string;
    icon: IconName;
  }[] = [
    {
      title: t("Développement sur mesure"),
      text: t("Des expériences numériques pensées pour vos usages."),
      icon: "code",
    },
    {
      title: t("Intelligence artificielle"),
      text: t("La technologie au service de vos idées."),
      icon: "cpu",
    },
    {
      title: t("Applications mobiles"),
      text: t("Des expériences accessibles, partout."),
      icon: "phone",
    },
    {
      title: t("Design & création"),
      text: t("Une identité qui fait la différence."),
      icon: "camera",
    },
    {
      title: t("Expériences immersives"),
      text: t("Donner une autre dimension au réel."),
      icon: "layers",
    },
  ];
  const [projects, expertise] = await Promise.all([
    listCatalog({
      locale: locale,
      type: "project",
      featured: true,
      pageSize: 3,
    }),
    listExpertises(locale),
  ]);
  return (
    <main className="lux-home" id="contenu">
      <section
        className="lux-home__craft"
        aria-label={t("Création et technologie")}
      >
        <div className="lux-home__mechanism">
          <ClockworkLens locale={locale} />
          <span className="lux-caption">
            {t("L’ART DE DONNER VIE AUX IDÉES")}
            <i>LSV — 01</i>
          </span>
        </div>
        <div className="lux-capabilities">
          {capabilities.map((item, index) => (
            <Link
              className={`lux-capability lux-capability--${index}`}
              href={localizedPath(
                expertise.items[index]
                  ? `/expertises/${encodeURIComponent(expertise.items[index].slug)}`
                  : "/expertises",
                locale,
              )}
              key={item.title}
            >
              {expertise.items[index]?.illustrationUrl && (
                <img
                  className="lux-capability__image"
                  src={expertise.items[index].illustrationUrl!}
                  alt={expertise.items[index].illustrationAlt || ""}
                  loading="lazy"
                />
              )}
              <Icon name={item.icon} width="32" height="32" />
              <ContentLanguageNote
                locale={locale}
                contentLocale={expertise.items[index]?.contentLocale}
              />
              <h2>{expertise.items[index]?.title ?? item.title}</h2>
              <p>{expertise.items[index]?.description ?? item.text}</p>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <div className="lux-principles">
          <div>
            <b>01</b>
            <span>
              <ManagedText pageKey="home" field="principle-0" locale={locale}>
                {t("Une vision singulière")}
              </ManagedText>
            </span>
          </div>
          <div>
            <b>02</b>
            <span>
              <ManagedText pageKey="home" field="principle-1" locale={locale}>
                {t("Création & technologie")}
              </ManagedText>
            </span>
          </div>
          <div>
            <b>03</b>
            <span>
              <ManagedText pageKey="home" field="principle-2" locale={locale}>
                {t("Le sens du détail")}
              </ManagedText>
            </span>
          </div>
        </div>
      </section>
      <div className="lux-home__story">
        <section className="lux-home__intro" aria-labelledby="home-title">
          <h1 id="home-title">
            <PageTitle pageKey="home" locale={locale}>
              {t("L’innovation")}
              <br />
              {t("prend vie.")}
            </PageTitle>
          </h1>
          <p>
            <PageIntro pageKey="home" locale={locale}>
              {t(
                "Nous fusionnons art et ingénierie pour transformer vos idées en expériences numériques singulières.",
              )}
            </PageIntro>
          </p>
          <div className="lux-actions">
            <ManagedLink
              className="lux-button"
              href={localizedPath("/projets", locale)}
              pageKey="home"
              locale={locale}
              field="link-1"
            >
              <ManagedText pageKey="home" field="explore-label" locale={locale}>
                {t("Explorer nos projets")}
              </ManagedText>{" "}
              <span>↗</span>
            </ManagedLink>
            <ManagedLink
              className="lux-button lux-button--outline"
              href={localizedPath("/a-propos", locale)}
              pageKey="home"
              locale={locale}
              field="link-2"
            >
              <ManagedText pageKey="home" locale={locale} field="text-1">
                {t("Découvrir le studio")}
              </ManagedText>
            </ManagedLink>
          </div>
        </section>
        <section
          className="lux-home__projects"
          aria-labelledby="selected-projects"
        >
          <div className="lux-section-line">
            <h2 id="selected-projects">
              <ManagedText pageKey="home" locale={locale} field="text-2">
                {t("Une sélection du studio")}
              </ManagedText>
            </h2>
            <ManagedLink
              href={localizedPath("/projets", locale)}
              pageKey="home"
              locale={locale}
              field="link-3"
            >
              <ManagedText pageKey="home" locale={locale} field="text-3">
                {t("Tous les projets ↗")}
              </ManagedText>
            </ManagedLink>
          </div>
          {projects.items.length ? (
            <div className="lux-project-strip">
              {projects.items.map((item) => {
                const cover = item.media.find(
                  (media) => media.role === "cover" || media.role === "gallery",
                );
                return (
                  <Link
                    href={localizedPath(
                      `/projets/${encodeURIComponent(item.translation.slug)}`,
                      locale,
                    )}
                    key={item.id}
                    className="lux-project-card"
                  >
                    {cover ? (
                      <img
                        src={cover.url}
                        alt={cover.alt || ""}
                        loading="lazy"
                      />
                    ) : (
                      <div className="lux-project-card__placeholder">
                        <Icon name="layers" width="48" height="48" />
                      </div>
                    )}
                    <div>
                      <span>
                        {item.categories
                          .map((category) => category.name)
                          .join(" · ") || t("CRÉATION LSV")}
                      </span>
                      <ContentLanguageNote
                        locale={locale}
                        contentLocale={item.translation.locale}
                      />
                      <h3 lang={item.translation.locale}>
                        {item.translation.title}
                      </h3>
                      <p>{item.translation.excerpt}</p>
                      <b>{t("Voir le projet ↗")}</b>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="lux-project-invitation">
              <div>
                <Icon name="layers" width="38" height="38" />

                <h3>
                  <ManagedText pageKey="home" locale={locale} field="text-4">
                    {t("Le prochain chapitre")}
                    <br />
                    {t("commence avec vous.")}
                  </ManagedText>
                </h3>
                <p>
                  <ManagedText pageKey="home" locale={locale} field="text-5">
                    {t(
                      "Nos projets publiés seront présentés ici. En attendant, imaginons le vôtre.",
                    )}
                  </ManagedText>
                </p>
                <ManagedLink
                  href={localizedPath("/contact", locale)}
                  pageKey="home"
                  locale={locale}
                  field="link-4"
                >
                  <ManagedText pageKey="home" locale={locale} field="text-6">
                    {t("Parlons de votre projet ↗")}
                  </ManagedText>
                </ManagedLink>
              </div>
              <div className="lux-monogram" aria-hidden="true">
                <ManagedImage
                  src="/brand/lsv-crest.jpg"
                  alt=""
                  pageKey="home"
                  locale={locale}
                  field="image-7"
                />
              </div>
            </div>
          )}
        </section>
        <section className="lux-home__closing">
          <h2>
            {t("Et si nous créions")}
            <br />
            <em>{t("la suite, ensemble ?")}</em>
          </h2>
          <ManagedLink
            href={localizedPath("/contact", locale)}
            aria-label={t("Parlons de votre projet")}
            pageKey="home"
            locale={locale}
            field="link-5"
          >
            ↗
          </ManagedLink>
        </section>
      </div>
      <HomeDiscoveries locale={locale} />
      <ManagedPageContent pageKey="home" locale={locale} />
    </main>
  );
}

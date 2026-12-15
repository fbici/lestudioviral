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
import styles from "../../features/catalog/catalog.module.css";
export const metadata = {
  title: "Mentions légales — Le Studio Viral",
  robots: {
    index: false,
    follow: true,
  },
};
export default function LegalNoticePage({
  locale = "fr",
}: {
  locale?: Locale;
} = {}) {
  const t = translator(locale);
  return (
    <main className={`${styles.page} legal-page`}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href={localizedPath("/", locale)}
          pageKey="legal"
          locale={locale}
          field="link-1"
        >
          <ManagedText pageKey="legal" locale={locale} field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href={localizedPath("/", locale)}
          pageKey="legal"
          locale={locale}
          field="link-2"
        >
          <ManagedText pageKey="legal" locale={locale} field="text-2">
            {t("← Accueil")}
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={styles.intro}>
        <h1>
          <PageTitle pageKey="legal" locale={locale}>
            {t("Mentions légales")}
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="legal" locale={locale}>
            {t(
              "Informations relatives à l’éditeur, à l’hébergement et aux droits applicables au site.",
            )}
          </PageIntro>
        </p>
      </section>
      <div className="legal-layout">
        <nav
          className="legal-toc"
          aria-label={t("Sommaire des mentions légales")}
        >
          <span>{t("TABLE DES MATIÈRES")}</span>
          <a href={localizedPath("#editeur", locale)}>
            <ManagedText pageKey="legal" locale={locale} field="text-3">
              {t("01. Éditeur du site")}
            </ManagedText>
          </a>
          <a href={localizedPath("#hebergement", locale)}>
            <ManagedText pageKey="legal" locale={locale} field="text-4">
              {t("02. Hébergement")}
            </ManagedText>
          </a>
          <a href={localizedPath("#propriete", locale)}>
            <ManagedText pageKey="legal" locale={locale} field="text-5">
              {t("03. Propriété intellectuelle")}
            </ManagedText>
          </a>
          <a href={localizedPath("#donnees", locale)}>
            <ManagedText pageKey="legal" locale={locale} field="text-6">
              {t("04. Données personnelles")}
            </ManagedText>
          </a>
          <a href={localizedPath("#cookies", locale)}>
            <ManagedText pageKey="legal" locale={locale} field="text-7">
              {t("05. Cookies")}
            </ManagedText>
          </a>
        </nav>
        <article className="legal-content">
          <section id="editeur">
            <span>01</span>
            <h2>
              <ManagedText pageKey="legal" locale={locale} field="text-8">
                {t("Éditeur du site")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="legal" locale={locale} field="text-9">
                {t(
                  "La dénomination légale, l’adresse, les coordonnées de contact et le responsable de publication doivent être renseignés par l’éditeur avant mise en production.",
                )}
              </ManagedText>
            </p>
          </section>
          <section id="hebergement">
            <span>02</span>
            <h2>
              <ManagedText pageKey="legal" locale={locale} field="text-10">
                {t("Hébergement")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="legal" locale={locale} field="text-11">
                {t(
                  "Les informations du prestataire d’hébergement, son adresse et ses coordonnées doivent être complétées avant mise en production.",
                )}
              </ManagedText>
            </p>
          </section>
          <section id="propriete">
            <span>03</span>
            <h2>
              <ManagedText pageKey="legal" locale={locale} field="text-12">
                {t("Propriété intellectuelle")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="legal" locale={locale} field="text-13">
                {t(
                  "Les éléments graphiques, textes, marques, interfaces et contenus publiés sur ce site restent protégés par les droits applicables. Toute reproduction doit faire l’objet d’une autorisation préalable.",
                )}
              </ManagedText>
            </p>
          </section>
          <section id="donnees">
            <span>04</span>
            <h2>
              <ManagedText pageKey="legal" locale={locale} field="text-14">
                {t("Données personnelles")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="legal" locale={locale} field="text-15">
                {t(
                  "Les données transmises via le formulaire de contact sont utilisées pour répondre à une demande. Les informations relatives au responsable du traitement et aux droits des personnes doivent être complétées par l’éditeur.",
                )}
              </ManagedText>
            </p>
          </section>
          <section id="cookies">
            <span>05</span>
            <h2>
              <ManagedText pageKey="legal" locale={locale} field="text-16">
                Cookies
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="legal" locale={locale} field="text-17">
                {t(
                  "Les cookies strictement nécessaires au fonctionnement du site peuvent être utilisés. Les éventuels outils de mesure doivent être présentés et configurés conformément aux obligations applicables.",
                )}
              </ManagedText>
            </p>
          </section>
        </article>
      </div>
      <ManagedPageContent pageKey="legal" locale={locale} />
    </main>
  );
}

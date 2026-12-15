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
  title: "Confidentialité — Le Studio Viral",
  robots: {
    index: false,
    follow: true,
  },
};
export default function PrivacyPage({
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
          pageKey="privacy"
          locale={locale}
          field="link-1"
        >
          <ManagedText pageKey="privacy" locale={locale} field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href={localizedPath("/", locale)}
          pageKey="privacy"
          locale={locale}
          field="link-2"
        >
          <ManagedText pageKey="privacy" locale={locale} field="text-2">
            {t("← Accueil")}
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={styles.intro}>
        <h1>
          <PageTitle pageKey="privacy" locale={locale}>
            {t("Confidentialité")}
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="privacy" locale={locale}>
            {t(
              "Comment les informations transmises via le formulaire de contact sont traitées.",
            )}
          </PageIntro>
        </p>
      </section>
      <div className="legal-layout">
        <nav
          className="legal-toc"
          aria-label={t("Sommaire de la confidentialité")}
        >
          <span>{t("TABLE DES MATIÈRES")}</span>
          <a href={localizedPath("#contact", locale)}>
            <ManagedText pageKey="privacy" locale={locale} field="text-3">
              {t("01. Formulaire de contact")}
            </ManagedText>
          </a>
          <a href={localizedPath("#protection", locale)}>
            <ManagedText pageKey="privacy" locale={locale} field="text-4">
              {t("02. Protection anti-spam")}
            </ManagedText>
          </a>
          <a href={localizedPath("#conservation", locale)}>
            <ManagedText pageKey="privacy" locale={locale} field="text-5">
              {t("03. Conservation")}
            </ManagedText>
          </a>
          <a href={localizedPath("#droits", locale)}>
            <ManagedText pageKey="privacy" locale={locale} field="text-6">
              {t("04. Vos droits")}
            </ManagedText>
          </a>
        </nav>
        <article className="legal-content">
          <section id="contact">
            <span>01</span>
            <h2>
              <ManagedText pageKey="privacy" locale={locale} field="text-7">
                {t("Formulaire de contact")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="privacy" locale={locale} field="text-8">
                {t(
                  "Les informations envoyées sont utilisées pour répondre à une demande. Elles sont enregistrées dans la base de données du studio et accessibles aux personnes autorisées à traiter les demandes.",
                )}
              </ManagedText>
            </p>
          </section>
          <section id="protection">
            <span>02</span>
            <h2>
              <ManagedText pageKey="privacy" locale={locale} field="text-9">
                {t("Protection anti-spam")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="privacy" locale={locale} field="text-10">
                {t(
                  "Le formulaire utilise Cloudflare Turnstile pour limiter les envois automatisés. La vérification est requise pour transmettre le formulaire.",
                )}
              </ManagedText>
            </p>
          </section>
          <section id="conservation">
            <span>03</span>
            <h2>
              <ManagedText pageKey="privacy" locale={locale} field="text-11">
                {t("Conservation")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="privacy" locale={locale} field="text-12">
                {t(
                  "La durée de conservation des demandes doit être définie par l’éditeur avant mise en production. Aucun délai fictif n’est affiché dans cette version.",
                )}
              </ManagedText>
            </p>
          </section>
          <section id="droits">
            <span>04</span>
            <h2>
              <ManagedText pageKey="privacy" locale={locale} field="text-13">
                {t("Vos droits")}
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="privacy" locale={locale} field="text-14">
                {t(
                  "L’identité du responsable du traitement, les coordonnées de contact et la procédure pour exercer vos droits doivent être complétées par l’éditeur.",
                )}
              </ManagedText>
            </p>
          </section>
        </article>
      </div>
      <ManagedPageContent pageKey="privacy" locale={locale} />
    </main>
  );
}

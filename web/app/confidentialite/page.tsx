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
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <main className={`${styles.page} legal-page`}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href="/"
          pageKey="privacy"
          locale="fr"
          field="link-1"
        >
          <ManagedText pageKey="privacy" locale="fr" field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href="/"
          pageKey="privacy"
          locale="fr"
          field="link-2"
        >
          <ManagedText pageKey="privacy" locale="fr" field="text-2">
            ← Accueil
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={styles.intro}>
        <h1>
          <PageTitle pageKey="privacy" locale="fr">
            Confidentialité
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="privacy" locale="fr">
            Comment les informations transmises via le formulaire de contact
            sont traitées.
          </PageIntro>
        </p>
      </section>
      <div className="legal-layout">
        <nav className="legal-toc" aria-label="Sommaire de la confidentialité">
          <span>TABLE DES MATIÈRES</span>
          <a href="#contact">
            <ManagedText pageKey="privacy" locale="fr" field="text-3">
              01. Formulaire de contact
            </ManagedText>
          </a>
          <a href="#protection">
            <ManagedText pageKey="privacy" locale="fr" field="text-4">
              02. Protection anti-spam
            </ManagedText>
          </a>
          <a href="#conservation">
            <ManagedText pageKey="privacy" locale="fr" field="text-5">
              03. Conservation
            </ManagedText>
          </a>
          <a href="#droits">
            <ManagedText pageKey="privacy" locale="fr" field="text-6">
              04. Vos droits
            </ManagedText>
          </a>
        </nav>
        <article className="legal-content">
          <section id="contact">
            <span>01</span>
            <h2>
              <ManagedText pageKey="privacy" locale="fr" field="text-7">
                Formulaire de contact
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="privacy" locale="fr" field="text-8">
                Les informations envoyées sont utilisées pour répondre à une
                demande. Elles sont enregistrées dans la base de données du
                studio et accessibles aux personnes autorisées à traiter les
                demandes.
              </ManagedText>
            </p>
          </section>
          <section id="protection">
            <span>02</span>
            <h2>
              <ManagedText pageKey="privacy" locale="fr" field="text-9">
                Protection anti-spam
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="privacy" locale="fr" field="text-10">
                Le formulaire utilise Cloudflare Turnstile pour limiter les
                envois automatisés. La vérification est requise pour transmettre
                le formulaire.
              </ManagedText>
            </p>
          </section>
          <section id="conservation">
            <span>03</span>
            <h2>
              <ManagedText pageKey="privacy" locale="fr" field="text-11">
                Conservation
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="privacy" locale="fr" field="text-12">
                La durée de conservation des demandes doit être définie par
                l’éditeur avant mise en production. Aucun délai fictif n’est
                affiché dans cette version.
              </ManagedText>
            </p>
          </section>
          <section id="droits">
            <span>04</span>
            <h2>
              <ManagedText pageKey="privacy" locale="fr" field="text-13">
                Vos droits
              </ManagedText>
            </h2>
            <p>
              <ManagedText pageKey="privacy" locale="fr" field="text-14">
                L’identité du responsable du traitement, les coordonnées de
                contact et la procédure pour exercer vos droits doivent être
                complétées par l’éditeur.
              </ManagedText>
            </p>
          </section>
        </article>
      </div>
      <ManagedPageContent pageKey="privacy" locale="fr" />
    </main>
  );
}

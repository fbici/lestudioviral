import { legalCompletion } from "../features/site-content/legal-documents";
import Link from "next/link";
import type { Locale } from "../lib/i18n";
import { ManagedText, ManagedPageContent } from "./managed-page-content";
import {
  legalDocument,
  legalRoutes,
  type LegalKind,
} from "../features/site-content/legal-documents";
import styles from "../features/catalog/catalog.module.css";
export function LegalDocument({
  kind,
  locale = "fr",
}: {
  kind: LegalKind;
  locale?: Locale;
}) {
  const doc = legalDocument(kind, locale),
    en = locale === "en";
  const text = (field: string, value: string) => (
    <ManagedText pageKey={kind} locale={locale} field={`document-${field}`}>
      {value}
    </ManagedText>
  );
  return (
    <main className={`${styles.page} legal-page legal-document`}>
      <section className={styles.intro}>
        <Link className="case-back" href={en ? "/en" : "/"}>
          {en ? "← Home" : "← Accueil"}
        </Link>
        <h1>{text("title", doc.title)}</h1>
        <p>{text("intro", doc.intro)}</p>
        <p className="legal-update">
          {en
            ? "Published version · December 2026"
            : "Version publiée · Décembre 2026"}
        </p>
      </section>
      <div className="legal-layout">
        <nav
          className="legal-toc"
          aria-label={en ? "On this page" : "Sommaire"}
        >
          <span>{en ? "ON THIS PAGE" : "DANS CETTE PAGE"}</span>
          {doc.sections.map((s, i) => (
            <a key={s.id} href={`#${s.id}`}>
              {String(i + 1).padStart(2, "0")}. {s.title}
            </a>
          ))}
        </nav>
        <article className="legal-content">
          {doc.sections.map((s, i) => (
            <section id={s.id} key={s.id}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h2>{text(`${s.id}-title`, s.title)}</h2>
              <p>{text(`${s.id}-body`, s.body)}</p>
            </section>
          ))}
          {kind === "legal" && (
            <aside className="legal-completion">
              {text("completion", legalCompletion[locale])}
            </aside>
          )}
          <nav
            className="legal-links"
            aria-label={en ? "Related policies" : "Documents associés"}
          >
            {(Object.keys(legalRoutes) as LegalKind[])
              .filter((k) => k !== kind)
              .map((k) => (
                <Link key={k} href={legalRoutes[k][en ? 1 : 0]}>
                  {legalDocument(k, locale).title} ↗
                </Link>
              ))}
          </nav>
          <a
            href="mailto:lestudioviral@gmail.com"
            className="lux-button lux-button--outline"
          >
            {en ? "Contact the publisher ↗" : "Contacter l’éditeur ↗"}
          </a>
        </article>
      </div>
      <ManagedPageContent pageKey={kind} locale={locale} />
    </main>
  );
}

import { expertiseIcon } from "../features/offers/icons";
import { ContentLanguageNote } from "./content-language-note";
import { type Locale } from "../lib/i18n";
import { translator, localizedPath } from "../lib/i18n";
import Link from "next/link";
import type { Expertise } from "../features/offers/repository";
import { Icon } from "./ui/icon";
import { MarkdownContent } from "./markdown-content";
export function ExpertiseDetail({
  item,
  locale = "fr",
}: {
  item: Expertise;
  locale?: Locale;
}) {
  const t = translator(locale);
  return (
    <main className="public-expertise-detail">
      <section className="expertise-detail-hero">
        <Link href={localizedPath("/expertises", locale)} className="case-back">
          {t("← Toutes les expertises")}
        </Link>
        <div className="expertise-detail-introduction">
          <div className="expertise-detail-copy">
            <ContentLanguageNote
              locale={locale}
              contentLocale={item.contentLocale}
              detail
            />
            <Icon
              name={expertiseIcon(item.iconName)}
              width="32"
              height="32"
              className="expertise-detail-icon"
            />
            <h1 lang={item.contentLocale}>{item.title}</h1>
            {item.description && <MarkdownContent text={item.description} />}
            <Link
              className="lux-button"
              href={localizedPath("/contact", locale)}
            >
              {t("Parlons de votre projet ↗")}
            </Link>
          </div>
          {item.illustrationUrl ? (
            <img
              className="expertise-detail-illustration"
              src={item.illustrationUrl}
              alt={item.illustrationAlt || ""}
            />
          ) : (
            <Icon
              name={expertiseIcon(item.iconName)}
              width="130"
              height="130"
            />
          )}
        </div>
      </section>
      {item.benefits.length > 0 && (
        <section className="expertise-benefits">
          <h2>{t("Ce que nous construisons avec vous.")}</h2>
          <div>
            {item.benefits.map((benefit, i) => (
              <article key={benefit}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <Icon name="check" width="22" height="22" />
                <p>{benefit}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="public-detail-cta">
        <h2>{t("Donnons forme à votre vision.")}</h2>
        <div className="lux-actions">
          <Link
            href={localizedPath("/projets", locale)}
            className="lux-button lux-button--outline"
          >
            {t("Explorer nos projets")}
          </Link>
          <Link href={localizedPath("/contact", locale)} className="lux-button">
            {t("Rencontrons-nous ↗")}
          </Link>
        </div>
      </section>
    </main>
  );
}

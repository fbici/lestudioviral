import { type Locale } from "../../lib/i18n";
import { translator, localizedPath } from "../../lib/i18n";
import { env } from "../../lib/worker-env";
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
import { ContactForm } from "../../features/contact/contact-form";
export const metadata = {
  title: "Contact — Le Studio Viral",
  description: "Parlons de votre prochain projet créatif ou numérique.",
};
export default function ContactPage({
  locale = "fr",
}: {
  locale?: Locale;
} = {}) {
  const t = translator(locale);
  // Worker runtime binding is authoritative; this public value is safe to pass
  // to the client, unlike TURNSTILE_SECRET_KEY which stays server-side.
  const siteKey = (
    env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    ""
  ).trim();
  return (
    <main className="lux-contact-page">
      <section
        className="lux-contact-layout"
        aria-label={t("Contactez Le Studio Viral")}
      >
        <div className="lux-contact-picture">
          <ManagedImage
            src="/images/studio-interior.jpg"
            alt=""
            pageKey="contact"
            locale={locale}
            field="image-1"
          />
          <div>
            <h1>
              <PageTitle pageKey="contact" locale={locale}>
                {t("L’innovation prend vie.")}
              </PageTitle>
            </h1>
            <ManagedAnchor
              className="lux-whatsapp"
              href={localizedPath(
                "https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f",
                locale,
              )}
              target="_blank"
              rel="noreferrer"
              pageKey="contact"
              locale={locale}
              field="link-1"
            >
              <ManagedText pageKey="contact" locale={locale} field="text-2">
                {t("◉ CANAL WHATSAPP OFFICIEL ↗")}
              </ManagedText>
            </ManagedAnchor>
          </div>
        </div>
        <div className="lux-contact-form">
          <h2>
            <ManagedText pageKey="contact" locale={locale} field="text-3">
              {t("Créons la suite.")}
            </ManagedText>
          </h2>
          <p>
            <PageIntro pageKey="contact" locale={locale}>
              {t(
                "Une idée, une envie, une ambition ? Tout commence par un échange.",
              )}
            </PageIntro>
          </p>
          <ContactForm siteKey={siteKey} locale={locale} />
        </div>
      </section>
      <ManagedPageContent pageKey="contact" locale={locale} />
    </main>
  );
}

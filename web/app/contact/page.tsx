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

export default function ContactPage() {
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
        aria-label="Contactez Le Studio Viral"
      >
        <div className="lux-contact-picture">
          <ManagedImage
            src="/images/studio-interior.jpg"
            alt=""
            pageKey="contact"
            locale="fr"
            field="image-1"
          />
          <div>
            <h1>
              <PageTitle pageKey="contact" locale="fr">
                L’innovation prend vie.
              </PageTitle>
            </h1>
            <ManagedAnchor
              className="lux-whatsapp"
              href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f"
              target="_blank"
              rel="noreferrer"
              pageKey="contact"
              locale="fr"
              field="link-1"
            >
              <ManagedText pageKey="contact" locale="fr" field="text-2">
                ◉ &nbsp; CANAL WHATSAPP OFFICIEL ↗
              </ManagedText>
            </ManagedAnchor>
          </div>
        </div>
        <div className="lux-contact-form">
          <h2>
            <ManagedText pageKey="contact" locale="fr" field="text-3">
              Créons la suite.
            </ManagedText>
          </h2>
          <p>
            <PageIntro pageKey="contact">
              Une idée, une envie, une ambition ? Tout commence par un échange.
            </PageIntro>
          </p>
          <ContactForm siteKey={siteKey} />
        </div>
      </section>
      <ManagedPageContent pageKey="contact" locale="fr" />
    </main>
  );
}

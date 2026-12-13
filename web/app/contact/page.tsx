import { ContactForm } from "../../features/contact/contact-form";

export const metadata = {
  title: "Contact — Le Studio Viral",
  description: "Parlons de votre prochain projet créatif ou numérique.",
};

export default function ContactPage() {
  return (
    <main className="lux-contact-page">
      <section
        className="lux-contact-layout"
        aria-label="Contactez Le Studio Viral"
      >
        <div className="lux-contact-picture">
          <img src="/images/studio-interior.jpg" alt="" />
          <div>
            <p className="lux-eyebrow">LE STUDIO VIRAL</p>
            <h1>
              L’innovation
              <br />
              prend vie.
            </h1>
            <a
              className="lux-whatsapp"
              href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f"
              target="_blank"
              rel="noreferrer"
            >
              ◉ &nbsp; CANAL WHATSAPP OFFICIEL ↗
            </a>
          </div>
        </div>
        <div className="lux-contact-form">
          <p className="lux-eyebrow">PARLONS DE VOTRE PROJET</p>
          <h2>Créons la suite.</h2>
          <p>
            Une idée, une envie, une ambition ? Tout commence par un échange.
          </p>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}

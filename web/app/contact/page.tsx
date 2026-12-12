import Link from "next/link";
import { ContactForm } from "../../features/contact/contact-form";
import { ClockworkLens } from "../../components/visuals/clockwork-lens";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Contact — Le Studio Viral", description: "Parlons de votre prochain projet créatif ou numérique." };

export default function ContactPage() {
  return <main className={`${styles.page} lsv-contact-page`}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><nav aria-label="Navigation"><Link href="/projets">Projets</Link><Link href="/a-propos">Le studio</Link><Link className={styles.back} href="/">Accueil</Link></nav></header>
    <section className={`${styles.contactLayout} lsv-contact-layout`} aria-label="Formulaire de contact">
      <div className="lsv-contact-visual" aria-hidden="true"><ClockworkLens className="lsv-contact-lens" /><span>UNE VISION. UNE HISTOIRE.</span></div>
      <div className="lsv-contact-form-side"><p className={styles.eyebrow}>CONTACT / COLLABORATIONS</p><h1>Créons<br /><em>ensemble.</em></h1><p className="lsv-contact-intro">Parle-nous de ton projet et de la vision que tu veux faire exister.</p><ContactForm /><a className={styles.contactChannel} href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f" target="_blank" rel="noreferrer">Suivre le canal WhatsApp ↗</a></div>
    </section>
  </main>;
}

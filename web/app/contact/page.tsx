import Link from "next/link";
import { ContactForm } from "../../features/contact/contact-form";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Contact — Le Studio Viral", description: "Contactez Le Studio Viral à propos d’un projet, d’un produit ou d’une collaboration." };

export default function ContactPage() {
  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>CONTACT / COLLABORATIONS</p><h1>Parlons<br />de ton idée.</h1><p>Décris-nous ce que tu souhaites construire. Le formulaire enregistre ta demande pour le suivi du studio.</p></section>
    <section className={styles.contactLayout} aria-label="Formulaire de contact">
      <div><p className={styles.eyebrow}>UNE DEMANDE EN TÊTE ?</p><p className={styles.contactAside}>Projet, produit, partenariat ou autre sujet : choisis le type de demande et donne-nous assez de contexte pour comprendre le besoin.</p><a className={styles.contactChannel} href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f" target="_blank" rel="noreferrer">Suivre le canal WhatsApp ↗</a></div>
      <ContactForm />
    </section>
  </main>;
}

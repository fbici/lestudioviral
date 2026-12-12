import Link from "next/link";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Confidentialité — Le Studio Viral", robots: { index: false, follow: true } };

export default function PrivacyPage() {
  return <main className={`${styles.page} legal-page`}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>DONNÉES PERSONNELLES</p><h1>Confidentialité</h1><p>Comment les informations transmises via le formulaire de contact sont traitées.</p></section>
    <div className="legal-layout">
      <nav className="legal-toc" aria-label="Sommaire de la confidentialité"><span>TABLE DES MATIÈRES</span><a href="#contact">01. Formulaire de contact</a><a href="#protection">02. Protection anti-spam</a><a href="#conservation">03. Conservation</a><a href="#droits">04. Vos droits</a></nav>
      <article className="legal-content">
        <section id="contact"><span>01</span><h2>Formulaire de contact</h2><p>Les informations envoyées sont utilisées pour répondre à une demande. Elles sont enregistrées dans la base de données du studio et accessibles aux personnes autorisées à traiter les demandes.</p></section>
        <section id="protection"><span>02</span><h2>Protection anti-spam</h2><p>Le formulaire utilise Cloudflare Turnstile pour limiter les envois automatisés. La vérification est requise pour transmettre le formulaire.</p></section>
        <section id="conservation"><span>03</span><h2>Conservation</h2><p>La durée de conservation des demandes doit être définie par l’éditeur avant mise en production. Aucun délai fictif n’est affiché dans cette version.</p></section>
        <section id="droits"><span>04</span><h2>Vos droits</h2><p>L’identité du responsable du traitement, les coordonnées de contact et la procédure pour exercer vos droits doivent être complétées par l’éditeur.</p></section>
      </article>
    </div>
  </main>;
}

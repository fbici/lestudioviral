import Link from "next/link";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Mentions légales — Le Studio Viral", robots: { index: false, follow: true } };

export default function LegalNoticePage() {
  return <main className={`${styles.page} legal-page`}>
    <header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>INFORMATIONS LÉGALES</p><h1>Mentions légales</h1><p>Informations relatives à l’éditeur, à l’hébergement et aux droits applicables au site.</p></section>
    <div className="legal-layout">
      <nav className="legal-toc" aria-label="Sommaire des mentions légales"><span>TABLE DES MATIÈRES</span><a href="#editeur">01. Éditeur du site</a><a href="#hebergement">02. Hébergement</a><a href="#propriete">03. Propriété intellectuelle</a><a href="#donnees">04. Données personnelles</a><a href="#cookies">05. Cookies</a></nav>
      <article className="legal-content">
        <section id="editeur"><span>01</span><h2>Éditeur du site</h2><p>La dénomination légale, l’adresse, les coordonnées de contact et le responsable de publication doivent être renseignés par l’éditeur avant mise en production.</p></section>
        <section id="hebergement"><span>02</span><h2>Hébergement</h2><p>Les informations du prestataire d’hébergement, son adresse et ses coordonnées doivent être complétées avant mise en production.</p></section>
        <section id="propriete"><span>03</span><h2>Propriété intellectuelle</h2><p>Les éléments graphiques, textes, marques, interfaces et contenus publiés sur ce site restent protégés par les droits applicables. Toute reproduction doit faire l’objet d’une autorisation préalable.</p></section>
        <section id="donnees"><span>04</span><h2>Données personnelles</h2><p>Les données transmises via le formulaire de contact sont utilisées pour répondre à une demande. Les informations relatives au responsable du traitement et aux droits des personnes doivent être complétées par l’éditeur.</p></section>
        <section id="cookies"><span>05</span><h2>Cookies</h2><p>Les cookies strictement nécessaires au fonctionnement du site peuvent être utilisés. Les éventuels outils de mesure doivent être présentés et configurés conformément aux obligations applicables.</p></section>
      </article>
    </div>
  </main>;
}

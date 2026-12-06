import Link from "next/link";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Confidentialité — Le Studio Viral", robots: { index: false, follow: true } };

export default function PrivacyPage() {
  return <main className={styles.page}><header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header><section className={styles.intro}><p className={styles.eyebrow}>DONNÉES PERSONNELLES</p><h1>Confidentialité</h1><p>Comment le formulaire de contact traite les informations transmises.</p></section><section className={styles.detailSection}><h2>Formulaire de contact</h2><p>Les informations envoyées sont utilisées pour répondre à votre demande. Elles sont enregistrées dans la base de données du studio et accessibles aux personnes autorisées à traiter les demandes.</p><p>La durée de conservation, l’identité du responsable du traitement et les coordonnées pour exercer vos droits doivent être complétées avant la mise en production.</p><h2>Protection anti-spam</h2><p>Le formulaire utilise Cloudflare Turnstile pour limiter les envois automatisés. La vérification est requise pour transmettre le formulaire.</p><h2>Contact</h2><p>Les coordonnées du responsable du traitement restent à renseigner par l’éditeur.</p></section></main>;
}

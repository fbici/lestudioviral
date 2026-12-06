import Link from "next/link";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = { title: "Mentions légales — Le Studio Viral", robots: { index: false, follow: true } };

export default function LegalNoticePage() {
  return <main className={styles.page}><header className={styles.header}><Link className={styles.brand} href="/">LE STUDIO VIRAL</Link><Link className={styles.back} href="/">← Accueil</Link></header><section className={styles.intro}><p className={styles.eyebrow}>INFORMATIONS LÉGALES</p><h1>Mentions légales</h1><p>Informations relatives à l’éditeur et à l’hébergement du site.</p></section><section className={styles.empty}><h2>Informations à compléter avant publication</h2><p>La dénomination légale, l’adresse, les coordonnées de contact, le responsable de publication et les informations d’hébergement doivent être renseignés par l’éditeur. Aucun renseignement légal n’est inventé dans cette version.</p></section></main>;
}

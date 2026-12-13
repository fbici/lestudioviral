import Link from "next/link";
export default function NotFound() {
  return (
    <main className="lux-not-found" id="contenu">
      <div className="lux-not-found__frame">
        <p className="lux-eyebrow">LE STUDIO VIRAL / PAGE INTROUVABLE</p>
        <b className="lux-not-found__code">404</b>
        <div className="lux-not-found__art" aria-hidden="true" />
        <h1>Cette page s’est perdue dans le vide.</h1>
        <p>Le lien a peut-être changé. Retrouvons le bon chemin.</p>
        <Link className="lux-button" href="/">
          Retour à l’accueil ↗
        </Link>
      </div>
    </main>
  );
}

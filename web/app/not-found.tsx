import Link from "next/link";
import { ClockworkLens } from "../components/visuals/clockwork-lens";

export default function NotFound() {
  return <main className="not-found-page not-found" id="contenu">
    <div className="not-found-page__visual" aria-hidden="true"><span className="not-found-page__code">404</span><ClockworkLens /></div>
    <section>
      <p className="eyebrow">ERREUR / 404</p>
      <h1>Cette page<br /><em>n’existe pas.</em></h1>
      <p>Le lien a peut-être changé ou la page a été retirée. Retrouvons le bon chemin.</p>
      <div className="not-found-page__actions"><Link className="hero__primary" href="/">Retour à l’accueil <span aria-hidden="true">↗</span></Link><Link className="hero__secondary" href="/projets">Voir les projets</Link></div>
    </section>
  </main>;
}

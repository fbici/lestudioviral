import Link from "next/link";
import { ClockworkLens } from "../../components/visuals/clockwork-lens";

export default function EnglishNotFound() {
  return <main className="not-found-page" id="content">
    <div className="not-found-page__visual" aria-hidden="true"><span className="not-found-page__code">404</span><ClockworkLens /></div>
    <section>
      <p className="eyebrow">ERROR / 404</p>
      <h1>This page<br /><em>doesn’t exist.</em></h1>
      <p>The link may have changed or the page may have been removed. Let’s find another way.</p>
      <div className="not-found-page__actions"><Link className="hero__primary" href="/en">Back to home <span aria-hidden="true">↗</span></Link><Link className="hero__secondary" href="/en/projects">Explore projects</Link></div>
    </section>
  </main>;
}

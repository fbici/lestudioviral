import Link from "next/link";
import { listCatalog } from "../features/catalog/repository";
import { listBlogPosts } from "../features/content/repository";
import { listExpertises } from "../features/offers/repository";
import { ClockworkLens } from "../components/visuals/clockwork-lens";
import { Icon, type IconName } from "../components/ui/icon";

const expertiseIcon = (title: string): IconName => {
  const label = title.toLocaleLowerCase("fr");
  if (label.includes("mobile") || label.includes("application")) return "phone";
  if (label.includes("visuel") || label.includes("photo") || label.includes("vidéo") || label.includes("audiovisuel")) return "camera";
  if (label.includes("intelligence") || label.includes("ia") || label.includes("donnée")) return "cpu";
  if (label.includes("sécurité")) return "shield";
  if (label.includes("réseau") || label.includes("infrastructure")) return "network";
  if (label.includes("développement") || label.includes("code")) return "code";
  return "layers";
};

export default async function Home() {
  const [featuredProjects, publishedProjects, expertise, posts] = await Promise.all([
    listCatalog({ locale: "fr", type: "project", featured: true, pageSize: 3 }),
    listCatalog({ locale: "fr", type: "project", pageSize: 1 }),
    listExpertises("fr"),
    listBlogPosts("fr", undefined, undefined, 3),
  ]);
  const projectItems = featuredProjects.items.slice(0, 3);
  const expertiseItems = expertise.items.slice(0, 5);

  return <div className="prod-home">
    <main id="contenu">
      <section className="prod-hero hero" aria-labelledby="prod-home-title">
        <div className="prod-hero__index"><span>01</span><p>Studio indépendant<br />Abidjan / Worldwide</p></div>
        <div className="prod-hero__copy">
          <p className="prod-kicker">TECHNOLOGIE · DESIGN · CRÉATION</p>
          <h1 id="prod-home-title">Nous faisons<br /><span>avancer</span><br />les idées.</h1>
          <p className="prod-hero__lead">Une équipe indépendante qui transforme les intentions en produits numériques utiles, précis et mémorables.</p>
          <div className="prod-hero__actions"><Link className="hero__primary" href="/projets">Voir les projets <span>↗</span></Link><Link className="hero__secondary" href="/a-propos">Découvrir le studio</Link></div>
        </div>
        <div className="prod-hero__visual" aria-hidden="true">
          <span className="prod-hero__visual-label">MÉCANISME / LSV–01</span>
          <ClockworkLens preserveAspectRatio="xMidYMid slice" />
          <span className="prod-hero__visual-status"><i /> SYSTÈME ACTIF</span>
        </div>
        <div className="prod-hero__rail"><span>STRATÉGIE</span><span>DESIGN</span><span>TECHNOLOGIE</span><span>CRÉATION</span></div>
      </section>

      <section className="prod-intro">
        <div className="prod-section-index"><span>02</span><p>Position</p></div>
        <div className="prod-intro__statement"><h2>Une bonne idée ne doit pas seulement être belle.</h2><p>Elle doit être claire, utile et capable de vivre dans le réel. Nous relions la vision stratégique, le design produit et la technologie pour construire des expériences qui tiennent debout.</p></div>
        <aside><span>NOTRE MÉTHODE</span><p>Écouter. Structurer. Prototyper. Construire. Ajuster.</p></aside>
      </section>

      <section className="prod-expertise">
        <header className="prod-section-header"><div><span>03 / EXPERTISES</span><h2>Du problème<br />à l’expérience.</h2></div><p>Des compétences réunies autour d’une même exigence : donner une forme concrète aux idées ambitieuses.</p></header>
        {expertiseItems.length ? <div className="prod-expertise__list">
          {expertiseItems.map((item, index) => <Link className="expertise-item" href={`/expertises/${item.slug}`} key={item.id}>
            <span>{String(index + 1).padStart(2, "0")}</span><Icon name={expertiseIcon(item.title)} width="25" height="25" /><h3>{item.title}</h3><p>{item.description || "Une expertise construite pour répondre à un besoin précis."}</p><b>↗</b>
          </Link>)}
        </div> : <div className="prod-empty"><p>{expertise.configured ? "Aucune expertise n’a encore été publiée." : "Le catalogue des expertises est en préparation."}</p><Link href="/contact">Parler d’un projet ↗</Link></div>}
      </section>

      <section className="prod-work">
        <header className="prod-section-header"><div><span>04 / PROJETS</span><h2>Des idées<br />qui prennent forme.</h2></div><Link href="/projets">Voir tous les projets ↗</Link></header>
        {projectItems.length ? <div className="prod-work__grid">
          {projectItems.map((item, index) => {
            const cover = item.media.find((media) => media.role === "cover" || media.role === "gallery");
            return <Link className={`prod-work__card home-project prod-work__card--${index + 1}`} href={`/projets/${encodeURIComponent(item.translation.slug)}`} key={item.id}>
              <span className="prod-work__visual" aria-hidden="true">{cover ? <img src={cover.url} alt="" loading="lazy" /> : <b>{String(index + 1).padStart(2, "0")}</b>}</span>
              <span className="prod-work__meta">{item.item_type.toUpperCase()} / {item.progress_status.replaceAll("_", " ").toUpperCase()}</span>
              <h3>{item.translation.title}</h3>
              {item.translation.excerpt && <p>{item.translation.excerpt}</p>}
              <span className="prod-work__link">Découvrir le projet ↗</span>
            </Link>;
          })}
        </div> : <div className="prod-empty"><p>{featuredProjects.configured ? "Aucun projet n’est mis en avant pour le moment." : "Le catalogue des projets est en préparation."}</p><Link href="/contact">Parler d’un projet ↗</Link></div>}
      </section>

      <section className="prod-journal">
        <header className="prod-section-header"><div><span>05 / JOURNAL</span><h2>Notes de travail.</h2></div><Link href="/blog">Lire le journal ↗</Link></header>
        {posts.items.length ? <div className="prod-journal__list">{posts.items.map((post, index) => <Link href={`/blog/${encodeURIComponent(post.slug)}`} key={post.id}><span>{String(index + 1).padStart(2, "0")}</span><h3>{post.title}</h3><p>{post.excerpt}</p><b>Lire ↗</b></Link>)}</div> : <div className="prod-empty"><p>{posts.configured ? "Aucune note n’a encore été publiée." : "Le journal est en préparation."}</p><Link href="/contact">Suivre le studio ↗</Link></div>}
      </section>

      <section className="prod-studio">
        <div className="prod-studio__copy"><span>06 / LE STUDIO</span><h2>Une maison.<br />Deux horizons.</h2><p>Le Studio Viral relie la création, la technologie et l’apprentissage. Deux maisons, une même exigence de qualité.</p><Link href="/a-propos">Entrer dans le studio ↗</Link></div>
        <div className="prod-studio__houses">
          <article className="home-shop"><span>MAISON 01</span><b className="home-shop__art">LSV</b><h3>Le Studio Viral</h3><p>Création, design et technologie pour les idées qui veulent exister.</p><a href="https://rxorzera.mychariow.shop" target="_blank" rel="noreferrer">Boutique officielle ↗</a></article>
          <article className="home-shop"><span>MAISON 02</span><b className="home-shop__art">AD</b><h3>Academi Digital</h3><p>Ressources et apprentissage pour développer des compétences utiles.</p><a href="https://blgbiwds.mychariow.shop" target="_blank" rel="noreferrer">Boutique officielle ↗</a></article>
        </div>
      </section>

      <section className="prod-contact">
        <p>07 / UNE IDÉE À FAIRE AVANCER</p>
        <h2>Commençons<br />par une conversation.</h2>
        <Link href="/contact">Démarrer un projet <span>↗</span></Link>
      </section>

      <footer className="prod-footer global-footer">
      <div className="global-footer__brand"><b>LSV</b><span>Le Studio Viral<br />Abidjan / Worldwide</span></div>
        <nav aria-label="Navigation"><span>Navigation</span><Link href="/projets">Projets</Link><Link href="/expertises">Expertises</Link><Link href="/studio">Studio</Link><Link href="/boutique">Boutique</Link></nav>
        <nav aria-label="Informations"><span>Informations</span><Link href="/a-propos">À propos</Link><Link href="/blog">Journal</Link><Link href="/mentions-legales">Mentions légales</Link><Link href="/confidentialite">Confidentialité</Link></nav>
        <nav aria-label="Contact"><span>Contact</span><Link href="/contact">Formulaire</Link><a href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f" target="_blank" rel="noreferrer">WhatsApp ↗</a></nav>
        <small>© {new Date().getFullYear()} Le Studio Viral</small>
      </footer>
    </main>
  </div>;
}

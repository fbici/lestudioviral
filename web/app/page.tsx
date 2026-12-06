import Link from "next/link";
import { listCatalog } from "../features/catalog/repository";
import { listBlogPosts } from "../features/content/repository";

const expertise = [
  { number: "01", title: "Développement créatif", copy: "Sites et plateformes numériques conçus autour des usages.", mark: "⌘", slug: "developpement-web" },
  { number: "02", title: "Expériences mobiles", copy: "Des produits mobiles simples, utiles et conçus avec soin.", mark: "◉", slug: "applications-mobiles" },
  { number: "03", title: "Stratégie & intelligence artificielle", copy: "Des outils et automatisations pensés pour aider les équipes.", mark: "✳", slug: "intelligence-artificielle" },
  { number: "04", title: "Production visuelle", copy: "Direction artistique, image, mouvement et univers de marque.", mark: "◌", slug: "production-visuelle" },
];

const principles = ["Technologie utile", "Création exigeante", "Vision durable"];

export default async function Home() {
  const featuredProjects = await listCatalog({ locale: "fr", type: "project", featured: true, pageSize: 3 });
  const latestPosts = await listBlogPosts("fr", undefined, undefined, 3);
  return (
    <div>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <header className="site-header">
        <a className="brand" href="/" aria-label="Le Studio Viral, accueil">
          <img className="brand__crest" src="/brand/lsv-crest.jpg" alt="" aria-hidden="true" /><span className="brand__symbol" aria-hidden="true">LSV</span>
          <span className="brand__name">LE STUDIO<br />VIRAL</span>
        </a>
        <nav className="site-nav" aria-label="Navigation principale">
          <Link href="/">Accueil</Link>
          <Link href="/expertises">Expertises</Link>
          <Link href="/projets">Projets</Link>
          <Link href="/a-propos">À propos</Link>
          <Link href="/boutique">Boutique</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <details className="mobile-menu"><summary>Menu</summary><nav aria-label="Navigation mobile"><Link href="/">Accueil</Link><Link href="/expertises">Expertises</Link><Link href="/projets">Projets</Link><Link href="/a-propos">À propos</Link><Link href="/boutique">Boutique</Link><Link href="/blog">Journal</Link><Link href="/contact">Contact</Link></nav></details>
        <Link className="header-contact" href="/contact">Démarrer un projet <span aria-hidden="true">↗</span></Link>
        <Link className="mobile-contact" href="/contact" aria-label="Nous contacter">↗</Link>
      </header>

      <section className="hero" id="accueil" aria-labelledby="hero-title">
        <div className="hero__grid" aria-hidden="true" />
        <div className="hero__orb hero__orb--one" aria-hidden="true" />
        <div className="hero__orb hero__orb--two" aria-hidden="true" />
        <div className="hero__content">
          <p className="eyebrow"><span /> STUDIO CRÉATIF INDÉPENDANT <span className="eyebrow__place">— ABIDJAN · PARTOUT</span></p>
          <h1 id="hero-title">L’innovation<br />prend <span>vie.</span></h1>
          <div className="hero__bottom">
            <p>À la rencontre du design, de la technologie et du récit visuel. Nous donnons forme aux idées qui méritent d’exister.</p>
            <div className="hero__actions"><Link className="hero__primary" href="/projets">Explorer nos projets <span>↗</span></Link><Link className="hero__secondary" href="/a-propos">Découvrir le studio</Link></div>
          </div>
        </div>
        <p className="hero__index" aria-hidden="true">01 <i /> 04</p>
        <p className="hero__note">INDÉPENDANT PAR NATURE<br />CURIEUX PAR CONVICTION</p>
      </section>

      <main id="contenu">
        <section className="intro-section section-wrap" id="studio">
          <div className="section-kicker"><span>01 / LE STUDIO</span><span>UNE MAISON POUR LES IDÉES</span></div>
          <div className="intro-section__body">
            <h2>La technologie<br />aussi peut <em>émouvoir.</em></h2>
            <div className="intro-section__text">
              <p>Le Studio Viral est un studio indépendant à la croisée de la technologie et de la création. Nous imaginons des expériences numériques avec intention — de la première idée jusqu’au dernier détail.</p>
              <ul>{principles.map((item) => <li key={item}><span>↗</span>{item}</li>)}</ul>
              <a className="text-link" href="https://github.com/fbici/lestudioviral">Découvrir le projet <span>↗</span></a>
            </div>
          </div>
        </section>

        <section className="expertise-section" id="expertises">
          <div className="section-wrap">
            <div className="section-kicker"><span>02 / NOS EXPERTISES</span><span>DU CONCEPT AU CONCRET</span></div>
            <div className="expertise-heading"><h2>Faire mieux.<br /><em>Faire ressentir.</em></h2><p>Un écosystème de compétences pour donner forme aux idées ambitieuses.</p></div>
            <div className="expertise-list">
              {expertise.map((item) => (
                <Link className="expertise-item" href={`/expertises/${item.slug}`} key={item.number}>
                  <span className="expertise-item__number">{item.number}</span>
                  <div><h3>{item.title}</h3><p>{item.copy}</p></div>
                  <span className="expertise-item__mark" aria-hidden="true">{item.mark}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="products-section section-wrap" id="produits">
          <div className="section-kicker"><span>04 / BOUTIQUES</span><span>LES CRÉATIONS DE NOS DEUX MAISONS</span></div>
          <div className="products-layout">
            <div className="product-stamp"><span>LSV</span><i>CRÉATION / DESIGN / DIGITAL</i><a href="https://rxorzera.mychariow.shop" target="_blank" rel="noreferrer">LE STUDIO VIRAL <b>↗</b></a></div>
            <div className="products-copy"><p className="products-copy__eyebrow">BOUTIQUE · 02</p><h2>Apprendre.<br /><em>Créer la suite.</em></h2><p>Academi Digital rassemble des ressources pour développer ses compétences et passer à l’action. Chaque produit est présenté et vendu sur sa boutique Chariow.</p><a className="text-link" href="https://blgbiwds.mychariow.shop" target="_blank" rel="noreferrer">Découvrir Academi Digital <span>↗</span></a><Link className="text-link boutique-index" href="/boutique">Voir les deux boutiques <span>↗</span></Link></div>
          </div>
        </section>

        <section className="creative-section" id="studio-creatif">
          <div className="section-wrap">
            <div className="section-kicker"><span>05 / STUDIO CRÉATIF</span><span>IMAGE · SON · MOUVEMENT</span></div>
            <div className="creative-heading"><h2>Explorer<br /><em>d’autres formes.</em></h2><p>Des terrains de création qui prolongent les idées au-delà de l’écran.</p></div>
            <div className="creative-grid">
              <article className="creative-tile creative-tile--image"><span className="creative-tile__visual" aria-hidden="true"><i /><i /><i /></span><span className="creative-tile__index">01 / IMAGE</span><h3>Direction visuelle</h3></article>
              <article className="creative-tile creative-tile--motion"><span className="creative-tile__visual" aria-hidden="true"><i /><i /><i /></span><span className="creative-tile__index">02 / MOUVEMENT</span><h3>Animation &amp; 3D</h3></article>
              <article className="creative-tile creative-tile--sound"><span className="creative-tile__visual" aria-hidden="true"><i /><i /><i /></span><span className="creative-tile__index">03 / SON</span><h3>Musique &amp; audio</h3></article>
            </div>
          </div>
        </section>

        <section className="work-section section-wrap" id="projets">
          <div className="section-kicker"><span>06 / CARNET DE CRÉATION</span><span>PROJETS &amp; EXPÉRIMENTATIONS</span></div>
          <div className="work-heading"><h2>Les idées<br />en <em>mouvement.</em></h2><p>Projets, produits et expérimentations publiés par le studio.</p></div>
          {featuredProjects.items.length ? <div className="home-projects home-projects--editorial">{featuredProjects.items.map((item, index) => <Link className={`home-project home-project--${index + 1}`} href={`/projets/${encodeURIComponent(item.translation.slug)}`} key={item.id}><span>{item.item_type.toUpperCase()} / À LA UNE</span><div className="home-project__art" aria-hidden="true"><i /><i /><i /></div><h3>{item.translation.title}</h3><p>{item.translation.excerpt}</p><b>Voir le projet ↗</b></Link>)}</div> : <div className="home-projects home-projects--editorial home-projects--concepts">{[
            { number: "01", title: "Identités vivantes", label: "DIRECTION ARTISTIQUE", style: "identity" },
            { number: "02", title: "Matière & lumière", label: "IMAGE · 3D", style: "material" },
            { number: "03", title: "Objets connectés", label: "EXPÉRIENCE NUMÉRIQUE", style: "digital" },
            { number: "04", title: "Récits en mouvement", label: "FILM · ANIMATION", style: "motion" },
          ].map((item) => <Link className={`home-project home-project--concept home-project--${item.style}`} href="/projets" key={item.number}><span>{item.number} <i /> {item.label}</span><div className="home-project__art" aria-hidden="true"><i /><i /><i /></div><h3>{item.title}</h3><b>Explorer le portfolio ↗</b></Link>)}</div>}
        </section>

        <section className="journal-section section-wrap" id="journal">
          {latestPosts.items.length > 0 && <div className="home-projects">{latestPosts.items.map((post) => <Link className="home-project" href={`/blog/${encodeURIComponent(post.slug)}`} key={post.id}><span>JOURNAL{post.featured ? " / À LA UNE" : ""}</span><h3>{post.title}</h3><p>{post.excerpt}</p><b>Lire la note →</b></Link>)}</div>}
          <div className="section-kicker"><span>07 / NOTES DU STUDIO</span><span>JOURNAL &amp; ACTUALITÉS</span></div>
          {latestPosts.items.length === 0 && <div className="journal-empty"><span className="journal-empty__mark" aria-hidden="true">N°</span><div><h2>Le journal<br /><em>se prépare.</em></h2><p>Les coulisses, les idées et les nouvelles du studio trouveront bientôt leur place ici.</p></div><span className="journal-empty__status">PREMIÈRE NOTE À VENIR</span></div>}
        </section>

        <section className="manifesto" id="communaute">
          <div className="manifesto__inner section-wrap">
            <p className="section-kicker"><span>08 / LA SUITE</span><span>TOUT COMMENCE PAR UNE CONVERSATION</span></p>
            <h2>Une idée en tête ?<br /><em>Faisons-la exister.</em></h2>
            <Link className="manifesto__cta" href="/contact">Démarrer un projet <span>↗</span></Link>
            <span className="manifesto__glow" aria-hidden="true" />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand brand--footer" href="/" aria-label="Retour en haut">
          <img className="brand__crest" src="/brand/lsv-crest.jpg" alt="" aria-hidden="true" /><span className="brand__symbol" aria-hidden="true">LSV</span>
          <span className="brand__name">LE STUDIO<br />VIRAL</span>
        </a>
        <p>L’innovation prend vie.<br /><span>Studio indépendant · Abidjan</span></p>
        <div className="site-footer__links"><a href="https://github.com/fbici/lestudioviral">GitHub ↗</a><a href="https://whatsapp.com/channel/0029Vb6JfD1KwqSN8kqw8F1f" target="_blank" rel="noreferrer">Canal WhatsApp ↗</a><Link href="/mentions-legales">Mentions légales</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/contact">Contact</Link><Link href="/en">English</Link><span>Instagram à renseigner</span><span>LinkedIn à renseigner</span></div>
        <small>© 2026 LE STUDIO VIRAL</small>
      </footer>
    </div>
  );
}


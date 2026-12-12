import Link from "next/link";
import { listCatalog } from "../features/catalog/repository";
import { listBlogPosts } from "../features/content/repository";
import Image from "next/image";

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
      <section className="hero" id="accueil" aria-labelledby="hero-title">
        <div className="hero__grid" aria-hidden="true" />
        <div className="hero__machinery" aria-hidden="true"><span className="hero__gear hero__gear--outer"/><span className="hero__gear hero__gear--middle"/><span className="hero__gear hero__gear--inner"/><span className="hero__lens"><i/><i/><i/><b>LSV</b></span><span className="hero__orbit hero__orbit--one"/><span className="hero__orbit hero__orbit--two"/><span className="hero__spark hero__spark--one"/><span className="hero__spark hero__spark--two"/><span className="hero__spark hero__spark--three"/></div>
        <div className="hero__content">
          <p className="eyebrow"><span /> STUDIO CRÉATIF &amp; TECHNOLOGIQUE <span className="eyebrow__place">— ABIDJAN · PARTOUT</span></p>
          <h1 id="hero-title">L’innovation<br/>prend <span>vie.</span></h1>
          <div className="hero__bottom">
            <p>Studio de création technologique. Nous fusionnons art et ingénierie pour donner vie à des expériences numériques singulières.</p>
            <div className="hero__actions"><Link className="hero__primary" href="/projets">Explorer nos projets <span>↗</span></Link><Link className="hero__secondary" href="/a-propos">Découvrir le studio</Link></div>
          </div>
        </div>
        <p className="hero__index" aria-hidden="true">01 <i /> 04</p>
        <p className="hero__note">ART · TECHNOLOGIE<br/>CRÉATION SANS FRONTIÈRE</p>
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

        <section className="home-shops section-wrap" id="boutiques"><div className="section-kicker"><span>04 / NOS BOUTIQUES</span><span>DEUX MAISONS · DEUX UNIVERS</span></div><div className="home-shops__heading"><h2>Des idées à<br/><em>emporter.</em></h2><p>Découvrez les créations et ressources numériques de nos deux marques, puis retrouvez chaque produit sur sa boutique officielle.</p></div><div className="home-shops__grid"><article className="home-shop home-shop--lsv"><div className="home-shop__art"><span className="home-shop__ring"/><Image src="/brand/lsv-crest.jpg" alt="Emblème Le Studio Viral" width={172} height={172}/><span className="home-shop__index">MAISON 01 · CRÉATION</span></div><div className="home-shop__copy"><p>CRÉATION · DESIGN · DIGITAL</p><h3>Le Studio Viral</h3><span>Des outils et créations numériques imaginés par le studio.</span><Link href="/produits?boutique=lsv">Découvrir la sélection <b>↗</b></Link><a href="https://rxorzera.mychariow.shop" target="_blank" rel="noreferrer">Visiter la boutique Chariow ↗</a></div></article><article className="home-shop home-shop--academi"><div className="home-shop__art"><span className="home-shop__academy-mark">A<span>D</span></span><span className="home-shop__index">MAISON 02 · APPRENTISSAGE</span></div><div className="home-shop__copy"><p>RESSOURCES · FORMATION · COMPÉTENCES</p><h3>Academi Digital</h3><span>Des ressources pour apprendre, progresser et transformer ses idées en savoir-faire.</span><Link href="/produits?boutique=academi-digital">Découvrir la sélection <b>↗</b></Link><a href="https://blgbiwds.mychariow.shop" target="_blank" rel="noreferrer">Visiter la boutique Chariow ↗</a></div></article></div></section>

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

    </div>
  );
}


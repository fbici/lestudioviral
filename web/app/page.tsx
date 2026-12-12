import Link from "next/link";
import { listCatalog } from "../features/catalog/repository";
import { listBlogPosts } from "../features/content/repository";
import { listExpertises } from "../features/offers/repository";
import Image from "next/image";
import { ClockworkLens } from "../components/visuals/clockwork-lens";
import { Icon, type IconName } from "../components/ui/icon";

const principles = ["Technologie utile", "Création exigeante", "Vision durable"];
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
  const [featuredProjects, publishedProjects, latestPosts, expertise] = await Promise.all([
    listCatalog({ locale: "fr", type: "project", featured: true, pageSize: 3 }),
    listCatalog({ locale: "fr", type: "project", pageSize: 1 }),
    listBlogPosts("fr", undefined, undefined, 3),
    listExpertises("fr"),
  ]);
  return (
    <div>
      <section className="hero" id="accueil" aria-labelledby="hero-title">
        <div className="hero__grid" aria-hidden="true" />
        <div className="hero__machinery"><ClockworkLens /></div>
        <div className="hero__content">
          <p className="eyebrow"><span /> STUDIO CRÉATIF &amp; TECHNOLOGIQUE <span className="eyebrow__place">— ABIDJAN · PARTOUT</span></p>
          <h1 id="hero-title">L’innovation<br/>prend <span>vie.</span></h1>
          <div className="hero__bottom">
            <p>Studio de création technologique. Nous fusionnons art et ingénierie pour donner vie à des expériences numériques singulières.</p>
            <div className="hero__actions"><Link className="hero__primary" href="/projets">Explorer nos projets <span>↗</span></Link><Link className="hero__secondary" href="/a-propos">Découvrir le studio</Link></div>
          </div>
        </div>
      </section>

      <main id="contenu">
        <section className="intro-section section-wrap" id="studio">
          <div className="section-kicker"><span>01 / LE STUDIO</span><span>UNE MAISON POUR LES IDÉES</span></div>
          <div className="intro-section__body">
            <h2>La technologie<br />aussi peut <em>émouvoir.</em></h2>
            <div className="intro-section__text">
              <p>Le Studio Viral est un studio indépendant à la croisée de la technologie et de la création. Nous imaginons des expériences numériques avec intention — de la première idée jusqu’au dernier détail.</p>
              <ul>{principles.map((item) => <li key={item}><span>↗</span>{item}</li>)}</ul>
              <Link className="text-link" href="/a-propos">Découvrir le studio <span>↗</span></Link>
            </div>
          </div>
        </section>

        <section className="expertise-section" id="expertises">
          <div className="section-wrap">
            <div className="section-kicker"><span>02 / NOS EXPERTISES</span><span>DU CONCEPT AU CONCRET</span></div>
            <div className="expertise-heading"><h2>Faire mieux.<br /><em>Faire ressentir.</em></h2><p>Un écosystème de compétences pour donner forme aux idées ambitieuses.</p></div>
            <div className="expertise-list">
              {expertise.items.map((item, index) => (
                <Link className={`expertise-item${item.featured ? " is-featured" : ""}`} href={`/expertises/${item.slug}`} key={item.id}>
                  <span className="expertise-item__number">{String(index + 1).padStart(2, "0")}</span>
                  <Icon className="expertise-item__icon" name={expertiseIcon(item.title)} width="32" height="32" />
                  <div><h3>{item.title}</h3><p>{item.description}</p><span className="expertise-item__discover">Découvrir <b aria-hidden="true">↗</b></span></div>
                </Link>
              ))}
              {expertise.items.length === 0 && <p className="editorial-empty">Les expertises seront présentées ici dès que le catalogue éditorial sera configuré.</p>}
            </div>
          </div>
        </section>

        <section className="home-shops section-wrap" id="boutiques"><div className="section-kicker"><span>03 / NOS BOUTIQUES</span><span>DEUX MAISONS · DEUX UNIVERS</span></div><div className="home-shops__heading"><h2>Des idées à<br/><em>emporter.</em></h2><p>Découvrez les créations et ressources numériques de nos deux marques, puis retrouvez chaque produit sur sa boutique officielle.</p></div><div className="home-shops__grid"><article className="home-shop home-shop--lsv"><div className="home-shop__art"><span className="home-shop__ring"/><Image src="/brand/lsv-crest.jpg" alt="Emblème Le Studio Viral" width={172} height={172}/><span className="home-shop__index">MAISON 01 · CRÉATION</span></div><div className="home-shop__copy"><p>CRÉATION · DESIGN · DIGITAL</p><h3>Le Studio Viral</h3><span>Des outils et créations numériques imaginés par le studio.</span><Link href="/produits?boutique=lsv">Découvrir la sélection <b>↗</b></Link><a href="https://rxorzera.mychariow.shop" target="_blank" rel="noreferrer">Visiter la boutique Chariow ↗</a></div></article><article className="home-shop home-shop--academi"><div className="home-shop__art"><span className="home-shop__academy-mark">A<span>D</span></span><span className="home-shop__index">MAISON 02 · APPRENTISSAGE</span></div><div className="home-shop__copy"><p>RESSOURCES · FORMATION · COMPÉTENCES</p><h3>Academi Digital</h3><span>Des ressources pour apprendre, progresser et transformer ses idées en savoir-faire.</span><Link href="/produits?boutique=academi-digital">Découvrir la sélection <b>↗</b></Link><a href="https://blgbiwds.mychariow.shop" target="_blank" rel="noreferrer">Visiter la boutique Chariow ↗</a></div></article></div></section>

        <section className="creative-section" id="studio-creatif">
          <div className="section-wrap">
            <div className="section-kicker"><span>04 / STUDIO CRÉATIF</span><span>IMAGE · SON · MOUVEMENT</span></div>
            <div className="creative-heading"><h2>Explorer<br /><em>d’autres formes.</em></h2><p>Des terrains de création qui prolongent les idées au-delà de l’écran.</p></div>
            <div className="creative-grid">
              <article className="creative-tile creative-tile--image"><span className="creative-tile__visual" aria-hidden="true"><i /><i /><i /></span><span className="creative-tile__index">01 / IMAGE</span><h3>Direction visuelle</h3></article>
              <article className="creative-tile creative-tile--motion"><span className="creative-tile__visual" aria-hidden="true"><i /><i /><i /></span><span className="creative-tile__index">02 / MOUVEMENT</span><h3>Animation &amp; 3D</h3></article>
              <article className="creative-tile creative-tile--sound"><span className="creative-tile__visual" aria-hidden="true"><i /><i /><i /></span><span className="creative-tile__index">03 / SON</span><h3>Musique &amp; audio</h3></article>
            </div>
          </div>
        </section>

        <section className="work-section section-wrap" id="projets">
          <div className="section-kicker"><span>05 / CARNET DE CRÉATION</span><span>PROJETS &amp; EXPÉRIMENTATIONS</span></div>
          <div className="work-heading"><h2>Les idées<br />en <em>mouvement.</em></h2><p>Projets, produits et expérimentations publiés par le studio.</p></div>
          {featuredProjects.items.length ? <div className="home-projects home-projects--editorial">{featuredProjects.items.map((item, index) => <Link className={`home-project home-project--${index + 1}`} href={`/projets/${encodeURIComponent(item.translation.slug)}`} key={item.id}><span>{item.item_type.toUpperCase()} / À LA UNE</span><div className="home-project__art" aria-hidden="true">{item.media.find((media) => media.role === "cover" || media.role === "gallery") ? <img src={item.media.find((media) => media.role === "cover" || media.role === "gallery")?.url} alt="" loading="lazy" /> : <><i /><i /><i /></>}</div><h3>{item.translation.title}</h3><p>{item.translation.excerpt}</p><b>Voir le projet ↗</b></Link>)}</div> : <div className="home-projects-empty"><p>{featuredProjects.configured ? "Aucun projet n’est mis en avant pour le moment." : "Le catalogue de projets sera disponible après configuration."}</p><Link className="text-link" href="/contact">Parler d’un projet <span>↗</span></Link></div>}
        </section>

        <section className="home-stats section-wrap" aria-label="Le studio en quelques repères">
          <div className="section-kicker"><span>06 / REPÈRES</span><span>UN STUDIO · DEUX MAISONS · DES IDÉES</span></div>
          <div className="home-stats__grid">
            <article><b>{publishedProjects.configured ? publishedProjects.total.toString().padStart(2, "0") : "—"}</b><span>projets publiés</span></article>
            <article><b>{expertise.configured ? expertise.items.length.toString().padStart(2, "0") : "—"}</b><span>expertises publiées</span></article>
            <article><b>02</b><span>maisons numériques</span></article>
          </div>
        </section>

        <section className="journal-section section-wrap" id="journal">
          <div className="section-kicker"><span>07 / NOTES DU STUDIO</span><span>JOURNAL &amp; ACTUALITÉS</span></div>
          {latestPosts.items.length > 0 && <div className="home-projects">{latestPosts.items.map((post) => <Link className="home-project" href={`/blog/${encodeURIComponent(post.slug)}`} key={post.id}><span>JOURNAL{post.featured ? " / À LA UNE" : ""}</span><h3>{post.title}</h3><p>{post.excerpt}</p><b>Lire la note →</b></Link>)}</div>}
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


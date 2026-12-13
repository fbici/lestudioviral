import Link from "next/link";
import { listCatalog } from "../../features/catalog/repository";
import { listBlogPosts } from "../../features/content/repository";
import { ClockworkLens } from "../../components/visuals/clockwork-lens";
import styles from "../../features/catalog/catalog.module.css";

export const metadata = {
  title: "Le Studio Viral — Ideas into experiences",
  description: "Independent technology and creative studio in Abidjan.",
};

export default async function EnglishHome() {
  const [projects, posts] = await Promise.all([
    listCatalog({ locale: "en", type: "project", featured: true, pageSize: 3 }),
    listBlogPosts("en", undefined, undefined, 3),
  ]);
  return (
    <main className={styles.page}>
      <section className="english-home-hero">
        <div className="english-home-hero__visual" aria-hidden="true">
          <ClockworkLens />
        </div>
        <div className="english-home-hero__copy">
          <p className={styles.eyebrow}>
            INDEPENDENT TECHNOLOGY &amp; CREATIVE STUDIO · ABIDJAN
          </p>
          <h1>
            Ideas into
            <br />
            <em>experiences.</em>
          </h1>
          <p>
            We turn ideas into digital experiences, useful products and creative
            work with intention.
          </p>
          <Link className="hero__primary" href="/en/projects">
            Explore our work <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <span className="hero__note">
          ART · TECHNOLOGY
          <br />
          ABIDJAN · WORLDWIDE
        </span>
      </section>
      <section className="english-home-sections section-wrap">
        <div className="section-kicker">
          <span>01 / SELECTED WORK</span>
          <span>PROJECTS &amp; EXPERIMENTS</span>
        </div>
        <h2>Ideas in motion.</h2>
        {projects.items.length ? (
          <div className="home-projects">
            {projects.items.map((item) => {
              const cover = item.media.find(
                (media) => media.role === "cover" || media.role === "gallery",
              );
              return (
                <Link
                  className="home-project"
                  href={`/en/projects/${encodeURIComponent(item.translation.slug)}`}
                  key={item.id}
                >
                  <span>{item.item_type.toUpperCase()} / FEATURED</span>
                  <div className="home-project__art" aria-hidden="true">
                    {cover ? (
                      <img src={cover.url} alt="" loading="lazy" />
                    ) : (
                      <>
                        <i />
                        <i />
                        <i />
                      </>
                    )}
                  </div>
                  <h3>{item.translation.title}</h3>
                  <p>{item.translation.excerpt}</p>
                  <b>View project ↗</b>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="home-projects-empty">
            <p>
              {projects.configured
                ? "No projects are featured at the moment."
                : "The project catalogue is being prepared."}
            </p>
            <Link className="text-link" href="/contact">
              Start a conversation <span>↗</span>
            </Link>
          </div>
        )}
      </section>
      <section className="english-home-sections section-wrap">
        <div className="section-kicker">
          <span>02 / STUDIO JOURNAL</span>
          <span>NOTES &amp; NEWS</span>
        </div>
        <h2>Notes from the studio.</h2>
        {posts.items.length ? (
          <div className="home-projects">
            {posts.items.map((post) => (
              <Link
                className="home-project"
                href={`/en/blog/${encodeURIComponent(post.slug)}`}
                key={post.id}
              >
                <span>
                  {post.featured ? "FEATURED / JOURNAL" : "STUDIO JOURNAL"}
                </span>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <b>Read the note ↗</b>
              </Link>
            ))}
          </div>
        ) : (
          <div className="home-projects-empty">
            <p>
              {posts.configured
                ? "No English articles have been published."
                : "The journal will appear here once editorial content is connected."}
            </p>
            <Link className="text-link" href="/en/blog">
              Visit the journal <span>↗</span>
            </Link>
          </div>
        )}
      </section>
      <section className="english-studio-story section-wrap" id="about">
        <div>
          <p className="lux-eyebrow">03 / A HOME FOR IDEAS</p>
          <h2>
            Creative by nature.
            <br />
            <em>Precise by design.</em>
          </h2>
          <p>
            We bring ideas to life through creativity, design and technology.
            Every project begins with listening and grows into a useful,
            coherent and memorable digital experience.
          </p>
          <Link className="lux-button lux-button--outline" href="/a-propos">
            Discover our vision · FR ↗
          </Link>
        </div>
        <div className="english-studio-values">
          {[
            {
              title: "Excellence",
              text: "Care and precision, at every stage of the creative process.",
            },
            {
              title: "Boldness",
              text: "Exploring possibilities and creating beyond the expected.",
            },
            {
              title: "Commitment",
              text: "Listening, understanding and building a relationship of trust.",
            },
          ].map((value, index) => (
            <article key={value.title}>
              <span>0{index + 1}</span>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="about-contact section-wrap">
        <p className={styles.eyebrow}>HAVE AN IDEA?</p>
        <h2>Let’s make it real.</h2>
        <Link className="manifesto__cta" href="/contact">
          Talk to the studio <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}

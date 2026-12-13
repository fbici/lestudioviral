import {
  ManagedLink,
  ManagedAnchor,
} from "../../components/managed-page-content";
import {
  ManagedText,
  ManagedImage,
} from "../../components/managed-page-content";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../../components/managed-page-content";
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
          <h1>
            <PageTitle pageKey="home" locale="en">
              Ideas into
              <br />
              <em>experiences.</em>
            </PageTitle>
          </h1>
          <p>
            <PageIntro pageKey="home" locale="en">
              We turn ideas into digital experiences, useful products and
              creative work with intention.
            </PageIntro>
          </p>
          <ManagedLink
            className="hero__primary"
            href="/en/projects"
            pageKey="home"
            locale="en"
            field="link-1"
          >
            Explore our work <span aria-hidden="true">↗</span>
          </ManagedLink>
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
        <h2>
          <ManagedText pageKey="home" locale="en" field="text-1">
            Ideas in motion.
          </ManagedText>
        </h2>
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
            <ManagedLink
              className="text-link"
              href="/contact"
              pageKey="home"
              locale="en"
              field="link-2"
            >
              Start a conversation <span>↗</span>
            </ManagedLink>
          </div>
        )}
      </section>
      <section className="english-home-sections section-wrap">
        <div className="section-kicker">
          <span>02 / STUDIO JOURNAL</span>
          <span>NOTES &amp; NEWS</span>
        </div>
        <h2>
          <ManagedText pageKey="home" locale="en" field="text-2">
            Notes from the studio.
          </ManagedText>
        </h2>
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
            <ManagedLink
              className="text-link"
              href="/en/blog"
              pageKey="home"
              locale="en"
              field="link-3"
            >
              Visit the journal <span>↗</span>
            </ManagedLink>
          </div>
        )}
      </section>
      <section className="english-studio-story section-wrap" id="about">
        <div>
          <h2>
            Creative by nature.
            <br />
            <em>Precise by design.</em>
          </h2>
          <p>
            <ManagedText pageKey="home" locale="en" field="text-3">
              We bring ideas to life through creativity, design and technology.
              Every project begins with listening and grows into a useful,
              coherent and memorable digital experience.
            </ManagedText>
          </p>
          <ManagedLink
            className="lux-button lux-button--outline"
            href="/a-propos"
            pageKey="home"
            locale="en"
            field="link-4"
          >
            <ManagedText pageKey="home" locale="en" field="text-4">
              Discover our vision · FR ↗
            </ManagedText>
          </ManagedLink>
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
        <p className={styles.eyebrow}>
          <ManagedText pageKey="home" locale="en" field="text-5">
            HAVE AN IDEA?
          </ManagedText>
        </p>
        <h2>
          <ManagedText pageKey="home" locale="en" field="text-6">
            Let’s make it real.
          </ManagedText>
        </h2>
        <ManagedLink
          className="manifesto__cta"
          href="/contact"
          pageKey="home"
          locale="en"
          field="link-5"
        >
          Talk to the studio <span aria-hidden="true">↗</span>
        </ManagedLink>
      </section>
      <ManagedPageContent pageKey="home" locale="en" />
    </main>
  );
}

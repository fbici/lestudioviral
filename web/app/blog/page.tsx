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
import { listBlogPosts } from "../../features/content/repository";
import styles from "../../features/catalog/catalog.module.css";

type SearchParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export const metadata = {
  title: "Journal — Le Studio Viral",
  description: "Les notes, idées et actualités du Studio Viral.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const query = first(params.q)?.trim().slice(0, 80);
  const { configured, items } = await listBlogPosts("fr", query, undefined, 24);
  const featured = items.find((post) => post.featured);
  const remaining = items.filter((post) => post.id !== featured?.id);
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href="/"
          pageKey="blog"
          locale="fr"
          field="link-1"
        >
          <ManagedText pageKey="blog" locale="fr" field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href="/"
          pageKey="blog"
          locale="fr"
          field="link-2"
        >
          <ManagedText pageKey="blog" locale="fr" field="text-2">
            ← Accueil
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={styles.intro}>
        <h1>
          <PageTitle pageKey="blog" locale="fr">
            Idées en mouvement.
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="blog" locale="fr">
            Les coulisses, réflexions et nouvelles du studio.
          </PageIntro>
        </p>
      </section>
      <form className={styles.filter} action="/blog" method="get">
        <div className={styles.field}>
          <label htmlFor="q">Rechercher un article</label>
          <input id="q" name="q" defaultValue={query} maxLength={80} />
        </div>
        <button className={styles.button}>Rechercher</button>
      </form>
      {!configured || !items.length ? (
        <section className={styles.empty}>
          <h2>
            {!configured ? "Journal en préparation" : "Aucun article publié"}
          </h2>
          <p>
            {!configured
              ? "La base de contenus sera connectée avant la publication des notes."
              : "Les articles apparaîtront ici après leur publication."}
          </p>
        </section>
      ) : (
        <>
          {featured && (
            <Link
              className="blog-featured"
              href={`/blog/${encodeURIComponent(featured.slug)}`}
            >
              <span className={styles.eyebrow}>
                À LA UNE
                {featured.publishedAt
                  ? ` · ${new Date(featured.publishedAt).toLocaleDateString("fr-FR")}`
                  : ""}
              </span>
              <div>
                {featured.coverUrl && (
                  <img
                    className="blog-entry-cover"
                    src={featured.coverUrl}
                    alt=""
                    loading="lazy"
                  />
                )}
                <h2>{featured.title}</h2>
                {featured.excerpt && <p>{featured.excerpt}</p>}
                <b>
                  Lire l’article <span aria-hidden="true">↗</span>
                </b>
              </div>
            </Link>
          )}
          {remaining.length > 0 && (
            <section
              className={`${styles.results} blog-grid`}
              aria-label="Articles"
            >
              {remaining.map((post) => (
                <Link
                  className={styles.card}
                  href={`/blog/${encodeURIComponent(post.slug)}`}
                  key={post.id}
                >
                  <div className={styles.cardMeta}>
                    <span>
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("fr-FR")
                        : "Journal"}
                    </span>
                    {post.categories.slice(0, 1).map((category) => (
                      <span key={category.slug}>{category.name}</span>
                    ))}
                  </div>
                  {post.coverUrl && (
                    <img
                      className="blog-entry-cover"
                      src={post.coverUrl}
                      alt=""
                      loading="lazy"
                    />
                  )}
                  <h2>{post.title}</h2>
                  <p>{post.excerpt}</p>
                </Link>
              ))}
            </section>
          )}
        </>
      )}
      <ManagedPageContent pageKey="blog" locale="fr" />
    </main>
  );
}

import {
  ManagedLink,
  ManagedAnchor,
} from "../../../components/managed-page-content";
import {
  ManagedText,
  ManagedImage,
} from "../../../components/managed-page-content";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../../../components/managed-page-content";
import Link from "next/link";
import { listBlogPosts } from "../../../features/content/repository";
import styles from "../../../features/catalog/catalog.module.css";
export const metadata = {
  title: "Journal — Le Studio Viral",
  description: "Notes and news from Le Studio Viral.",
};
export default async function EnglishBlog() {
  const { items, configured } = await listBlogPosts(
    "en",
    undefined,
    undefined,
    24,
  );
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href="/en"
          pageKey="blog"
          locale="en"
          field="link-1"
        >
          <ManagedText pageKey="blog" locale="en" field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href="/en"
          pageKey="blog"
          locale="en"
          field="link-2"
        >
          <ManagedText pageKey="blog" locale="en" field="text-2">
            ← Home · FR
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={styles.intro}>
        <h1>
          <PageTitle pageKey="blog" locale="en">
            Ideas in motion.
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="blog" locale="en">
            Behind the scenes, reflections and news from the studio.
          </PageIntro>
        </p>
      </section>
      {!configured || !items.length ? (
        <section className={styles.empty}>
          <h2>
            {configured ? "No articles published yet" : "Journal coming soon"}
          </h2>
          <p>
            <ManagedText pageKey="blog" locale="en" field="text-3">
              English articles will appear here when published.
            </ManagedText>
          </p>
        </section>
      ) : (
        <section className={styles.results}>
          {items.map((post) => (
            <Link
              className={styles.card}
              href={`/en/blog/${encodeURIComponent(post.slug)}`}
              key={post.id}
            >
              <p className={styles.eyebrow}>
                {post.featured ? "FEATURED" : "STUDIO JOURNAL"}
              </p>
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
      <ManagedPageContent pageKey="blog" locale="en" />
    </main>
  );
}

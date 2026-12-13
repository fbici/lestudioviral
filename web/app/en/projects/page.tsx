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
import { listCatalog } from "../../../features/catalog/repository";
import styles from "../../../features/catalog/catalog.module.css";
export const metadata = {
  title: "Projects — Le Studio Viral",
  description: "Projects and experiments published by Le Studio Viral.",
};
export default async function EnglishProjects() {
  const { items, configured } = await listCatalog({
    locale: "en",
    page: 1,
    pageSize: 48,
  });
  return (
    <main className={styles.page}>
      <section className={`${styles.intro} public-page-intro`}>
        <h1>
          <PageTitle pageKey="projects" locale="en">
            Ideas in motion.
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="projects" locale="en">
            Projects and experiments published by the studio.
          </PageIntro>
        </p>
      </section>
      {!configured || !items.length ? (
        <section className={styles.empty}>
          <h2>
            {configured
              ? "No translated projects yet"
              : "Catalogue coming soon"}
          </h2>
          <p>
            <ManagedText pageKey="projects" locale="en" field="text-1">
              Only published projects with an English translation appear here.
            </ManagedText>
          </p>
        </section>
      ) : (
        <section className={styles.results}>
          {items.map((item) => {
            const cover = item.media.find(
              (media) => media.role === "cover" || media.role === "gallery",
            );
            return (
              <Link
                className={styles.card}
                href={`/en/projects/${encodeURIComponent(item.translation.slug)}`}
                key={item.id}
              >
                {cover && (
                  <div className={styles.cardVisual}>
                    <img src={cover.url} alt={cover.alt} loading="lazy" />
                  </div>
                )}
                <div className={styles.cardMeta}>
                  <span>{item.item_type.toUpperCase()}</span>
                  {item.featured && <span>FEATURED</span>}
                </div>
                <h2>{item.translation.title}</h2>
                <p>{item.translation.excerpt}</p>
              </Link>
            );
          })}
        </section>
      )}
      <ManagedPageContent pageKey="projects" locale="en" />
    </main>
  );
}

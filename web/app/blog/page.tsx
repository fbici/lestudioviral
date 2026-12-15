import { type Locale } from "../../lib/i18n";
import { translator, localizedPath } from "../../lib/i18n";
import { JournalCard } from "../../components/journal-card";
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
export const metadata = {
  title: "Journal — Le Studio Viral",
  description: "Les notes, idées et actualités du Studio Viral.",
};
export default async function BlogPage({
  searchParams,
  locale = "fr",
}: {
  searchParams: Promise<SearchParams>;
  locale?: Locale;
}) {
  const t = translator(locale);
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const params = await searchParams;
  const query = first(params.q)?.trim().slice(0, 80);
  const { configured, items } = await listBlogPosts(
    locale,
    query,
    undefined,
    24,
  );
  const featured = items.find((post) => post.featured);
  const remaining = items.filter((post) => post.id !== featured?.id);
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href={localizedPath("/", locale)}
          pageKey="blog"
          locale={locale}
          field="link-1"
        >
          <ManagedText pageKey="blog" locale={locale} field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href={localizedPath("/", locale)}
          pageKey="blog"
          locale={locale}
          field="link-2"
        >
          <ManagedText pageKey="blog" locale={locale} field="text-2">
            {t("← Accueil")}
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={styles.intro}>
        <h1>
          <PageTitle pageKey="blog" locale={locale}>
            {t("Idées en mouvement.")}
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="blog" locale={locale}>
            {t("Les coulisses, réflexions et nouvelles du studio.")}
          </PageIntro>
        </p>
      </section>
      <form
        className={styles.filter}
        action={localizedPath("/blog", locale)}
        method="get"
      >
        <div className={styles.field}>
          <label htmlFor="q">{t("Rechercher un article")}</label>
          <input id="q" name="q" defaultValue={query} maxLength={80} />
        </div>
        <button className={styles.button}>{t("Rechercher")}</button>
      </form>
      {!configured || !items.length ? (
        <section className={styles.empty}>
          <h2>
            {!configured
              ? t("Journal en préparation")
              : t("Aucun article publié")}
          </h2>
          <p>
            {!configured
              ? t(
                  "La base de contenus sera connectée avant la publication des notes.",
                )
              : t("Les articles apparaîtront ici après leur publication.")}
          </p>
        </section>
      ) : (
        <>
          {featured && (
            <div className="journal-feature">
              <JournalCard post={featured} featured locale={locale} />
            </div>
          )}
          {remaining.length > 0 && (
            <section className="journal-feed" aria-label="Articles">
              {remaining.map((post) => (
                <JournalCard key={post.id} post={post} locale={locale} />
              ))}
            </section>
          )}
        </>
      )}
      <ManagedPageContent pageKey="blog" locale={locale} />
    </main>
  );
}

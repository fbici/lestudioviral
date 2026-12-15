import { ContentLanguageNote } from "./content-language-note";
import Link from "next/link";
import type { BlogPost } from "../features/content/repository";
export function JournalCard({
  post,
  locale = "fr",
  featured = false,
  headingLevel = 2,
}: {
  post: BlogPost;
  locale?: "fr" | "en";
  featured?: boolean;
  headingLevel?: 2 | 3;
}) {
  const en = locale === "en";
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <Link
      href={`${en ? "/en" : ""}/blog/${encodeURIComponent(post.slug)}`}
      className={`journal-card${featured ? " journal-card--featured" : ""}`}
    >
      <div className="journal-card__copy">
        <div className="journal-card__meta">
          {featured && <span>{en ? "Featured" : "À la une"}</span>}
          {post.publishedAt && (
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString(
                en ? "en-GB" : "fr-FR",
                { day: "numeric", month: "short", year: "numeric" },
              )}
            </time>
          )}
          {post.categories.slice(0, 1).map((c) => (
            <span key={c.slug}>{c.name}</span>
          ))}
        </div>
        <ContentLanguageNote
          locale={locale}
          contentLocale={post.contentLocale}
        />
        <Heading lang={post.contentLocale}>{post.title}</Heading>
        {post.excerpt && <p>{post.excerpt}</p>}
        <span className="journal-card__read">
          {en ? "Read the story" : "Lire l’article"}{" "}
          <span aria-hidden="true">↗</span>
        </span>
      </div>
      <div
        className={`journal-card__visual${!post.coverUrl ? " journal-card__visual--empty" : ""}`}
      >
        {post.coverUrl ? (
          <img
            src={post.coverUrl}
            alt={post.coverAlt || ""}
            loading={featured ? "eager" : "lazy"}
            decoding="async"
          />
        ) : (
          <span aria-hidden="true">
            LSV<span>JOURNAL</span>
          </span>
        )}
        <span className="journal-card__corner" aria-hidden="true">
          ↗
        </span>
      </div>
    </Link>
  );
}

import { ContentLanguageNote } from "./content-language-note";
import Link from "next/link";
import type { BlogPost } from "../features/content/repository";
import { getReadingTime } from "../features/content/repository";
import { ArticleReadingProgress } from "./article-reading-progress";
import { MarkdownContent } from "./markdown-content";
export function ArticleDetail({
  post,
  locale = "fr",
}: {
  post: BlogPost;
  locale?: "fr" | "en";
}) {
  const en = locale === "en";
  return (
    <main className="public-article-page">
      <ArticleReadingProgress />
      <div
        className={`public-article-hero${post.coverUrl ? " public-article-hero--illustrated" : ""}`}
      >
        <header className="public-article-header">
          <Link className="case-back" href={en ? "/en/blog" : "/blog"}>
            ← {en ? "Back to the journal" : "Retour au journal"}
          </Link>
          <ContentLanguageNote
            locale={locale}
            contentLocale={post.contentLocale}
            detail
          />
          <h1 lang={post.contentLocale}>{post.title}</h1>
          <div className="public-article-meta">
            <span>
              {getReadingTime(post.body)} {en ? "min read" : "min de lecture"}
            </span>
            {post.publishedAt && (
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString(
                  en ? "en-GB" : "fr-FR",
                  { day: "numeric", month: "long", year: "numeric" },
                )}
              </time>
            )}
            {post.categories.map((category) => (
              <span key={category.slug}>{category.name}</span>
            ))}
          </div>
          {post.excerpt && (
            <p className="public-article-excerpt">{post.excerpt}</p>
          )}
        </header>
        {post.coverUrl && (
          <figure className="public-article-cover">
            <img
              src={post.coverUrl}
              alt={post.coverAlt || post.title}
              fetchPriority="high"
              decoding="async"
            />
          </figure>
        )}
      </div>
      <article className="public-article-body">
        <MarkdownContent text={post.body} />
      </article>
      <footer className="public-article-footer">
        <span>◇</span>
        <p>
          {en
            ? "An idea worth exploring together?"
            : "Une idée à explorer ensemble ?"}
        </p>
        <Link
          href={en ? "/en/contact" : "/contact"}
          className="lux-button lux-button--outline"
        >
          {en ? "Start a conversation" : "Poursuivons la conversation"} ↗
        </Link>
        <Link className="public-return" href={en ? "/en/blog" : "/blog"}>
          {en ? "All articles" : "Tous les articles"} →
        </Link>
      </footer>
    </main>
  );
}

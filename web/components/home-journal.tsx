import { type Locale } from "../lib/i18n";
import { translator, localizedPath } from "../lib/i18n";
import Link from "next/link";
import type { ReactNode } from "react";
import type { BlogPost } from "../features/content/repository";
import { JournalCard } from "./journal-card";
export function HomeJournal({
  posts,
  title,
  locale = "fr",
}: {
  posts: BlogPost[];
  title?: ReactNode;
  locale?: Locale;
}) {
  const t = translator(locale);
  const stories = posts.slice(0, 3);
  if (!stories.length) return null;
  return (
    <section className="home-journal" aria-labelledby="home-journal-title">
      <header>
        <h2 id="home-journal-title">
          {title || t("Dans le journal du studio.")}
        </h2>
        <Link
          className="lux-button lux-button--outline"
          href={localizedPath("/blog", locale)}
        >
          {t("Tous les articles ↗")}
        </Link>
      </header>
      <div className="home-journal__grid">
        {stories.map((post, index) => (
          <JournalCard
            key={post.id}
            post={post}
            featured={index === 0 && stories.length !== 2}
            headingLevel={3}
            locale={locale}
          />
        ))}
      </div>
    </section>
  );
}

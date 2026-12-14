import Link from "next/link";
import type { ReactNode } from "react";
import type { BlogPost } from "../features/content/repository";
import { JournalCard } from "./journal-card";

export function HomeJournal({
  posts,
  title = "Dans le journal du studio.",
}: {
  posts: BlogPost[];
  title?: ReactNode;
}) {
  const stories = posts.slice(0, 3);
  if (!stories.length) return null;
  return (
    <section className="home-journal" aria-labelledby="home-journal-title">
      <header>
        <h2 id="home-journal-title">{title}</h2>
        <Link href="/blog">Tous les articles ↗</Link>
      </header>
      <div className="home-journal__grid">
        {stories.map((post, index) => (
          <JournalCard
            key={post.id}
            post={post}
            featured={index === 0 && stories.length !== 2}
            headingLevel={3}
          />
        ))}
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicPage } from "../../features/content/repository";
import styles from "../../features/catalog/catalog.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublicPage(slug, "fr");
  return page
    ? {
        title: page.seoTitle || `${page.title} — Le Studio Viral`,
        description: page.seoDescription || undefined,
      }
    : { title: "Page introuvable — Le Studio Viral" };
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPublicPage(slug, "fr");
  if (!page) notFound();

  return (
    <main className={`${styles.page} cms-page`}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          LE STUDIO VIRAL
        </Link>
        <Link className={styles.back} href="/">
          ← Accueil
        </Link>
      </header>
      <article>
        {page.sections.map((section, index) => {
          const heading = stringValue(section.content.heading);
          const body = stringValue(section.content.body);
          const caption = stringValue(section.content.caption);
          const linkLabel = stringValue(section.content.linkLabel);
          const linkUrl = safeLink(stringValue(section.content.linkUrl));
          if (!heading && !body && !caption) return null;
          return (
            <section
              className={`cms-section cms-section--${section.type}`}
              key={`${section.type}-${index}`}
            >
              {section.type === "hero" ? (
                <div className="section-wrap">
                  <h1>{heading || page.title}</h1>
                  {body && <p>{body}</p>}
                  {linkLabel && linkUrl && (
                    <Link className="manifesto__cta" href={linkUrl}>
                      {linkLabel} <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="cms-section__inner">
                  {heading && <h2>{heading}</h2>}
                  {body && <p>{body}</p>}
                  {caption && <p className="cms-section__caption">{caption}</p>}
                  {linkLabel && linkUrl && (
                    <Link className="text-link" href={linkUrl}>
                      {linkLabel} <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </div>
              )}
            </section>
          );
        })}
        <footer className="cms-page__footer">
          <Link href="/contact">
            Parler au studio <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </article>
    </main>
  );
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function safeLink(value: string | null): string | null {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

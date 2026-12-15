import { localizedPath } from "../lib/i18n";
import Link from "next/link";
import type { ReactNode } from "react";
import { getSitePage } from "../features/site-content/repository";
import type { SiteDocument } from "../features/site-content/schema";
import { MarkdownContent } from "./markdown-content";
export async function PageTitle({
  pageKey,
  locale = "fr",
  children,
}: {
  pageKey: string;
  locale?: string;
  children: ReactNode;
}) {
  const page = await getSitePage(pageKey, locale);
  return <>{page.title || children}</>;
}
export async function PageIntro({
  pageKey,
  locale = "fr",
  children,
}: {
  pageKey: string;
  locale?: string;
  children: ReactNode;
}) {
  const page = await getSitePage(pageKey, locale);
  return <>{page.intro || children}</>;
}
export function PageDocumentView({
  document,
  locale = "fr",
}: {
  document: SiteDocument;
  locale?: string;
}) {
  return (
    <div className="managed-page-sections">
      {document.sections
        .filter((s) => s.visible)
        .map((s) => (
          <section
            key={s.id}
            className={`managed-section managed-section--${s.type}`}
          >
            {s.title && <h2>{s.title}</h2>}
            {s.imageUrl && (
              <img src={s.imageUrl} alt={s.imageAlt} loading="lazy" />
            )}
            {s.body && <MarkdownContent text={s.body} />}
            {s.type === "faq"
              ? s.items.map((item, i) => (
                  <details key={i}>
                    <summary>
                      {item.title}
                      <span>+</span>
                    </summary>
                    <MarkdownContent text={item.body} />
                  </details>
                ))
              : s.items.length > 0 && (
                  <div className="managed-cards">
                    {s.items.map((item, i) => (
                      <article key={i}>
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        <h3>{item.title}</h3>
                        <MarkdownContent text={item.body} />
                      </article>
                    ))}
                  </div>
                )}
            {s.linkLabel && s.linkUrl && (
              <Link
                className="lux-button"
                href={localizedPath(s.linkUrl, locale === "en" ? "en" : "fr")}
              >
                {s.linkLabel} ↗
              </Link>
            )}
          </section>
        ))}
    </div>
  );
}
export async function ManagedPageContent({
  pageKey,
  locale = "fr",
}: {
  pageKey: string;
  locale?: string;
}) {
  return (
    <PageDocumentView
      document={await getSitePage(pageKey, locale)}
      locale={locale}
    />
  );
}
export async function ManagedText({
  pageKey,
  locale = "fr",
  field,
  children,
}: {
  pageKey: string;
  locale?: string;
  field: string;
  children: ReactNode;
}) {
  const doc = await getSitePage(pageKey, locale);
  return <>{doc.elements?.[field] || children}</>;
}
export async function ManagedImage({
  pageKey,
  locale = "fr",
  field,
  ...props
}: import("react").ImgHTMLAttributes<HTMLImageElement> & {
  pageKey: string;
  locale?: string;
  field: string;
}) {
  const doc = await getSitePage(pageKey, locale);
  const shared =
    locale === "en" && !doc.elements?.[field]
      ? await getSitePage(pageKey, "fr")
      : null;
  return (
    <img
      {...props}
      src={doc.elements?.[field] || shared?.elements?.[field] || props.src}
    />
  );
}
export async function ManagedLink({
  pageKey,
  locale = "fr",
  field,
  ...props
}: import("react").ComponentProps<typeof Link> & {
  pageKey: string;
  locale?: string;
  field: string;
}) {
  const doc = await getSitePage(pageKey, locale);
  return (
    <Link
      {...props}
      href={localizedPath(
        String(doc.elements?.[field] || props.href || ""),
        locale === "en" ? "en" : "fr",
      )}
    />
  );
}
export async function ManagedAnchor({
  pageKey,
  locale = "fr",
  field,
  ...props
}: import("react").AnchorHTMLAttributes<HTMLAnchorElement> & {
  pageKey: string;
  locale?: string;
  field: string;
}) {
  const doc = await getSitePage(pageKey, locale);
  return (
    <a
      {...props}
      href={localizedPath(
        String(doc.elements?.[field] || props.href || ""),
        locale === "en" ? "en" : "fr",
      )}
    />
  );
}

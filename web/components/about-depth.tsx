import { aboutDepthData } from "../features/site-content/about-copy";
import type { Locale } from "../lib/i18n";
import { ManagedText } from "./managed-page-content";
import Link from "next/link";
import { localizedPath } from "../lib/i18n";
export function AboutDepth({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const copy = aboutDepthData(locale);
  const { capabilities, steps } = copy;
  const text = (field: string, children: string = copy.texts[field] || "") => (
    <ManagedText pageKey="about" locale={locale} field={`depth-${field}`}>
      {children}
    </ManagedText>
  );
  return (
    <div className="about-depth">
      <section className="about-depth__practice">
        <div className="section-introduction">
          <h2>{text("practice-title")}</h2>
          <p>{text("practice-intro")}</p>
        </div>
        <div className="about-practice-grid">
          {capabilities.map(([title, body], i) => (
            <article key={i}>
              <span aria-hidden="true">0{i + 1} ↗</span>
              <h3>{text(`practice-${i}-title`, title)}</h3>
              <p>{text(`practice-${i}-body`, body)}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="about-method">
        <div className="section-introduction">
          <h2>{text("method-title")}</h2>
          <p>{text("method-intro")}</p>
        </div>
        <ol>
          {steps.map(([title, body], i) => (
            <li key={i}>
              <span>0{i + 1}</span>
              <h3>{text(`step-${i}-title`, title)}</h3>
              <p>{text(`step-${i}-body`, body)}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="about-dialogue">
        <div>
          <h2>{text("dialogue-title")}</h2>
          <p>{text("dialogue-body")}</p>
        </div>
        <Link
          className="lux-button lux-button--outline"
          href={localizedPath("/projets", locale)}
        >
          {en ? "Explore our work ↗" : "Explorer nos réalisations ↗"}
        </Link>
      </section>
    </div>
  );
}

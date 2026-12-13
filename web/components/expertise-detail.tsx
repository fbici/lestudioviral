import Link from "next/link";
import type { Expertise } from "../features/offers/repository";
import { Icon } from "./ui/icon";
import { MarkdownContent } from "./markdown-content";
export function ExpertiseDetail({ item }: { item: Expertise }) {
  return (
    <main className="public-expertise-detail">
      <section className="expertise-detail-hero">
        <Link href="/expertises" className="case-back">
          ← Toutes les expertises
        </Link>
        <p className="lux-eyebrow">
          LE SAVOIR-FAIRE DU STUDIO{item.featured ? " / À LA UNE" : ""}
        </p>
        <div>
          <h1>{item.title}</h1>
          <Icon name="layers" width="130" height="130" />
        </div>
        {item.description && <MarkdownContent text={item.description} />}
        <Link className="lux-button" href="/contact">
          Parlons de votre projet ↗
        </Link>
      </section>
      {item.benefits.length > 0 && (
        <section className="expertise-benefits">
          <p className="lux-eyebrow">DE L’INTENTION À LA RÉALISATION</p>
          <h2>Ce que nous construisons avec vous.</h2>
          <div>
            {item.benefits.map((benefit, i) => (
              <article key={benefit}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <Icon name="check" width="22" height="22" />
                <p>{benefit}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="public-detail-cta">
        <p className="lux-eyebrow">VOTRE AMBITION, NOTRE POINT DE DÉPART</p>
        <h2>Donnons forme à votre vision.</h2>
        <div className="lux-actions">
          <Link href="/projets" className="lux-button lux-button--outline">
            Explorer nos projets
          </Link>
          <Link href="/contact" className="lux-button">
            Rencontrons-nous ↗
          </Link>
        </div>
      </section>
    </main>
  );
}

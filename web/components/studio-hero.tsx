import type { ReactNode } from "react";
import Link from "next/link";
import { StudioSignals } from "./studio-signals";
import { ClockworkLens } from "./visuals/clockwork-lens";
import type { Locale } from "../lib/i18n";
export function StudioHero({
  locale = "fr",
  title,
  intro,
}: {
  locale?: Locale;
  title: ReactNode;
  intro: ReactNode;
}) {
  return (
    <section className="creative-hero">
      <div className="creative-hero__copy">
        <h1>{title}</h1>
        <p>{intro}</p>
        <Link
          href="#studio-creations"
          className="lux-button lux-button--outline"
        >
          {locale === "en"
            ? "Explore the creations ↓"
            : "Explorer les créations ↓"}
        </Link>
      </div>
      <StudioSignals locale={locale} />
      <div className="creative-hero__visual" aria-hidden="true">
        <ClockworkLens locale={locale} />
      </div>
    </section>
  );
}

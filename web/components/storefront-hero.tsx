import { Icon } from "./ui/icon";
import type { Locale } from "../lib/i18n";
export function StorefrontHero({
  name,
  intro,
  url,
  store,
  count,
  locale = "fr",
}: {
  name: string;
  intro: string;
  url: string;
  store: "lsv" | "academi-digital";
  count: number;
  locale?: Locale;
}) {
  const en = locale === "en";
  return (
    <section className="storefront-hero" aria-labelledby="storefront-title">
      <div>
        <h1 id="storefront-title">{name}</h1>
        <p>{intro}</p>
        <div className="storefront-hero__actions">
          <a
            className="lux-button lux-button--outline"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {en ? "Official Chariow shop" : "Boutique officielle Chariow"} ↗
          </a>
          <span>
            {count}{" "}
            {en
              ? count === 1
                ? "published resource"
                : "published resources"
              : count === 1
                ? "ressource publiée"
                : "ressources publiées"}
          </span>
        </div>
      </div>
      <div className="storefront-hero__art" aria-hidden="true">
        <Icon
          name={store === "lsv" ? "layers" : "book"}
          width="45"
          height="45"
        />
        <b>{store === "lsv" ? "LSV" : "AD"}</b>
        <span>{en ? "Digital editions" : "Éditions numériques"}</span>
      </div>
    </section>
  );
}

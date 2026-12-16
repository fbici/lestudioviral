import Link from "next/link";
import type { Locale } from "../lib/i18n";
import { localizedPath } from "../lib/i18n";
import type { Expertise } from "../features/offers/repository";
import { expertiseIcon } from "../features/offers/icons";
import {
  homeExpertiseGroups,
  shortDescription,
} from "../features/offers/presentation";
import { ContentLanguageNote } from "./content-language-note";
import { Icon } from "./ui/icon";
export function HomeExpertises({
  items,
  locale = "fr",
}: {
  items: Expertise[];
  locale?: Locale;
}) {
  const en = locale === "en";
  const groups = homeExpertiseGroups(items);
  return (
    <div className="home-expertises">
      <div className="lux-capabilities lux-capabilities--categories">
        {groups.map(
          ({ id, category, representative: item, items: offers }, index) => (
            <Link
              className={`lux-capability lux-capability--${index}`}
              key={id}
              href={`${localizedPath("/expertises", locale)}?categorie=${encodeURIComponent(id)}`}
              data-category-id={id}
            >
              <div className="home-expertise-heading">
                <Icon
                  name={expertiseIcon(item.iconName)}
                  width="30"
                  height="30"
                />
                <small>
                  {en
                    ? `${offers.length} ${offers.length === 1 ? "expertise" : "expertises"}`
                    : `${offers.length} expertise${offers.length > 1 ? "s" : ""}`}
                </small>
              </div>
              <h2 lang={category?.contentLocale}>
                {category?.name || (en ? "Unclassified" : "Non classée")}
              </h2>
              {item.illustrationUrl && (
                <img
                  className="lux-capability__image"
                  src={item.illustrationUrl}
                  alt=""
                  loading="lazy"
                />
              )}
              <ContentLanguageNote
                locale={locale}
                contentLocale={item.contentLocale}
              />
              <h3 lang={item.contentLocale}>{item.title}</h3>
              <p lang={item.contentLocale}>
                {shortDescription(item.description)}
              </p>
              <div className="home-expertise-cta">
                {en ? "Explore this expertise" : "Explorer cette expertise"}
                {offers.length > 1
                  ? en
                    ? " and more"
                    : " et les autres"
                  : ""}{" "}
                <b aria-hidden="true">↗</b>
              </div>
            </Link>
          ),
        )}
        {!groups.length && (
          <Link
            className="lux-capability home-expertises-empty"
            href={localizedPath("/expertises", locale)}
          >
            <Icon name="layers" width="30" height="30" />
            <h2>{en ? "Technology & creation" : "Technologie & création"}</h2>
            <p>
              {en
                ? "Discover the studio’s areas of expertise."
                : "Découvrez les domaines d’intervention du studio."}
            </p>
          </Link>
        )}
      </div>
      <Link
        className="home-expertises-all lux-button lux-button--outline"
        href={localizedPath("/expertises", locale)}
      >
        {en ? "All expertises" : "Toutes les expertises"} ↗
      </Link>
    </div>
  );
}

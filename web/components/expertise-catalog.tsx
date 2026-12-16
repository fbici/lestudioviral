"use client";

import { ContentLanguageNote } from "./content-language-note";

import { type Locale } from "../lib/i18n";
import { translator, localizedPath } from "../lib/i18n";
import { useState } from "react";
import Link from "next/link";
import type { Expertise } from "../features/offers/repository";
import { expertiseIcon } from "../features/offers/icons";
import { shortDescription } from "../features/offers/presentation";
import { Icon } from "./ui/icon";
export function ExpertiseCatalog({
  items,
  configured,
  locale = "fr",
  initialCategory = "all",
}: {
  items: Expertise[];
  configured: boolean;
  locale?: Locale;
  initialCategory?: string;
}) {
  const t = translator(locale);
  const categories = Array.from(
    new Map(
      items
        .flatMap((item) => item.categories || [])
        .map((category) => [category.id, category]),
    ).values(),
  );
  const validInitial =
    initialCategory === "unclassified" ||
    categories.some((c) => c.id === initialCategory)
      ? initialCategory
      : "all";
  const [active, setActive] = useState(validInitial);
  const unclassified = items.some((item) => !item.categories?.length);
  const filters = [
    { id: "all", name: t("Tout") },
    ...categories,
    ...(unclassified
      ? [
          {
            id: "unclassified",
            name: locale === "en" ? "Unclassified" : "Non classée",
          },
        ]
      : []),
  ];
  const visible = items.filter(
    (item) =>
      active === "all" ||
      (active === "unclassified"
        ? !item.categories?.length
        : item.categories?.some((category) => category.id === active)),
  );
  return (
    <>
      <nav
        className="lux-expertise-filters"
        aria-label={t("Filtrer les expertises")}
      >
        {filters.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={active === id}
            onClick={() => setActive(id)}
          >
            {name}
          </button>
        ))}
      </nav>
      {visible.length ? (
        <section className="lux-expertise-grid" aria-label="Expertises">
          {visible.map((item) => (
            <Link
              className={`lux-expertise-card${item.featured ? " is-featured" : ""}`}
              href={localizedPath(
                `/expertises/${encodeURIComponent(item.slug)}`,
                locale,
              )}
              key={item.id}
            >
              {item.illustrationUrl && (
                <img
                  className="expertise-card-illustration"
                  src={item.illustrationUrl}
                  alt={item.illustrationAlt || ""}
                  loading="lazy"
                />
              )}
              <Icon
                name={expertiseIcon(item.iconName)}
                width="54"
                height="54"
              />
              <ContentLanguageNote
                locale={locale}
                contentLocale={item.contentLocale}
              />
              <h2 lang={item.contentLocale}>{item.title}</h2>
              <div className="expertise-category-tags">
                {item.categories?.length ? (
                  item.categories.map((category) => (
                    <small key={category.id}>{category.name}</small>
                  ))
                ) : (
                  <small>
                    {locale === "en" ? "Unclassified" : "Non classée"}
                  </small>
                )}
              </div>
              <p className="expertise-card-summary">
                {shortDescription(item.description, 180)}
              </p>
              <span>{t("Découvrir →")}</span>
            </Link>
          ))}
        </section>
      ) : (
        <section className="lux-empty">
          <Icon name="layers" width="42" height="42" />
          <h2>
            {items.length
              ? t("Aucune expertise dans cette sélection")
              : configured
                ? t("De nouvelles expertises, bientôt.")
                : t("Notre catalogue se prépare.")}
          </h2>
          <p>{t("Parlons de vos besoins pour imaginer la bonne solution.")}</p>
          <Link
            className="lux-button lux-button--outline"
            href={localizedPath("/contact", locale)}
          >
            {t("Échanger avec le studio ↗")}
          </Link>
        </section>
      )}
    </>
  );
}

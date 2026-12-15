"use client";

import { type Locale } from "../lib/i18n";
import { translator, localizedPath } from "../lib/i18n";
import { useState } from "react";
import Link from "next/link";
import type { Expertise } from "../features/offers/repository";
import { Icon, type IconName } from "./ui/icon";
export function ExpertiseCatalog({
  items,
  configured,
  locale = "fr",
}: {
  items: Expertise[];
  configured: boolean;
  locale?: Locale;
}) {
  const t = translator(locale);
  const groups: {
    label: string;
    terms: string[];
    icon: IconName;
  }[] = [
    {
      label: t("Développement"),
      terms: [
        "development",
        "développement",
        "web",
        "application",
        "mobile",
        "code",
      ],
      icon: "code",
    },
    {
      label: t("Intelligence artificielle"),
      terms: [
        "intelligence",
        "data",
        "automation",
        "donnée",
        "automatisation",
        " ia",
      ],
      icon: "cpu",
    },
    {
      label: t("Design & création"),
      terms: [
        "creative",
        "video",
        "identity",
        "design",
        "création",
        "visuel",
        "vidéo",
        "photo",
        "identité",
      ],
      icon: "camera",
    },
    {
      label: "Immersion",
      terms: ["immers", "augmented", "virtual", "augmentée", "virtuelle", "3d"],
      icon: "layers",
    },
  ];
  const groupOf = (item: Expertise) =>
    groups.find((group) =>
      group.terms.some((term) =>
        `${item.title} ${item.description ?? ""}`
          .toLocaleLowerCase("fr")
          .includes(term),
      ),
    );
  const [active, setActive] = useState(t("Tout"));
  const visible =
    active === t("Tout")
      ? items
      : items.filter((item) => groupOf(item)?.label === active);
  return (
    <>
      <nav
        className="lux-expertise-filters"
        aria-label={t("Filtrer les expertises")}
      >
        {[t("Tout"), ...groups.map((group) => group.label)].map((label) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === label}
            onClick={() => setActive(label)}
          >
            {label}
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
                name={groupOf(item)?.icon ?? "network"}
                width="54"
                height="54"
              />
              <h2>{item.title}</h2>
              <p>{item.description}</p>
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

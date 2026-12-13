"use client";
import { useState } from "react";
import Link from "next/link";
import type { Expertise } from "../features/offers/repository";
import { Icon, type IconName } from "./ui/icon";
const groups: { label: string; terms: string[]; icon: IconName }[] = [
  {
    label: "Développement",
    terms: ["développement", "web", "application", "mobile", "code"],
    icon: "code",
  },
  {
    label: "Intelligence artificielle",
    terms: ["intelligence", "donnée", "automatisation", " ia"],
    icon: "cpu",
  },
  {
    label: "Design & création",
    terms: ["design", "création", "visuel", "vidéo", "photo", "identité"],
    icon: "camera",
  },
  {
    label: "Immersion",
    terms: ["immers", "augmentée", "virtuelle", "3d"],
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
export function ExpertiseCatalog({
  items,
  configured,
}: {
  items: Expertise[];
  configured: boolean;
}) {
  const [active, setActive] = useState("Tout");
  const visible =
    active === "Tout"
      ? items
      : items.filter((item) => groupOf(item)?.label === active);
  return (
    <>
      <nav
        className="lux-expertise-filters"
        aria-label="Filtrer les expertises"
      >
        {["Tout", ...groups.map((group) => group.label)].map((label) => (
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
              href={`/expertises/${encodeURIComponent(item.slug)}`}
              key={item.id}
            >
              <Icon
                name={groupOf(item)?.icon ?? "network"}
                width="54"
                height="54"
              />
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <span>Découvrir →</span>
            </Link>
          ))}
        </section>
      ) : (
        <section className="lux-empty">
          <Icon name="layers" width="42" height="42" />
          <h2>
            {items.length
              ? "Aucune expertise dans cette sélection"
              : configured
                ? "De nouvelles expertises, bientôt."
                : "Notre catalogue se prépare."}
          </h2>
          <p>Parlons de vos besoins pour imaginer la bonne solution.</p>
          <Link className="lux-button lux-button--outline" href="/contact">
            Échanger avec le studio ↗
          </Link>
        </section>
      )}
    </>
  );
}

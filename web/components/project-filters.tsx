"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { localizedPath, translator, type Locale } from "../lib/i18n";
import type { CatalogFilters } from "../features/catalog/types";

export function ProjectFilters({
  locale = "fr",
  filters,
  categories,
  technologies,
}: {
  locale?: Locale;
  filters: CatalogFilters;
  categories: { category_id: string; name: string }[];
  technologies: { id: string; name: string }[];
}) {
  const t = translator(locale),
    en = locale === "en";
  const [expanded, setExpanded] = useState(false);
  const count = [
    filters.type,
    filters.category,
    filters.technology,
    filters.year,
    filters.progress,
    filters.featured,
  ].filter(Boolean).length;
  useEffect(() => {
    const media = window.matchMedia("(min-width: 761px)");
    const update = () => setExpanded(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return (
    <form
      className="project-filters"
      action={localizedPath("/projets", locale)}
      method="get"
      aria-label={en ? "Filter projects" : "Filtrer les projets"}
    >
      <div className="project-filters__search">
        <label htmlFor="project-search">
          {t("Rechercher")}
          <input
            id="project-search"
            name="q"
            type="search"
            defaultValue={filters.query}
            placeholder={t("Un projet, une technologie…")}
            maxLength={80}
          />
        </label>
        <button className="lux-button" type="submit">
          {en ? "Search" : "Rechercher"}
        </button>
      </div>
      <details
        className="project-filters__details"
        open={expanded}
        onToggle={(event) => setExpanded(event.currentTarget.open)}
      >
        <summary>
          <span>
            {en ? "Filters" : "Filtres"}
            {count > 0 && (
              <small>
                {count} {en ? "active" : "actifs"}
              </small>
            )}
          </span>
          <span className="project-filters__chevron" aria-hidden="true">
            ⌄
          </span>
        </summary>
        <div className="project-filters__fields">
          <label htmlFor="project-type">
            Type
            <select
              id="project-type"
              name="type"
              defaultValue={filters.type || ""}
            >
              <option value="">{t("Tous les types")}</option>
              <option value="project">{t("Projet")}</option>
              <option value="experiment">{t("Expérimentation")}</option>
            </select>
          </label>
          <label htmlFor="project-category">
            {t("Catégorie")}
            <select
              id="project-category"
              name="category"
              defaultValue={filters.category || ""}
            >
              <option value="">{t("Toutes les catégories")}</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="project-technology">
            {t("Technologie")}
            <select
              id="project-technology"
              name="technology"
              defaultValue={filters.technology || ""}
            >
              <option value="">{t("Toutes les technologies")}</option>
              {technologies.map((tech) => (
                <option key={tech.id} value={tech.id}>
                  {tech.name}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="project-year">
            {t("Année")}
            <input
              id="project-year"
              name="year"
              inputMode="numeric"
              pattern="[0-9]{4}"
              placeholder="2026"
              defaultValue={filters.year || ""}
            />
          </label>
          <label htmlFor="project-progress">
            {t("Avancement")}
            <select
              id="project-progress"
              name="progress"
              defaultValue={filters.progress || ""}
            >
              <option value="">{t("Tous")}</option>
              <option value="planned">{t("Prévu")}</option>
              <option value="in_progress">{t("En cours")}</option>
              <option value="paused">{t("En pause")}</option>
              <option value="completed">{t("Terminé")}</option>
            </select>
          </label>
          <label className="project-filters__featured">
            <input
              type="checkbox"
              name="featured"
              value="true"
              defaultChecked={filters.featured}
            />
            {t("Mis en avant")}
          </label>
          <div className="project-filters__apply">
            <button className="lux-button lux-button--outline" type="submit">
              {en ? "Apply filters" : "Appliquer les filtres"}
            </button>
          </div>
        </div>
      </details>
      <div className="project-filters__reset">
        {count > 0 && (
          <span>
            {count} {en ? "active filters" : "filtres actifs"}
          </span>
        )}
        <Link href={localizedPath("/projets", locale)}>
          {t("Réinitialiser")}
        </Link>
      </div>
    </form>
  );
}

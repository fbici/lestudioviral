import { isProjectDevelopment } from "../../features/catalog/project-publication";
import { ContentLanguageNote } from "../../components/content-language-note";
import { type Locale } from "../../lib/i18n";
import { translator, localizedPath } from "../../lib/i18n";
import {
  ManagedLink,
  ManagedAnchor,
} from "../../components/managed-page-content";
import {
  ManagedText,
  ManagedImage,
} from "../../components/managed-page-content";
import {
  ManagedPageContent,
  PageTitle,
  PageIntro,
} from "../../components/managed-page-content";
import Link from "next/link";
import {
  listCatalog,
  listCatalogFacets,
} from "../../features/catalog/repository";
import type { CatalogFilters, CatalogType } from "../../features/catalog/types";
import styles from "../../features/catalog/catalog.module.css";
type SearchParams = Record<string, string | string[] | undefined>;
export const metadata = {
  title: "Projets — Le Studio Viral",
  description:
    "Découvrez les projets et expérimentations publiés par Le Studio Viral.",
};
export default async function ProjectsPage({
  searchParams,
  locale = "fr",
}: {
  searchParams: Promise<SearchParams>;
  locale?: Locale;
}) {
  const t = translator(locale);
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const validTypes: CatalogType[] = ["project", "experiment"];
  const params = await searchParams;
  const rawType = first(params.type);
  const type = validTypes.includes(rawType as CatalogType)
    ? (rawType as CatalogType)
    : undefined;
  const pageNumber = Number(first(params.page));
  const yearNumber = Number(first(params.year));
  const progress = first(params.progress);
  const filters: CatalogFilters = {
    locale,
    types: ["project", "experiment"],
    query: first(params.q)?.trim().slice(0, 80),
    type,
    category: first(params.category),
    technology: first(params.technology),
    year:
      Number.isInteger(yearNumber) && yearNumber >= 2000 && yearNumber <= 2100
        ? yearNumber
        : undefined,
    featured: first(params.featured) === "true",
    progress:
      progress === "planned" ||
      progress === "in_progress" ||
      progress === "paused" ||
      progress === "completed"
        ? progress
        : undefined,
    page: Number.isInteger(pageNumber) ? pageNumber : 1,
  };
  const [{ items, total, page, pageSize, configured }, facets] =
    await Promise.all([listCatalog(filters), listCatalogFacets(locale)]);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href={localizedPath("/", locale)}
          pageKey="projects"
          locale={locale}
          field="link-1"
        >
          <ManagedText pageKey="projects" locale={locale} field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href={localizedPath("/", locale)}
          pageKey="projects"
          locale={locale}
          field="link-2"
        >
          <ManagedText pageKey="projects" locale={locale} field="text-2">
            {t("← Accueil")}
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={styles.intro}>
        <h1>
          <PageTitle pageKey="projects" locale={locale}>
            {t("Les idées en mouvement.")}
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="projects" locale={locale}>
            {t(
              "Parcourez les projets publiés par le studio. Recherchez par nom, domaine ou technologie.",
            )}
          </PageIntro>
        </p>
      </section>
      <form
        className={styles.filter}
        action={localizedPath("/projets", locale)}
        method="get"
      >
        <div className={styles.field}>
          <label htmlFor="q">{t("Rechercher")}</label>
          <input
            id="q"
            name="q"
            defaultValue={filters.query}
            placeholder={t("Un projet, une technologie…")}
            maxLength={80}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="type">Type</label>
          <select id="type" name="type" defaultValue={type ?? ""}>
            <option value="">{t("Tous les types")}</option>
            <option value="project">{t("Projet")}</option>
            <option value="experiment">{t("Expérimentation")}</option>
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="category">{t("Catégorie")}</label>
          <select
            id="category"
            name="category"
            defaultValue={filters.category ?? ""}
          >
            <option value="">{t("Toutes les catégories")}</option>
            {facets.categories.map((category) => (
              <option key={category.category_id} value={category.category_id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="technology">{t("Technologie")}</label>
          <select
            id="technology"
            name="technology"
            defaultValue={filters.technology ?? ""}
          >
            <option value="">{t("Toutes les technologies")}</option>
            {facets.technologies.map((technology) => (
              <option key={technology.id} value={technology.id}>
                {technology.name}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="year">{t("Année")}</label>
          <input
            id="year"
            name="year"
            inputMode="numeric"
            pattern="[0-9]{4}"
            placeholder="2026"
            defaultValue={filters.year ?? ""}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="progress">{t("Avancement")}</label>
          <select
            id="progress"
            name="progress"
            defaultValue={filters.progress ?? ""}
          >
            <option value="">{t("Tous")}</option>
            <option value="planned">{t("Prévu")}</option>
            <option value="in_progress">{t("En cours")}</option>
            <option value="paused">{t("En pause")}</option>
            <option value="completed">{t("Terminé")}</option>
          </select>
        </div>
        <label className={styles.featured}>
          <input
            type="checkbox"
            name="featured"
            value="true"
            defaultChecked={filters.featured}
          />{" "}
          {t("Mis en avant")}
        </label>
        <button className={styles.button} type="submit">
          {t("Filtrer")}
        </button>
        <ManagedLink
          className={styles.reset}
          href={localizedPath("/projets", locale)}
          pageKey="projects"
          locale={locale}
          field="link-3"
        >
          <ManagedText pageKey="projects" locale={locale} field="text-3">
            {t("Réinitialiser")}
          </ManagedText>
        </ManagedLink>
      </form>

      {!configured ? (
        <div className={styles.empty}>
          <h2>
            <ManagedText pageKey="projects" locale={locale} field="text-4">
              {t("Catalogue en préparation")}
            </ManagedText>
          </h2>
          <p>
            <ManagedText pageKey="projects" locale={locale} field="text-5">
              {t(
                "La base de contenus n’est pas encore configurée. Les projets ne seront affichés qu’après leur publication.",
              )}
            </ManagedText>
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>
          <h2>
            <ManagedText pageKey="projects" locale={locale} field="text-6">
              {t("Aucun projet publié")}
            </ManagedText>
          </h2>
          <p>
            {total === 0
              ? t(
                  "Les premières fiches apparaîtront ici après leur validation.",
                )
              : t("Aucun résultat ne correspond à ces filtres.")}
          </p>
        </div>
      ) : (
        <section className={styles.results} aria-label={t("Projets publiés")}>
          {items.map((item) => (
            <Link
              className={styles.card}
              href={localizedPath(
                `/projets/${encodeURIComponent(item.translation.slug)}`,
                locale,
              )}
              key={item.id}
            >
              {item.media.find(
                (media) =>
                  media.mime_type.startsWith("image/") &&
                  (media.role === "cover" || media.role === "gallery"),
              ) && (
                <div className={styles.cardVisual}>
                  <img
                    src={
                      item.media.find(
                        (media) =>
                          media.mime_type.startsWith("image/") &&
                          (media.role === "cover" || media.role === "gallery"),
                      )?.url
                    }
                    alt={
                      item.media.find(
                        (media) =>
                          media.mime_type.startsWith("image/") &&
                          (media.role === "cover" || media.role === "gallery"),
                      )?.alt ?? ""
                    }
                    loading="lazy"
                  />
                </div>
              )}
              <div className={styles.cardMeta}>
                <span>
                  {item.item_type === "project"
                    ? t("Projet")
                    : item.item_type === "product"
                      ? t("Produit")
                      : item.item_type === "creative"
                        ? t("Création")
                        : t("Expérimentation")}
                </span>
                {item.featured && <span>{t("À la une")}</span>}
              </div>
              <ContentLanguageNote
                locale={locale}
                contentLocale={item.translation.locale}
              />
              <h2 lang={item.translation.locale}>{item.translation.title}</h2>
              <p>{item.translation.excerpt}</p>
              {isProjectDevelopment(item) && (
                <span className="project-phase">
                  {locale === "en" ? "In development" : "En développement"}
                </span>
              )}
              <div className={styles.tags}>
                {item.categories.slice(0, 2).map((category) => (
                  <span className={styles.tag} key={category.id}>
                    {category.name}
                  </span>
                ))}
                {item.technologies.slice(0, 3).map((tech) => (
                  <span className={styles.tag} key={tech.id}>
                    {tech.name}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </section>
      )}
      {configured && pageCount > 1 && (
        <nav className={styles.pagination} aria-label="Pagination">
          <Link
            href={localizedPath(
              page > 1
                ? `?${new URLSearchParams({
                    ...paramsToString(params),
                    page: String(page - 1),
                  })}`
                : "#",
              locale,
            )}
            aria-disabled={page <= 1}
          >
            <ManagedText pageKey="projects" locale={locale} field="text-7">
              {t("← Précédent")}
            </ManagedText>
          </Link>
          <span>
            Page {page} / {pageCount}
          </span>
          <Link
            href={localizedPath(
              page < pageCount
                ? `?${new URLSearchParams({
                    ...paramsToString(params),
                    page: String(page + 1),
                  })}`
                : "#",
              locale,
            )}
            aria-disabled={page >= pageCount}
          >
            <ManagedText pageKey="projects" locale={locale} field="text-8">
              {t("Suivant →")}
            </ManagedText>
          </Link>
        </nav>
      )}
      <ManagedPageContent pageKey="projects" locale={locale} />
    </main>
  );
}
function paramsToString(params: SearchParams) {
  return Object.fromEntries(
    Object.entries(params).flatMap(([key, value]) => {
      const normalized = Array.isArray(value) ? value[0] : value;
      return normalized ? [[key, normalized]] : [];
    }),
  );
}

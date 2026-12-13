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
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;
const validTypes: CatalogType[] = [
  "project",
  "product",
  "creative",
  "experiment",
];

export const metadata = {
  title: "Projets — Le Studio Viral",
  description:
    "Découvrez les projets et expérimentations publiés par Le Studio Viral.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const rawType = first(params.type);
  const type = validTypes.includes(rawType as CatalogType)
    ? (rawType as CatalogType)
    : undefined;
  const pageNumber = Number(first(params.page));
  const yearNumber = Number(first(params.year));
  const progress = first(params.progress);
  const filters: CatalogFilters = {
    locale: "fr" as const,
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
    await Promise.all([listCatalog(filters), listCatalogFacets("fr")]);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <ManagedLink
          className={styles.brand}
          href="/"
          pageKey="projects"
          locale="fr"
          field="link-1"
        >
          <ManagedText pageKey="projects" locale="fr" field="text-1">
            LE STUDIO VIRAL
          </ManagedText>
        </ManagedLink>
        <ManagedLink
          className={styles.back}
          href="/"
          pageKey="projects"
          locale="fr"
          field="link-2"
        >
          <ManagedText pageKey="projects" locale="fr" field="text-2">
            ← Accueil
          </ManagedText>
        </ManagedLink>
      </header>
      <section className={styles.intro}>
        <h1>
          <PageTitle pageKey="projects" locale="fr">
            Les idées en mouvement.
          </PageTitle>
        </h1>
        <p>
          <PageIntro pageKey="projects" locale="fr">
            Parcourez les projets publiés par le studio. Recherchez par nom,
            domaine ou technologie.
          </PageIntro>
        </p>
      </section>
      <form className={styles.filter} action="/projets" method="get">
        <div className={styles.field}>
          <label htmlFor="q">Rechercher</label>
          <input
            id="q"
            name="q"
            defaultValue={filters.query}
            placeholder="Un projet, une technologie…"
            maxLength={80}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="type">Type</label>
          <select id="type" name="type" defaultValue={type ?? ""}>
            <option value="">Tous les types</option>
            <option value="project">Projet</option>
            <option value="product">Produit</option>
            <option value="creative">Création</option>
            <option value="experiment">Expérimentation</option>
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="category">Catégorie</label>
          <select
            id="category"
            name="category"
            defaultValue={filters.category ?? ""}
          >
            <option value="">Toutes les catégories</option>
            {facets.categories.map((category) => (
              <option key={category.category_id} value={category.category_id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="technology">Technologie</label>
          <select
            id="technology"
            name="technology"
            defaultValue={filters.technology ?? ""}
          >
            <option value="">Toutes les technologies</option>
            {facets.technologies.map((technology) => (
              <option key={technology.id} value={technology.id}>
                {technology.name}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="year">Année</label>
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
          <label htmlFor="progress">Avancement</label>
          <select
            id="progress"
            name="progress"
            defaultValue={filters.progress ?? ""}
          >
            <option value="">Tous</option>
            <option value="planned">Prévu</option>
            <option value="in_progress">En cours</option>
            <option value="paused">En pause</option>
            <option value="completed">Terminé</option>
          </select>
        </div>
        <label className={styles.featured}>
          <input
            type="checkbox"
            name="featured"
            value="true"
            defaultChecked={filters.featured}
          />{" "}
          Mis en avant
        </label>
        <button className={styles.button} type="submit">
          Filtrer
        </button>
        <ManagedLink
          className={styles.reset}
          href="/projets"
          pageKey="projects"
          locale="fr"
          field="link-3"
        >
          <ManagedText pageKey="projects" locale="fr" field="text-3">
            Réinitialiser
          </ManagedText>
        </ManagedLink>
      </form>

      {!configured ? (
        <div className={styles.empty}>
          <h2>
            <ManagedText pageKey="projects" locale="fr" field="text-4">
              Catalogue en préparation
            </ManagedText>
          </h2>
          <p>
            <ManagedText pageKey="projects" locale="fr" field="text-5">
              La base de contenus n’est pas encore configurée. Les projets ne
              seront affichés qu’après leur publication.
            </ManagedText>
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>
          <h2>
            <ManagedText pageKey="projects" locale="fr" field="text-6">
              Aucun projet publié
            </ManagedText>
          </h2>
          <p>
            {total === 0
              ? "Les premières fiches apparaîtront ici après leur validation."
              : "Aucun résultat ne correspond à ces filtres."}
          </p>
        </div>
      ) : (
        <section className={styles.results} aria-label="Projets publiés">
          {items.map((item) => (
            <Link
              className={styles.card}
              href={`/projets/${encodeURIComponent(item.translation.slug)}`}
              key={item.id}
            >
              {item.media.find(
                (media) => media.role === "cover" || media.role === "gallery",
              ) && (
                <div className={styles.cardVisual}>
                  <img
                    src={
                      item.media.find(
                        (media) =>
                          media.role === "cover" || media.role === "gallery",
                      )?.url
                    }
                    alt={
                      item.media.find(
                        (media) =>
                          media.role === "cover" || media.role === "gallery",
                      )?.alt ?? ""
                    }
                    loading="lazy"
                  />
                </div>
              )}
              <div className={styles.cardMeta}>
                <span>
                  {item.item_type === "project"
                    ? "Projet"
                    : item.item_type === "product"
                      ? "Produit"
                      : item.item_type === "creative"
                        ? "Création"
                        : "Expérimentation"}
                </span>
                {item.featured && <span>À la une</span>}
              </div>
              <h2>{item.translation.title}</h2>
              <p>{item.translation.excerpt}</p>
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
            href={
              page > 1
                ? `?${new URLSearchParams({ ...paramsToString(params), page: String(page - 1) })}`
                : "#"
            }
            aria-disabled={page <= 1}
          >
            <ManagedText pageKey="projects" locale="fr" field="text-7">
              ← Précédent
            </ManagedText>
          </Link>
          <span>
            Page {page} / {pageCount}
          </span>
          <Link
            href={
              page < pageCount
                ? `?${new URLSearchParams({ ...paramsToString(params), page: String(page + 1) })}`
                : "#"
            }
            aria-disabled={page >= pageCount}
          >
            <ManagedText pageKey="projects" locale="fr" field="text-8">
              Suivant →
            </ManagedText>
          </Link>
        </nav>
      )}
      <ManagedPageContent pageKey="projects" locale="fr" />
    </main>
  );
}

function paramsToString(params: SearchParams) {
  return Object.fromEntries(
    Object.entries(params).flatMap(([key, value]) => {
      const normalized = first(value);
      return normalized ? [[key, normalized]] : [];
    }),
  );
}

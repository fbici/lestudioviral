"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "../../../../components/ui/icon";
import styles from "../../../../features/catalog/catalog.module.css";
type Post = {
  id: string;
  status: string;
  published_at: string | null;
  translations: { locale: string; title: string; slug: string }[];
};
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export default function AdminBlogPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    void fetch("/api/admin/blog", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace(`${root}/login`);
          return;
        }
        const data = (await response.json()) as {
          posts?: Post[];
          error?: string;
        };
        if (!response.ok)
          throw new Error(data.error || "Chargement impossible.");
        if (active) setPosts(data.posts ?? []);
      })
      .catch((reason) => {
        if (active)
          setError(
            reason instanceof Error ? reason.message : "Chargement impossible.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);
  useEffect(() => {
    setPage(1);
  }, [query, status]);
  const filtered = posts.filter(
    (post) =>
      (!status || post.status === status) &&
      (post.translations.find((entry) => entry.locale === "fr")?.title ?? "")
        .toLocaleLowerCase("fr")
        .includes(query.toLocaleLowerCase("fr")),
  );
  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  return (
    <main className={styles.page}>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>JOURNAL / GESTION ÉDITORIALE</p>
        <h1>Gestion des Articles</h1>
        <p>Créez, modifiez et publiez les notes du studio.</p>
      </section>
      <div className="resource-toolbar">
        <label className="admin-search">
          <Icon name="search" width="18" height="18" />
          <span className="sr-only">Rechercher un article</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un article…"
          />
        </label>
        <label className="resource-filter">
          <span className="sr-only">Filtrer par statut</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Tous les statuts</option>
            <option value="published">Publié</option>
            <option value="draft">Brouillon</option>
          </select>
        </label>
        <Link
          className="contact-submit resource-toolbar__add"
          href={`${root}/blog/nouveau`}
        >
          <Icon name="plus" width="18" height="18" />
          Nouvel Article
        </Link>
      </div>
      {error && (
        <p className="contact-notice contact-notice--error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="admin-loading">
          Chargement des articles…
        </p>
      ) : filtered.length ? (
        <div className="resource-table-wrap">
          <div className="resource-table-title">
            Tous les articles <span>{filtered.length}</span>
          </div>
          <table className="resource-table">
            <thead>
              <tr>
                <th scope="col">Titre</th>
                <th scope="col">Langue</th>
                <th scope="col">Statut</th>
                <th scope="col">Publication</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered
                .slice((current - 1) * pageSize, current * pageSize)
                .map((post) => {
                  const translation = post.translations.find(
                    (entry) => entry.locale === "fr",
                  );
                  return (
                    <tr key={post.id}>
                      <td className="resource-article-title">
                        <b>{translation?.title ?? "Sans titre"}</b>
                        <small>/{translation?.slug ?? ""}</small>
                      </td>
                      <td>FR</td>
                      <td>
                        <span
                          className={`resource-pill ${post.status === "published" ? "is-active" : "is-draft"}`}
                        >
                          {post.status === "published" ? "Publié" : "Brouillon"}
                        </span>
                      </td>
                      <td>
                        {post.published_at
                          ? new Date(post.published_at).toLocaleDateString(
                              "fr-FR",
                            )
                          : "Non publié"}
                      </td>
                      <td>
                        <div className="resource-row-actions">
                          <Link
                            className="resource-icon-button"
                            href={`${root}/blog/${post.id}`}
                            aria-label={`Modifier ${translation?.title ?? "l’article"}`}
                          >
                            <Icon name="edit" width="17" height="17" />
                          </Link>
                          {post.status === "published" && translation?.slug && (
                            <Link
                              className="resource-icon-button"
                              href={`/blog/${encodeURIComponent(translation.slug)}`}
                              aria-label={`Voir ${translation.title}`}
                            >
                              <Icon name="arrow" width="17" height="17" />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      ) : (
        <section className={styles.empty}>
          <Icon name="book" width="36" height="36" />
          <h2>
            {error
              ? "Journal indisponible"
              : posts.length
                ? "Aucun résultat"
                : "Aucun article enregistré"}
          </h2>
          <p>
            {posts.length
              ? "Essayez une autre recherche."
              : "Les brouillons apparaîtront ici."}
          </p>
        </section>
      )}
      {!loading && filtered.length > 0 && (
        <nav
          className="resource-pagination"
          aria-label="Pagination des articles"
        >
          <span>
            {(current - 1) * pageSize + 1}–
            {Math.min(current * pageSize, filtered.length)} sur{" "}
            {filtered.length}
          </span>
          <div>
            <button
              type="button"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
              aria-label="Page précédente"
            >
              ‹
            </button>
            <span>
              {current} / {pages}
            </span>
            <button
              type="button"
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
              aria-label="Page suivante"
            >
              ›
            </button>
          </div>
        </nav>
      )}
    </main>
  );
}

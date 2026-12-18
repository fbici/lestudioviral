"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "../../../../components/ui/icon";
import styles from "../../../../features/catalog/catalog.module.css";

type Item = {
  id: string;
  item_type: string;
  status: string;
  visibility: string;
  featured: boolean;
  updated_at: string;
  translations: { locale: string; title: string; slug: string }[];
};
type Stats = { products: number; projects: number; studio: number };
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
const statusLabels: Record<string, string> = {
  published: "Publié",
  draft: "Brouillon",
  scheduled: "Programmé",
  archived: "Archivé",
};
const typeLabels: Record<string, string> = {
  product: "Produit",
  project: "Projet",
  creative: "Création",
  experiment: "Expérimentation",
};
const counters: {
  key: keyof Stats;
  label: string;
  description: string;
  icon: IconName;
}[] = [
  {
    key: "products",
    label: "Produits",
    description: "Produits & ebooks",
    icon: "book",
  },
  {
    key: "projects",
    label: "Projets",
    description: "Avec expérimentations",
    icon: "code",
  },
  {
    key: "studio",
    label: "Studio",
    description: "Créations du studio",
    icon: "camera",
  },
];

export default function AdminCatalogPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsError, setStatsError] = useState("");
  const [statsLoading, setStatsLoading] = useState(true);
  async function loadStats() {
    setStatsLoading(true);
    setStatsError("");
    try {
      const r = await fetch("/api/admin/catalog/stats", { cache: "no-store" });
      const d = (await r.json()) as { stats?: Stats; error?: string };
      if (!r.ok || !d.stats) throw Error(d.error || "Compteurs indisponibles.");
      setStats(d.stats);
    } catch (e) {
      setStatsError(
        e instanceof Error ? e.message : "Compteurs indisponibles.",
      );
    } finally {
      setStatsLoading(false);
    }
  }
  useEffect(() => {
    void loadStats();
  }, []);
  useEffect(() => {
    let active = true;
    void fetch("/api/admin/catalog", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace(`${root}/login`);
          return;
        }
        const result = (await response.json()) as {
          items?: Item[];
          error?: string;
        };
        if (!response.ok)
          throw new Error(result.error || "Catalogue indisponible.");
        if (active) setItems(result.items ?? []);
      })
      .catch((reason) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "Catalogue indisponible.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const translation = item.translations.find(
          (entry) => entry.locale === "fr",
        );
        const matchesText =
          !query ||
          `${translation?.title ?? ""} ${translation?.slug ?? ""}`
            .toLocaleLowerCase("fr")
            .includes(query.toLocaleLowerCase("fr"));
        return (
          matchesText &&
          (!type || item.item_type === type) &&
          (!status || item.status === status)
        );
      }),
    [items, query, status, type],
  );

  return (
    <main className={`${styles.page} admin-catalog-page`}>
      <section
        className="catalog-overview"
        aria-label="Vue d’ensemble du catalogue"
      >
        <div className="catalog-overview__intro">
          <h1>Projets &amp; produits</h1>
          <p>Gérez vos produits, vos projets et les créations du Studio.</p>
          <Link className="contact-submit" href={`${root}/catalog/nouveau`}>
            Nouvelle fiche <Icon name="plus" width={16} height={16} />
          </Link>
        </div>
        <div
          className="catalog-counters"
          aria-label="Compteurs du catalogue"
          aria-busy={statsLoading}
        >
          {counters.map((card) => (
            <article className="catalog-counter" key={card.key}>
              <div className="catalog-counter__label">
                <span>{card.label}</span>
                <Icon name={card.icon} width={18} height={18} />
              </div>
              <strong data-counter={card.key}>
                {statsLoading || statsError || !stats
                  ? "—"
                  : new Intl.NumberFormat("fr-FR").format(stats[card.key])}
              </strong>
              <span>{card.description}</span>
            </article>
          ))}
          <p className="catalog-counters__note">
            {statsLoading
              ? "Chargement des compteurs…"
              : "Toutes les fiches, tous états confondus. Indépendant des filtres."}
          </p>
          {statsError && (
            <div className="catalog-counters__error" role="alert">
              {statsError}{" "}
              <button type="button" onClick={() => void loadStats()}>
                Réessayer
              </button>
            </div>
          )}
        </div>
      </section>
      <div className="admin-catalog-filters">
        <label>
          Rechercher
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Titre ou slug"
          />
        </label>
        <label>
          Type
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="">Tous</option>
            <option value="project">Projet</option>
            <option value="product">Produit</option>
            <option value="creative">Création</option>
            <option value="experiment">Expérimentation</option>
          </select>
        </label>
        <label>
          État
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Tous</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p className="contact-notice contact-notice--error" role="alert">
          {error}
        </p>
      )}
      {items.length >= 200 && (
        <p className="catalog-list-limit">
          Les 200 fiches les plus récemment modifiées sont affichées. Les
          compteurs portent sur tout le catalogue.
        </p>
      )}
      {loading ? (
        <p className="admin-loading" role="status">
          Chargement du catalogue…
        </p>
      ) : (
        !error &&
        (filtered.length ? (
          <section className="catalog-data" aria-label="Fiches du catalogue">
            <p className="catalog-data__count" aria-live="polite">
              {filtered.length}{" "}
              {filtered.length > 1 ? "fiches affichées" : "fiche affichée"}
            </p>
            <table className="catalog-data-table">
              <caption className="sr-only">
                Fiches du catalogue, type, état, date de modification et action
              </caption>
              <colgroup>
                <col className="catalog-col-title" />
                <col className="catalog-col-type" />
                <col className="catalog-col-state" />
                <col className="catalog-col-date" />
                <col className="catalog-col-action" />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Fiche</th>
                  <th scope="col">Type</th>
                  <th scope="col">État</th>
                  <th scope="col">Modifié</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const translation = item.translations.find(
                    (entry) => entry.locale === "fr",
                  );
                  const updated = new Date(item.updated_at);
                  return (
                    <tr key={item.id}>
                      <td
                        className="catalog-data-table__title"
                        data-label="Fiche"
                      >
                        <b>{translation?.title || "Sans titre"}</b>
                        <p>/{translation?.slug || ""}</p>
                      </td>
                      <td data-label="Type">
                        {typeLabels[item.item_type] || item.item_type}
                      </td>
                      <td data-label="État">
                        <span
                          className={`catalog-state catalog-state--${item.status}`}
                        >
                          {statusLabels[item.status] || item.status}
                        </span>
                      </td>
                      <td data-label="Modifié">
                        {Number.isNaN(updated.getTime()) ? (
                          "—"
                        ) : (
                          <time dateTime={item.updated_at}>
                            {updated.toLocaleDateString("fr-FR")}
                          </time>
                        )}
                      </td>
                      <td data-label="Action">
                        <Link
                          href={`${root}/catalog/${item.id}`}
                          aria-label={`Modifier ${translation?.title || "la fiche"}`}
                        >
                          Modifier <span aria-hidden="true">→</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ) : (
          <section className={styles.empty}>
            <h2>{items.length ? "Aucun résultat" : "Catalogue vide"}</h2>
            <p>
              {items.length
                ? "Aucune fiche ne correspond à ces filtres."
                : "Créez une fiche pour commencer."}
            </p>
          </section>
        ))
      )}
    </main>
  );
}

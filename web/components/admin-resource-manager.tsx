"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./ui/icon";
import { CategoryIconPicker } from "./category-icon-picker";
import styles from "../features/catalog/catalog.module.css";

export type AdminResource =
  | "categories"
  | "pages"
  | "testimonials"
  | "settings"
  | "audit"
  | "redirects"
  | "users";
type Translation = {
  locale: string;
  name?: string;
  title?: string;
  slug?: string;
  description?: string | null;
  content?: string;
  seo_title?: string | null;
  seo_description?: string | null;
  sections?: { section_type: string; content_json: Record<string, unknown> }[];
};
type Row = {
  id: string;
  parent_id?: string | null;
  internal_name?: string;
  page_type?: string;
  category_type?: string | null;
  icon?: string | null;
  sort_order?: number;
  is_active?: boolean;
  status?: string;
  setting_key?: string;
  setting_value?: unknown;
  is_public?: boolean;
  updated_at?: string;
  source_path?: string;
  destination_path?: string;
  status_code?: number;
  author_name?: string;
  author_role?: string | null;
  organization?: string | null;
  display_name?: string;
  last_login_at?: string | null;
  created_at?: string;
  action?: string;
  entity_type?: string;
  entity_id?: string | null;
  metadata?: Record<string, unknown>;
  admin?: { display_name: string } | null;
  translations?: Translation[];
};

const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
const config: Record<
  AdminResource,
  { title: string; eyebrow: string; description: string; empty: string }
> = {
  categories: {
    title: "Catégories",
    eyebrow: "CATALOGUE / ORGANISATION",
    description: "Organisez les projets, produits et créations publiés.",
    empty: "Aucune catégorie n’a été créée.",
  },
  pages: {
    title: "Pages CMS",
    eyebrow: "CONTENU / PAGES",
    description: "Gérez les pages éditoriales et leur présentation.",
    empty: "Aucune page CMS n’a été créée.",
  },
  testimonials: {
    title: "Témoignages",
    eyebrow: "CONTENU / PREUVES SOCIALES",
    description:
      "Modérez les citations fournies et autorisées par leurs auteurs.",
    empty: "Aucun témoignage enregistré.",
  },
  settings: {
    title: "Paramètres",
    eyebrow: "CONFIGURATION DU SITE",
    description: "Gérez les paramètres éditoriaux stockés dans le CMS.",
    empty: "Aucun paramètre enregistré.",
  },
  audit: {
    title: "Journal d’audit",
    eyebrow: "ADMINISTRATION / TRAÇABILITÉ",
    description:
      "Consultez les dernières opérations enregistrées dans le système.",
    empty: "Aucune opération enregistrée.",
  },
  redirects: {
    title: "Redirections",
    eyebrow: "SEO / ROUTAGE",
    description: "Gérez les règles de redirection enregistrées pour le site.",
    empty: "Aucune redirection configurée.",
  },
  users: {
    title: "Utilisateurs",
    eyebrow: "ADMINISTRATION / ACCÈS",
    description:
      "Gérez les comptes administrateurs existants. La création d’un compte se fait dans Supabase Auth.",
    empty: "Aucun compte administrateur trouvé.",
  },
};

function getFrenchTranslation(row: Row) {
  return row.translations?.find((translation) => translation.locale === "fr");
}

function getHeroBody(row: Row) {
  return getFrenchTranslation(row)?.sections?.find(
    (section) => section.section_type === "hero",
  )?.content_json.body;
}

export function AdminResourceManager({
  resource,
  embedded = false,
}: {
  resource: AdminResource;
  embedded?: boolean;
}) {
  const Root = embedded ? "div" : "main";
  const Heading = embedded ? "h2" : "h1";
  const router = useRouter();
  const [items, setItems] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  useEffect(() => {
    setPage(1);
  }, [query, statusFilter]);
  const details = config[resource];
  const endpoint = `/api/admin/workspace?resource=${resource}`;
  const filteredItems = items.filter((item) => {
    if (
      statusFilter &&
      String(
        item.status_code ??
          item.status ??
          (item.is_active ? "active" : "inactive"),
      ) !== statusFilter
    )
      return false;
    if (!query.trim()) return true;
    return JSON.stringify(item)
      .toLocaleLowerCase("fr")
      .includes(query.trim().toLocaleLowerCase("fr"));
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const result = (await response.json()) as {
        items?: Row[];
        error?: string;
      };
      if (!response.ok)
        throw new Error(
          result.error || "Les données n’ont pas pu être chargées.",
        );
      setItems(result.items ?? []);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Les données n’ont pas pu être chargées.",
      );
    } finally {
      setLoading(false);
    }
  }, [endpoint, router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(id ?? "new");
    setError("");
    setNotice("");
    try {
      const body = serializeForm(resource, data, id);
      const response = await fetch(endpoint, {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const result = (await response.json()) as {
        error?: string;
        auditWarning?: string;
      };
      if (!response.ok)
        throw new Error(
          result.error || "La modification n’a pas été enregistrée.",
        );
      setNotice(result.auditWarning || "Modifications enregistrées.");
      if (!id) form.reset();
      setShowCreate(false);
      setEditing(null);
      await load();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "La modification n’a pas été enregistrée.",
      );
    } finally {
      setSaving("");
    }
  }

  async function removeRedirect(id: string) {
    if (!window.confirm("Supprimer définitivement cette redirection ?")) return;
    setSaving(id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${endpoint}&id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const result = (await response.json()) as {
        error?: string;
        auditWarning?: string;
      };
      if (!response.ok)
        throw new Error(
          result.error || "La redirection n’a pas pu être supprimée.",
        );
      setNotice(result.auditWarning || "Redirection supprimée.");
      await load();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "La redirection n’a pas pu être supprimée.",
      );
    } finally {
      setSaving("");
    }
  }

  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const currentPage = Math.min(page, pages);
  const visible = filteredItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const canCreate = resource !== "audit" && resource !== "users";
  const actionLabel =
    resource === "settings"
      ? "Nouveau paramètre"
      : resource === "testimonials"
        ? "Ajouter un témoignage"
        : resource === "categories"
          ? "Ajouter une catégorie"
          : resource === "pages"
            ? "Nouvelle page"
            : "Nouvelle redirection";
  return (
    <Root
      className={`${styles.page} resource-workspace resource-workspace--${resource}`}
    >
      <section className={styles.intro}>
        <p className={styles.eyebrow}>{details.eyebrow}</p>
        <Heading>{details.title}</Heading>
        <p>{details.description}</p>
      </section>
      {error && (
        <p className="contact-notice contact-notice--error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="contact-notice contact-notice--success" role="status">
          {notice}
        </p>
      )}
      <div className="resource-toolbar">
        <label className="admin-search">
          <Icon name="search" width="18" height="18" />
          <span className="sr-only">Rechercher dans {details.title}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              resource === "users"
                ? "Rechercher un utilisateur…"
                : "Rechercher…"
            }
          />
        </label>
        {resource === "redirects" && (
          <div className="resource-segments" aria-label="Code HTTP">
            {["", "301", "302", "307", "308"].map((code) => (
              <button
                type="button"
                key={code}
                aria-pressed={statusFilter === code}
                onClick={() => setStatusFilter(code)}
              >
                {code || "Tous"}
              </button>
            ))}
          </div>
        )}
        <button
          className="admin-refresh"
          type="button"
          onClick={() => void load()}
          disabled={loading}
          aria-label="Actualiser les données"
        >
          <Icon name="history" width="16" height="16" />
        </button>
        {canCreate && (
          <button
            className="contact-submit resource-toolbar__add"
            type="button"
            onClick={() => setShowCreate(!showCreate)}
            aria-expanded={showCreate}
          >
            <Icon name="plus" width="17" height="17" />
            {showCreate ? "Fermer" : actionLabel}
          </button>
        )}
        {resource === "users" && (
          <span className="resource-count">{items.length} compte(s)</span>
        )}
      </div>
      {showCreate && canCreate && (
        <form
          className="admin-resource-form"
          onSubmit={(event) => void save(event)}
        >
          <h2>{actionLabel}</h2>
          {renderFields(resource)}
          <button className="contact-submit" disabled={saving === "new"}>
            {saving === "new" ? "Enregistrement…" : "Enregistrer"}
          </button>
        </form>
      )}
      {resource === "settings" && (
        <section className="brand-asset-panel">
          <div>
            <img src="/brand/lsv-crest.jpg" alt="Asset de marque d’origine" />
            <span>
              <b>Paramètres structurés du CMS</b>
              <small>Logo existant · public/brand/lsv-crest.jpg</small>
            </span>
          </div>
          <p>
            Les paramètres éditoriaux sont conservés dans le CMS. Utilisez
            l’onglet Identité pour gérer la marque ; les autres clés sont
            réservées aux intégrations avancées.
          </p>
        </section>
      )}
      {editing && resource !== "categories" && (
        <section
          className="resource-edit-panel"
          aria-label="Modifier l’élément"
        >
          <header>
            <h2>
              Modifier{" "}
              {resource === "users" ? "l’utilisateur" : "la redirection"}
            </h2>
            <button
              type="button"
              className="admin-secondary"
              onClick={() => setEditing(null)}
            >
              Fermer ×
            </button>
          </header>
          <ResourceCard
            key={editing.id}
            resource={resource}
            item={editing}
            saving={saving === editing.id}
            onSave={save}
            onDelete={removeRedirect}
            expanded
          />
        </section>
      )}
      {loading ? (
        <p className="admin-loading" role="status">
          Chargement des données…
        </p>
      ) : !filteredItems.length ? (
        <section className={styles.empty}>
          <Icon
            name={
              resource === "users"
                ? "users"
                : resource === "testimonials"
                  ? "quote"
                  : "folder"
            }
            width="36"
            height="36"
          />
          <h2>
            {error
              ? "Chargement impossible"
              : query || statusFilter
                ? "Aucun résultat"
                : details.empty}
          </h2>
          <p>
            {error ||
              (query || statusFilter
                ? "Essayez une autre recherche ou un autre filtre."
                : "Vos contenus apparaîtront ici après leur enregistrement.")}
          </p>
        </section>
      ) : resource === "users" || resource === "redirects" ? (
        <div className="resource-table-wrap">
          <table className="resource-table">
            <thead>
              <tr>
                {(resource === "users"
                  ? ["Utilisateur", "Dernière connexion", "Statut", "Actions"]
                  : [
                      "Chemin source",
                      "Destination",
                      "Code HTTP",
                      "Statut",
                      "Actions",
                    ]
                ).map((heading) => (
                  <th key={heading} scope="col">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((item) =>
                resource === "users" ? (
                  <tr key={item.id}>
                    <td>
                      <div className="resource-person">
                        <span className="resource-avatar" aria-hidden="true">
                          {(item.display_name || "A")
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                        <b>{item.display_name || "Administrateur"}</b>
                      </div>
                    </td>
                    <td>
                      {item.last_login_at
                        ? new Date(item.last_login_at).toLocaleString("fr-FR")
                        : "Jamais"}
                    </td>
                    <td>
                      <span
                        className={`resource-pill ${item.is_active ? "is-active" : "is-inactive"}`}
                      >
                        {item.is_active ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="resource-icon-button"
                        type="button"
                        aria-label={`Modifier ${item.display_name || "le compte"}`}
                        onClick={() => setEditing(item)}
                      >
                        <Icon name="edit" width="18" height="18" />
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr key={item.id}>
                    <td className="resource-path">{item.source_path}</td>
                    <td className="resource-path resource-path--destination">
                      <span aria-hidden="true">→ </span>
                      {item.destination_path}
                    </td>
                    <td>
                      <span
                        className={`resource-code resource-code--${item.status_code}`}
                      >
                        {item.status_code}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`resource-pill ${item.is_active ? "is-active" : "is-inactive"}`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="resource-row-actions">
                        <button
                          className="resource-icon-button"
                          type="button"
                          aria-label={`Modifier ${item.source_path}`}
                          onClick={() => setEditing(item)}
                        >
                          <Icon name="edit" width="18" height="18" />
                        </button>
                        <button
                          className="resource-icon-button"
                          type="button"
                          aria-label={`Supprimer ${item.source_path}`}
                          disabled={saving === item.id}
                          onClick={() => void removeRedirect(item.id)}
                        >
                          <Icon name="trash" width="18" height="18" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      ) : resource === "categories" ? (
        <section
          className="category-workspace"
          aria-label="Organisation des catégories"
        >
          <aside className="category-tree">
            <h2>Arborescence des catégories</h2>
            {filteredItems.map((item) => (
              <button
                type="button"
                key={item.id}
                aria-pressed={(editing?.id ?? filteredItems[0]?.id) === item.id}
                className={item.parent_id ? "is-child" : ""}
                onClick={() => setEditing(item)}
              >
                <Icon name="folder" width="21" height="21" />
                <span>
                  <b>{getFrenchTranslation(item)?.name || "Sans nom"}</b>
                  <small>{item.category_type || "Tous les types"}</small>
                </span>
                <span aria-hidden="true">›</span>
              </button>
            ))}
          </aside>
          <div className="category-editor">
            <h2>Modifier la catégorie</h2>
            <ResourceCard
              key={(editing ?? filteredItems[0]).id}
              resource="categories"
              item={editing ?? filteredItems[0]}
              saving={saving === (editing ?? filteredItems[0]).id}
              onSave={save}
              onDelete={removeRedirect}
              expanded
            />
          </div>
        </section>
      ) : (
        <section
          className={`admin-resource-list${resource === "testimonials" ? " testimonial-card-grid" : ""}`}
          aria-label={details.title}
        >
          {visible.map((item) => (
            <ResourceCard
              key={item.id}
              resource={resource}
              item={item}
              saving={saving === item.id}
              onSave={save}
              onDelete={removeRedirect}
            />
          ))}
        </section>
      )}
      {!loading && filteredItems.length > 0 && resource !== "categories" && (
        <nav className="resource-pagination" aria-label="Pagination">
          <span>
            {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filteredItems.length)} sur{" "}
            {filteredItems.length}
          </span>
          <div>
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              aria-label="Page précédente"
            >
              ‹
            </button>
            <span>
              Page {currentPage} / {pages}
            </span>
            <button
              type="button"
              disabled={currentPage === pages}
              onClick={() => setPage(currentPage + 1)}
              aria-label="Page suivante"
            >
              ›
            </button>
          </div>
        </nav>
      )}
    </Root>
  );
}

function serializeForm(
  resource: AdminResource,
  data: FormData,
  id?: string,
): Record<string, unknown> {
  const value = (key: string) => String(data.get(key) ?? "").trim();
  if (resource === "categories")
    return {
      id,
      name: value("name"),
      slug: value("slug"),
      description: value("description"),
      categoryType: value("categoryType"),
      icon: value("icon"),
      sortOrder: Number(value("sortOrder") || 0),
      isActive: data.has("isActive"),
    };
  if (resource === "pages")
    return {
      id,
      internalName: value("internalName"),
      pageType: value("pageType"),
      title: value("title"),
      slug: value("slug"),
      heroBody: value("heroBody"),
      seoTitle: value("seoTitle"),
      seoDescription: value("seoDescription"),
      status: value("status") || "draft",
    };
  if (resource === "testimonials")
    return {
      id,
      authorName: value("authorName"),
      authorRole: value("authorRole"),
      organization: value("organization"),
      content: value("content"),
      sortOrder: Number(value("sortOrder") || 0),
      status: value("status") || "draft",
    };
  if (resource === "settings") {
    let settingValue: unknown;
    try {
      settingValue = JSON.parse(value("value"));
    } catch {
      throw new Error("La valeur du paramètre doit être un JSON valide.");
    }
    return {
      id,
      key: value("key"),
      value: settingValue,
      isPublic: data.has("isPublic"),
    };
  }
  if (resource === "redirects")
    return {
      id,
      sourcePath: value("sourcePath"),
      destinationPath: value("destinationPath"),
      statusCode: Number(value("statusCode") || 308),
      isActive: data.has("isActive"),
    };
  if (resource === "users")
    return {
      id,
      displayName: value("displayName"),
      isActive: data.has("isActive"),
    };
  return { id };
}

function renderFields(resource: AdminResource) {
  if (resource === "categories")
    return (
      <div className="admin-resource-fields">
        <label>
          Nom français
          <input name="name" required minLength={2} maxLength={120} />
        </label>
        <label>
          Slug
          <input
            name="slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={120}
          />
        </label>
        <label>
          Type
          <select name="categoryType" defaultValue="">
            <option value="">Tous les types</option>
            <option value="project">Projet</option>
            <option value="product">Produit</option>
            <option value="creative">Création</option>
            <option value="experiment">Expérimentation</option>
          </select>
        </label>
        <CategoryIconPicker />
        <label>
          Ordre
          <input name="sortOrder" type="number" defaultValue="0" />
        </label>
        <label className="admin-check">
          <input name="isActive" type="checkbox" defaultChecked />
          Active
        </label>
        <label className="admin-resource-fields__wide">
          Description
          <textarea name="description" rows={3} maxLength={1500} />
        </label>
      </div>
    );
  if (resource === "pages")
    return (
      <div className="admin-resource-fields">
        <label>
          Nom interne
          <input
            name="internalName"
            required
            pattern="[a-z0-9][a-z0-9_-]+"
            maxLength={80}
          />
        </label>
        <label>
          Type de page
          <input
            name="pageType"
            required
            pattern="[a-z0-9_-]+"
            maxLength={40}
          />
        </label>
        <label>
          Titre français
          <input name="title" required minLength={2} maxLength={180} />
        </label>
        <label>
          Slug
          <input
            name="slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={180}
          />
        </label>
        <label>
          État
          <select name="status">
            <option value="draft">Brouillon</option>
            <option value="published">Publié</option>
          </select>
        </label>
        <label>
          SEO — titre
          <input name="seoTitle" maxLength={180} />
        </label>
        <label>
          SEO — description
          <input name="seoDescription" maxLength={320} />
        </label>
        <label className="admin-resource-fields__wide">
          Introduction
          <textarea name="heroBody" rows={4} maxLength={5000} />
        </label>
      </div>
    );
  if (resource === "testimonials")
    return (
      <div className="admin-resource-fields">
        <label>
          Nom de l’auteur
          <input name="authorName" required minLength={2} maxLength={120} />
        </label>
        <label>
          Rôle
          <input name="authorRole" maxLength={160} />
        </label>
        <label>
          Organisation
          <input name="organization" maxLength={160} />
        </label>
        <label>
          État
          <select name="status">
            <option value="draft">Brouillon</option>
            <option value="published">Publié</option>
            <option value="archived">Archivé</option>
          </select>
        </label>
        <label>
          Ordre
          <input name="sortOrder" type="number" defaultValue="0" />
        </label>
        <label className="admin-resource-fields__wide">
          Témoignage
          <textarea
            name="content"
            rows={4}
            minLength={10}
            maxLength={3000}
            required
          />
        </label>
      </div>
    );
  if (resource === "settings")
    return (
      <div className="admin-resource-fields">
        <label>
          Clé unique
          <input
            name="key"
            required
            pattern="[a-z][a-z0-9_.-]+"
            maxLength={80}
          />
        </label>
        <label className="admin-check">
          <input name="isPublic" type="checkbox" />
          Valeur publique
        </label>
        <label className="admin-resource-fields__wide">
          Valeur JSON
          <textarea name="value" rows={4} defaultValue="{}" required />
        </label>
      </div>
    );
  if (resource === "redirects")
    return (
      <div className="admin-resource-fields">
        <label>
          Chemin source
          <input
            name="sourcePath"
            required
            placeholder="/ancien-chemin"
            maxLength={500}
          />
        </label>
        <label>
          Destination
          <input
            name="destinationPath"
            required
            placeholder="/nouvelle-page"
            maxLength={500}
          />
        </label>
        <label>
          Code HTTP
          <select name="statusCode" defaultValue="308">
            <option value="301">301 — Permanent</option>
            <option value="302">302 — Temporaire</option>
            <option value="307">307 — Temporaire (méthode conservée)</option>
            <option value="308">308 — Permanent (méthode conservée)</option>
          </select>
        </label>
        <label className="admin-check">
          <input name="isActive" type="checkbox" defaultChecked />
          Active
        </label>
      </div>
    );
  return null;
}

function ResourceCard({
  resource,
  item,
  saving,
  onSave,
  onDelete,
  expanded = false,
}: {
  resource: AdminResource;
  item: Row;
  saving: boolean;
  onSave: (event: FormEvent<HTMLFormElement>, id?: string) => void;
  onDelete: (id: string) => void;
  expanded?: boolean;
}) {
  const translation = getFrenchTranslation(item);
  if (resource === "audit")
    return (
      <article className="admin-resource-card admin-audit-card">
        <div>
          <p>{item.action}</p>
          <h3>
            {item.entity_type}
            {item.entity_id ? ` · ${item.entity_id.slice(0, 8)}` : ""}
          </h3>
          <span>
            {item.admin?.display_name || "Compte administrateur"} ·{" "}
            {item.created_at
              ? new Date(item.created_at).toLocaleString("fr-FR")
              : ""}
          </span>
        </div>
        <pre>{JSON.stringify(item.metadata ?? {}, null, 2)}</pre>
      </article>
    );
  if (resource === "categories")
    return (
      <details className="admin-resource-card" open={expanded || undefined}>
        <summary>
          <span>
            <b>{translation?.name || "Sans nom"}</b>
            <small>
              /{translation?.slug} · {item.category_type || "Tous les types"}
            </small>
          </span>
          <i>{item.is_active ? "Active" : "Désactivée"}</i>
        </summary>
        <form onSubmit={(event) => onSave(event, item.id)}>
          <div className="admin-resource-fields">
            <label>
              Nom français
              <input
                name="name"
                required
                defaultValue={translation?.name ?? ""}
              />
            </label>
            <label>
              Slug
              <input
                name="slug"
                required
                defaultValue={translation?.slug ?? ""}
              />
            </label>
            <label>
              Type
              <select
                name="categoryType"
                defaultValue={item.category_type ?? ""}
              >
                <option value="">Tous les types</option>
                <option value="project">Projet</option>
                <option value="product">Produit</option>
                <option value="creative">Création</option>
                <option value="experiment">Expérimentation</option>
              </select>
            </label>
            <CategoryIconPicker defaultValue={item.icon ?? "folder"} />
            <label>
              Ordre
              <input
                name="sortOrder"
                type="number"
                defaultValue={item.sort_order ?? 0}
              />
            </label>
            <label className="admin-check">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={item.is_active}
              />
              Active
            </label>
            <label className="admin-resource-fields__wide">
              Description
              <textarea
                name="description"
                rows={3}
                defaultValue={translation?.description ?? ""}
              />
            </label>
          </div>
          <button className="admin-secondary" disabled={saving}>
            Enregistrer les modifications
          </button>
        </form>
      </details>
    );
  if (resource === "pages")
    return (
      <details className="admin-resource-card" open={expanded || undefined}>
        <summary>
          <span>
            <b>
              {translation?.title || item.internal_name || "Page sans titre"}
            </b>
            <small>
              /{translation?.slug} · {item.status}
            </small>
          </span>
          <i>{item.page_type}</i>
        </summary>
        <form onSubmit={(event) => onSave(event, item.id)}>
          <div className="admin-resource-fields">
            <label>
              Titre français
              <input
                name="title"
                required
                defaultValue={translation?.title ?? ""}
              />
            </label>
            <label>
              Slug
              <input
                name="slug"
                required
                defaultValue={translation?.slug ?? ""}
              />
            </label>
            <label>
              État
              <select name="status" defaultValue={item.status}>
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>
            </label>
            <label>
              SEO — titre
              <input
                name="seoTitle"
                defaultValue={translation?.seo_title ?? ""}
              />
            </label>
            <label>
              SEO — description
              <input
                name="seoDescription"
                defaultValue={translation?.seo_description ?? ""}
              />
            </label>
            <label className="admin-resource-fields__wide">
              Introduction
              <textarea
                name="heroBody"
                rows={4}
                defaultValue={String(getHeroBody(item) ?? "")}
              />
            </label>
          </div>
          <button className="admin-secondary" disabled={saving}>
            Enregistrer les modifications
          </button>
        </form>
      </details>
    );
  if (resource === "testimonials")
    return (
      <details
        className="admin-resource-card testimonial-preview"
        open={expanded || undefined}
      >
        <summary>
          <span className="testimonial-preview__quote">
            <Icon name="quote" width="29" height="29" />
            <span className="testimonial-preview__text">
              “{translation?.content || "Témoignage à compléter."}”
            </span>
            <span className="resource-person">
              <span className="resource-avatar" aria-hidden="true">
                {(item.author_name || "A")
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <span>
                <b>{item.author_name}</b>
                <small>
                  {[item.author_role, item.organization]
                    .filter(Boolean)
                    .join(" · ") || "Sans attribution"}
                </small>
              </span>
            </span>
            <span className="testimonial-preview__footer">
              <span
                className={`resource-pill ${item.status === "published" ? "is-active" : "is-draft"}`}
              >
                {item.status === "published"
                  ? "Publié"
                  : item.status === "archived"
                    ? "Archivé"
                    : "Brouillon"}
              </span>
              <span>
                Modifier <Icon name="edit" width="17" height="17" />
              </span>
            </span>
          </span>
        </summary>
        <form onSubmit={(event) => onSave(event, item.id)}>
          <div className="admin-resource-fields">
            <label>
              Nom
              <input
                name="authorName"
                required
                defaultValue={item.author_name ?? ""}
              />
            </label>
            <label>
              Rôle
              <input name="authorRole" defaultValue={item.author_role ?? ""} />
            </label>
            <label>
              Organisation
              <input
                name="organization"
                defaultValue={item.organization ?? ""}
              />
            </label>
            <label>
              État
              <select name="status" defaultValue={item.status}>
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
                <option value="archived">Archivé</option>
              </select>
            </label>
            <label>
              Ordre
              <input
                name="sortOrder"
                type="number"
                defaultValue={item.sort_order ?? 0}
              />
            </label>
            <label className="admin-resource-fields__wide">
              Témoignage
              <textarea
                name="content"
                required
                minLength={10}
                defaultValue={translation?.content ?? ""}
                rows={4}
              />
            </label>
          </div>
          <button className="admin-secondary" disabled={saving}>
            Enregistrer les modifications
          </button>
        </form>
      </details>
    );
  if (resource === "settings")
    return (
      <details className="admin-resource-card" open={expanded || undefined}>
        <summary>
          <span>
            <b>{item.setting_key}</b>
            <small>{item.is_public ? "Visible publiquement" : "Privé"}</small>
          </span>
          <i>
            {item.updated_at
              ? new Date(item.updated_at).toLocaleDateString("fr-FR")
              : ""}
          </i>
        </summary>
        <form onSubmit={(event) => onSave(event, item.id)}>
          <div className="admin-resource-fields">
            <label>
              Clé
              <input
                name="key"
                required
                defaultValue={item.setting_key ?? ""}
              />
            </label>
            <label className="admin-check">
              <input
                name="isPublic"
                type="checkbox"
                defaultChecked={item.is_public}
              />
              Valeur publique
            </label>
            <label className="admin-resource-fields__wide">
              Valeur JSON
              <textarea
                name="value"
                rows={5}
                defaultValue={JSON.stringify(item.setting_value ?? {}, null, 2)}
              />
            </label>
          </div>
          <button className="admin-secondary" disabled={saving}>
            Enregistrer les modifications
          </button>
        </form>
      </details>
    );
  if (resource === "redirects")
    return (
      <details className="admin-resource-card" open={expanded || undefined}>
        <summary>
          <span>
            <b>{item.source_path}</b>
            <small>→ {item.destination_path}</small>
          </span>
          <i>
            {item.is_active ? `${item.status_code} · Active` : "Désactivée"}
          </i>
        </summary>
        <form onSubmit={(event) => onSave(event, item.id)}>
          <div className="admin-resource-fields">
            <label>
              Chemin source
              <input
                name="sourcePath"
                required
                defaultValue={item.source_path ?? ""}
              />
            </label>
            <label>
              Destination
              <input
                name="destinationPath"
                required
                defaultValue={item.destination_path ?? ""}
              />
            </label>
            <label>
              Code HTTP
              <select name="statusCode" defaultValue={item.status_code}>
                <option value="301">301</option>
                <option value="302">302</option>
                <option value="307">307</option>
                <option value="308">308</option>
              </select>
            </label>
            <label className="admin-check">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={item.is_active}
              />
              Active
            </label>
          </div>
          <div className="admin-resource-card__actions">
            <button className="admin-secondary" disabled={saving}>
              Enregistrer
            </button>
            <button
              className="admin-danger"
              type="button"
              onClick={() => onDelete(item.id)}
              disabled={saving}
            >
              Supprimer
            </button>
          </div>
        </form>
      </details>
    );
  if (resource === "users")
    return (
      <details className="admin-resource-card" open={expanded || undefined}>
        <summary>
          <span>
            <b>{item.display_name}</b>
            <small>
              Dernière connexion :{" "}
              {item.last_login_at
                ? new Date(item.last_login_at).toLocaleString("fr-FR")
                : "Jamais"}
            </small>
          </span>
          <i>{item.is_active ? "Actif" : "Désactivé"}</i>
        </summary>
        <form onSubmit={(event) => onSave(event, item.id)}>
          <div className="admin-resource-fields">
            <label>
              Nom affiché
              <input
                name="displayName"
                required
                defaultValue={item.display_name ?? ""}
              />
            </label>
            <label className="admin-check">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={item.is_active}
              />
              Compte actif
            </label>
          </div>
          <button className="admin-secondary" disabled={saving}>
            Enregistrer
          </button>
        </form>
      </details>
    );
  return null;
}

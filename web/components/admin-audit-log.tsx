"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./ui/icon";
import styles from "../features/catalog/catalog.module.css";

export type AuditEntry = {
  id: string;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  created_at: string;
  metadata?: Record<string, unknown> | null;
  ip_address?: string | null;
  admin?: { display_name?: string; email?: string } | null;
};
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export function auditAction(action: string) {
  if (/delete|remove|supprim/i.test(action))
    return { label: "Suppression", tone: "danger" };
  if (/publish|publication/i.test(action))
    return { label: "Publication", tone: "success" };
  if (/login|auth|session/i.test(action))
    return { label: "Authentification", tone: "gold" };
  if (/import|upload/i.test(action)) return { label: "Import", tone: "purple" };
  if (/create|insert/i.test(action))
    return { label: "Création", tone: "success" };
  if (/update|edit|upsert/i.test(action))
    return { label: "Modification", tone: "blue" };
  return { label: action || "Autre", tone: "neutral" };
}
export function auditCsv(rows: AuditEntry[]) {
  const cell = (value: unknown) => {
    let text = String(value ?? "");
    // CSV quoting is not sufficient to prevent spreadsheet formula execution.
    if (/^[\s\u0000-\u001f]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text))
      text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  return (
    "\uFEFF" +
    [
      [
        "Date ISO",
        "Administrateur",
        "Action",
        "Type d’entité",
        "Identifiant",
        "Adresse IP",
      ],
      ...rows.map((row) => [
        row.created_at,
        row.admin?.display_name || "Non renseigné",
        row.action,
        row.entity_type,
        row.entity_id,
        row.ip_address || "Non renseignée",
      ]),
    ]
      .map((row) => row.map(cell).join(";"))
      .join("\r\n")
  );
}

export function AdminAuditLog() {
  const router = useRouter();
  const [items, setItems] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [days, setDays] = useState("30");
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [actor, setActor] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/workspace?resource=audit", {
        cache: "no-store",
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const data = (await response.json()) as {
        items?: AuditEntry[];
        error?: string;
      };
      if (!response.ok)
        throw new Error(data.error || "Le journal d’audit est indisponible.");
      setItems(
        (data.items ?? []).sort(
          (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
        ),
      );
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Chargement impossible.",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    setPage(1);
    setExpanded("");
  }, [query, days, action, entity, actor]);
  const filtered = useMemo(() => {
    const cutoff = days ? Date.now() - Number(days) * 86400000 : null;
    const term = query.trim().toLocaleLowerCase("fr");
    return items.filter(
      (item) =>
        (!cutoff || Date.parse(item.created_at) >= cutoff) &&
        (!action || auditAction(item.action).label === action) &&
        (!entity || item.entity_type === entity) &&
        (!actor || (item.admin?.display_name || "Non renseigné") === actor) &&
        (!term ||
          [
            item.action,
            item.created_at,
            new Date(item.created_at).toLocaleString("fr-FR"),
            item.entity_type,
            item.entity_id,
            item.admin?.display_name,
            item.admin?.email,
            item.ip_address,
          ]
            .join(" ")
            .toLocaleLowerCase("fr")
            .includes(term)),
    );
  }, [items, query, days, action, entity, actor]);
  const pageSize = 10,
    pages = Math.max(1, Math.ceil(filtered.length / pageSize)),
    current = Math.min(page, pages);
  function reset() {
    setQuery("");
    setDays("");
    setAction("");
    setEntity("");
    setActor("");
  }
  function exportCsv() {
    const url = URL.createObjectURL(
      new Blob([auditCsv(filtered)], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `lsv-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(
      `${filtered.length} entrée(s) exportée(s). L’export porte sur les données chargées, filtrées, pas uniquement la page visible.`,
    );
  }
  return (
    <main className={`${styles.page} audit-page`}>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>PARAMÈTRES / TRAÇABILITÉ</p>
        <h1>Journal d’audit</h1>
        <p>
          Suivez les opérations et les modifications effectuées dans votre
          administration.
        </p>
      </section>
      <div
        className={`audit-connection ${error ? "is-error" : ""}`}
        role="status"
      >
        <i />
        {loading
          ? "Connexion…"
          : error
            ? "Journal indisponible"
            : "Journal connecté"}
      </div>
      {error && (
        <p className="contact-notice contact-notice--error" role="alert">
          {error}{" "}
          <button
            className="admin-secondary"
            type="button"
            onClick={() => void load()}
          >
            Réessayer
          </button>
        </p>
      )}
      <div className="audit-surface">
        <div className="audit-toolbar">
          <label className="admin-search">
            <Icon name="search" width="18" height="18" />
            <span className="sr-only">Rechercher dans le journal</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Utilisateur, action ou date…"
            />
          </label>
          <label className="resource-filter">
            <span className="sr-only">Période</span>
            <select
              value={days}
              onChange={(event) => setDays(event.target.value)}
            >
              <option value="30">Les 30 derniers jours</option>
              <option value="7">Les 7 derniers jours</option>
              <option value="1">Les dernières 24 heures</option>
              <option value="">Toutes les dates</option>
            </select>
          </label>
          <label className="resource-filter">
            <span className="sr-only">Action</span>
            <select
              value={action}
              onChange={(event) => setAction(event.target.value)}
            >
              <option value="">Toutes les actions</option>
              {Array.from(
                new Set(items.map((item) => auditAction(item.action).label)),
              )
                .sort()
                .map((label) => (
                  <option key={label}>{label}</option>
                ))}
            </select>
          </label>
          <button
            className="admin-secondary"
            type="button"
            aria-expanded={advanced}
            aria-controls="audit-advanced-filters"
            onClick={() => setAdvanced(!advanced)}
          >
            <Icon name="settings" width="16" height="16" />
            Filtres
          </button>
          <button
            className="admin-secondary audit-export"
            type="button"
            disabled={!filtered.length || loading || !!error}
            onClick={exportCsv}
          >
            <Icon name="upload" width="16" height="16" />
            Exporter CSV
          </button>
        </div>
        {advanced && (
          <div className="audit-advanced" id="audit-advanced-filters">
            <label>
              Type d’entité
              <select
                value={entity}
                onChange={(event) => setEntity(event.target.value)}
              >
                <option value="">Tous les types</option>
                {Array.from(new Set(items.map((item) => item.entity_type)))
                  .sort()
                  .map((value) => (
                    <option key={value}>{value}</option>
                  ))}
              </select>
            </label>
            <label>
              Administrateur
              <select
                value={actor}
                onChange={(event) => setActor(event.target.value)}
              >
                <option value="">Tous les administrateurs</option>
                {Array.from(
                  new Set(
                    items.map(
                      (item) => item.admin?.display_name || "Non renseigné",
                    ),
                  ),
                )
                  .sort()
                  .map((value) => (
                    <option key={value}>{value}</option>
                  ))}
              </select>
            </label>
            <button type="button" className="admin-secondary" onClick={reset}>
              Réinitialiser
            </button>
          </div>
        )}
        {loading ? (
          <p className="admin-loading" role="status">
            Chargement des événements…
          </p>
        ) : filtered.length ? (
          <div className="audit-table-scroll">
            <table className="resource-table audit-table">
              <thead>
                <tr>
                  {[
                    "Date",
                    "Administrateur",
                    "Action",
                    "Entité",
                    "Adresse IP",
                  ].map((label) => (
                    <th scope="col" key={label}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered
                  .slice((current - 1) * pageSize, current * pageSize)
                  .map((item) => {
                    const style = auditAction(item.action);
                    return (
                      <Fragment key={item.id}>
                        <tr>
                          <td>
                            <time dateTime={item.created_at}>
                              {Number.isNaN(Date.parse(item.created_at))
                                ? "Date inconnue"
                                : new Date(item.created_at).toLocaleString(
                                    "fr-FR",
                                  )}
                            </time>
                          </td>
                          <td>
                            <div className="resource-person">
                              <span
                                className="resource-avatar"
                                aria-hidden="true"
                              >
                                {(item.admin?.display_name || "?")
                                  .split(" ")
                                  .map((part) => part[0])
                                  .slice(0, 2)
                                  .join("")}
                              </span>
                              <span>
                                <b>
                                  {item.admin?.display_name || "Non renseigné"}
                                </b>
                                {item.admin?.email && (
                                  <small>{item.admin.email}</small>
                                )}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`audit-action audit-action--${style.tone}`}
                              title={item.action}
                            >
                              {style.label}
                            </span>
                          </td>
                          <td>
                            <button
                              className="audit-entity"
                              type="button"
                              aria-expanded={expanded === item.id}
                              aria-controls={`audit-detail-${item.id}`}
                              onClick={() =>
                                setExpanded(expanded === item.id ? "" : item.id)
                              }
                            >
                              {item.entity_type}
                              <small>
                                {item.entity_id
                                  ? `#${item.entity_id.slice(0, 8)}`
                                  : "Détails"}{" "}
                                <span aria-hidden="true">↗</span>
                              </small>
                            </button>
                          </td>
                          <td>
                            {item.ip_address || (
                              <span className="audit-missing">
                                Non renseignée
                              </span>
                            )}
                          </td>
                        </tr>
                        {expanded === item.id && (
                          <tr id={`audit-detail-${item.id}`}>
                            <td colSpan={5}>
                              <div className="audit-event-details">
                                <b>{item.action}</b>
                                <p>ID événement : {item.id}</p>
                                {item.entity_id && (
                                  <p>Entité : {item.entity_id}</p>
                                )}
                                <pre>
                                  {JSON.stringify(item.metadata ?? {}, null, 2)}
                                </pre>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
              </tbody>
            </table>
          </div>
        ) : (
          <section className="audit-empty">
            <Icon name="history" width="36" height="36" />
            <h2>
              {error
                ? "Connexion au journal requise"
                : items.length
                  ? "Aucun événement pour ces filtres"
                  : "Aucun événement enregistré"}
            </h2>
            <p>
              Le journal affichera uniquement les opérations transmises par
              votre API.
            </p>
            {items.length > 0 && (
              <button className="admin-secondary" type="button" onClick={reset}>
                Effacer les filtres
              </button>
            )}
          </section>
        )}
        <nav className="resource-pagination" aria-label="Pagination du journal">
          <span>
            {filtered.length
              ? `${(current - 1) * pageSize + 1}–${Math.min(current * pageSize, filtered.length)}`
              : "0"}{" "}
            sur {filtered.length} entrées chargées
          </span>
          <div>
            <button
              type="button"
              disabled={current <= 1}
              aria-label="Page précédente"
              onClick={() => setPage(current - 1)}
            >
              ‹
            </button>
            <span>
              {current} / {pages}
            </span>
            <button
              type="button"
              disabled={current >= pages}
              aria-label="Page suivante"
              onClick={() => setPage(current + 1)}
            >
              ›
            </button>
          </div>
        </nav>
      </div>
      <p className="admin-data-note">
        Recherche et export sur les entrées chargées (API actuelle : 200
        maximum). Les adresses IP absentes ne sont pas déduites.
      </p>
      {notice && (
        <p className="contact-notice contact-notice--success" role="status">
          {notice}
        </p>
      )}
    </main>
  );
}

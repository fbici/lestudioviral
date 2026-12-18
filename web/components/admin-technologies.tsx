"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { technologyIcons } from "../features/technologies/icons";
import { TechnologyLabel } from "./technology-label";
type Technology = {
  id: string;
  name: string;
  slug: string;
  icon_key?: string | null;
};
function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+/g, " plus ")
    .replace(/#/g, " sharp ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}
const endpoint = "/api/admin/workspace?resource=technologies";
export function AdminTechnologies() {
  const [items, setItems] = useState<Technology[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [query, setQuery] = useState(""),
    [editing, setEditing] = useState<string | null>(null),
    [name, setName] = useState(""),
    [slug, setSlug] = useState(""),
    [iconKey, setIconKey] = useState(""),
    [iconQuery, setIconQuery] = useState(""),
    [confirming, setConfirming] = useState<string | null>(null);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(endpoint, { cache: "no-store" });
      const d = (await r.json()) as { items?: Technology[]; error?: string };
      if (!r.ok) throw Error(d.error || "Chargement impossible.");
      setItems(d.items || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  function clear() {
    setEditing(null);
    setName("");
    setSlug("");
    setIconKey("");
    setIconQuery("");
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editing } : {}),
          name,
          slug,
          iconKey: iconKey || null,
        }),
      });
      const d = (await r.json()) as { error?: string; auditWarning?: string };
      if (!r.ok) throw Error(d.error || "Enregistrement impossible.");
      setNotice(d.auditWarning || "Technologie enregistrée.");
      clear();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await fetch(`${endpoint}&id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const d = (await r.json()) as { error?: string; auditWarning?: string };
      if (!r.ok) throw Error(d.error || "Suppression impossible.");
      setNotice(d.auditWarning || "Technologie supprimée.");
      if (editing === id) clear();
      setConfirming(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Suppression impossible.");
    } finally {
      setBusy(false);
    }
  }
  const filtered = items.filter((t) =>
    `${t.name} ${t.slug}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <main className="admin-workspace admin-technologies">
      <div className="admin-page-heading">
        <div>
          <h1>Technologies</h1>
          <p>
            Créez les technologies, langages et outils à sélectionner dans les
            projets. Les associations existantes restent liées à leur
            identifiant lors d’un renommage.
          </p>
        </div>
      </div>
      {error && (
        <p className="contact-notice contact-notice--error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="contact-notice" role="status">
          {notice}
        </p>
      )}
      <form className="admin-technology-form admin-panel" onSubmit={save}>
        <h2>
          {editing ? "Modifier la technologie" : "Ajouter une technologie"}
        </h2>
        {!editing && (
          <label className="admin-field technology-preset">
            Partir d’une technologie courante
            <select
              value=""
              onChange={(e) => {
                const preset = technologyIcons.find(
                  (icon) => icon.key === e.target.value,
                );
                if (!preset) return;
                setName(preset.name);
                setSlug(slugify(preset.name));
                setIconKey(preset.key);
              }}
            >
              <option value="">
                Choisir un langage, framework, serveur ou une base…
              </option>
              {[...new Set(technologyIcons.map((icon) => icon.group))].map(
                (group) => (
                  <optgroup label={group} key={group}>
                    {technologyIcons
                      .filter((icon) => icon.group === group)
                      .map((icon) => (
                        <option key={icon.key} value={icon.key}>
                          {icon.name}
                        </option>
                      ))}
                  </optgroup>
                ),
              )}
            </select>
          </label>
        )}
        <div className="admin-technology-form__fields">
          <label className="admin-field">
            Nom
            <input
              name="technologyName"
              required
              maxLength={80}
              value={name}
              placeholder="React, Python, Figma…"
              onChange={(e) => {
                const value = e.target.value;
                setName(value);
                if (!editing && (!slug || slug === slugify(name)))
                  setSlug(slugify(value));
              }}
            />
          </label>
          <label className="admin-field">
            Slug
            <input
              name="technologySlug"
              required
              maxLength={100}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="react"
            />
          </label>
        </div>
        <section
          className="technology-icon-picker"
          aria-label="Icône de la technologie"
        >
          <label className="admin-field">
            Icône
            <select
              name="technologyIcon"
              value={iconKey}
              onChange={(e) => setIconKey(e.target.value)}
            >
              <option value="">Automatique (nom exact)</option>
              <option value="generic">Icône générique</option>
              {[...new Set(technologyIcons.map((icon) => icon.group))].map(
                (group) => (
                  <optgroup label={group} key={group}>
                    {technologyIcons
                      .filter((icon) => icon.group === group)
                      .map((icon) => (
                        <option key={icon.key} value={icon.key}>
                          {icon.name}
                        </option>
                      ))}
                  </optgroup>
                ),
              )}
            </select>
          </label>
          <div className="technology-icon-preview" aria-live="polite">
            <TechnologyLabel
              technology={{
                name: name || "Aperçu de la technologie",
                slug,
                icon_key: iconKey || null,
              }}
            />
          </div>
          <details>
            <summary>
              Parcourir les {technologyIcons.length} icônes disponibles
            </summary>
            <label className="admin-field">
              Rechercher une icône
              <input
                type="search"
                value={iconQuery}
                onChange={(e) => setIconQuery(e.target.value)}
                placeholder="Python, serveur, PostgreSQL…"
              />
            </label>
            <div className="technology-icon-grid">
              {technologyIcons
                .filter((icon) =>
                  [icon.name, icon.key, icon.group, ...icon.aliases]
                    .join(" ")
                    .toLowerCase()
                    .includes(iconQuery.toLowerCase()),
                )
                .map((icon) => (
                  <button
                    key={icon.key}
                    type="button"
                    aria-pressed={iconKey === icon.key}
                    onClick={() => setIconKey(icon.key)}
                    title={icon.group}
                  >
                    <TechnologyLabel
                      technology={{ name: icon.name, icon_key: icon.key }}
                    />
                  </button>
                ))}
            </div>
          </details>
          <p>
            Icônes intégrées au site : aucun chargement depuis un service
            externe. Vous pouvez renommer la technologie sans changer son icône
            sélectionnée.
          </p>
        </section>
        <div className="admin-technology-actions">
          <button className="contact-submit" disabled={busy} type="submit">
            {busy
              ? "Enregistrement…"
              : editing
                ? "Enregistrer les modifications"
                : "Créer la technologie"}
          </button>
          {editing && (
            <button type="button" className="admin-secondary" onClick={clear}>
              Annuler
            </button>
          )}
        </div>
      </form>
      <label className="admin-field admin-technology-search">
        Rechercher une technologie
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {loading ? (
        <p role="status">Chargement des technologies…</p>
      ) : filtered.length === 0 ? (
        <p className="contact-notice">
          {query
            ? "Aucune technologie ne correspond à cette recherche."
            : "Aucune technologie. Ajoutez votre premier outil ci-dessus."}
        </p>
      ) : (
        <div className="admin-technology-list">
          {filtered.map((tech) => (
            <article key={tech.id}>
              <div>
                <h2>
                  <TechnologyLabel technology={tech} />
                </h2>
                <code>{tech.slug}</code>
              </div>
              <div className="admin-technology-actions">
                <button
                  type="button"
                  className="admin-secondary"
                  disabled={busy}
                  onClick={() => {
                    setEditing(tech.id);
                    setName(tech.name);
                    setSlug(tech.slug);
                    setIconKey(tech.icon_key || "");
                    setConfirming(null);
                    document
                      .querySelector<HTMLInputElement>("[name=technologyName]")
                      ?.focus();
                  }}
                >
                  Modifier <span className="sr-only">{tech.name}</span>
                </button>
                {confirming === tech.id ? (
                  <>
                    <button
                      type="button"
                      className="admin-secondary"
                      disabled={busy}
                      onClick={() => void remove(tech.id)}
                    >
                      Confirmer la suppression
                    </button>
                    <button
                      type="button"
                      className="admin-secondary"
                      onClick={() => setConfirming(null)}
                    >
                      Annuler
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="admin-secondary"
                    disabled={busy}
                    onClick={() => setConfirming(tech.id)}
                  >
                    Supprimer <span className="sr-only">{tech.name}</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

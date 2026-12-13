"use client";
import { useEffect, useState, type FormEvent } from "react";
import styles from "../features/catalog/catalog.module.css";
type T = {
  locale: string;
  title: string;
  slug: string;
  description: string;
  benefits: string[];
  seo_title: string;
  seo_description: string;
};
type Offer = {
  id: string;
  status: string;
  featured: boolean;
  sort_order: number;
  availability: string;
  translations: T[];
};
const blank = (locale: string): T => ({
  locale,
  title: "",
  slug: "",
  description: "",
  benefits: [],
  seo_title: "",
  seo_description: "",
});
export function AdminServices() {
  const [items, setItems] = useState<Offer[]>([]),
    [record, setRecord] = useState<Offer | null>(null),
    [ts, setTs] = useState<T[]>([blank("fr")]),
    [locale, setLocale] = useState("fr"),
    [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  async function load() {
    setReady(false);
    setError("");
    try {
      const r = await fetch("/api/admin/services", { cache: "no-store" });
      const d = (await r.json()) as {
        items: Offer[];
        id: string;
        error?: string;
      };
      if (!r.ok) throw new Error(d.error);
      setItems(d.items);
      setReady(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chargement impossible.");
    }
  }
  useEffect(() => {
    void load();
  }, []);
  const current = ts.find((t) => t.locale === locale) || blank(locale);
  function update(key: keyof T, value: string | string[]) {
    setTs([
      ...ts.filter((t) => t.locale !== locale),
      { ...current, [key]: value },
    ]);
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const v = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/admin/services", {
        method: record ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...v,
          ...(record ? { id: record.id } : {}),
          translations: ts.filter(
            (t) => t.locale === "fr" || t.title || t.slug,
          ),
          featured: v.featured === "on",
          sortOrder: Number(v.sortOrder),
        }),
      });
      const d = (await r.json()) as {
        items: Offer[];
        id: string;
        error?: string;
      };
      if (!r.ok) throw new Error(d.error);
      await load();
      setNotice(
        "Expertise enregistrée. Les offres publiées alimentent la page Expertises et l’accueil.",
      );
      if (!record) {
        setRecord({
          ...v,
          id: d.id,
          featured: v.featured === "on",
          sort_order: Number(v.sortOrder),
          translations: ts,
        } as unknown as Offer);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={`${styles.page} cms-admin-page`}>
      <section className={styles.intro}>
        <h1>Expertises</h1>
        <p>
          Créez les offres qui apparaissent sur le site et dans les cartes de
          l’accueil.
        </p>
      </section>
      {error && (
        <p className="contact-notice contact-notice--error" role="alert">
          {error}
          <button onClick={() => void load()} type="button">
            Réessayer
          </button>
        </p>
      )}
      {notice && (
        <p role="status" className="contact-notice contact-notice--success">
          {notice}
        </p>
      )}
      <div className="cms-offer-layout">
        <aside className="admin-panel">
          <button
            className="contact-submit"
            type="button"
            onClick={() => {
              setRecord(null);
              setTs([blank("fr")]);
              setLocale("fr");
            }}
          >
            Nouvelle expertise +
          </button>
          {items.map((item) => (
            <button
              className="cms-record-button"
              type="button"
              key={item.id}
              aria-pressed={record?.id === item.id}
              onClick={() => {
                setRecord(item);
                setTs(item.translations);
                setLocale("fr");
                setNotice("");
              }}
            >
              {item.translations.find((t) => t.locale === "fr")?.title}
              <small>{item.status}</small>
            </button>
          ))}
        </aside>
        <form key={record?.id || "new"} className="admin-panel" onSubmit={save}>
          <fieldset disabled={!ready || busy} className="cms-form-body">
            <div className="cms-language-tabs">
              {["fr", "en"].map((l) => (
                <button
                  type="button"
                  key={l}
                  aria-pressed={locale === l}
                  onClick={() => setLocale(l)}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            {[
              { key: "title", label: "Titre", max: 180 },
              { key: "slug", label: "Slug", max: 180 },
              { key: "description", label: "Description", max: 20000 },
              { key: "seo_title", label: "Titre SEO", max: 180 },
              { key: "seo_description", label: "Description SEO", max: 320 },
            ].map((f) => (
              <label className="admin-field" key={f.key}>
                {f.label}
                {f.key === "description" ? (
                  <textarea
                    rows={7}
                    maxLength={f.max}
                    value={current.description}
                    onChange={(e) => update("description", e.target.value)}
                  />
                ) : (
                  <input
                    maxLength={f.max}
                    required={
                      locale === "fr" && ["title", "slug"].includes(f.key)
                    }
                    value={String(current[f.key as keyof T] || "")}
                    onChange={(e) => update(f.key as keyof T, e.target.value)}
                  />
                )}
              </label>
            ))}
            <label className="admin-field">
              Bénéfices (un par ligne)
              <textarea
                rows={5}
                value={(current.benefits || []).join("\n")}
                onChange={(e) => update("benefits", e.target.value.split("\n"))}
              />
            </label>
            <div className="cms-two-col">
              <label className="admin-field">
                Statut
                <select name="status" defaultValue={record?.status || "draft"}>
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                  <option value="archived">Archivé</option>
                </select>
              </label>
              <label className="admin-field">
                Ordre
                <input
                  type="number"
                  name="sortOrder"
                  defaultValue={record?.sort_order || 0}
                />
              </label>
            </div>
            <label className="contact-consent">
              <input
                name="featured"
                type="checkbox"
                defaultChecked={record?.featured}
              />
              Mettre à la une
            </label>
            <button className="contact-submit" disabled={!ready || busy}>
              {busy ? "Enregistrement…" : "Enregistrer l’expertise"}
            </button>
          </fieldset>
        </form>
      </div>
    </main>
  );
}

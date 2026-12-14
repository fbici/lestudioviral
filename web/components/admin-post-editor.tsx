"use client";
import { datetimeInput, datetimePayload } from "../lib/cms/dates";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditorialBodyEditor } from "./editorial-body-editor";
import { MediaImageField } from "./media-image-field";
import styles from "../features/catalog/catalog.module.css";
type T = {
  locale: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  seo_title: string;
  seo_description: string;
};
type Post = {
  id: string;
  status: string;
  featured: boolean;
  published_at: string | null;
  cover_media_id: string | null;
  cover: { storage_key: string } | null;
  translations: T[];
  categoryLinks: {
    category: { translations: { locale: string; name: string }[] };
  }[];
};
const blank = (locale: string): T => ({
    locale,
    title: "",
    slug: "",
    excerpt: "",
    body: "",
    seo_title: "",
    seo_description: "",
  }),
  root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export function AdminPostEditor({ id }: { id?: string }) {
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null),
    [locale, setLocale] = useState("fr"),
    [ts, setTs] = useState<T[]>([blank("fr")]),
    [loading, setLoading] = useState(!!id),
    [busy, setBusy] = useState(false),
    [mediaBusy, setMediaBusy] = useState(false),
    [cover, setCover] = useState(""),
    [coverId, setCoverId] = useState(""),
    [categoryNames, setCategoryNames] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  useEffect(() => {
    if (!id) return;
    let active = true;
    void fetch(`/api/admin/blog?id=${id}`, {
      cache: "no-store",
      credentials: "include",
    })
      .then(async (r) => {
        const d = (await r.json()) as {
          posts: Post[];
          id: string;
          error?: string;
        };
        if (!r.ok) throw new Error(d.error);
        const value = d.posts.find((p: Post) => p.id === id);
        if (!value) throw new Error("Article introuvable.");
        if (active) {
          setPost(value);
          setTs(value.translations);
          setCoverId(value.cover_media_id || "");
          setCover(value.cover ? `/api/media/${value.cover.storage_key}` : "");
          setCategoryNames(
            value.categoryLinks
              ?.flatMap(
                (x: {
                  category: {
                    translations: { locale: string; name: string }[];
                  };
                }) =>
                  x.category?.translations
                    ?.filter((t) => t.locale === "fr")
                    .map((t) => t.name) || [],
              )
              .join("\n") || "",
          );
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);
  const t = ts.find((x) => x.locale === locale) || blank(locale);
  function update(key: keyof T, value: string) {
    setTs((current) => [
      ...current.filter((x) => x.locale !== locale),
      { ...t, [key]: value },
    ]);
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const v = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/admin/blog", {
        method: id ? "PATCH" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...v,
          publishedAt: datetimePayload(v.publishedAt),
          ...(id ? { id } : {}),
          featured: v.featured === "on",
          translations: ts.filter(
            (x) => x.locale === "fr" || x.title || x.slug || x.body,
          ),
          coverMediaId: coverId,
          categoryNames: categoryNames.split("\n").filter(Boolean),
        }),
      });
      const d = (await r.json()) as {
        posts: Post[];
        id: string;
        error?: string;
      };
      if (!r.ok) throw new Error(d.error);
      setNotice(
        "Article enregistré. La version publiée est disponible après rechargement du site.",
      );
      if (!id) router.push(`${root}/blog/${d.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <main className={styles.page}>
        <p className="admin-loading" role="status">
          Chargement de l’article…
        </p>
      </main>
    );
  if (id && !post)
    return (
      <main className={styles.page}>
        <h1>Article indisponible</h1>
        <p role="alert">{error}</p>
        <Link href={`${root}/blog`}>Retour au journal</Link>
      </main>
    );
  return (
    <main className={`${styles.page} cms-admin-page`}>
      <section className={styles.intro}>
        <h1>{id ? "Modifier l’article" : "Écrire un article"}</h1>
        <p>
          Racontez votre vision, illustrez-la et choisissez le moment de sa
          publication.
        </p>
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
      <form className="admin-form-layout" onSubmit={save}>
        <fieldset
          disabled={busy || mediaBusy}
          className="admin-panel admin-editor-panel"
        >
          <div className="cms-language-tabs">
            {["fr", "en"].map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={locale === l}
                onClick={() => setLocale(l)}
              >
                {l === "fr" ? "Français" : "English"}
              </button>
            ))}
          </div>
          {[
            { key: "title", label: "Titre de l’article", max: 180 },
            { key: "slug", label: "Slug", max: 180 },
            { key: "excerpt", label: "Résumé", max: 500 },
          ].map((f) => (
            <label
              key={f.key}
              className={`admin-field ${f.key === "title" ? "admin-field--title" : ""}`}
            >
              {f.label}
              <input
                value={t[f.key as keyof T] || ""}
                required={locale === "fr" && f.key !== "excerpt"}
                maxLength={f.max}
                onChange={(e) => update(f.key as keyof T, e.target.value)}
              />
            </label>
          ))}
          <EditorialBodyEditor
            key={locale + id}
            defaultValue={t.body || ""}
            name="body"
            required={false}
            onChangeValue={(value) => update("body", value)}
          />
          <label className="admin-field">
            Titre SEO
            <input
              value={t.seo_title || ""}
              maxLength={180}
              onChange={(e) => update("seo_title", e.target.value)}
            />
          </label>
          <label className="admin-field">
            Description SEO
            <textarea
              rows={3}
              value={t.seo_description || ""}
              maxLength={320}
              onChange={(e) => update("seo_description", e.target.value)}
            />
          </label>
        </fieldset>
        <aside className="editor-sidebar">
          <fieldset className="admin-panel" disabled={busy || mediaBusy}>
            <h2>Publication</h2>
            <label className="admin-field">
              Statut
              <select name="status" defaultValue={post?.status || "draft"}>
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
                <option value="scheduled">Programmé</option>
                <option value="archived">Archivé</option>
              </select>
            </label>
            <label className="admin-field">
              Date de programmation
              <input
                type="datetime-local"
                name="publishedAt"
                defaultValue={
                  post?.status === "scheduled" && post.published_at
                    ? datetimeInput(post.published_at)
                    : ""
                }
              />
            </label>
            <label className="contact-consent">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={post?.featured}
              />
              Mettre à la une
            </label>
            <button className="contact-submit" disabled={busy || mediaBusy}>
              {busy
                ? "Enregistrement…"
                : id
                  ? "Enregistrer les modifications"
                  : "Créer l’article"}
            </button>
            <Link href={`${root}/blog`} className="editor-back">
              Retour au journal
            </Link>
          </fieldset>
          <section className="admin-panel">
            <p className="cms-field-help">
              La couverture choisie ici est utilisée sur l’accueil, dans le
              journal et en tête de l’article après publication.
            </p>
            <MediaImageField
              label="Couverture de l’article"
              allowUrl={false}
              value={cover}
              onBusy={setMediaBusy}
              onChange={(url, assetId) => {
                if (url && !assetId) {
                  setError(
                    "Pour la couverture d’article, importez une image ou choisissez-la dans la médiathèque.",
                  );
                  return;
                }
                setCover(url);
                setCoverId(assetId || "");
              }}
            />
          </section>
          <fieldset className="admin-panel" disabled={busy || mediaBusy}>
            <h2>Catégories</h2>
            <label className="admin-field">
              Une catégorie par ligne
              <textarea
                value={categoryNames}
                onChange={(e) => setCategoryNames(e.target.value)}
                rows={5}
              />
            </label>
            <p>
              Les catégories sont créées ou réutilisées lors de
              l’enregistrement.
            </p>
          </fieldset>
        </aside>
      </form>
    </main>
  );
}

"use client";
import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { EditorialBodyEditor } from "../../../../../components/editorial-body-editor";
import styles from "../../../../../features/catalog/catalog.module.css";
type Post = {
  id: string;
  status: string;
  featured: boolean;
  translations: {
    locale: string;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string;
    seo_title: string | null;
    seo_description: string | null;
  }[];
};
const root = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    void fetch(`/api/admin/blog?id=${encodeURIComponent(id)}`, {
      cache: "no-store",
    })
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
        if (active) setPost(data.posts?.[0] ?? null);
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
  }, [id, router]);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!post) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/blog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          ...Object.fromEntries(form),
          featured: form.get("featured") === "on",
        }),
      });
      if (response.status === 401) {
        router.replace(`${root}/login`);
        return;
      }
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(result.error || "Enregistrement impossible.");
      router.push(`${root}/blog`);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Enregistrement impossible.",
      );
    } finally {
      setBusy(false);
    }
  }
  const translation = post?.translations.find((entry) => entry.locale === "fr");
  if (loading)
    return (
      <main className={styles.page}>
        <p className="admin-loading" role="status">
          Chargement de l’article…
        </p>
      </main>
    );
  if (!post || !translation)
    return (
      <main className={styles.page}>
        <h1>Article indisponible</h1>
        <p role="alert">
          {error || "La traduction française de cet article est introuvable."}
        </p>
        <Link href={`${root}/blog`}>← Retour aux articles</Link>
      </main>
    );
  return (
    <main className={styles.page}>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>JOURNAL / ÉDITION</p>
        <h1>Modifier l’article</h1>
        <p>Un contenu soigné, du titre au dernier détail.</p>
      </section>
      <form className="admin-form-layout" onSubmit={save}>
        <div className="admin-panel admin-editor-panel">
          <div className="editor-section-label">
            <span>Général</span>
            <small>FR / FRANÇAIS</small>
          </div>
          <label className="admin-field admin-field--title">
            Titre de l’article
            <input
              name="title"
              required
              minLength={2}
              maxLength={180}
              defaultValue={translation.title}
            />
          </label>
          <label className="admin-field">
            Slug
            <input
              name="slug"
              required
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              maxLength={180}
              defaultValue={translation.slug}
            />
          </label>
          <label className="admin-field">
            Extrait
            <textarea
              name="excerpt"
              maxLength={500}
              rows={3}
              defaultValue={translation.excerpt ?? ""}
            />
          </label>
          <EditorialBodyEditor defaultValue={translation.body} />
        </div>
        <aside className="editor-sidebar">
          <section className="admin-panel admin-publish-panel">
            <h2>Publier</h2>
            <label className="admin-field">
              Statut
              <select
                name="status"
                defaultValue={
                  post.status === "published" ? "published" : "draft"
                }
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>
            </label>
            <label className="contact-consent">
              <input
                name="featured"
                type="checkbox"
                defaultChecked={post.featured}
              />{" "}
              Mettre à la une
            </label>
            <button className="contact-submit" disabled={busy}>
              {busy ? "Enregistrement…" : "Enregistrer les modifications"}
            </button>
            <Link className="editor-back" href={`${root}/blog`}>
              Annuler
            </Link>
          </section>
          <section className="admin-panel">
            <h2>Référencement SEO</h2>
            <label className="admin-field">
              Méta titre
              <input
                name="seoTitle"
                maxLength={180}
                defaultValue={translation.seo_title ?? ""}
              />
            </label>
            <label className="admin-field">
              Méta description
              <textarea
                name="seoDescription"
                maxLength={320}
                rows={4}
                defaultValue={translation.seo_description ?? ""}
              />
            </label>
          </section>
        </aside>
        {error && (
          <p className="contact-notice contact-notice--error" role="alert">
            {error}
          </p>
        )}
      </form>
    </main>
  );
}

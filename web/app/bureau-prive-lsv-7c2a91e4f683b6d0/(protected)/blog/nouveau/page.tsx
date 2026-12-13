"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditorialBodyEditor } from "../../../../../components/editorial-body-editor";
import styles from "../../../../../features/catalog/catalog.module.css";

export default function NewPostPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = (await response.json()) as { id?: string; error?: string };
      if (response.status === 401) {
        router.replace("/bureau-prive-lsv-7c2a91e4f683b6d0/login");
        return;
      }
      if (!response.ok || !result.id)
        throw new Error(result.error || "Création impossible.");
      router.push(`/bureau-prive-lsv-7c2a91e4f683b6d0/blog/${result.id}`);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Création impossible.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link
          className={styles.brand}
          href="/bureau-prive-lsv-7c2a91e4f683b6d0/blog"
        >
          LE STUDIO VIRAL / JOURNAL
        </Link>
        <Link
          className={styles.back}
          href="/bureau-prive-lsv-7c2a91e4f683b6d0/blog"
        >
          ← Articles
        </Link>
      </header>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>JOURNAL / NOUVEL ARTICLE</p>
        <h1>Écrire une note</h1>
        <p>
          L’article commence en brouillon, il ne sera visible qu’après
          publication.
        </p>
      </section>
      <form className="admin-form-layout" onSubmit={submit}>
        <div className="admin-panel admin-editor-panel">
          <div className="editor-section-label">
            <span>Contenu &amp; référencement</span>
            <small>FR / FRANÇAIS</small>
          </div>
          <label className="admin-field admin-field--title">
            Titre de l’article
            <input
              name="title"
              required
              minLength={2}
              maxLength={180}
              placeholder="Saisir le titre…"
            />
          </label>
          <label className="admin-field">
            Slug
            <input
              name="slug"
              required
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              maxLength={180}
              placeholder="titre-de-la-note"
            />
          </label>
          <label className="admin-field admin-field--wide">
            Résumé
            <textarea name="excerpt" maxLength={500} rows={3} />
          </label>
          <EditorialBodyEditor />
        </div>
        <aside className="editor-sidebar">
          <section className="admin-panel admin-publish-panel">
            <h2>Publication</h2>
            <p>
              <b>Statut :</b> Brouillon
            </p>
            <p>
              <b>Visibilité :</b> Privée jusqu’à publication
            </p>
            <button className="contact-submit" disabled={busy}>
              {busy ? "Création…" : "Créer le brouillon"}
            </button>
          </section>
          <section className="admin-panel">
            <h2>Référencement</h2>
            <label className="admin-field">
              Titre SEO
              <input name="seoTitle" maxLength={180} />
            </label>
            <label className="admin-field">
              Description SEO
              <textarea name="seoDescription" maxLength={320} rows={3} />
            </label>
          </section>
          <section className="admin-panel">
            <h2>Conseil éditorial</h2>
            <p>
              Utilisez un titre précis, un résumé court et des paragraphes
              séparés pour faciliter la lecture.
            </p>
          </section>
        </aside>
        <p className="contact-notice contact-notice--error" role="alert">
          {error}
        </p>
      </form>
    </main>
  );
}

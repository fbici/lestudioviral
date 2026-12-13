"use client";
import { contentSlots } from "../features/site-content/slots";

import { useEffect, useState } from "react";
import {
  pageRegistry,
  emptyDocument,
  type SiteDocument,
  type SiteSection,
} from "../features/site-content/schema";
import { MediaImageField } from "./media-image-field";
import { MarkdownContent } from "./markdown-content";
import styles from "../features/catalog/catalog.module.css";
const blankSection = (): SiteSection => ({
  id: crypto.randomUUID(),
  type: "text",
  title: "",
  body: "",
  imageUrl: "",
  imageAlt: "",
  linkLabel: "",
  linkUrl: "",
  items: [],
  visible: true,
});
export function AdminSitePages() {
  const [key, setKey] = useState("home"),
    [locale, setLocale] = useState("fr"),
    [doc, setDoc] = useState<SiteDocument>(emptyDocument),
    [saved, setSaved] = useState(""),
    [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [mediaBusy, setMediaBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [published, setPublished] = useState(""),
    [preview, setPreview] = useState(false),
    [retry, setRetry] = useState(0);
  const dirty = JSON.stringify(doc) !== saved;
  useEffect(() => {
    let active = true;
    setReady(false);
    setError("");
    setNotice("");
    void fetch(`/api/admin/site-content?key=${key}&locale=${locale}`, {
      cache: "no-store",
    })
      .then(async (r) => {
        const d = (await r.json()) as {
          draft?: { document: SiteDocument };
          published?: { document: SiteDocument; updated_at: string };
          defaults?: SiteDocument;
          error?: string;
        };
        if (!r.ok) throw new Error(d.error || "Chargement impossible.");
        if (active) {
          const value =
            d.draft?.document ||
            d.published?.document ||
            d.defaults ||
            emptyDocument;
          setDoc(value);
          setSaved(JSON.stringify(value));
          setPublished(d.published?.updated_at || "");
          setReady(true);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [key, locale, retry]);
  useEffect(() => {
    const f = (e: BeforeUnloadEvent) => {
      if (dirty && ready) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [dirty, ready]);
  function changePage(next: string) {
    if (
      dirty &&
      ready &&
      !confirm("Abandonner les modifications non enregistrées ?")
    )
      return;
    setKey(next);
    if (!["global", "home", "projects", "blog"].includes(next)) setLocale("fr");
  }
  function section(id: string, patch: Partial<SiteSection>) {
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    setNotice("");
  }
  async function save(action: string) {
    if (!ready || mediaBusy || busy) return;
    if (
      action === "unpublish" &&
      !confirm(
        "Retirer les sections et titres personnalisés de cette page publique ? Les contenus de base restent affichés.",
      )
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await fetch("/api/admin/site-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, locale, document: doc, action }),
      });
      const data = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(data.error || "Enregistrement impossible.");
      setSaved(JSON.stringify(doc));
      if (action !== "draft")
        setPublished(action === "publish" ? new Date().toISOString() : "");
      setNotice(
        action === "publish"
          ? "Page publiée. Rechargez le site pour voir les modifications."
          : action === "unpublish"
            ? "Personnalisation retirée du site."
            : "Brouillon enregistré : le site public reste inchangé.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }
  const page = pageRegistry.find((p) => p.key === key)!;
  return (
    <main className={`${styles.page} cms-admin-page`}>
      <section className={styles.intro}>
        <h1>Contenus du site</h1>
        <p>
          Pilotez chaque page, ajoutez des sections et publiez lorsque votre
          contenu est prêt.
        </p>
      </section>
      <div className="cms-page-selector">
        <label>
          Page
          <select value={key} onChange={(e) => changePage(e.target.value)}>
            {pageRegistry.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Langue
          <select
            value={locale}
            disabled={!["global", "home", "projects", "blog"].includes(key)}
            onChange={(e) => {
              if (!dirty || confirm("Abandonner les modifications ?"))
                setLocale(e.target.value);
            }}
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </label>
        <a
          className="admin-secondary"
          href={
            locale === "en"
              ? ["home", "global"].includes(key)
                ? "/en"
                : key === "projects"
                  ? "/en/projects"
                  : "/en/blog"
              : page.path
          }
          target="_blank"
          rel="noreferrer"
        >
          Ouvrir la page ↗
        </a>
      </div>
      {error && (
        <p role="alert" className="contact-notice contact-notice--error">
          {error}{" "}
          {!ready && (
            <button type="button" onClick={() => setRetry((v) => v + 1)}>
              Réessayer
            </button>
          )}
        </p>
      )}
      {notice && (
        <p role="status" className="contact-notice contact-notice--success">
          {notice}
        </p>
      )}
      {!ready && !error ? (
        <p role="status">Chargement de la page…</p>
      ) : (
        ready && (
          <>
            <div className="cms-page-state">
              <span>
                {published
                  ? `Publication : ${new Date(published).toLocaleString("fr-FR")}`
                  : "Aucune personnalisation publiée"}
              </span>
              <span>
                {dirty ? "Modifications non enregistrées" : "Brouillon à jour"}
              </span>
            </div>
            <fieldset disabled={busy || mediaBusy} className="cms-form-body">
              {key !== "global" && (
                <section className="admin-panel">
                  <h2>En-tête de la page</h2>
                  <p>
                    Laissez un champ vide pour conserver le contenu actuel. La
                    composition de l’accueil reste inchangée.
                  </p>
                  <label className="admin-field">
                    Titre principal
                    <input
                      maxLength={180}
                      value={doc.title}
                      onChange={(e) =>
                        setDoc({ ...doc, title: e.target.value })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    Introduction
                    <textarea
                      rows={3}
                      maxLength={1500}
                      value={doc.intro}
                      onChange={(e) =>
                        setDoc({ ...doc, intro: e.target.value })
                      }
                    />
                  </label>
                </section>
              )}
              <details className="admin-panel cms-existing-content">
                <summary>Textes, images et liens existants</summary>
                <p>
                  Ces champs modifient les éléments déjà présents, sans
                  remplacer la mise en page. Un champ vide conserve sa valeur
                  d’origine.
                </p>
                {Object.entries(contentSlots[`${key}:${locale}`] || {}).map(
                  ([field, slot]) =>
                    slot.type === "image" ? (
                      <MediaImageField
                        key={field}
                        label={slot.label}
                        value={doc.elements?.[field] || slot.value}
                        onChange={(value) =>
                          setDoc({
                            ...doc,
                            elements: { ...doc.elements, [field]: value },
                          })
                        }
                        onBusy={setMediaBusy}
                      />
                    ) : (
                      <label className="admin-field" key={field}>
                        {slot.label}
                        <textarea
                          rows={slot.value.length > 150 ? 4 : 2}
                          maxLength={15000}
                          value={doc.elements?.[field] ?? slot.value}
                          onChange={(e) =>
                            setDoc({
                              ...doc,
                              elements: {
                                ...doc.elements,
                                [field]: e.target.value,
                              },
                            })
                          }
                        />
                      </label>
                    ),
                )}
              </details>
              {key !== "global" && (
                <>
                  {" "}
                  <div className="admin-section-heading">
                    <h2>Sections supplémentaires</h2>
                    <button
                      className="contact-submit"
                      type="button"
                      disabled={doc.sections.length >= 30}
                      onClick={() =>
                        setDoc({
                          ...doc,
                          sections: [...doc.sections, blankSection()],
                        })
                      }
                    >
                      Ajouter une section +
                    </button>
                  </div>
                  {doc.sections.map((s, index) => (
                    <section
                      className="admin-panel cms-section-editor"
                      key={s.id}
                    >
                      <header>
                        <h2>Section {index + 1}</h2>
                        <div className="cms-button-row">
                          <button
                            className="admin-secondary"
                            type="button"
                            disabled={index === 0}
                            aria-label={`Monter la section ${index + 1}`}
                            onClick={() => {
                              const list = [...doc.sections];
                              [list[index - 1], list[index]] = [
                                list[index],
                                list[index - 1],
                              ];
                              setDoc({ ...doc, sections: list });
                            }}
                          >
                            ↑
                          </button>
                          <button
                            className="admin-secondary"
                            type="button"
                            disabled={index === doc.sections.length - 1}
                            aria-label={`Descendre la section ${index + 1}`}
                            onClick={() => {
                              const list = [...doc.sections];
                              [list[index + 1], list[index]] = [
                                list[index],
                                list[index + 1],
                              ];
                              setDoc({ ...doc, sections: list });
                            }}
                          >
                            ↓
                          </button>
                          <button
                            className="admin-secondary"
                            type="button"
                            onClick={() => {
                              if (
                                confirm(
                                  "Supprimer cette section du brouillon ?",
                                )
                              )
                                setDoc({
                                  ...doc,
                                  sections: doc.sections.filter(
                                    (x) => x.id !== s.id,
                                  ),
                                });
                            }}
                          >
                            Supprimer
                          </button>
                        </div>
                      </header>
                      <div className="cms-two-col">
                        <label className="admin-field">
                          Format
                          <select
                            value={s.type}
                            onChange={(e) =>
                              section(s.id, {
                                type: e.target.value as SiteSection["type"],
                              })
                            }
                          >
                            <option value="text">Texte éditorial</option>
                            <option value="image">Image et texte</option>
                            <option value="cards">
                              Cartes / étapes / valeurs
                            </option>
                            <option value="faq">Questions fréquentes</option>
                            <option value="cta">Appel à l’action</option>
                          </select>
                        </label>
                        <label className="contact-consent">
                          <input
                            type="checkbox"
                            checked={s.visible}
                            onChange={(e) =>
                              section(s.id, { visible: e.target.checked })
                            }
                          />
                          Afficher la section
                        </label>
                      </div>
                      <label className="admin-field">
                        Titre de section
                        <input
                          maxLength={180}
                          value={s.title}
                          onChange={(e) =>
                            section(s.id, { title: e.target.value })
                          }
                        />
                      </label>
                      <label className="admin-field">
                        Texte (Markdown sécurisé)
                        <textarea
                          rows={5}
                          maxLength={15000}
                          value={s.body}
                          onChange={(e) =>
                            section(s.id, { body: e.target.value })
                          }
                        />
                      </label>
                      {s.type === "image" && (
                        <>
                          <MediaImageField
                            label="Image de la section"
                            value={s.imageUrl}
                            onChange={(url) => section(s.id, { imageUrl: url })}
                            onBusy={setMediaBusy}
                          />
                          <label className="admin-field">
                            Description accessible de l’image
                            <input
                              maxLength={500}
                              value={s.imageAlt}
                              onChange={(e) =>
                                section(s.id, { imageAlt: e.target.value })
                              }
                            />
                          </label>
                        </>
                      )}
                      {["cards", "faq"].includes(s.type) && (
                        <div className="cms-items-editor">
                          {s.items.map((item, i) => (
                            <div className="cms-item-editor" key={i}>
                              <label className="admin-field">
                                {s.type === "faq"
                                  ? "Question"
                                  : "Titre de carte"}
                                <input
                                  value={item.title}
                                  maxLength={180}
                                  onChange={(e) =>
                                    section(s.id, {
                                      items: s.items.map((x, j) =>
                                        j === i
                                          ? { ...x, title: e.target.value }
                                          : x,
                                      ),
                                    })
                                  }
                                />
                              </label>
                              <label className="admin-field">
                                {s.type === "faq" ? "Réponse" : "Texte"}
                                <textarea
                                  value={item.body}
                                  maxLength={5000}
                                  rows={3}
                                  onChange={(e) =>
                                    section(s.id, {
                                      items: s.items.map((x, j) =>
                                        j === i
                                          ? { ...x, body: e.target.value }
                                          : x,
                                      ),
                                    })
                                  }
                                />
                              </label>
                              <button
                                className="admin-secondary"
                                type="button"
                                onClick={() =>
                                  section(s.id, {
                                    items: s.items.filter((_, j) => j !== i),
                                  })
                                }
                              >
                                Retirer cet élément
                              </button>
                            </div>
                          ))}
                          <button
                            className="admin-secondary"
                            type="button"
                            disabled={s.items.length >= 20}
                            onClick={() =>
                              section(s.id, {
                                items: [...s.items, { title: "", body: "" }],
                              })
                            }
                          >
                            Ajouter{" "}
                            {s.type === "faq" ? "une question" : "une carte"} +
                          </button>
                        </div>
                      )}
                      <div className="cms-two-col">
                        <label className="admin-field">
                          Texte du bouton
                          <input
                            value={s.linkLabel}
                            maxLength={100}
                            onChange={(e) =>
                              section(s.id, { linkLabel: e.target.value })
                            }
                          />
                        </label>
                        <label className="admin-field">
                          Destination HTTPS ou /chemin
                          <input
                            value={s.linkUrl}
                            maxLength={1500}
                            onChange={(e) =>
                              section(s.id, { linkUrl: e.target.value })
                            }
                          />
                        </label>
                      </div>
                    </section>
                  ))}
                </>
              )}{" "}
            </fieldset>
            <div className="cms-save-actions">
              <button
                type="button"
                className="admin-secondary"
                onClick={() => setPreview(!preview)}
              >
                {preview ? "Fermer l’aperçu" : "Aperçu du brouillon"}
              </button>
              <button
                type="button"
                className="admin-secondary"
                disabled={busy || mediaBusy}
                onClick={() => void save("draft")}
              >
                Enregistrer le brouillon
              </button>
              <button
                type="button"
                className="contact-submit"
                disabled={busy || mediaBusy}
                onClick={() => void save("publish")}
              >
                {busy ? "Enregistrement…" : "Publier sur le site"}
              </button>
              {published && (
                <button
                  type="button"
                  className="admin-secondary"
                  disabled={busy || mediaBusy}
                  onClick={() => void save("unpublish")}
                >
                  Retirer la personnalisation
                </button>
              )}
            </div>
            {preview && (
              <section
                className="cms-draft-preview"
                aria-label="Aperçu du brouillon"
              >
                <p>APERÇU NON PUBLIÉ</p>
                <h2>{doc.title || page.label}</h2>
                <p>{doc.intro}</p>
                {doc.sections
                  .filter((s) => s.visible)
                  .map((s) => (
                    <article key={s.id}>
                      <h3>{s.title}</h3>
                      {s.imageUrl && <img src={s.imageUrl} alt={s.imageAlt} />}
                      <MarkdownContent text={s.body} />
                      {s.items.map((x, i) => (
                        <div key={i}>
                          <h4>{x.title}</h4>
                          <MarkdownContent text={x.body} />
                        </div>
                      ))}
                    </article>
                  ))}
              </section>
            )}
          </>
        )
      )}
    </main>
  );
}

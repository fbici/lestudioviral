"use client";
import {
  expertiseIcons,
  expertiseIcon,
  type ExpertiseIcon,
} from "../features/offers/icons";
import { Icon } from "./ui/icon";

import { useEffect, useState, type FormEvent } from "react";
import { MediaImageField } from "./media-image-field";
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
type Category = {
  id: string;
  is_active: boolean;
  translations: { locale: string; name: string; slug: string }[];
};
type Offer = {
  icon_name?: string;
  categoryLinks?: { category_id: string }[];
  illustration_media_id?: string | null;
  illustration?: {
    storage_key: string;
  } | null;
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
  const [iconName, setIconName] = useState<ExpertiseIcon>("layers");
  const [iconsEnabled, setIconsEnabled] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [categoriesEnabled, setCategoriesEnabled] = useState(false);
  const [illustrationsEnabled, setIllustrationsEnabled] = useState(true);
  const [illustration, setIllustration] = useState(""),
    [illustrationId, setIllustrationId] = useState(""),
    [mediaBusy, setMediaBusy] = useState(false);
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
      const r = await fetch("/api/admin/services", {
        cache: "no-store",
      });
      const d = (await r.json()) as {
        items: Offer[];
        illustrationsEnabled?: boolean;
        categoriesEnabled?: boolean;
        iconsEnabled?: boolean;
        categories?: Category[];
        id: string;
        error?: string;
      };
      if (!r.ok) throw new Error(d.error);
      setItems(d.items);
      setIconsEnabled(d.iconsEnabled === true);
      setCategories(d.categories || []);
      setCategoriesEnabled(d.categoriesEnabled === true);
      setIllustrationsEnabled(d.illustrationsEnabled !== false);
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
      {
        ...current,
        [key]: value,
      },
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...v,
          ...(iconsEnabled ? { iconName } : {}),
          ...(categoriesEnabled ? { categoryIds } : {}),
          ...(illustrationsEnabled
            ? { illustrationMediaId: illustrationId }
            : {}),
          ...(record
            ? {
                id: record.id,
              }
            : {}),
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
          ...(iconsEnabled ? { iconName } : {}),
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
            disabled={busy || mediaBusy}
            type="button"
            onClick={() => {
              setRecord(null);
              setIconName("layers");
              setCategoryIds([]);
              setIllustration("");
              setIllustrationId("");
              setTs([blank("fr")]);
              setLocale("fr");
            }}
          >
            Nouvelle expertise +
          </button>
          {items.map((item) => (
            <button
              className="cms-record-button"
              disabled={busy || mediaBusy}
              type="button"
              key={item.id}
              aria-pressed={record?.id === item.id}
              onClick={() => {
                setRecord(item);
                setIconName(expertiseIcon(item.icon_name));
                setCategoryIds(
                  (item.categoryLinks || []).map((link) => link.category_id),
                );
                setIllustrationId(item.illustration_media_id || "");
                setIllustration(
                  item.illustration
                    ? `/api/media/${item.illustration.storage_key}`
                    : "",
                );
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
          <fieldset
            disabled={!ready || busy || mediaBusy}
            className="cms-form-body"
          >
            <section className="admin-service-icons">
              <h2>Icône de l’expertise</h2>
              <p>
                Une icône commune aux versions FR/EN, utilisée sur l’accueil, le
                catalogue et la fiche.
              </p>
              {iconsEnabled ? (
                <div
                  className="service-icon-options"
                  role="radiogroup"
                  aria-label="Icône de l’expertise"
                >
                  {expertiseIcons.map((icon) => (
                    <label key={icon.name}>
                      <input
                        type="radio"
                        name="expertiseIcon"
                        value={icon.name}
                        checked={iconName === icon.name}
                        onChange={() => setIconName(icon.name)}
                      />
                      <Icon name={icon.name} width="26" height="26" />
                      <span>{icon.label}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p role="status">
                  Appliquez la migration 202612130004_service_icons.sql pour
                  choisir une icône. Les autres champs restent modifiables.
                </p>
              )}
            </section>
            <section className="admin-service-categories">
              <h2>Catégories de l’expertise</h2>
              <p>
                Choisissez les catégories existantes. Sans sélection,
                l’expertise reste « Non classée ». Aucun classement automatique
                par mots-clés.
              </p>
              {!categoriesEnabled ? (
                <p role="status">
                  Appliquez la migration 202612130003_service_categories.sql et
                  vérifiez l’accès aux catégories pour activer ce classement.
                </p>
              ) : (
                <>
                  <div className="service-category-options">
                    {categories
                      .filter((c) => c.is_active || categoryIds.includes(c.id))
                      .map((c) => (
                        <label key={c.id}>
                          <input
                            type="checkbox"
                            checked={categoryIds.includes(c.id)}
                            disabled={
                              !c.is_active && !categoryIds.includes(c.id)
                            }
                            onChange={(e) =>
                              setCategoryIds(
                                e.target.checked
                                  ? [...categoryIds, c.id]
                                  : categoryIds.filter((id) => id !== c.id),
                              )
                            }
                          />
                          {c.translations.find((t) => t.locale === "fr")
                            ?.name ||
                            c.translations[0]?.name ||
                            "Catégorie sans libellé"}
                          {!c.is_active
                            ? " (inactive — retirez-la avant de sauvegarder)"
                            : ""}
                        </label>
                      ))}
                  </div>
                  {!categories.some((c) => c.is_active) && (
                    <p>
                      Aucune catégorie active. Créez-en une dans « Catégories ».
                    </p>
                  )}
                </>
              )}
            </section>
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
              {
                key: "title",
                label: "Titre",
                max: 180,
              },
              {
                key: "slug",
                label: "Slug",
                max: 180,
              },
              {
                key: "description",
                label: "Description",
                max: 20000,
              },
              {
                key: "seo_title",
                label: "Titre SEO",
                max: 180,
              },
              {
                key: "seo_description",
                label: "Description SEO",
                max: 320,
              },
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
            {illustrationsEnabled ? (
              <MediaImageField
                label="Illustration de l’expertise"
                allowUrl={false}
                value={illustration}
                onBusy={setMediaBusy}
                onChange={(url, id) => {
                  setIllustration(url);
                  setIllustrationId(id || "");
                }}
              />
            ) : (
              <p role="status">
                Pour activer les images, appliquez la migration
                202612130002_service_illustrations.sql dans Supabase.
              </p>
            )}
            <p>
              Image commune aux versions FR/EN, affichée sur l’accueil, la liste
              et le détail après publication.
            </p>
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
            <button
              className="contact-submit"
              disabled={!ready || busy || mediaBusy}
            >
              {busy ? "Enregistrement…" : "Enregistrer l’expertise"}
            </button>
          </fieldset>
        </form>
      </div>
    </main>
  );
}
